import { Chess, type Move, type PieceSymbol, type Square } from 'chess.js'
import type { PromotionPiece } from './chessEngine'
import type { BotTierId } from './progressStorage'

export type FreePlayOpponent = 'local' | BotTierId

export interface BotTierProfile {
  id: BotTierId
  tier: 1 | 2 | 3 | 4
  rewardEmeralds: number
  badgeIcon: 'wood' | 'stone' | 'iron' | 'diamond'
}

export interface BotMoveResult {
  from: Square
  to: Square
  promotion?: PromotionPiece
}

export const BOT_LADDER: readonly BotTierProfile[] = [
  { id: 'tier1', tier: 1, rewardEmeralds: 3, badgeIcon: 'wood' },
  { id: 'tier2', tier: 2, rewardEmeralds: 4, badgeIcon: 'stone' },
  { id: 'tier3', tier: 3, rewardEmeralds: 5, badgeIcon: 'iron' },
  { id: 'tier4', tier: 4, rewardEmeralds: 8, badgeIcon: 'diamond' },
] as const

const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 100,
  n: 300,
  b: 300,
  r: 500,
  q: 900,
  k: 20000,
}

const CENTER_FILES = new Set(['c', 'd', 'e', 'f'])
const INNER_CENTER_FILES = new Set(['d', 'e'])

function pickRandom<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

/**
 * Material + gentle positional heuristic scored from Black's perspective
 * (higher score = better for the Bot playing Black).
 */
function evaluatePositionForBlack(chess: Chess): number {
  if (chess.isCheckmate()) {
    // If it is White's turn and checkmate, Black delivered mate.
    return chess.turn() === 'w' ? 100000 : -100000
  }
  if (chess.isDraw() || chess.isStalemate()) {
    return 0
  }

  let score = 0
  const board = chess.board()

  for (let row = 0; row < 8; row += 1) {
    const rank = 8 - row
    for (let col = 0; col < 8; col += 1) {
      const piece = board[row][col]
      if (!piece) continue

      let value = PIECE_VALUES[piece.type]
      const file = piece.square[0]

      // Light piece-square bonus for central activity & pawn advancement
      if (piece.type === 'p') {
        const advance = piece.color === 'b' ? 7 - rank : rank - 2
        value += advance * 10
        if (INNER_CENTER_FILES.has(file) && rank >= 4 && rank <= 5) {
          value += 22
        } else if (CENTER_FILES.has(file) && rank >= 3 && rank <= 6) {
          value += 10
        }
      } else if (piece.type === 'n' || piece.type === 'b') {
        if (CENTER_FILES.has(file) && rank >= 3 && rank <= 6) {
          value += 18
        }
      } else if (piece.type === 'q') {
        if (INNER_CENTER_FILES.has(file) && rank >= 3 && rank <= 6) {
          value += 8
        }
      }

      score += piece.color === 'b' ? value : -value
    }
  }

  // Small mobility / check pressure bonus
  if (chess.inCheck()) {
    score += chess.turn() === 'w' ? 35 : -35
  }

  return score
}

function isSimpleBlunderForBlack(chess: Chess, move: Move): boolean {
  const copy = new Chess(chess.fen())
  copy.move(move)
  const whiteReplies = copy.moves({ verbose: true })
  const baseBlackScore = evaluatePositionForBlack(chess)

  // Consider it a blunder if White has an immediate reply that wins >= 150cp material or mates
  for (const reply of whiteReplies) {
    if (!reply.isCapture()) continue
    copy.move(reply)
    const afterReply = evaluatePositionForBlack(copy)
    copy.undo()
    if (afterReply < baseBlackScore - 150) {
      return true
    }
  }
  return false
}

function chooseTier1Move(chess: Chess): Move | null {
  const moves = chess.moves({ verbose: true })
  if (moves.length === 0) return null
  return pickRandom(moves)
}

function chooseTier2Move(chess: Chess): Move | null {
  const moves = chess.moves({ verbose: true })
  if (moves.length === 0) return null
  const captures = moves.filter((m) => m.isCapture())
  return captures.length > 0 ? pickRandom(captures) : pickRandom(moves)
}

function chooseTier3Move(chess: Chess): Move | null {
  const moves = chess.moves({ verbose: true })
  if (moves.length === 0) return null

  const scored: { move: Move; score: number; blunder: boolean }[] = []
  for (const move of moves) {
    const blunder = isSimpleBlunderForBlack(chess, move)
    chess.move(move)
    const rawScore = evaluatePositionForBlack(chess)
    chess.undo()
    scored.push({
      move,
      score: rawScore - (blunder ? 220 : 0),
      blunder,
    })
  }

  scored.sort((a, b) => b.score - a.score)

  // 25% playful variance: pick a random non-blunder move so Junior Miner feels approachable
  if (Math.random() < 0.25) {
    const safePool = scored.filter((item) => !item.blunder)
    if (safePool.length > 0) {
      return pickRandom(safePool).move
    }
  }

  const topScore = scored[0].score
  const topTies = scored.filter((item) => item.score >= topScore - 15)
  return pickRandom(topTies).move
}

function alphaBetaBlack(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  maximizingBlack: boolean,
): number {
  if (depth === 0 || chess.isGameOver()) {
    return evaluatePositionForBlack(chess)
  }

  const moves = chess.moves({ verbose: true })
  // Order captures first for tighter pruning
  moves.sort((a, b) => Number(b.isCapture()) - Number(a.isCapture()))

  if (maximizingBlack) {
    let best = -Infinity
    let localAlpha = alpha
    for (const move of moves) {
      chess.move(move)
      const val = alphaBetaBlack(chess, depth - 1, localAlpha, beta, false)
      chess.undo()
      if (val > best) best = val
      if (best > localAlpha) localAlpha = best
      if (beta <= localAlpha) break
    }
    return best
  }

  let best = Infinity
  let localBeta = beta
  for (const move of moves) {
    chess.move(move)
    const val = alphaBetaBlack(chess, depth - 1, alpha, localBeta, true)
    chess.undo()
    if (val < best) best = val
    if (best < localBeta) localBeta = best
    if (localBeta <= alpha) break
  }
  return best
}

function chooseTier4Move(chess: Chess): Move | null {
  const moves = chess.moves({ verbose: true })
  if (moves.length === 0) return null

  moves.sort((a, b) => Number(b.isCapture()) - Number(a.isCapture()))

  const scored: { move: Move; score: number }[] = []
  let alpha = -Infinity
  const beta = Infinity

  for (const move of moves) {
    chess.move(move)
    const score = alphaBetaBlack(chess, 1, alpha, beta, false)
    chess.undo()
    scored.push({ move, score })
    if (score > alpha) {
      alpha = score
    }
  }

  scored.sort((a, b) => b.score - a.score)
  const bestScore = scored[0].score
  const closeTop = scored.filter((item) => item.score >= bestScore - 10).slice(0, 3)
  return pickRandom(closeTop).move
}

function toPromotionPiece(promo: PieceSymbol | undefined): PromotionPiece | undefined {
  if (promo === 'q' || promo === 'r' || promo === 'b' || promo === 'n') {
    return promo
  }
  return undefined
}

/**
 * Selects a legal reply for the given bot tier playing the current turn (Black in Free Play).
 */
export function chooseBotMove(fen: string, tier: BotTierId): BotMoveResult | null {
  const chess = new Chess(fen)
  if (chess.isGameOver()) {
    return null
  }

  let move: Move | null = null
  if (tier === 'tier1') {
    move = chooseTier1Move(chess)
  } else if (tier === 'tier2') {
    move = chooseTier2Move(chess)
  } else if (tier === 'tier3') {
    move = chooseTier3Move(chess)
  } else {
    move = chooseTier4Move(chess)
  }

  if (!move) {
    return null
  }

  return {
    from: move.from,
    to: move.to,
    promotion: toPromotionPiece(move.promotion),
  }
}

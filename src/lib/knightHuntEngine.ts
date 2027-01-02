import type { Square } from 'chess.js'
import { FILES, RANKS, type BoardSquareData, type LastMove, type PieceColor } from './chessEngine'

export type KnightHuntOpponent = 'friendly' | 'smart' | 'local'

export type KnightHuntOutcome =
  | { status: 'playing' }
  | { status: 'win'; winner: PieceColor }

export interface KnightHuntHistoryEntry {
  whiteSquare: Square
  blackSquare: Square
  coinSquare: Square
  whiteScore: number
  blackScore: number
  turn: PieceColor
  lastMove: LastMove | null
}

export interface KnightHuntState {
  whiteSquare: Square
  blackSquare: Square
  coinSquare: Square
  whiteScore: number
  blackScore: number
  targetScore: number
  turn: PieceColor
  lastMove: LastMove | null
  history: KnightHuntHistoryEntry[]
  outcome: KnightHuntOutcome
}

export interface KnightHuntMoveResult {
  state: KnightHuntState
  collectedCoin: boolean
  coinCollectedAt: Square | null
  wonNow: boolean
}

export interface KnightHuntHint {
  from: Square
  to: Square
  jumpsAway: number
}

const ALL_SQUARES: readonly Square[] = RANKS.flatMap((rank) =>
  FILES.map((file) => `${file}${rank}` as Square),
)

const FILE_TO_INDEX: Record<string, number> = {
  a: 0,
  b: 1,
  c: 2,
  d: 3,
  e: 4,
  f: 5,
  g: 6,
  h: 7,
}

const KNIGHT_OFFSETS: readonly (readonly [number, number])[] = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
]

function toCoords(square: Square): { file: number; rank: number } {
  return {
    file: FILE_TO_INDEX[square[0]] ?? 0,
    rank: Number(square[1]),
  }
}

function fromCoords(file: number, rank: number): Square | null {
  if (file < 0 || file > 7 || rank < 1 || rank > 8) {
    return null
  }
  return `${FILES[file]}${rank}` as Square
}

function isLightSquare(square: Square): boolean {
  const { file, rank } = toCoords(square)
  return (file + rank) % 2 === 0
}

function pickRandom<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

function getKnightNeighbors(square: Square, blockedSquare: Square | null): Square[] {
  const { file, rank } = toCoords(square)
  const neighbors: Square[] = []
  for (const [df, dr] of KNIGHT_OFFSETS) {
    const next = fromCoords(file + df, rank + dr)
    if (next && next !== blockedSquare) {
      neighbors.push(next)
    }
  }
  return neighbors
}

export function getKnightHuntLegalMoves(
  state: KnightHuntState,
): Map<Square, { isCapture: boolean }> {
  const result = new Map<Square, { isCapture: boolean }>()
  if (state.outcome.status !== 'playing') {
    return result
  }
  const activeSquare = state.turn === 'w' ? state.whiteSquare : state.blackSquare
  const opponentSquare = state.turn === 'w' ? state.blackSquare : state.whiteSquare
  for (const target of getKnightNeighbors(activeSquare, opponentSquare)) {
    result.set(target, { isCapture: target === state.coinSquare })
  }
  return result
}

export function computeKnightDistanceMap(
  start: Square,
  blockedSquare: Square | null,
): Map<Square, number> {
  const dist = new Map<Square, number>([[start, 0]])
  const queue: Square[] = [start]
  let head = 0
  while (head < queue.length) {
    const current = queue[head]
    head += 1
    const currentDist = dist.get(current) ?? 0
    for (const next of getKnightNeighbors(current, blockedSquare)) {
      if (!dist.has(next)) {
        dist.set(next, currentDist + 1)
        queue.push(next)
      }
    }
  }
  return dist
}

export function pickFairCoinSquare(
  whiteSquare: Square,
  blackSquare: Square,
  nextTurn: PieceColor,
  excludeSquare: Square | null = null,
): Square {
  const distWhite = computeKnightDistanceMap(whiteSquare, blackSquare)
  const distBlack = computeKnightDistanceMap(blackSquare, whiteSquare)

  interface Candidate {
    square: Square
    dW: number
    dB: number
    diff: number
  }

  const candidates: Candidate[] = []
  for (const sq of ALL_SQUARES) {
    if (sq === whiteSquare || sq === blackSquare || sq === excludeSquare) {
      continue
    }
    const dW = distWhite.get(sq)
    const dB = distBlack.get(sq)
    if (dW === undefined || dB === undefined) {
      continue
    }
    candidates.push({ square: sq, dW, dB, diff: Math.abs(dW - dB) })
  }

  // Tier 1: exact equal distance, 2..4 jumps away
  const tier1 = candidates.filter((c) => c.dW >= 2 && c.dB >= 2 && c.dW === c.dB && c.dW <= 4)
  if (tier1.length > 0) return pickRandom(tier1).square

  // Tier 2: exact equal distance, 2+ jumps away
  const tier2 = candidates.filter((c) => c.dW >= 2 && c.dB >= 2 && c.dW === c.dB)
  if (tier2.length > 0) return pickRandom(tier2).square

  // Tier 3: off by 1 jump, 2+ jumps away — prefer slightly favoring the player who did NOT just score
  const tier3All = candidates.filter((c) => c.dW >= 2 && c.dB >= 2 && c.diff === 1)
  if (tier3All.length > 0) {
    const balancedForTurn = tier3All.filter((c) => (nextTurn === 'w' ? c.dW > c.dB : c.dB > c.dW))
    return pickRandom(balancedForTurn.length > 0 ? balancedForTurn : tier3All).square
  }

  // Tier 4: off by <= 2 jumps, 2+ jumps away
  const tier4 = candidates.filter((c) => c.dW >= 2 && c.dB >= 2 && c.diff <= 2)
  if (tier4.length > 0) return pickRandom(tier4).square

  // Fallback: any reachable square minimizing |dW - dB|
  if (candidates.length > 0) {
    const minDiff = Math.min(...candidates.map((c) => c.diff))
    return pickRandom(candidates.filter((c) => c.diff === minDiff)).square
  }

  // Impossible safety fallback (two knights cannot block all 62 remaining squares)
  return ALL_SQUARES.find((sq) => sq !== whiteSquare && sq !== blackSquare) ?? 'd4'
}

export function createKnightHuntState(): KnightHuntState {
  const whiteSquare: Square = 'b1'
  const blackSquare: Square = 'g8'
  const coinSquare = pickFairCoinSquare(whiteSquare, blackSquare, 'w', null)
  return {
    whiteSquare,
    blackSquare,
    coinSquare,
    whiteScore: 0,
    blackScore: 0,
    targetScore: 3,
    turn: 'w',
    lastMove: null,
    history: [],
    outcome: { status: 'playing' },
  }
}

export function applyKnightHuntMove(
  state: KnightHuntState,
  to: Square,
): KnightHuntMoveResult | null {
  if (state.outcome.status !== 'playing') {
    return null
  }
  const legal = getKnightHuntLegalMoves(state)
  if (!legal.has(to)) {
    return null
  }

  const from = state.turn === 'w' ? state.whiteSquare : state.blackSquare
  const historyEntry: KnightHuntHistoryEntry = {
    whiteSquare: state.whiteSquare,
    blackSquare: state.blackSquare,
    coinSquare: state.coinSquare,
    whiteScore: state.whiteScore,
    blackScore: state.blackScore,
    turn: state.turn,
    lastMove: state.lastMove,
  }

  const nextWhiteSquare = state.turn === 'w' ? to : state.whiteSquare
  const nextBlackSquare = state.turn === 'b' ? to : state.blackSquare
  const collectedCoin = to === state.coinSquare
  const coinCollectedAt = collectedCoin ? to : null
  const nextWhiteScore = state.turn === 'w' && collectedCoin ? state.whiteScore + 1 : state.whiteScore
  const nextBlackScore = state.turn === 'b' && collectedCoin ? state.blackScore + 1 : state.blackScore
  const nextTurn: PieceColor = state.turn === 'w' ? 'b' : 'w'

  let outcome: KnightHuntOutcome = { status: 'playing' }
  let wonNow = false
  if (nextWhiteScore >= state.targetScore) {
    outcome = { status: 'win', winner: 'w' }
    wonNow = true
  } else if (nextBlackScore >= state.targetScore) {
    outcome = { status: 'win', winner: 'b' }
    wonNow = true
  }

  const nextCoinSquare =
    collectedCoin && !wonNow
      ? pickFairCoinSquare(nextWhiteSquare, nextBlackSquare, nextTurn, state.coinSquare)
      : state.coinSquare

  return {
    state: {
      whiteSquare: nextWhiteSquare,
      blackSquare: nextBlackSquare,
      coinSquare: nextCoinSquare,
      whiteScore: nextWhiteScore,
      blackScore: nextBlackScore,
      targetScore: state.targetScore,
      turn: nextTurn,
      lastMove: { from, to },
      history: [...state.history, historyEntry],
      outcome,
    },
    collectedCoin,
    coinCollectedAt,
    wonNow,
  }
}

export function undoKnightHuntMove(
  state: KnightHuntState,
  plies: 1 | 2,
): KnightHuntState | null {
  if (state.history.length === 0) {
    return null
  }
  const steps = Math.min(plies, state.history.length)
  const targetIndex = state.history.length - steps
  const restored = state.history[targetIndex]

  return {
    whiteSquare: restored.whiteSquare,
    blackSquare: restored.blackSquare,
    coinSquare: restored.coinSquare,
    whiteScore: restored.whiteScore,
    blackScore: restored.blackScore,
    targetScore: state.targetScore,
    turn: restored.turn,
    lastMove: restored.lastMove,
    history: state.history.slice(0, targetIndex),
    outcome: { status: 'playing' },
  }
}

export function getKnightHuntHint(state: KnightHuntState): KnightHuntHint | null {
  if (state.outcome.status !== 'playing') {
    return null
  }
  const activeSquare = state.turn === 'w' ? state.whiteSquare : state.blackSquare
  const opponentSquare = state.turn === 'w' ? state.blackSquare : state.whiteSquare
  const distFromCoin = computeKnightDistanceMap(state.coinSquare, opponentSquare)
  const candidates = getKnightNeighbors(activeSquare, opponentSquare)

  let bestMoves: Square[] = []
  let bestDist = Infinity
  for (const candidate of candidates) {
    const d = distFromCoin.get(candidate)
    if (d === undefined) continue
    if (d < bestDist) {
      bestDist = d
      bestMoves = [candidate]
    } else if (d === bestDist) {
      bestMoves.push(candidate)
    }
  }

  if (bestMoves.length === 0 || !Number.isFinite(bestDist)) {
    return null
  }

  return {
    from: activeSquare,
    to: bestMoves[0],
    jumpsAway: bestDist + 1,
  }
}

export function chooseKnightHuntAiMove(
  state: KnightHuntState,
  difficulty: 'friendly' | 'smart',
): Square | null {
  if (state.outcome.status !== 'playing' || state.turn !== 'b') {
    return null
  }
  const candidates = getKnightNeighbors(state.blackSquare, state.whiteSquare)
  if (candidates.length === 0) {
    return null
  }

  const distFromCoin = computeKnightDistanceMap(state.coinSquare, state.whiteSquare)
  const scored = candidates
    .map((square) => ({
      square,
      dist: distFromCoin.get(square) ?? 99,
    }))
    .sort((a, b) => a.dist - b.dist)

  const minDist = scored[0].dist
  const optimalMoves = scored.filter((item) => item.dist === minDist).map((item) => item.square)
  const otherMoves = scored.filter((item) => item.dist > minDist).map((item) => item.square)

  if (difficulty === 'smart') {
    return pickRandom(optimalMoves)
  }

  // Friendly bot: takes immediate coin 85% of the time; otherwise 62% optimal, 38% playful detour
  if (minDist === 0) {
    if (Math.random() < 0.85 || otherMoves.length === 0) {
      return pickRandom(optimalMoves)
    }
    return pickRandom(otherMoves)
  }

  if (otherMoves.length > 0 && Math.random() >= 0.62) {
    return pickRandom(otherMoves)
  }
  return pickRandom(optimalMoves)
}

export function buildKnightHuntBoardSquares(
  state: KnightHuntState,
  dangerAttacker: PieceColor,
): BoardSquareData[] {
  const attackerSquare = dangerAttacker === 'w' ? state.whiteSquare : state.blackSquare
  const defenderSquare = dangerAttacker === 'w' ? state.blackSquare : state.whiteSquare
  const dangerSet = new Set<Square>(getKnightNeighbors(attackerSquare, defenderSquare))

  return ALL_SQUARES.map((square) => {
    let piece: BoardSquareData['piece'] = null
    if (square === state.whiteSquare) {
      piece = { type: 'n', color: 'w' }
    } else if (square === state.blackSquare) {
      piece = { type: 'n', color: 'b' }
    }
    return {
      square,
      file: square[0],
      rank: Number(square[1]),
      isLight: isLightSquare(square),
      piece,
      isDanger: dangerSet.has(square),
    }
  })
}

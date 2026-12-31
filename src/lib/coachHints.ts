import { Chess, type PieceSymbol, type Square } from 'chess.js'
import type { PieceType } from './chessEngine'
import {
  computePawnWarsDangerSquares,
  getPawnWarsLegalMoves,
  type PawnWarsPlayMode,
  type PawnWarsState,
} from './pawnWarsEngine'

export type CoachHintKind =
  | 'in_check'
  | 'hanging_piece'
  | 'free_capture'
  | 'pawn_push'
  | 'encourage'

export interface CoachHint {
  kind: CoachHintKind
  highlightSquare: Square | null
  targetSquare?: Square | null
  pieceType?: PieceType
}

const VALUE_ORDER: Record<PieceSymbol, number> = {
  q: 9,
  r: 5,
  b: 3,
  n: 3,
  p: 1,
  k: 0,
}

export function getFreePlayCoachHint(fen: string): CoachHint {
  const chess = new Chess(fen)
  const turn = chess.turn()
  const opponent = turn === 'w' ? 'b' : 'w'

  if (chess.isGameOver()) {
    return { kind: 'encourage', highlightSquare: null }
  }

  const board = chess.board()

  // 1. Check warning takes top priority
  if (chess.inCheck()) {
    for (const row of board) {
      for (const cell of row) {
        if (cell && cell.color === turn && cell.type === 'k') {
          return { kind: 'in_check', highlightSquare: cell.square, pieceType: 'k' }
        }
      }
    }
  }

  const legalMoves = chess.moves({ verbose: true })

  // 2. Check for a strong capture (capturing undefended or equal/higher value piece)
  let bestCapture: { from: Square; to: Square; piece: PieceType; gain: number } | null = null
  for (const move of legalMoves) {
    if (!move.isCapture() || !move.captured) continue
    const capturedVal = VALUE_ORDER[move.captured]
    const attackerVal = VALUE_ORDER[move.piece]
    const targetDefended = chess.isAttacked(move.to, opponent)
    const gain = targetDefended ? capturedVal - attackerVal : capturedVal + 1
    if (gain >= 1 && (!bestCapture || gain > bestCapture.gain)) {
      bestCapture = { from: move.from, to: move.to, piece: move.piece, gain }
    }
  }
  if (bestCapture) {
    return {
      kind: 'free_capture',
      highlightSquare: bestCapture.from,
      targetSquare: bestCapture.to,
      pieceType: bestCapture.piece,
    }
  }

  // 3. Check for a hanging / attacked valuable piece of the active player
  let endangered: { square: Square; type: PieceType; val: number } | null = null
  for (const row of board) {
    for (const cell of row) {
      if (!cell || cell.color !== turn || cell.type === 'k') continue
      const attacked = chess.isAttacked(cell.square, opponent)
      const defended = chess.isAttacked(cell.square, turn)
      if (attacked && !defended) {
        const val = VALUE_ORDER[cell.type]
        if (!endangered || val > endangered.val) {
          endangered = { square: cell.square, type: cell.type, val }
        }
      }
    }
  }
  if (endangered) {
    return {
      kind: 'hanging_piece',
      highlightSquare: endangered.square,
      pieceType: endangered.type,
    }
  }

  return { kind: 'encourage', highlightSquare: null }
}

export function getPawnWarsCoachHint(
  state: PawnWarsState,
  playMode: PawnWarsPlayMode,
): CoachHint {
  if (state.outcome.status !== 'playing') {
    return { kind: 'encourage', highlightSquare: null }
  }
  if (playMode === 'bot' && state.turn !== 'w') {
    return { kind: 'encourage', highlightSquare: null }
  }

  const legal = getPawnWarsLegalMoves(state.board, state.turn)
  const goalRank = state.turn === 'w' ? '8' : '1'
  const opponent = state.turn === 'w' ? 'b' : 'w'
  const enemyAttacks = computePawnWarsDangerSquares(state.board, opponent)

  // 1. Immediate promotion push
  for (const [from, targets] of legal.entries()) {
    for (const to of targets.keys()) {
      if (to[1] === goalRank) {
        return { kind: 'pawn_push', highlightSquare: from, targetSquare: to, pieceType: 'p' }
      }
    }
  }

  // 2. Capture available
  for (const [from, targets] of legal.entries()) {
    for (const [to, meta] of targets.entries()) {
      if (meta.isCapture) {
        return { kind: 'free_capture', highlightSquare: from, targetSquare: to, pieceType: 'p' }
      }
    }
  }

  // 3. Warn if a pawn is attacked
  for (const [square, color] of state.board.entries()) {
    if (color === state.turn && enemyAttacks.has(square)) {
      return { kind: 'hanging_piece', highlightSquare: square, pieceType: 'p' }
    }
  }

  // 4. Suggest advancing the furthest safe pawn
  let bestPush: { from: Square; to: Square; progress: number } | null = null
  for (const [from, targets] of legal.entries()) {
    for (const to of targets.keys()) {
      if (enemyAttacks.has(to)) continue
      const rankNum = Number(to[1])
      const progress = state.turn === 'w' ? rankNum : 9 - rankNum
      if (!bestPush || progress > bestPush.progress) {
        bestPush = { from, to, progress }
      }
    }
  }
  if (bestPush) {
    return {
      kind: 'pawn_push',
      highlightSquare: bestPush.from,
      targetSquare: bestPush.to,
      pieceType: 'p',
    }
  }

  return { kind: 'encourage', highlightSquare: null }
}

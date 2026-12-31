import type { Square } from 'chess.js'
import { FILES, RANKS, type BoardSquareData, type LastMove, type PieceColor } from './chessEngine'

export type PawnWarsPlayMode = 'bot' | 'local'

export type PawnWarsWinReason = 'promotion' | 'elimination' | 'most_pawns'

export type PawnWarsOutcome =
  | { status: 'playing' }
  | { status: 'win'; winner: PieceColor; reason: PawnWarsWinReason }
  | { status: 'draw'; reason: 'equal_pawns_stalemate' }

export interface PawnWarsMove {
  from: Square
  to: Square
  isCapture: boolean
}

export interface PawnWarsHistoryEntry {
  board: Map<Square, PieceColor>
  turn: PieceColor
  lastMove: LastMove | null
}

export interface PawnWarsState {
  board: Map<Square, PieceColor>
  turn: PieceColor
  lastMove: LastMove | null
  history: PawnWarsHistoryEntry[]
  outcome: PawnWarsOutcome
  whiteCount: number
  blackCount: number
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

function countPawns(board: ReadonlyMap<Square, PieceColor>): {
  whiteCount: number
  blackCount: number
} {
  let whiteCount = 0
  let blackCount = 0
  for (const color of board.values()) {
    if (color === 'w') {
      whiteCount += 1
    } else {
      blackCount += 1
    }
  }
  return { whiteCount, blackCount }
}

export function createPawnWarsState(): PawnWarsState {
  const board = new Map<Square, PieceColor>()
  for (const file of FILES) {
    board.set(`${file}2` as Square, 'w')
    board.set(`${file}7` as Square, 'b')
  }
  return {
    board,
    turn: 'w',
    lastMove: null,
    history: [],
    outcome: { status: 'playing' },
    whiteCount: 8,
    blackCount: 8,
  }
}

export function getPawnWarsLegalMoves(
  board: ReadonlyMap<Square, PieceColor>,
  turn: PieceColor,
): Map<Square, Map<Square, { isCapture: boolean }>> {
  const movesBySquare = new Map<Square, Map<Square, { isCapture: boolean }>>()
  const direction = turn === 'w' ? 1 : -1
  const startRank = turn === 'w' ? 2 : 7
  const opponent: PieceColor = turn === 'w' ? 'b' : 'w'

  for (const [square, color] of board.entries()) {
    if (color !== turn) {
      continue
    }
    const { file, rank } = toCoords(square)
    const targets = new Map<Square, { isCapture: boolean }>()

    const oneStep = fromCoords(file, rank + direction)
    if (oneStep && !board.has(oneStep)) {
      targets.set(oneStep, { isCapture: false })
      if (rank === startRank) {
        const twoStep = fromCoords(file, rank + direction * 2)
        if (twoStep && !board.has(twoStep)) {
          targets.set(twoStep, { isCapture: false })
        }
      }
    }

    for (const df of [-1, 1] as const) {
      const diag = fromCoords(file + df, rank + direction)
      if (diag && board.get(diag) === opponent) {
        targets.set(diag, { isCapture: true })
      }
    }

    if (targets.size > 0) {
      movesBySquare.set(square, targets)
    }
  }

  return movesBySquare
}

export function computePawnWarsDangerSquares(
  board: ReadonlyMap<Square, PieceColor>,
  attacker: PieceColor,
): Set<Square> {
  const attacked = new Set<Square>()
  const direction = attacker === 'w' ? 1 : -1

  for (const [square, color] of board.entries()) {
    if (color !== attacker) {
      continue
    }
    const { file, rank } = toCoords(square)
    for (const df of [-1, 1] as const) {
      const diag = fromCoords(file + df, rank + direction)
      if (diag) {
        attacked.add(diag)
      }
    }
  }

  return attacked
}

export function evaluatePawnWarsOutcome(
  board: ReadonlyMap<Square, PieceColor>,
  nextTurn: PieceColor,
): PawnWarsOutcome {
  for (const [square, color] of board.entries()) {
    const rank = Number(square[1])
    if (color === 'w' && rank === 8) {
      return { status: 'win', winner: 'w', reason: 'promotion' }
    }
    if (color === 'b' && rank === 1) {
      return { status: 'win', winner: 'b', reason: 'promotion' }
    }
  }

  const { whiteCount, blackCount } = countPawns(board)
  if (blackCount === 0) {
    return { status: 'win', winner: 'w', reason: 'elimination' }
  }
  if (whiteCount === 0) {
    return { status: 'win', winner: 'b', reason: 'elimination' }
  }

  const legalMoves = getPawnWarsLegalMoves(board, nextTurn)
  if (legalMoves.size === 0) {
    if (whiteCount > blackCount) {
      return { status: 'win', winner: 'w', reason: 'most_pawns' }
    }
    if (blackCount > whiteCount) {
      return { status: 'win', winner: 'b', reason: 'most_pawns' }
    }
    return { status: 'draw', reason: 'equal_pawns_stalemate' }
  }

  return { status: 'playing' }
}

export function applyPawnWarsMove(
  state: PawnWarsState,
  from: Square,
  to: Square,
): { state: PawnWarsState; isCapture: boolean } | null {
  if (state.outcome.status !== 'playing') {
    return null
  }
  const legalMoves = getPawnWarsLegalMoves(state.board, state.turn)
  const targetMeta = legalMoves.get(from)?.get(to)
  if (!targetMeta) {
    return null
  }

  const prevBoard = new Map(state.board)
  const nextBoard = new Map(state.board)
  const mover = nextBoard.get(from)
  if (!mover) {
    return null
  }
  nextBoard.delete(from)
  nextBoard.set(to, mover)

  const nextTurn: PieceColor = state.turn === 'w' ? 'b' : 'w'
  const { whiteCount, blackCount } = countPawns(nextBoard)
  const outcome = evaluatePawnWarsOutcome(nextBoard, nextTurn)

  const historyEntry: PawnWarsHistoryEntry = {
    board: prevBoard,
    turn: state.turn,
    lastMove: state.lastMove,
  }

  return {
    state: {
      board: nextBoard,
      turn: nextTurn,
      lastMove: { from, to },
      history: [...state.history, historyEntry],
      outcome,
      whiteCount,
      blackCount,
    },
    isCapture: targetMeta.isCapture,
  }
}

export function undoPawnWarsMove(state: PawnWarsState, plies: 1 | 2): PawnWarsState | null {
  if (state.history.length === 0) {
    return null
  }
  const stepsToUndo = Math.min(plies, state.history.length)
  const targetIndex = state.history.length - stepsToUndo
  const restored = state.history[targetIndex]
  const nextBoard = new Map(restored.board)
  const { whiteCount, blackCount } = countPawns(nextBoard)

  return {
    board: nextBoard,
    turn: restored.turn,
    lastMove: restored.lastMove,
    history: state.history.slice(0, targetIndex),
    outcome: evaluatePawnWarsOutcome(nextBoard, restored.turn),
    whiteCount,
    blackCount,
  }
}

export function choosePawnWarsAiMove(board: ReadonlyMap<Square, PieceColor>): PawnWarsMove | null {
  const legalBySquare = getPawnWarsLegalMoves(board, 'b')
  const allMoves: PawnWarsMove[] = []

  for (const [from, targets] of legalBySquare.entries()) {
    for (const [to, meta] of targets.entries()) {
      allMoves.push({ from, to, isCapture: meta.isCapture })
    }
  }

  if (allMoves.length === 0) {
    return null
  }

  const captures = allMoves.filter((move) => move.isCapture)
  if (captures.length > 0) {
    return captures[Math.floor(Math.random() * captures.length)]
  }

  const whiteAttacks = computePawnWarsDangerSquares(board, 'w')
  const safeMoves = allMoves.filter((move) => !whiteAttacks.has(move.to))
  const pool = safeMoves.length > 0 ? safeMoves : allMoves
  return pool[Math.floor(Math.random() * pool.length)]
}

export function buildPawnWarsBoardSquares(
  state: PawnWarsState,
  dangerAttacker: PieceColor,
): BoardSquareData[] {
  const dangerSquares = computePawnWarsDangerSquares(state.board, dangerAttacker)
  return ALL_SQUARES.map((square) => {
    const color = state.board.get(square)
    return {
      square,
      file: square[0],
      rank: Number(square[1]),
      isLight: isLightSquare(square),
      piece: color ? { type: 'p', color } : null,
      isDanger: dangerSquares.has(square),
    }
  })
}

export function pawnWarsReasonLabel(reason: PawnWarsWinReason): string {
  switch (reason) {
    case 'promotion':
      return 'Pawn Promoted!'
    case 'elimination':
      return 'All Enemy Pawns Captured!'
    case 'most_pawns':
      return 'Most Pawns Remaining!'
  }
}

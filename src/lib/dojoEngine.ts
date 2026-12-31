import type { Square } from 'chess.js'
import { FILES, RANKS, type BoardSquareData, type LastMove, type PieceType } from './chessEngine'
import type { DojoLevelId } from './progressStorage'

export type ObstacleKind = 'lava' | 'cobblestone'

export interface DojoObstacle {
  square: Square
  kind: ObstacleKind
}

export interface DojoLevelConfig {
  id: DojoLevelId
  title: string
  pieceLabel: string
  pieceType: PieceType
  startSquare: Square
  emeralds: readonly Square[]
  obstacles: readonly DojoObstacle[]
  enemies: readonly Square[]
  promotionSquare?: Square
  optimalMoves: number
  starThresholds: {
    three: number
    two: number
  }
  shortGoal: string
  tip: string
}

export interface DojoHistoryEntry {
  pieceSquare: Square
  pieceType: PieceType
  collectedEmerald: Square | null
  capturedEnemy: Square | null
  prevLastMove: LastMove | null
}

export type DojoStatus = 'playing' | 'awaiting_craft' | 'completed'

export interface DojoState {
  levelId: DojoLevelId
  pieceSquare: Square
  pieceType: PieceType
  remainingEmeralds: Set<Square>
  remainingEnemies: Set<Square>
  moves: number
  lastMove: LastMove | null
  history: DojoHistoryEntry[]
  status: DojoStatus
  stuckHint: string | null
  earnedStars: number
}

export interface DojoMoveResult {
  state: DojoState
  collectedEmerald: Square | null
  capturedEnemy: boolean
  completedNow: boolean
  awaitingCraftNow: boolean
  becameStuck: boolean
}

export const DOJO_LEVELS: readonly DojoLevelConfig[] = [
  {
    id: 1,
    title: 'Minecart Express',
    pieceLabel: 'Rook',
    pieceType: 'r',
    startSquare: 'a1',
    emeralds: ['a5', 'e5', 'e2', 'h2', 'h8'],
    obstacles: [],
    enemies: [],
    optimalMoves: 5,
    starThresholds: { three: 5, two: 7 },
    shortGoal: 'Ride straight lines to grab all 5 emeralds.',
    tip: 'Land directly on each emerald along a row or column!',
  },
  {
    id: 2,
    title: 'Enderman Glide',
    pieceLabel: 'Bishop',
    pieceType: 'b',
    startSquare: 'c1',
    emeralds: ['f4', 'c7', 'a5', 'e1'],
    obstacles: [],
    enemies: [],
    optimalMoves: 4,
    starThresholds: { three: 4, two: 6 },
    shortGoal: 'Glide on dark diagonals to grab all 4 emeralds.',
    tip: 'Bishops always stay on the same color squares.',
  },
  {
    id: 3,
    title: 'Spider Hop',
    pieceLabel: 'Knight',
    pieceType: 'n',
    startSquare: 'b1',
    emeralds: ['c3', 'e4', 'd6', 'f7'],
    obstacles: [
      { square: 'b2', kind: 'lava' },
      { square: 'c2', kind: 'cobblestone' },
      { square: 'd5', kind: 'lava' },
      { square: 'e5', kind: 'cobblestone' },
    ],
    enemies: [],
    optimalMoves: 4,
    starThresholds: { three: 4, two: 6 },
    shortGoal: 'Leap in L-shapes over lava & stone for 4 emeralds.',
    tip: 'Knights jump right over blocks, but cannot land on them.',
  },
  {
    id: 4,
    title: 'Villager March',
    pieceLabel: 'Pawn',
    pieceType: 'p',
    startSquare: 'e2',
    emeralds: ['d5', 'e7'],
    obstacles: [],
    enemies: ['d5', 'e7'],
    promotionSquare: 'e8',
    optimalMoves: 5,
    starThresholds: { three: 5, two: 6 },
    shortGoal: 'Capture both Zombies, grab their emeralds, and reach E8!',
    tip: 'Use a 2-step first move to earn 3 stars!',
  },
] as const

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
  // a1 (file 0, rank 1) is dark => sum 1 is odd (dark), even sum is light.
  return (file + rank) % 2 === 0
}

export function getDojoLevel(levelId: DojoLevelId): DojoLevelConfig {
  return DOJO_LEVELS[levelId - 1]
}

export function getObstacleMap(level: DojoLevelConfig): Map<Square, ObstacleKind> {
  const map = new Map<Square, ObstacleKind>()
  for (const obstacle of level.obstacles) {
    map.set(obstacle.square, obstacle.kind)
  }
  return map
}

export function evaluateDojoStars(level: DojoLevelConfig, moves: number): number {
  if (moves <= level.starThresholds.three) {
    return 3
  }
  if (moves <= level.starThresholds.two) {
    return 2
  }
  return 1
}

export function createDojoState(levelId: DojoLevelId): DojoState {
  const level = getDojoLevel(levelId)
  return {
    levelId,
    pieceSquare: level.startSquare,
    pieceType: level.pieceType,
    remainingEmeralds: new Set<Square>(level.emeralds),
    remainingEnemies: new Set<Square>(level.enemies),
    moves: 0,
    lastMove: null,
    history: [],
    status: 'playing',
    stuckHint: null,
    earnedStars: 0,
  }
}

function computeSlidingMoves(
  origin: Square,
  directions: readonly (readonly [number, number])[],
  obstacles: ReadonlyMap<Square, ObstacleKind>,
  emeralds: ReadonlySet<Square>,
  enemies: ReadonlySet<Square>,
): Map<Square, { isCapture: boolean }> {
  const result = new Map<Square, { isCapture: boolean }>()
  const { file, rank } = toCoords(origin)

  for (const [df, dr] of directions) {
    let f = file + df
    let r = rank + dr
    while (f >= 0 && f <= 7 && r >= 1 && r <= 8) {
      const sq = fromCoords(f, r)
      if (!sq || obstacles.has(sq)) {
        break
      }
      const isCapture = emeralds.has(sq) || enemies.has(sq)
      result.set(sq, { isCapture })
      // Dummy enemies block sliding rays after capture square; emeralds do not block rays.
      if (enemies.has(sq)) {
        break
      }
      f += df
      r += dr
    }
  }

  return result
}

export function getDojoLegalMoves(state: DojoState): Map<Square, { isCapture: boolean }> {
  if (state.status !== 'playing') {
    return new Map<Square, { isCapture: boolean }>()
  }

  const level = getDojoLevel(state.levelId)
  const obstacles = getObstacleMap(level)
  const { pieceSquare, pieceType, remainingEmeralds, remainingEnemies } = state

  if (pieceType === 'r') {
    return computeSlidingMoves(
      pieceSquare,
      [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ],
      obstacles,
      remainingEmeralds,
      remainingEnemies,
    )
  }

  if (pieceType === 'b') {
    return computeSlidingMoves(
      pieceSquare,
      [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ],
      obstacles,
      remainingEmeralds,
      remainingEnemies,
    )
  }

  if (pieceType === 'n') {
    const result = new Map<Square, { isCapture: boolean }>()
    const { file, rank } = toCoords(pieceSquare)
    const offsets: readonly (readonly [number, number])[] = [
      [1, 2],
      [2, 1],
      [2, -1],
      [1, -2],
      [-1, -2],
      [-2, -1],
      [-2, 1],
      [-1, 2],
    ]
    for (const [df, dr] of offsets) {
      const target = fromCoords(file + df, rank + dr)
      if (!target || obstacles.has(target)) {
        continue
      }
      result.set(target, { isCapture: remainingEmeralds.has(target) || remainingEnemies.has(target) })
    }
    return result
  }

  if (pieceType === 'p') {
    const result = new Map<Square, { isCapture: boolean }>()
    const { file, rank } = toCoords(pieceSquare)
    const oneStep = fromCoords(file, rank + 1)
    if (oneStep && !obstacles.has(oneStep) && !remainingEnemies.has(oneStep)) {
      result.set(oneStep, { isCapture: remainingEmeralds.has(oneStep) })
      if (rank === 2) {
        const twoStep = fromCoords(file, rank + 2)
        if (twoStep && !obstacles.has(twoStep) && !remainingEnemies.has(twoStep)) {
          result.set(twoStep, { isCapture: remainingEmeralds.has(twoStep) })
        }
      }
    }

    for (const df of [-1, 1] as const) {
      const diag = fromCoords(file + df, rank + 1)
      if (diag && !obstacles.has(diag) && remainingEnemies.has(diag)) {
        result.set(diag, { isCapture: true })
      }
    }
    return result
  }

  return new Map<Square, { isCapture: boolean }>()
}

export function applyDojoMove(state: DojoState, to: Square): DojoMoveResult | null {
  if (state.status !== 'playing') {
    return null
  }
  const legalMoves = getDojoLegalMoves(state)
  if (!legalMoves.has(to)) {
    return null
  }

  const level = getDojoLevel(state.levelId)
  const from = state.pieceSquare
  const nextEmeralds = new Set(state.remainingEmeralds)
  const nextEnemies = new Set(state.remainingEnemies)

  let collectedEmerald: Square | null = null
  if (nextEmeralds.has(to)) {
    nextEmeralds.delete(to)
    collectedEmerald = to
  }

  let capturedEnemy = false
  if (nextEnemies.has(to)) {
    nextEnemies.delete(to)
    capturedEnemy = true
  }

  const historyEntry: DojoHistoryEntry = {
    pieceSquare: from,
    pieceType: state.pieceType,
    collectedEmerald,
    capturedEnemy: capturedEnemy ? to : null,
    prevLastMove: state.lastMove,
  }

  const nextMoves = state.moves + 1
  let nextStatus: DojoStatus = 'playing'
  let earnedStars = 0
  let stuckHint: string | null = null
  let completedNow = false
  let awaitingCraftNow = false
  let becameStuck = false

  const baseNextState: DojoState = {
    levelId: state.levelId,
    pieceSquare: to,
    pieceType: state.pieceType,
    remainingEmeralds: nextEmeralds,
    remainingEnemies: nextEnemies,
    moves: nextMoves,
    lastMove: { from, to },
    history: [...state.history, historyEntry],
    status: 'playing',
    stuckHint: null,
    earnedStars: 0,
  }

  if (level.promotionSquare) {
    if (to === level.promotionSquare && nextEmeralds.size === 0) {
      nextStatus = 'awaiting_craft'
      awaitingCraftNow = true
    } else if (getDojoLegalMoves(baseNextState).size === 0) {
      becameStuck = true
      if (to[1] === '8') {
        stuckHint =
          'Almost! You reached the top row, but missed the emerald on E7. Tap Time-Turn to step back to D6 and capture diagonally!'
      } else if (nextEnemies.has('d5')) {
        stuckHint =
          "Blocked! Pawns can't push straight through a Zombie. Tap Time-Turn to go back to E4 and capture diagonally on D5!"
      } else {
        stuckHint = 'Your Villager is stuck! Tap Time-Turn to undo or Restart to try again.'
      }
    }
  } else if (nextEmeralds.size === 0) {
    nextStatus = 'completed'
    earnedStars = evaluateDojoStars(level, nextMoves)
    completedNow = true
  }

  return {
    state: {
      levelId: baseNextState.levelId,
      pieceSquare: baseNextState.pieceSquare,
      pieceType: baseNextState.pieceType,
      remainingEmeralds: baseNextState.remainingEmeralds,
      remainingEnemies: baseNextState.remainingEnemies,
      moves: baseNextState.moves,
      lastMove: baseNextState.lastMove,
      history: baseNextState.history,
      status: nextStatus,
      stuckHint,
      earnedStars,
    },
    collectedEmerald,
    capturedEnemy,
    completedNow,
    awaitingCraftNow,
    becameStuck,
  }
}

export function craftDiamondQueen(state: DojoState): DojoState {
  if (state.status !== 'awaiting_craft') {
    return state
  }
  const level = getDojoLevel(state.levelId)
  return {
    levelId: state.levelId,
    pieceSquare: state.pieceSquare,
    pieceType: 'q',
    remainingEmeralds: new Set(state.remainingEmeralds),
    remainingEnemies: new Set(state.remainingEnemies),
    moves: state.moves,
    lastMove: state.lastMove,
    history: state.history,
    status: 'completed',
    stuckHint: null,
    earnedStars: evaluateDojoStars(level, state.moves),
  }
}

export function undoDojoMove(state: DojoState): DojoState | null {
  if (state.history.length === 0) {
    return null
  }
  const prevHistory = state.history.slice(0, -1)
  const entry = state.history[state.history.length - 1]
  const nextEmeralds = new Set(state.remainingEmeralds)
  const nextEnemies = new Set(state.remainingEnemies)

  if (entry.collectedEmerald) {
    nextEmeralds.add(entry.collectedEmerald)
  }
  if (entry.capturedEnemy) {
    nextEnemies.add(entry.capturedEnemy)
  }

  return {
    levelId: state.levelId,
    pieceSquare: entry.pieceSquare,
    pieceType: entry.pieceType,
    remainingEmeralds: nextEmeralds,
    remainingEnemies: nextEnemies,
    moves: Math.max(0, state.moves - 1),
    lastMove: entry.prevLastMove,
    history: prevHistory,
    status: 'playing',
    stuckHint: null,
    earnedStars: 0,
  }
}

export function buildDojoBoardSquares(state: DojoState): BoardSquareData[] {
  return ALL_SQUARES.map((square) => {
    let piece: BoardSquareData['piece'] = null
    if (square === state.pieceSquare) {
      piece = { type: state.pieceType, color: 'w' }
    } else if (state.remainingEnemies.has(square)) {
      piece = { type: 'p', color: 'b' }
    }
    return {
      square,
      file: square[0],
      rank: Number(square[1]),
      isLight: isLightSquare(square),
      piece,
      isDanger: false,
    }
  })
}

import type { Square } from 'chess.js'
import { FILES, RANKS, type BoardSquareData, type LastMove, type PieceType } from './chessEngine'
import type { DojoLevelId } from './progressStorage'

export type ObstacleKind = 'lava' | 'cobblestone'

export interface DojoObstacle {
  square: Square
  kind: ObstacleKind
}

export interface DojoGuardian {
  square: Square
  pieceType: 'r' | 'b' | 'q' | 'n' | 'p'
}

export type DojoStuckReason =
  | 'missed_e7'
  | 'blocked_d5'
  | 'generic_stuck'
  | 'portal_needs_emeralds'

export type DojoHintKind =
  | 'collect_emerald'
  | 'capture_zombie'
  | 'reach_promotion'
  | 'reach_portal'
  | 'move_closer'
  | 'need_undo'

export interface DojoHint {
  targetSquare: Square | null
  kind: DojoHintKind
}

export interface DojoLevelConfig {
  id: DojoLevelId
  pieceType: PieceType
  startSquare: Square
  emeralds: readonly Square[]
  obstacles: readonly DojoObstacle[]
  enemies: readonly Square[]
  guardians: readonly DojoGuardian[]
  promotionSquare?: Square
  goalSquare?: Square
  autoDangerVision?: boolean
  optimalMoves: number
  starThresholds: {
    three: number
    two: number
  }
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
  stuckReason: DojoStuckReason | null
  earnedStars: number
}

export interface DojoMoveResult {
  state: DojoState
  collectedEmerald: Square | null
  capturedEnemy: boolean
  completedNow: boolean
  awaitingCraftNow: boolean
  becameStuck: boolean
  needsEmeraldsForPortal: boolean
}

export const DOJO_LEVELS: readonly DojoLevelConfig[] = [
  {
    id: 1,
    pieceType: 'r',
    startSquare: 'a1',
    emeralds: ['a5', 'e5', 'e2', 'h2', 'h8'],
    obstacles: [],
    enemies: [],
    guardians: [],
    optimalMoves: 5,
    starThresholds: { three: 5, two: 7 },
  },
  {
    id: 2,
    pieceType: 'b',
    startSquare: 'c1',
    emeralds: ['f4', 'c7', 'a5', 'e1'],
    obstacles: [],
    enemies: [],
    guardians: [],
    optimalMoves: 4,
    starThresholds: { three: 4, two: 6 },
  },
  {
    id: 3,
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
    guardians: [],
    optimalMoves: 4,
    starThresholds: { three: 4, two: 6 },
  },
  {
    id: 4,
    pieceType: 'p',
    startSquare: 'e2',
    emeralds: ['d5', 'e7'],
    obstacles: [],
    enemies: ['d5', 'e7'],
    guardians: [],
    promotionSquare: 'e8',
    optimalMoves: 5,
    starThresholds: { three: 5, two: 6 },
  },
  {
    id: 5,
    pieceType: 'q',
    startSquare: 'd1',
    emeralds: ['h5', 'b5', 'e8', 'a4', 'f4'],
    obstacles: [
      { square: 'd2', kind: 'lava' },
      { square: 'b3', kind: 'cobblestone' },
      { square: 'g3', kind: 'cobblestone' },
      { square: 'f6', kind: 'lava' },
    ],
    enemies: [],
    guardians: [],
    optimalMoves: 5,
    starThresholds: { three: 5, two: 7 },
  },
  {
    id: 6,
    pieceType: 'k',
    startSquare: 'c2',
    emeralds: ['d3', 'e6'],
    obstacles: [
      { square: 'd6', kind: 'cobblestone' },
      { square: 'c4', kind: 'lava' },
      { square: 'd4', kind: 'lava' },
      { square: 'e3', kind: 'lava' },
      { square: 'f5', kind: 'lava' },
      { square: 'b5', kind: 'lava' },
    ],
    enemies: [],
    guardians: [
      { square: 'a6', pieceType: 'r' },
      { square: 'h2', pieceType: 'b' },
    ],
    goalSquare: 'g7',
    autoDangerVision: true,
    optimalMoves: 6,
    starThresholds: { three: 6, two: 8 },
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

const ROOK_DIRS: readonly (readonly [number, number])[] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]

const BISHOP_DIRS: readonly (readonly [number, number])[] = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
]

const QUEEN_DIRS: readonly (readonly [number, number])[] = [...ROOK_DIRS, ...BISHOP_DIRS]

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
  // a1 (file 0, rank 1) is dark => odd sum is dark, even sum is light.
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

export function getGuardianSquareSet(level: DojoLevelConfig): Set<Square> {
  const set = new Set<Square>()
  for (const guardian of level.guardians) {
    set.add(guardian.square)
  }
  return set
}

/**
 * Computes squares attacked by Level 6 (or any future level) stationary enemy guardians.
 * Sliding rays stop at obstacles (e.g. cobblestone shields!) and other guardian pieces.
 */
export function computeDojoDangerSquares(level: DojoLevelConfig): Set<Square> {
  const attacked = new Set<Square>()
  if (level.guardians.length === 0) {
    return attacked
  }

  const obstacles = getObstacleMap(level)
  const guardianSquares = getGuardianSquareSet(level)

  for (const guardian of level.guardians) {
    const { file, rank } = toCoords(guardian.square)
    const addRay = (dirs: readonly (readonly [number, number])[]) => {
      for (const [df, dr] of dirs) {
        let f = file + df
        let r = rank + dr
        while (f >= 0 && f <= 7 && r >= 1 && r <= 8) {
          const sq = fromCoords(f, r)
          if (!sq || obstacles.has(sq) || guardianSquares.has(sq)) {
            break
          }
          attacked.add(sq)
          f += df
          r += dr
        }
      }
    }

    if (guardian.pieceType === 'r') {
      addRay(ROOK_DIRS)
    } else if (guardian.pieceType === 'b') {
      addRay(BISHOP_DIRS)
    } else if (guardian.pieceType === 'q') {
      addRay(QUEEN_DIRS)
    } else if (guardian.pieceType === 'n') {
      for (const [df, dr] of KNIGHT_OFFSETS) {
        const sq = fromCoords(file + df, rank + dr)
        if (sq && !obstacles.has(sq)) {
          attacked.add(sq)
        }
      }
    } else if (guardian.pieceType === 'p') {
      for (const df of [-1, 1] as const) {
        const sq = fromCoords(file + df, rank - 1)
        if (sq && !obstacles.has(sq)) {
          attacked.add(sq)
        }
      }
    }
  }

  return attacked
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
    stuckReason: null,
    earnedStars: 0,
  }
}

function computeSlidingMoves(
  origin: Square,
  directions: readonly (readonly [number, number])[],
  obstacles: ReadonlyMap<Square, ObstacleKind>,
  guardianSquares: ReadonlySet<Square>,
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
      if (!sq || obstacles.has(sq) || guardianSquares.has(sq)) {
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
  const guardianSquares = getGuardianSquareSet(level)
  const { pieceSquare, pieceType, remainingEmeralds, remainingEnemies } = state

  if (pieceType === 'r') {
    return computeSlidingMoves(
      pieceSquare,
      ROOK_DIRS,
      obstacles,
      guardianSquares,
      remainingEmeralds,
      remainingEnemies,
    )
  }

  if (pieceType === 'b') {
    return computeSlidingMoves(
      pieceSquare,
      BISHOP_DIRS,
      obstacles,
      guardianSquares,
      remainingEmeralds,
      remainingEnemies,
    )
  }

  if (pieceType === 'q') {
    return computeSlidingMoves(
      pieceSquare,
      QUEEN_DIRS,
      obstacles,
      guardianSquares,
      remainingEmeralds,
      remainingEnemies,
    )
  }

  if (pieceType === 'n') {
    const result = new Map<Square, { isCapture: boolean }>()
    const { file, rank } = toCoords(pieceSquare)
    for (const [df, dr] of KNIGHT_OFFSETS) {
      const target = fromCoords(file + df, rank + dr)
      if (!target || obstacles.has(target) || guardianSquares.has(target)) {
        continue
      }
      result.set(target, {
        isCapture: remainingEmeralds.has(target) || remainingEnemies.has(target),
      })
    }
    return result
  }

  if (pieceType === 'k') {
    const result = new Map<Square, { isCapture: boolean }>()
    const dangerSquares = computeDojoDangerSquares(level)
    const { file, rank } = toCoords(pieceSquare)
    for (const [df, dr] of QUEEN_DIRS) {
      const target = fromCoords(file + df, rank + dr)
      if (
        !target ||
        obstacles.has(target) ||
        guardianSquares.has(target) ||
        dangerSquares.has(target)
      ) {
        continue
      }
      result.set(target, {
        isCapture: remainingEmeralds.has(target) || remainingEnemies.has(target),
      })
    }
    return result
  }

  if (pieceType === 'p') {
    const result = new Map<Square, { isCapture: boolean }>()
    const { file, rank } = toCoords(pieceSquare)
    const oneStep = fromCoords(file, rank + 1)
    if (
      oneStep &&
      !obstacles.has(oneStep) &&
      !guardianSquares.has(oneStep) &&
      !remainingEnemies.has(oneStep)
    ) {
      result.set(oneStep, { isCapture: remainingEmeralds.has(oneStep) })
      if (rank === 2) {
        const twoStep = fromCoords(file, rank + 2)
        if (
          twoStep &&
          !obstacles.has(twoStep) &&
          !guardianSquares.has(twoStep) &&
          !remainingEnemies.has(twoStep)
        ) {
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
  let stuckReason: DojoStuckReason | null = null
  let completedNow = false
  let awaitingCraftNow = false
  let becameStuck = false
  let needsEmeraldsForPortal = false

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
    stuckReason: null,
    earnedStars: 0,
  }

  if (level.promotionSquare) {
    if (to === level.promotionSquare && nextEmeralds.size === 0) {
      nextStatus = 'awaiting_craft'
      awaitingCraftNow = true
    } else if (getDojoLegalMoves(baseNextState).size === 0) {
      becameStuck = true
      if (to[1] === '8') {
        stuckReason = 'missed_e7'
      } else if (nextEnemies.has('d5')) {
        stuckReason = 'blocked_d5'
      } else {
        stuckReason = 'generic_stuck'
      }
    }
  } else if (level.goalSquare) {
    if (to === level.goalSquare && nextEmeralds.size === 0) {
      nextStatus = 'completed'
      earnedStars = evaluateDojoStars(level, nextMoves)
      completedNow = true
    } else if (to === level.goalSquare && nextEmeralds.size > 0) {
      stuckReason = 'portal_needs_emeralds'
      needsEmeraldsForPortal = true
    } else if (getDojoLegalMoves(baseNextState).size === 0) {
      becameStuck = true
      stuckReason = 'generic_stuck'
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
      stuckReason,
      earnedStars,
    },
    collectedEmerald,
    capturedEnemy,
    completedNow,
    awaitingCraftNow,
    becameStuck,
    needsEmeraldsForPortal,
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
    stuckReason: null,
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
    stuckReason: null,
    earnedStars: 0,
  }
}

export function buildDojoBoardSquares(state: DojoState): BoardSquareData[] {
  const level = getDojoLevel(state.levelId)
  const dangerSquares = computeDojoDangerSquares(level)
  const guardianBySquare = new Map<Square, DojoGuardian['pieceType']>()
  for (const guardian of level.guardians) {
    guardianBySquare.set(guardian.square, guardian.pieceType)
  }

  return ALL_SQUARES.map((square) => {
    let piece: BoardSquareData['piece'] = null
    if (square === state.pieceSquare) {
      piece = { type: state.pieceType, color: 'w' }
    } else if (state.remainingEnemies.has(square)) {
      piece = { type: 'p', color: 'b' }
    } else {
      const guardianType = guardianBySquare.get(square)
      if (guardianType) {
        piece = { type: guardianType, color: 'b' }
      }
    }
    return {
      square,
      file: square[0],
      rank: Number(square[1]),
      isLight: isLightSquare(square),
      piece,
      isDanger: dangerSquares.has(square),
    }
  })
}

/**
 * BFS optimal-path solver powering Piece Dojo's smart Hint button.
 * Searches over (pieceSquare, remainingEmeraldBitmask, remainingEnemyBitmask)
 * and returns the first step along the shortest path to completion.
 */
export function getDojoHint(state: DojoState): DojoHint | null {
  if (state.status !== 'playing') {
    return null
  }
  const level = getDojoLevel(state.levelId)
  const emeraldList = level.emeralds
  const enemyList = level.enemies

  const encodeSet = (items: readonly Square[], active: ReadonlySet<Square>): number => {
    let mask = 0
    for (let i = 0; i < items.length; i += 1) {
      if (active.has(items[i])) {
        mask |= 1 << i
      }
    }
    return mask
  }

  const decodeSet = (items: readonly Square[], mask: number): Set<Square> => {
    const out = new Set<Square>()
    for (let i = 0; i < items.length; i += 1) {
      if ((mask & (1 << i)) !== 0) {
        out.add(items[i])
      }
    }
    return out
  }

  const isGoal = (sq: Square, eMask: number): boolean => {
    if (eMask !== 0) {
      return false
    }
    if (level.promotionSquare) {
      return sq === level.promotionSquare
    }
    if (level.goalSquare) {
      return sq === level.goalSquare
    }
    return true
  }

  interface BfsNode {
    sq: Square
    eMask: number
    nMask: number
    firstMove: Square | null
  }

  const startEMask = encodeSet(emeraldList, state.remainingEmeralds)
  const startNMask = encodeSet(enemyList, state.remainingEnemies)

  if (isGoal(state.pieceSquare, startEMask)) {
    return null
  }

  const keyOf = (sq: Square, eMask: number, nMask: number) => `${sq}:${eMask}:${nMask}`
  const visited = new Set<string>([keyOf(state.pieceSquare, startEMask, startNMask)])
  const queue: BfsNode[] = [
    { sq: state.pieceSquare, eMask: startEMask, nMask: startNMask, firstMove: null },
  ]

  let head = 0
  while (head < queue.length) {
    const node = queue[head]
    head += 1

    const simState: DojoState = {
      levelId: state.levelId,
      pieceSquare: node.sq,
      pieceType: state.pieceType,
      remainingEmeralds: decodeSet(emeraldList, node.eMask),
      remainingEnemies: decodeSet(enemyList, node.nMask),
      moves: 0,
      lastMove: null,
      history: [],
      status: 'playing',
      stuckReason: null,
      earnedStars: 0,
    }

    const moves = getDojoLegalMoves(simState)
    for (const target of moves.keys()) {
      let nextEMask = node.eMask
      const eIdx = emeraldList.indexOf(target)
      if (eIdx >= 0) {
        nextEMask &= ~(1 << eIdx)
      }

      let nextNMask = node.nMask
      const nIdx = enemyList.indexOf(target)
      if (nIdx >= 0) {
        nextNMask &= ~(1 << nIdx)
      }

      const firstMove = node.firstMove ?? target

      if (isGoal(target, nextEMask)) {
        if (state.remainingEnemies.has(firstMove)) {
          return { targetSquare: firstMove, kind: 'capture_zombie' }
        }
        if (state.remainingEmeralds.has(firstMove)) {
          return { targetSquare: firstMove, kind: 'collect_emerald' }
        }
        if (level.promotionSquare === firstMove && state.remainingEmeralds.size === 0) {
          return { targetSquare: firstMove, kind: 'reach_promotion' }
        }
        if (level.goalSquare === firstMove && state.remainingEmeralds.size === 0) {
          return { targetSquare: firstMove, kind: 'reach_portal' }
        }
        return { targetSquare: firstMove, kind: 'move_closer' }
      }

      const nextKey = keyOf(target, nextEMask, nextNMask)
      if (!visited.has(nextKey)) {
        visited.add(nextKey)
        queue.push({ sq: target, eMask: nextEMask, nMask: nextNMask, firstMove })
      }
    }
  }

  return { targetSquare: null, kind: 'need_undo' }
}

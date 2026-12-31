export type DojoLevelId = 1 | 2 | 3 | 4

export interface DojoLevelProgress {
  completed: boolean
  stars: number
  bestMoves: number | null
  emeraldsCollected: boolean
}

export interface CraftChessDojoProgress {
  unlockedLevel: DojoLevelId
  levels: Record<DojoLevelId, DojoLevelProgress>
  dojoEmeralds: number
  pawnWarsWins: number
  pawnWarsEmeralds: number
  totalEmeralds: number
}

export const DOJO_PROGRESS_STORAGE_KEY = 'craftchess_dojo_progress'
export const PAWN_WARS_WIN_EMERALDS = 3

const DOJO_LEVEL_IDS: readonly DojoLevelId[] = [1, 2, 3, 4] as const

export const DOJO_LEVEL_EMERALD_COUNTS: Record<DojoLevelId, number> = {
  1: 5,
  2: 4,
  3: 4,
  4: 2,
}

function createEmptyLevelProgress(): DojoLevelProgress {
  return {
    completed: false,
    stars: 0,
    bestMoves: null,
    emeraldsCollected: false,
  }
}

export function createDefaultProgress(): CraftChessDojoProgress {
  return {
    unlockedLevel: 1,
    levels: {
      1: createEmptyLevelProgress(),
      2: createEmptyLevelProgress(),
      3: createEmptyLevelProgress(),
      4: createEmptyLevelProgress(),
    },
    dojoEmeralds: 0,
    pawnWarsWins: 0,
    pawnWarsEmeralds: 0,
    totalEmeralds: 0,
  }
}

function clampDojoLevel(value: unknown): DojoLevelId {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return 1
  }
  const rounded = Math.trunc(value)
  if (rounded <= 1) return 1
  if (rounded === 2) return 2
  if (rounded === 3) return 3
  return 4
}

function sanitizeLevelProgress(raw: unknown): DojoLevelProgress {
  if (!raw || typeof raw !== 'object') {
    return createEmptyLevelProgress()
  }
  const record = raw as Record<string, unknown>
  const completed = record.completed === true
  const rawStars = typeof record.stars === 'number' && Number.isFinite(record.stars) ? Math.trunc(record.stars) : 0
  const stars = Math.min(3, Math.max(0, rawStars))
  const rawBest = record.bestMoves
  const bestMoves =
    typeof rawBest === 'number' && Number.isFinite(rawBest) && rawBest > 0 ? Math.trunc(rawBest) : null
  const emeraldsCollected = record.emeraldsCollected === true

  return {
    completed,
    stars,
    bestMoves,
    emeraldsCollected,
  }
}

function recomputeTotals(
  levels: Record<DojoLevelId, DojoLevelProgress>,
  pawnWarsWins: number,
): { dojoEmeralds: number; pawnWarsEmeralds: number; totalEmeralds: number } {
  let dojoEmeralds = 0
  for (const id of DOJO_LEVEL_IDS) {
    if (levels[id].emeraldsCollected) {
      dojoEmeralds += DOJO_LEVEL_EMERALD_COUNTS[id]
    }
  }
  const safeWins = Math.max(0, Math.trunc(pawnWarsWins))
  const pawnWarsEmeralds = safeWins * PAWN_WARS_WIN_EMERALDS
  return {
    dojoEmeralds,
    pawnWarsEmeralds,
    totalEmeralds: dojoEmeralds + pawnWarsEmeralds,
  }
}

export function sanitizeProgress(raw: unknown): CraftChessDojoProgress {
  if (!raw || typeof raw !== 'object') {
    return createDefaultProgress()
  }
  const data = raw as Record<string, unknown>
  const rawLevels =
    data.levels && typeof data.levels === 'object' ? (data.levels as Record<string, unknown>) : {}

  const levels: Record<DojoLevelId, DojoLevelProgress> = {
    1: sanitizeLevelProgress(rawLevels['1'] ?? rawLevels[1]),
    2: sanitizeLevelProgress(rawLevels['2'] ?? rawLevels[2]),
    3: sanitizeLevelProgress(rawLevels['3'] ?? rawLevels[3]),
    4: sanitizeLevelProgress(rawLevels['4'] ?? rawLevels[4]),
  }

  let derivedUnlock: DojoLevelId = clampDojoLevel(data.unlockedLevel)
  for (const id of DOJO_LEVEL_IDS) {
    if (levels[id].completed && id < 4) {
      const nextId = (id + 1) as DojoLevelId
      if (nextId > derivedUnlock) {
        derivedUnlock = nextId
      }
    }
  }

  const rawWins =
    typeof data.pawnWarsWins === 'number' && Number.isFinite(data.pawnWarsWins)
      ? Math.max(0, Math.trunc(data.pawnWarsWins))
      : 0

  const totals = recomputeTotals(levels, rawWins)

  return {
    unlockedLevel: derivedUnlock,
    levels,
    dojoEmeralds: totals.dojoEmeralds,
    pawnWarsWins: rawWins,
    pawnWarsEmeralds: totals.pawnWarsEmeralds,
    totalEmeralds: totals.totalEmeralds,
  }
}

export function loadDojoProgress(): CraftChessDojoProgress {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createDefaultProgress()
  }
  try {
    const raw = window.localStorage.getItem(DOJO_PROGRESS_STORAGE_KEY)
    if (!raw) {
      return createDefaultProgress()
    }
    return sanitizeProgress(JSON.parse(raw))
  } catch {
    return createDefaultProgress()
  }
}

export function saveDojoProgress(progress: CraftChessDojoProgress): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return
  }
  try {
    window.localStorage.setItem(DOJO_PROGRESS_STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // Ignore storage quota or private-mode errors so gameplay continues seamlessly.
  }
}

export interface DojoCompletionResult {
  next: CraftChessDojoProgress
  newlyEarnedEmeralds: number
  unlockedNewLevel: DojoLevelId | null
  isNewBest: boolean
}

export function recordDojoLevelCompletion(
  prev: CraftChessDojoProgress,
  levelId: DojoLevelId,
  moves: number,
  stars: number,
  levelEmeraldCount: number,
): DojoCompletionResult {
  const prevLevel = prev.levels[levelId]
  const clampedStars = Math.min(3, Math.max(1, Math.trunc(stars)))
  const safeMoves = Math.max(1, Math.trunc(moves))
  const isNewBest = prevLevel.bestMoves === null || safeMoves < prevLevel.bestMoves
  const newlyEarnedEmeralds = prevLevel.emeraldsCollected ? 0 : Math.max(0, levelEmeraldCount)

  const updatedLevel: DojoLevelProgress = {
    completed: true,
    stars: Math.max(prevLevel.stars, clampedStars),
    bestMoves: prevLevel.bestMoves === null ? safeMoves : Math.min(prevLevel.bestMoves, safeMoves),
    emeraldsCollected: true,
  }

  const levels: Record<DojoLevelId, DojoLevelProgress> = {
    1: levelId === 1 ? updatedLevel : prev.levels[1],
    2: levelId === 2 ? updatedLevel : prev.levels[2],
    3: levelId === 3 ? updatedLevel : prev.levels[3],
    4: levelId === 4 ? updatedLevel : prev.levels[4],
  }

  const candidateUnlock = Math.min(4, Math.max(prev.unlockedLevel, levelId + 1)) as DojoLevelId
  const unlockedNewLevel = candidateUnlock > prev.unlockedLevel ? candidateUnlock : null

  const totals = recomputeTotals(levels, prev.pawnWarsWins)

  return {
    next: {
      unlockedLevel: candidateUnlock,
      levels,
      dojoEmeralds: totals.dojoEmeralds,
      pawnWarsWins: prev.pawnWarsWins,
      pawnWarsEmeralds: totals.pawnWarsEmeralds,
      totalEmeralds: totals.totalEmeralds,
    },
    newlyEarnedEmeralds,
    unlockedNewLevel,
    isNewBest,
  }
}

export function recordPawnWarsBotWin(prev: CraftChessDojoProgress): {
  next: CraftChessDojoProgress
  earnedEmeralds: number
} {
  const pawnWarsWins = prev.pawnWarsWins + 1
  const totals = recomputeTotals(prev.levels, pawnWarsWins)
  return {
    next: {
      unlockedLevel: prev.unlockedLevel,
      levels: prev.levels,
      dojoEmeralds: totals.dojoEmeralds,
      pawnWarsWins,
      pawnWarsEmeralds: totals.pawnWarsEmeralds,
      totalEmeralds: totals.totalEmeralds,
    },
    earnedEmeralds: PAWN_WARS_WIN_EMERALDS,
  }
}

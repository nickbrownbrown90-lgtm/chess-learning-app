export type DojoLevelId = 1 | 2 | 3 | 4 | 5 | 6

export type BotTierId = 'tier1' | 'tier2' | 'tier3' | 'tier4'

export const BOT_TIER_IDS: readonly BotTierId[] = ['tier1', 'tier2', 'tier3', 'tier4'] as const

export interface DojoLevelProgress {
  completed: boolean
  stars: number
  bestMoves: number | null
  emeraldsCollected: boolean
}

export interface CraftChessDojoProgress {
  unlockedLevel: DojoLevelId
  unlockAllDojo: boolean
  levels: Record<DojoLevelId, DojoLevelProgress>
  dojoEmeralds: number
  pawnWarsWins: number
  pawnWarsEmeralds: number
  botWins: Record<BotTierId, number>
  botEmeralds: number
  badges: BotTierId[]
  totalEmeralds: number
}

export const DOJO_PROGRESS_STORAGE_KEY = 'craftchess_dojo_progress'
export const PAWN_WARS_WIN_EMERALDS = 3

export const BOT_WIN_EMERALDS: Record<BotTierId, number> = {
  tier1: 3,
  tier2: 4,
  tier3: 5,
  tier4: 8,
}

export const DOJO_LEVEL_IDS: readonly DojoLevelId[] = [1, 2, 3, 4, 5, 6] as const

export const DOJO_LEVEL_EMERALD_COUNTS: Record<DojoLevelId, number> = {
  1: 5,
  2: 4,
  3: 4,
  4: 2,
  5: 5,
  6: 2,
}

export const TOTAL_DOJO_EMERALDS = 22

function createEmptyLevelProgress(): DojoLevelProgress {
  return {
    completed: false,
    stars: 0,
    bestMoves: null,
    emeraldsCollected: false,
  }
}

function createEmptyBotWins(): Record<BotTierId, number> {
  return {
    tier1: 0,
    tier2: 0,
    tier3: 0,
    tier4: 0,
  }
}

export function createDefaultProgress(): CraftChessDojoProgress {
  return {
    unlockedLevel: 1,
    unlockAllDojo: false,
    levels: {
      1: createEmptyLevelProgress(),
      2: createEmptyLevelProgress(),
      3: createEmptyLevelProgress(),
      4: createEmptyLevelProgress(),
      5: createEmptyLevelProgress(),
      6: createEmptyLevelProgress(),
    },
    dojoEmeralds: 0,
    pawnWarsWins: 0,
    pawnWarsEmeralds: 0,
    botWins: createEmptyBotWins(),
    botEmeralds: 0,
    badges: [],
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
  if (rounded === 4) return 4
  if (rounded === 5) return 5
  return 6
}

function sanitizeLevelProgress(raw: unknown): DojoLevelProgress {
  if (!raw || typeof raw !== 'object') {
    return createEmptyLevelProgress()
  }
  const record = raw as Record<string, unknown>
  const completed = record.completed === true
  const rawStars =
    typeof record.stars === 'number' && Number.isFinite(record.stars) ? Math.trunc(record.stars) : 0
  const stars = Math.min(3, Math.max(0, rawStars))
  const rawBest = record.bestMoves
  const bestMoves =
    typeof rawBest === 'number' && Number.isFinite(rawBest) && rawBest > 0
      ? Math.trunc(rawBest)
      : null
  const emeraldsCollected = record.emeraldsCollected === true

  return {
    completed,
    stars,
    bestMoves,
    emeraldsCollected,
  }
}

function sanitizeBotWins(raw: unknown): Record<BotTierId, number> {
  const wins = createEmptyBotWins()
  if (!raw || typeof raw !== 'object') {
    return wins
  }
  const record = raw as Record<string, unknown>
  for (const tier of BOT_TIER_IDS) {
    const val = record[tier]
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
      wins[tier] = Math.trunc(val)
    }
  }
  return wins
}

function sanitizeBadges(raw: unknown, botWins: Record<BotTierId, number>): BotTierId[] {
  const set = new Set<BotTierId>()
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (item === 'tier1' || item === 'tier2' || item === 'tier3' || item === 'tier4') {
        set.add(item)
      }
    }
  }
  for (const tier of BOT_TIER_IDS) {
    if (botWins[tier] > 0) {
      set.add(tier)
    }
  }
  return BOT_TIER_IDS.filter((tier) => set.has(tier))
}

function recomputeTotals(
  levels: Record<DojoLevelId, DojoLevelProgress>,
  pawnWarsWins: number,
  botWins: Record<BotTierId, number>,
): {
  dojoEmeralds: number
  pawnWarsEmeralds: number
  botEmeralds: number
  totalEmeralds: number
} {
  let dojoEmeralds = 0
  for (const id of DOJO_LEVEL_IDS) {
    if (levels[id].emeraldsCollected) {
      dojoEmeralds += DOJO_LEVEL_EMERALD_COUNTS[id]
    }
  }
  const safeWins = Math.max(0, Math.trunc(pawnWarsWins))
  const pawnWarsEmeralds = safeWins * PAWN_WARS_WIN_EMERALDS

  let botEmeralds = 0
  for (const tier of BOT_TIER_IDS) {
    botEmeralds += Math.max(0, Math.trunc(botWins[tier])) * BOT_WIN_EMERALDS[tier]
  }

  return {
    dojoEmeralds,
    pawnWarsEmeralds,
    botEmeralds,
    totalEmeralds: dojoEmeralds + pawnWarsEmeralds + botEmeralds,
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
    5: sanitizeLevelProgress(rawLevels['5'] ?? rawLevels[5]),
    6: sanitizeLevelProgress(rawLevels['6'] ?? rawLevels[6]),
  }

  // Backward compatible: clearing level 4 unlocks level 5; clearing 5 unlocks 6.
  let derivedUnlock: DojoLevelId = clampDojoLevel(data.unlockedLevel)
  for (const id of DOJO_LEVEL_IDS) {
    if (levels[id].completed && id < 6) {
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

  const botWins = sanitizeBotWins(data.botWins)
  const badges = sanitizeBadges(data.badges, botWins)
  const unlockAllDojo = data.unlockAllDojo === true
  const totals = recomputeTotals(levels, rawWins, botWins)

  return {
    unlockedLevel: derivedUnlock,
    unlockAllDojo,
    levels,
    dojoEmeralds: totals.dojoEmeralds,
    pawnWarsWins: rawWins,
    pawnWarsEmeralds: totals.pawnWarsEmeralds,
    botWins,
    botEmeralds: totals.botEmeralds,
    badges,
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
    5: levelId === 5 ? updatedLevel : prev.levels[5],
    6: levelId === 6 ? updatedLevel : prev.levels[6],
  }

  const candidateUnlock = Math.min(6, Math.max(prev.unlockedLevel, levelId + 1)) as DojoLevelId
  const unlockedNewLevel = candidateUnlock > prev.unlockedLevel ? candidateUnlock : null

  const totals = recomputeTotals(levels, prev.pawnWarsWins, prev.botWins)

  return {
    next: {
      unlockedLevel: candidateUnlock,
      unlockAllDojo: prev.unlockAllDojo,
      levels,
      dojoEmeralds: totals.dojoEmeralds,
      pawnWarsWins: prev.pawnWarsWins,
      pawnWarsEmeralds: totals.pawnWarsEmeralds,
      botWins: prev.botWins,
      botEmeralds: totals.botEmeralds,
      badges: prev.badges,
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
  const totals = recomputeTotals(prev.levels, pawnWarsWins, prev.botWins)
  return {
    next: {
      ...prev,
      dojoEmeralds: totals.dojoEmeralds,
      pawnWarsWins,
      pawnWarsEmeralds: totals.pawnWarsEmeralds,
      botEmeralds: totals.botEmeralds,
      totalEmeralds: totals.totalEmeralds,
    },
    earnedEmeralds: PAWN_WARS_WIN_EMERALDS,
  }
}

export function recordFreePlayBotWin(
  prev: CraftChessDojoProgress,
  tier: BotTierId,
  rewardEmeralds: number = BOT_WIN_EMERALDS[tier],
): {
  next: CraftChessDojoProgress
  earnedEmeralds: number
  newlyEarnedBadge: boolean
} {
  const botWins: Record<BotTierId, number> = {
    ...prev.botWins,
    [tier]: prev.botWins[tier] + 1,
  }
  const newlyEarnedBadge = !prev.badges.includes(tier)
  const badges = newlyEarnedBadge
    ? BOT_TIER_IDS.filter((id) => id === tier || prev.badges.includes(id))
    : prev.badges

  const totals = recomputeTotals(prev.levels, prev.pawnWarsWins, botWins)
  return {
    next: {
      ...prev,
      botWins,
      badges,
      dojoEmeralds: totals.dojoEmeralds,
      pawnWarsEmeralds: totals.pawnWarsEmeralds,
      botEmeralds: totals.botEmeralds,
      totalEmeralds: totals.totalEmeralds,
    },
    earnedEmeralds: rewardEmeralds,
    newlyEarnedBadge,
  }
}

export function setUnlockAllDojo(
  prev: CraftChessDojoProgress,
  unlockAll: boolean,
): CraftChessDojoProgress {
  return {
    ...prev,
    unlockAllDojo: unlockAll,
  }
}

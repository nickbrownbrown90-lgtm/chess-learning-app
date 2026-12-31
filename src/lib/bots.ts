import type { Square } from 'chess.js'
import type { PromotionPiece } from './chessEngine'

export type BotDifficulty = 'meadow-sprout' | 'cobble-knight' | 'obsidian-master'

export interface BotProfile {
  id: BotDifficulty
  name: string
  description: string
  targetElo: number
}

export interface BotMoveResult {
  from: Square
  to: Square
  promotion?: PromotionPiece
}

export const AVAILABLE_BOTS: readonly BotProfile[] = [
  {
    id: 'meadow-sprout',
    name: 'Meadow Sprout',
    description: 'Friendly beginner bot coming in Phase 2.',
    targetElo: 450,
  },
  {
    id: 'cobble-knight',
    name: 'Cobble Knight',
    description: 'Tactical club-level bot coming in Phase 2.',
    targetElo: 1050,
  },
  {
    id: 'obsidian-master',
    name: 'Obsidian Master',
    description: 'Deep search challenger coming in Phase 2.',
    targetElo: 1650,
  },
] as const

/**
 * Phase 1 stub: returns null because pass-and-play is active.
 * Phase 2 will plug in minimax / alpha-beta search or remote engine evaluation here.
 */
export async function chooseBotMove(
  _fen: string,
  _difficulty: BotDifficulty,
): Promise<BotMoveResult | null> {
  return null
}

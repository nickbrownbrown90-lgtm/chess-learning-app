import { useEffect, useRef } from 'react'
import type { ThemeMode } from '../lib/chessEngine'
import { getDojoLevel, type DojoState } from '../lib/dojoEngine'
import type { DojoLevelId } from '../lib/progressStorage'
import { DiamondQueenSvg, EmeraldSvg, StarIcon } from './DojoSprites'
import { Piece } from './Piece'

export interface DojoClearSummary {
  levelId: DojoLevelId
  moves: number
  stars: number
  newlyEarnedEmeralds: number
  isNewBest: boolean
  unlockedNewLevel: DojoLevelId | null
}

interface DojoDialogsProps {
  state: DojoState
  theme: ThemeMode
  clearSummary: DojoClearSummary | null
  showClearDialog: boolean
  onCraftDiamondQueen: () => void
  onNextLevel: () => void
  onGoToPawnWars: () => void
  onReplay: () => void
  onDismissClear: () => void
}

export function DojoDialogs({
  state,
  theme,
  clearSummary,
  showClearDialog,
  onCraftDiamondQueen,
  onNextLevel,
  onGoToPawnWars,
  onReplay,
  onDismissClear,
}: DojoDialogsProps) {
  const craftDialogRef = useRef<HTMLDialogElement | null>(null)
  const clearDialogRef = useRef<HTMLDialogElement | null>(null)

  const showCraftModal = state.status === 'awaiting_craft'

  useEffect(() => {
    const dialog = craftDialogRef.current
    if (!dialog) return
    if (showCraftModal && !dialog.open) {
      dialog.showModal()
    } else if (!showCraftModal && dialog.open) {
      dialog.close()
    }
  }, [showCraftModal])

  useEffect(() => {
    const dialog = clearDialogRef.current
    if (!dialog) return
    if (showClearDialog && clearSummary && !dialog.open) {
      dialog.showModal()
    } else if ((!showClearDialog || !clearSummary) && dialog.open) {
      dialog.close()
    }
  }, [clearSummary, showClearDialog])

  const level = clearSummary ? getDojoLevel(clearSummary.levelId) : getDojoLevel(state.levelId)
  const hasNextLevel = clearSummary ? clearSummary.levelId < 4 : state.levelId < 4

  return (
    <>
      {/* Level 4 Villager March Crafting Modal */}
      <dialog
        ref={craftDialogRef}
        aria-labelledby="craft-queen-title"
        onCancel={(event) => {
          event.preventDefault()
          onCraftDiamondQueen()
        }}
        className="game-dialog"
        {...({ closedby: 'none' } as Record<string, string>)}
      >
        <div className="p-6 flex flex-col items-center text-center gap-4">
          <div className="flex items-center justify-center gap-3 w-full py-2 px-3 rounded-xl bg-black/5">
            <Piece type="p" color="w" theme={theme} className="w-12 h-12" />
            <span className="text-xl font-black text-emerald-700" aria-hidden="true">
              ➜
            </span>
            <DiamondQueenSvg theme={theme} className="w-14 h-14" />
          </div>

          <div>
            <h1 id="craft-queen-title" className="brand-heading text-xl font-bold">
              You Reached E8!
            </h1>
            <p className="text-sm mt-1.5 opacity-85">
              Both emeralds are ready. Time to upgrade your Villager Pawn!
            </p>
          </div>

          <button
            type="button"
            autoFocus
            onClick={onCraftDiamondQueen}
            className="control-btn control-btn-active w-full py-3 text-sm font-extrabold cursor-pointer"
          >
            Craft Diamond Queen!
          </button>
        </div>
      </dialog>

      {/* Level Clear Celebration Modal */}
      <dialog
        ref={clearDialogRef}
        aria-labelledby="dojo-clear-title"
        onCancel={(event) => {
          event.preventDefault()
          onDismissClear()
        }}
        onClick={(event) => {
          if (event.target === clearDialogRef.current) {
            onDismissClear()
          }
        }}
        className="game-dialog"
        {...({ closedby: 'any' } as Record<string, string>)}
      >
        {clearSummary && (
          <div className="p-6 flex flex-col items-center text-center gap-4">
            <div className="flex items-center gap-1.5" aria-label={`${clearSummary.stars} out of 3 stars`}>
              {[1, 2, 3].map((n) => (
                <StarIcon
                  key={n}
                  filled={n <= clearSummary.stars}
                  className={n === 2 ? 'w-12 h-12 -mt-2' : 'w-10 h-10'}
                />
              ))}
            </div>

            <div>
              <h1 id="dojo-clear-title" className="brand-heading text-2xl font-bold">
                Level Clear!
              </h1>
              <p className="text-sm mt-1 opacity-85 font-semibold">
                {level.title} complete in{' '}
                <span className="tabular-nums font-extrabold">{clearSummary.moves}</span> moves{' '}
                <span className="opacity-75 whitespace-nowrap">(optimal: {level.optimalMoves})</span>
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 flex-wrap">
              {clearSummary.newlyEarnedEmeralds > 0 ? (
                <span className="stat-chip px-3 py-1.5 text-xs font-extrabold flex items-center gap-1.5 text-emerald-800 bg-emerald-100 border-emerald-700/40">
                  <EmeraldSvg theme={theme} className="w-4 h-4" />
                  +{clearSummary.newlyEarnedEmeralds} Emeralds!
                </span>
              ) : (
                <span className="stat-chip px-3 py-1.5 text-xs font-bold opacity-85">
                  {clearSummary.isNewBest ? 'New Best Score!' : 'Replay Complete!'}
                </span>
              )}

              {clearSummary.unlockedNewLevel && (
                <span className="stat-chip px-3 py-1.5 text-xs font-extrabold text-amber-900 bg-amber-100 border-amber-700/40">
                  Level {clearSummary.unlockedNewLevel} Unlocked!
                </span>
              )}
            </div>

            <div className="flex flex-col w-full gap-2">
              {hasNextLevel ? (
                <button
                  type="button"
                  autoFocus
                  onClick={onNextLevel}
                  className="control-btn control-btn-active w-full py-2.5 text-sm font-extrabold cursor-pointer"
                >
                  Next Level
                </button>
              ) : (
                <button
                  type="button"
                  autoFocus
                  onClick={onGoToPawnWars}
                  className="control-btn control-btn-active w-full py-2.5 text-sm font-extrabold cursor-pointer"
                >
                  Play Pawn Wars!
                </button>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onReplay}
                  className="control-btn py-2 text-sm font-semibold cursor-pointer"
                >
                  Replay
                </button>
                <button
                  type="button"
                  onClick={onDismissClear}
                  className="control-btn py-2 text-sm font-semibold cursor-pointer"
                >
                  Inspect Board
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}

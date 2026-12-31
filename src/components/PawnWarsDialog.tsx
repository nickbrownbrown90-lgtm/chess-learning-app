import { useEffect, useRef } from 'react'
import type { ThemeMode } from '../lib/chessEngine'
import { PAWN_WARS_WIN_EMERALDS } from '../lib/progressStorage'
import { pawnWarsReasonLabel, type PawnWarsPlayMode, type PawnWarsState } from '../lib/pawnWarsEngine'
import { EmeraldSvg } from './DojoSprites'
import { Piece } from './Piece'

interface PawnWarsDialogProps {
  state: PawnWarsState
  playMode: PawnWarsPlayMode
  theme: ThemeMode
  showDialog: boolean
  lastRewardEmeralds: number
  onRematch: () => void
  onUndo: () => void
  onDismiss: () => void
}

export function PawnWarsDialog({
  state,
  playMode,
  theme,
  showDialog,
  lastRewardEmeralds,
  onRematch,
  onUndo,
  onDismiss,
}: PawnWarsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const isFinished = state.outcome.status !== 'playing'
  const shouldOpen = isFinished && showDialog

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (shouldOpen && !dialog.open) {
      dialog.showModal()
    } else if (!shouldOpen && dialog.open) {
      dialog.close()
    }
  }, [shouldOpen])

  let title = ''
  let subtitle = ''
  let iconColor: 'w' | 'b' = 'w'
  let primaryCta = 'Play Again'

  if (state.outcome.status === 'win') {
    const { winner, reason } = state.outcome
    iconColor = winner
    const reasonText = pawnWarsReasonLabel(reason)
    if (playMode === 'bot') {
      if (winner === 'w') {
        title = 'Victory!'
        subtitle = `${reasonText} Your pawns conquered the board.`
        primaryCta = 'Play Again'
      } else {
        title = 'Zombie Broke Through!'
        subtitle = `${reasonText} Good match — try a new pawn rush!`
        primaryCta = 'Try Again!'
      }
    } else {
      title = winner === 'w' ? 'White Wins!' : 'Black Wins!'
      subtitle = reasonText
      primaryCta = 'Play Again'
    }
  } else if (state.outcome.status === 'draw') {
    title = 'Draw — Even Battle!'
    subtitle = `No moves left with ${state.whiteCount} pawns each.`
    primaryCta = 'Rematch'
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="pawnwars-dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onDismiss()
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onDismiss()
        }
      }}
      className="game-dialog"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {isFinished && (
        <div className="p-6 flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 flex items-center justify-center rounded-xl bg-black/5">
            <Piece type="p" color={iconColor} theme={theme} className="w-12 h-12" />
          </div>

          <div>
            <h1 id="pawnwars-dialog-title" className="brand-heading text-2xl font-bold">
              {title}
            </h1>
            <p className="text-sm mt-1.5 opacity-85">{subtitle}</p>
          </div>

          {lastRewardEmeralds > 0 && (
            <span className="stat-chip px-3 py-1.5 text-xs font-extrabold flex items-center gap-1.5 text-emerald-800 bg-emerald-100 border-emerald-700/40">
              <EmeraldSvg theme={theme} className="w-4 h-4" />+{PAWN_WARS_WIN_EMERALDS} Emeralds!
            </span>
          )}

          <div className="text-xs font-bold opacity-80 tabular-nums">
            Remaining pawns: White {state.whiteCount} · Black {state.blackCount}
          </div>

          <div className="flex flex-col w-full gap-2">
            <button
              type="button"
              autoFocus
              onClick={onRematch}
              className="control-btn control-btn-active w-full py-2.5 text-sm font-extrabold cursor-pointer"
            >
              {primaryCta}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onUndo}
                className="control-btn py-2 text-sm font-semibold cursor-pointer"
              >
                Time-Turn
              </button>
              <button
                type="button"
                onClick={onDismiss}
                className="control-btn py-2 text-sm font-semibold cursor-pointer"
              >
                Inspect Board
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}

import { useEffect, useRef } from 'react'
import type { ThemeMode } from '../lib/chessEngine'
import {
  COLOR_LABELS_I18N,
  UI_COPY,
  earnedEmeraldsText,
  pawnWarsReasonI18n,
  type BilingualText,
  type LanguageMode,
} from '../lib/i18n'
import { PAWN_WARS_WIN_EMERALDS } from '../lib/progressStorage'
import type { PawnWarsPlayMode, PawnWarsState } from '../lib/pawnWarsEngine'
import { BiText, SpeakButton } from './BilingualUi'
import { EmeraldSvg } from './DojoSprites'
import { Piece } from './Piece'

interface PawnWarsDialogProps {
  state: PawnWarsState
  playMode: PawnWarsPlayMode
  theme: ThemeMode
  lang: LanguageMode
  muted: boolean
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
  lang,
  muted,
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

  let title: BilingualText = { en: '', ja: '' }
  let subtitle: BilingualText = { en: '', ja: '' }
  let iconColor: 'w' | 'b' = 'w'
  let primaryCta: BilingualText = UI_COPY.playAgain

  if (state.outcome.status === 'win') {
    const { winner, reason } = state.outcome
    iconColor = winner
    const reasonText = pawnWarsReasonI18n(reason)
    if (playMode === 'bot') {
      if (winner === 'w') {
        title = UI_COPY.pawnWarsWinLouis
        subtitle = {
          en: `${reasonText.en} ${UI_COPY.pawnWarsWinSub.en}`,
          ja: `${reasonText.ja} ${UI_COPY.pawnWarsWinSub.ja}`,
        }
        primaryCta = UI_COPY.playAgain
      } else {
        title = UI_COPY.pawnWarsLoseBot
        subtitle = {
          en: `${reasonText.en} ${UI_COPY.pawnWarsLoseSub.en}`,
          ja: `${reasonText.ja} ${UI_COPY.pawnWarsLoseSub.ja}`,
        }
        primaryCta = UI_COPY.tryAgain
      }
    } else {
      const winColor = COLOR_LABELS_I18N[winner]
      title = {
        en: `${winColor.en} Wins!`,
        ja: `${winColor.ja}の{勝|か}ち！`,
      }
      subtitle = reasonText
      primaryCta = UI_COPY.playAgain
    }
  } else if (state.outcome.status === 'draw') {
    title = UI_COPY.pawnWarsDrawTitle
    subtitle = {
      en: `No moves left with ${state.whiteCount} pawns each.`,
      ja: `{お互|たが}いポーン${state.whiteCount}{体|たい}でひきわけだよ。`,
    }
    primaryCta = UI_COPY.rematch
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
          <div className="w-16 h-16 flex items-center justify-center rounded-xl bg-black/5">
            <Piece type="p" color={iconColor} theme={theme} className="w-14 h-14" />
          </div>

          <div>
            <h1 id="pawnwars-dialog-title" className="brand-heading text-2xl sm:text-3xl font-extrabold">
              <BiText text={title} lang={lang} />
            </h1>
            <p className="text-base sm:text-lg mt-2 opacity-90 font-semibold">
              <BiText text={subtitle} lang={lang} />
            </p>
          </div>

          {lastRewardEmeralds > 0 && (
            <span className="stat-chip px-3.5 py-2 text-base font-extrabold flex items-center gap-2 text-emerald-900 bg-emerald-100 border-emerald-700/45">
              <EmeraldSvg theme={theme} className="w-5 h-5" />
              <BiText
                text={earnedEmeraldsText(PAWN_WARS_WIN_EMERALDS)}
                lang={lang}
                layout="inline"
              />
            </span>
          )}

          <div className="text-base font-bold opacity-85 tabular-nums">
            <BiText
              lang={lang}
              layout="inline"
              text={{
                en: `White ${state.whiteCount} · Black ${state.blackCount}`,
                ja: `しろ ${state.whiteCount}・くろ ${state.blackCount}`,
              }}
            />
          </div>

          <SpeakButton
            text={{
              en: `${title.en} ${subtitle.en}`,
              ja: `${title.ja} ${subtitle.ja}`,
            }}
            lang={lang}
            muted={muted}
          />

          <div className="flex flex-col w-full gap-2.5">
            <button
              type="button"
              autoFocus
              onClick={onRematch}
              className="control-btn control-btn-active w-full py-3 text-base sm:text-lg font-extrabold cursor-pointer"
            >
              <BiText text={primaryCta} lang={lang} layout="inline" />
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onUndo}
                className="control-btn py-2.5 text-base font-bold cursor-pointer"
              >
                <BiText text={UI_COPY.undo} lang={lang} layout="compact" />
              </button>
              <button
                type="button"
                onClick={onDismiss}
                className="control-btn py-2.5 text-base font-bold cursor-pointer"
              >
                <BiText text={UI_COPY.inspectBoard} lang={lang} layout="compact" />
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}

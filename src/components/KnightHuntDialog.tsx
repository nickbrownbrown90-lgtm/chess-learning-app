import { useEffect, useRef } from 'react'
import type { ThemeMode } from '../lib/chessEngine'
import {
  COLOR_LABELS_I18N,
  UI_COPY,
  earnedEmeraldsText,
  type BilingualText,
  type LanguageMode,
} from '../lib/i18n'
import type { KnightHuntOpponent, KnightHuntState } from '../lib/knightHuntEngine'
import { BiText, SpeakButton } from './BilingualUi'
import { EmeraldSvg, TreasureCoinSvg } from './DojoSprites'
import { Piece } from './Piece'

interface KnightHuntDialogProps {
  state: KnightHuntState
  opponent: KnightHuntOpponent
  theme: ThemeMode
  lang: LanguageMode
  muted: boolean
  showDialog: boolean
  lastRewardEmeralds: number
  onRematch: () => void
  onUndo: () => void
  onBackToHub: () => void
  onDismiss: () => void
}

export function KnightHuntDialog({
  state,
  opponent,
  theme,
  lang,
  muted,
  showDialog,
  lastRewardEmeralds,
  onRematch,
  onUndo,
  onBackToHub,
  onDismiss,
}: KnightHuntDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const pressedOutsideRef = useRef(false)
  const isFinished = state.outcome.status === 'win'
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

  const isOutsideDialog = (clientX: number, clientY: number, dialog: HTMLDialogElement) => {
    const rect = dialog.getBoundingClientRect()
    return (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    )
  }

  let title: BilingualText = { en: '', ja: '' }
  let subtitle: BilingualText = { en: '', ja: '' }
  let iconColor: 'w' | 'b' = 'w'
  let primaryCta: BilingualText = UI_COPY.playAgain

  if (state.outcome.status === 'win') {
    iconColor = state.outcome.winner
    if (opponent !== 'local') {
      if (state.outcome.winner === 'w') {
        title = UI_COPY.knightHuntWinLouis
        subtitle = UI_COPY.knightHuntWinSub
        primaryCta = UI_COPY.playAgain
      } else {
        title = UI_COPY.knightHuntLoseBot
        subtitle = UI_COPY.knightHuntLoseSub
        primaryCta = UI_COPY.tryAgain
      }
    } else {
      const winColor = COLOR_LABELS_I18N[state.outcome.winner]
      title = { en: `${winColor.en} Wins!`, ja: `${winColor.ja}の{勝|か}ち！` }
      subtitle = {
        en: 'First Knight to grab 3 gold coins!',
        ja: '{先|さき}にゴールドコインを3つあつめたよ！',
      }
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="knighthunt-dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onDismiss()
      }}
      onPointerDown={(event) => {
        const dialog = dialogRef.current
        if (!dialog) return
        pressedOutsideRef.current = isOutsideDialog(event.clientX, event.clientY, dialog)
      }}
      onPointerUp={(event) => {
        const dialog = dialogRef.current
        if (!dialog) return
        if (pressedOutsideRef.current && isOutsideDialog(event.clientX, event.clientY, dialog)) {
          onDismiss()
        }
        pressedOutsideRef.current = false
      }}
      className="game-dialog"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {isFinished && (
        <div className="p-6 flex flex-col items-center text-center gap-4">
          <div className="flex items-center justify-center gap-2">
            <div className="w-16 h-16 flex items-center justify-center rounded-xl bg-black/5">
              <Piece type="n" color={iconColor} theme={theme} className="w-14 h-14" />
            </div>
            <TreasureCoinSvg theme={theme} className="w-12 h-12" />
          </div>

          <div>
            <h1 id="knighthunt-dialog-title" className="brand-heading text-2xl sm:text-3xl font-extrabold">
              <BiText text={title} lang={lang} />
            </h1>
            <p className="text-base sm:text-lg mt-2 opacity-90 font-semibold">
              <BiText text={subtitle} lang={lang} />
            </p>
          </div>

          {lastRewardEmeralds > 0 && (
            <span className="stat-chip px-3.5 py-2 text-base font-extrabold flex items-center gap-2 text-emerald-900 bg-emerald-100 border-emerald-700/45">
              <EmeraldSvg theme={theme} className="w-5 h-5" />
              <BiText text={earnedEmeraldsText(lastRewardEmeralds)} lang={lang} layout="inline" />
            </span>
          )}

          <div className="text-base font-bold opacity-85 tabular-nums">
            <BiText
              lang={lang}
              layout="inline"
              text={{
                en: `White ${state.whiteScore} · Black ${state.blackScore}`,
                ja: `しろ ${state.whiteScore}・くろ ${state.blackScore}`,
              }}
            />
          </div>

          <SpeakButton
            text={{ en: `${title.en} ${subtitle.en}`, ja: `${title.ja} ${subtitle.ja}` }}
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
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={onUndo}
                className="control-btn py-2.5 text-sm sm:text-base font-bold cursor-pointer"
              >
                <BiText text={UI_COPY.undo} lang={lang} layout="compact" />
              </button>
              <button
                type="button"
                onClick={onDismiss}
                className="control-btn py-2.5 text-sm sm:text-base font-bold cursor-pointer"
              >
                <BiText text={UI_COPY.inspectBoard} lang={lang} layout="compact" />
              </button>
              <button
                type="button"
                onClick={onBackToHub}
                className="control-btn py-2.5 text-sm sm:text-base font-bold cursor-pointer"
              >
                <BiText text={UI_COPY.backToHub} lang={lang} layout="compact" />
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}

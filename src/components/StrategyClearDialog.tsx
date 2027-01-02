import { useEffect, useRef } from 'react'
import type { ThemeMode } from '../lib/chessEngine'
import {
  UI_COPY,
  earnedEmeraldsText,
  type LanguageMode,
} from '../lib/i18n'
import type { StrategyLesson } from '../lib/strategyCatalog'
import { BiText, SpeakButton } from './BilingualUi'
import { EmeraldSvg, StarIcon } from './DojoSprites'

export interface StrategyClearSummary {
  stars: number
  newlyEarnedEmeralds: number
  isNewBest: boolean
}

interface StrategyClearDialogProps {
  lesson: StrategyLesson
  summary: StrategyClearSummary | null
  showDialog: boolean
  hasNextLesson: boolean
  theme: ThemeMode
  lang: LanguageMode
  muted: boolean
  onNextLesson: () => void
  onReplay: () => void
  onBackToHub: () => void
  onDismiss: () => void
}

export function StrategyClearDialog({
  lesson,
  summary,
  showDialog,
  hasNextLesson,
  theme,
  lang,
  muted,
  onNextLesson,
  onReplay,
  onBackToHub,
  onDismiss,
}: StrategyClearDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const pressedOutsideRef = useRef(false)
  const shouldOpen = showDialog && summary !== null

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

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="strategy-clear-title"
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
      {summary && (
        <div className="p-6 flex flex-col items-center text-center gap-4">
          <div className="flex items-center gap-2" aria-label={`${summary.stars} out of 3 stars`}>
            {[1, 2, 3].map((n) => (
              <StarIcon
                key={n}
                filled={n <= summary.stars}
                className={n === 2 ? 'w-14 h-14 -mt-2' : 'w-11 h-11'}
              />
            ))}
          </div>

          <div>
            <h1 id="strategy-clear-title" className="brand-heading text-2xl sm:text-3xl font-extrabold">
              <BiText text={UI_COPY.lessonCompleteTitle} lang={lang} />
            </h1>
            <p className="text-base sm:text-lg mt-2 opacity-90 font-semibold">
              <BiText text={lesson.title} lang={lang} />
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 flex-wrap">
            {summary.newlyEarnedEmeralds > 0 ? (
              <span className="stat-chip px-3.5 py-2 text-base font-extrabold flex items-center gap-2 text-emerald-900 bg-emerald-100 border-emerald-700/45">
                <EmeraldSvg theme={theme} className="w-5 h-5" />
                <BiText text={earnedEmeraldsText(summary.newlyEarnedEmeralds)} lang={lang} layout="inline" />
              </span>
            ) : (
              <span className="stat-chip px-3.5 py-2 text-base font-bold opacity-90">
                <BiText
                  text={summary.isNewBest ? UI_COPY.newBestScore : UI_COPY.replayComplete}
                  lang={lang}
                  layout="inline"
                />
              </span>
            )}
          </div>

          <SpeakButton
            text={{
              en: `${UI_COPY.lessonCompleteTitle.en} ${lesson.title.en}!`,
              ja: `${UI_COPY.lessonCompleteTitle.ja} ${lesson.title.ja}！`,
            }}
            lang={lang}
            muted={muted}
          />

          <div className="flex flex-col w-full gap-2.5">
            {hasNextLesson ? (
              <button
                type="button"
                autoFocus
                onClick={onNextLesson}
                className="control-btn control-btn-active w-full py-3 text-base sm:text-lg font-extrabold cursor-pointer"
              >
                <BiText text={UI_COPY.nextLesson} lang={lang} layout="inline" />
              </button>
            ) : (
              <button
                type="button"
                autoFocus
                onClick={onBackToHub}
                className="control-btn control-btn-active w-full py-3 text-base sm:text-lg font-extrabold cursor-pointer"
              >
                <BiText text={UI_COPY.backToHub} lang={lang} layout="inline" />
              </button>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onReplay}
                className="control-btn py-2.5 text-base font-bold cursor-pointer"
              >
                <BiText text={UI_COPY.replay} lang={lang} layout="compact" />
              </button>
              <button
                type="button"
                onClick={onBackToHub}
                className="control-btn py-2.5 text-base font-bold cursor-pointer"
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

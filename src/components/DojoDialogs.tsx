import { useEffect, useRef } from 'react'
import type { ThemeMode } from '../lib/chessEngine'
import { getDojoLevel, type DojoState } from '../lib/dojoEngine'
import {
  DOJO_LEVEL_COPY,
  UI_COPY,
  dojoLevelUnlockedText,
  earnedEmeraldsText,
  type BilingualText,
  type LanguageMode,
} from '../lib/i18n'
import type { DojoLevelId } from '../lib/progressStorage'
import { BiText, SpeakButton } from './BilingualUi'
import { DiamondQueenSvg, EmeraldSvg, StarIcon } from './DojoSprites'
import { Piece } from './Piece'
import { PieceMoveDiagram } from './PieceMoveDiagram'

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
  lang: LanguageMode
  muted: boolean
  showBriefing: boolean
  clearSummary: DojoClearSummary | null
  showClearDialog: boolean
  onDismissBriefing: () => void
  onCraftDiamondQueen: () => void
  onNextLevel: () => void
  onGoToPawnWars: () => void
  onReplay: () => void
  onDismissClear: () => void
}

export function DojoDialogs({
  state,
  theme,
  lang,
  muted,
  showBriefing,
  clearSummary,
  showClearDialog,
  onDismissBriefing,
  onCraftDiamondQueen,
  onNextLevel,
  onGoToPawnWars,
  onReplay,
  onDismissClear,
}: DojoDialogsProps) {
  const briefingDialogRef = useRef<HTMLDialogElement | null>(null)
  const craftDialogRef = useRef<HTMLDialogElement | null>(null)
  const clearDialogRef = useRef<HTMLDialogElement | null>(null)

  const showCraftModal = state.status === 'awaiting_craft'

  useEffect(() => {
    const dialog = briefingDialogRef.current
    if (!dialog) return
    if (showBriefing && !showCraftModal && !showClearDialog && !dialog.open) {
      dialog.showModal()
    } else if ((!showBriefing || showCraftModal || showClearDialog) && dialog.open) {
      dialog.close()
    }
  }, [showBriefing, showClearDialog, showCraftModal])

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

  const activeLevel = getDojoLevel(state.levelId)
  const activeCopy = DOJO_LEVEL_COPY[activeLevel.id]

  const clearLevel = clearSummary ? getDojoLevel(clearSummary.levelId) : activeLevel
  const clearCopy = DOJO_LEVEL_COPY[clearLevel.id]
  const hasNextLevel = clearSummary ? clearSummary.levelId < 6 : state.levelId < 6

  const briefingSpeakText: BilingualText = {
    en: `Mission ${activeLevel.id}: ${activeCopy.title.en}. ${activeCopy.briefingIntro.en} ${activeCopy.shortGoal.en} ${activeCopy.howItMoves.en}`,
    ja: `ミッション${activeLevel.id}、${activeCopy.title.ja}。${activeCopy.briefingIntro.ja} ${activeCopy.shortGoal.ja} ${activeCopy.howItMoves.ja}`,
  }

  return (
    <>
      {/* Mission Briefing Modal */}
      <dialog
        ref={briefingDialogRef}
        aria-labelledby="mission-briefing-title"
        onCancel={(event) => {
          event.preventDefault()
          onDismissBriefing()
        }}
        onClick={(event) => {
          if (event.target === briefingDialogRef.current) {
            onDismissBriefing()
          }
        }}
        className="game-dialog"
        {...({ closedby: 'any' } as Record<string, string>)}
      >
        <div className="p-4 sm:p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="stat-chip px-3 py-1 text-sm font-extrabold">
              <BiText
                lang={lang}
                layout="inline"
                text={{
                  en: `Mission ${activeLevel.id} of 6`,
                  ja: `ミッション ${activeLevel.id} / 6`,
                }}
              />
            </span>
            <SpeakButton text={briefingSpeakText} lang={lang} muted={muted} compact />
          </div>

          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl bg-black/5 border border-black/10 flex items-center justify-center shrink-0">
              <Piece type={activeLevel.pieceType} color="w" theme={theme} className="w-12 h-12" />
            </div>
            <div className="min-w-0">
              <h1 id="mission-briefing-title" className="brand-heading text-xl sm:text-2xl font-extrabold leading-tight">
                <BiText text={activeCopy.title} lang={lang} />
              </h1>
              <p className="text-sm sm:text-base font-bold opacity-80">
                <BiText text={activeCopy.pieceLabel} lang={lang} layout="inline" />
              </p>
            </div>
          </div>

          <p className="text-sm sm:text-base font-medium leading-snug">
            <BiText text={activeCopy.briefingIntro} lang={lang} />
          </p>

          <div className="stat-chip p-3 flex items-center gap-3 bg-emerald-50/80 border-emerald-700/35">
            <PieceMoveDiagram
              pieceType={activeLevel.pieceType}
              theme={theme}
              className="w-20 sm:w-24"
            />
            <div className="flex-1 min-w-0 flex flex-col gap-1">
              <div className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-emerald-900">
                <BiText text={UI_COPY.howItMoves} lang={lang} layout="inline" />
              </div>
              <p className="text-sm sm:text-base font-bold leading-snug text-emerald-950">
                <BiText text={activeCopy.howItMoves} lang={lang} />
              </p>
            </div>
          </div>

          <div className="stat-chip p-3 bg-amber-50/90 border-amber-700/35">
            <div className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-amber-900 mb-0.5">
              <BiText text={UI_COPY.missionGoal} lang={lang} layout="inline" />
            </div>
            <p className="text-sm sm:text-base font-bold leading-snug text-amber-950">
              <BiText text={activeCopy.shortGoal} lang={lang} />
            </p>
          </div>

          <button
            type="button"
            autoFocus
            onClick={onDismissBriefing}
            className="control-btn control-btn-active w-full py-3 text-base sm:text-lg font-extrabold cursor-pointer"
          >
            <BiText text={UI_COPY.letsGoLouis} lang={lang} layout="inline" />
          </button>
        </div>
      </dialog>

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
          <div className="flex items-center justify-center gap-4 w-full py-3 px-4 rounded-xl bg-black/5">
            <Piece type="p" color="w" theme={theme} className="w-14 h-14" />
            <span className="text-2xl font-black text-emerald-700" aria-hidden="true">
              ➜
            </span>
            <DiamondQueenSvg theme={theme} className="w-16 h-16" />
          </div>

          <div>
            <h1 id="craft-queen-title" className="brand-heading text-2xl font-extrabold">
              <BiText text={UI_COPY.craftQueenTitle} lang={lang} />
            </h1>
            <p className="text-base sm:text-lg mt-2 opacity-90 font-medium">
              <BiText text={UI_COPY.craftQueenBody} lang={lang} />
            </p>
          </div>

          <SpeakButton
            text={{
              en: `${UI_COPY.craftQueenTitle.en} ${UI_COPY.craftQueenBody.en}`,
              ja: `${UI_COPY.craftQueenTitle.ja} ${UI_COPY.craftQueenBody.ja}`,
            }}
            lang={lang}
            muted={muted}
          />

          <button
            type="button"
            autoFocus
            onClick={onCraftDiamondQueen}
            className="control-btn control-btn-active w-full py-3.5 text-base sm:text-lg font-extrabold cursor-pointer"
          >
            <BiText text={UI_COPY.craftQueenBtn} lang={lang} layout="inline" />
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
            <div className="flex items-center gap-2" aria-label={`${clearSummary.stars} out of 3 stars`}>
              {[1, 2, 3].map((n) => (
                <StarIcon
                  key={n}
                  filled={n <= clearSummary.stars}
                  className={n === 2 ? 'w-14 h-14 -mt-2' : 'w-11 h-11'}
                />
              ))}
            </div>

            <div>
              <h1 id="dojo-clear-title" className="brand-heading text-2xl sm:text-3xl font-extrabold">
                <BiText text={UI_COPY.levelClearTitle} lang={lang} />
              </h1>
              <p className="text-base sm:text-lg mt-2 opacity-90 font-semibold">
                <BiText
                  lang={lang}
                  text={{
                    en: `${clearCopy.title.en} cleared in ${clearSummary.moves} moves (best goal: ${clearLevel.optimalMoves})!`,
                    ja: `${clearCopy.title.ja}を ${clearSummary.moves}{手|て}でクリア！（{目標|もくひょう}：${clearLevel.optimalMoves}{手|て}）`,
                  }}
                />
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 flex-wrap">
              {clearSummary.newlyEarnedEmeralds > 0 ? (
                <span className="stat-chip px-3.5 py-2 text-base font-extrabold flex items-center gap-2 text-emerald-900 bg-emerald-100 border-emerald-700/45">
                  <EmeraldSvg theme={theme} className="w-5 h-5" />
                  <BiText
                    text={earnedEmeraldsText(clearSummary.newlyEarnedEmeralds)}
                    lang={lang}
                    layout="inline"
                  />
                </span>
              ) : (
                <span className="stat-chip px-3.5 py-2 text-base font-bold opacity-90">
                  <BiText
                    text={clearSummary.isNewBest ? UI_COPY.newBestScore : UI_COPY.replayComplete}
                    lang={lang}
                    layout="inline"
                  />
                </span>
              )}

              {clearSummary.unlockedNewLevel && (
                <span className="stat-chip px-3.5 py-2 text-base font-extrabold text-amber-950 bg-amber-100 border-amber-700/45">
                  <BiText
                    text={dojoLevelUnlockedText(clearSummary.unlockedNewLevel)}
                    lang={lang}
                    layout="inline"
                  />
                </span>
              )}
            </div>

            <SpeakButton
              text={{
                en: `${UI_COPY.levelClearTitle.en} ${clearCopy.title.en} cleared in ${clearSummary.moves} moves!`,
                ja: `${UI_COPY.levelClearTitle.ja} ${clearCopy.title.ja}を${clearSummary.moves}てでクリア！`,
              }}
              lang={lang}
              muted={muted}
            />

            <div className="flex flex-col w-full gap-2.5">
              {hasNextLevel ? (
                <button
                  type="button"
                  autoFocus
                  onClick={onNextLevel}
                  className="control-btn control-btn-active w-full py-3 text-base sm:text-lg font-extrabold cursor-pointer"
                >
                  <BiText text={UI_COPY.nextLevel} lang={lang} layout="inline" />
                </button>
              ) : (
                <button
                  type="button"
                  autoFocus
                  onClick={onGoToPawnWars}
                  className="control-btn control-btn-active w-full py-3 text-base sm:text-lg font-extrabold cursor-pointer"
                >
                  <BiText text={UI_COPY.playPawnWars} lang={lang} layout="inline" />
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
                  onClick={onDismissClear}
                  className="control-btn py-2.5 text-base font-bold cursor-pointer"
                >
                  <BiText text={UI_COPY.inspectBoard} lang={lang} layout="compact" />
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}

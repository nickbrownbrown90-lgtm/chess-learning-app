import type { ThemeMode } from '../lib/chessEngine'
import type { DojoHint, DojoLevelConfig, DojoStuckReason } from '../lib/dojoEngine'
import {
  DOJO_LEVEL_COPY,
  STUCK_REASON_I18N,
  UI_COPY,
  dojoHintMessage,
  type BilingualText,
  type LanguageMode,
} from '../lib/i18n'
import { BiText, SpeakButton } from './BilingualUi'
import { EmeraldSvg } from './DojoSprites'
import { PieceMoveDiagram } from './PieceMoveDiagram'

export type MissionCallout =
  | { tone: 'hint' | 'nudge' | 'stuck' | 'cheer'; text: BilingualText }
  | null

interface MissionCardProps {
  level: DojoLevelConfig
  theme: ThemeMode
  lang: LanguageMode
  muted: boolean
  moves: number
  remainingEmeralds: number
  canUndo: boolean
  stuckReason: DojoStuckReason | null
  activeHint: DojoHint | null
  callout: MissionCallout
  onOpenBriefing: () => void
  onHint: () => void
  onUndo: () => void
  onRestart: () => void
}

export function MissionCard({
  level,
  theme,
  lang,
  muted,
  moves,
  remainingEmeralds,
  canUndo,
  stuckReason,
  activeHint,
  callout,
  onOpenBriefing,
  onHint,
  onUndo,
  onRestart,
}: MissionCardProps) {
  const copy = DOJO_LEVEL_COPY[level.id]
  const totalEmeralds = level.emeralds.length
  const collected = totalEmeralds - remainingEmeralds

  let bannerTone: 'default' | 'hint' | 'nudge' | 'stuck' | 'cheer' = 'default'
  let bannerText: BilingualText = copy.tip
  let bannerBadge: BilingualText = UI_COPY.tipLabel

  if (stuckReason) {
    bannerTone = 'stuck'
    bannerText = STUCK_REASON_I18N[stuckReason]
    bannerBadge = UI_COPY.coachTitle
  } else if (callout) {
    bannerTone = callout.tone
    bannerText = callout.text
    bannerBadge =
      callout.tone === 'hint'
        ? UI_COPY.hint
        : callout.tone === 'cheer'
          ? { en: 'Yay!', ja: 'やったね！' }
          : UI_COPY.coachTitle
  } else if (activeHint) {
    bannerTone = 'hint'
    bannerText = dojoHintMessage(activeHint.kind, activeHint.targetSquare)
    bannerBadge = UI_COPY.hint
  }

  const readAloudText: BilingualText = {
    en: `Mission ${level.id}: ${copy.title.en}. ${copy.shortGoal.en} ${copy.howItMoves.en}`,
    ja: `ミッション${level.id}、${copy.title.ja}。${copy.shortGoal.ja} ${copy.howItMoves.ja}`,
  }

  const bannerClasses =
    bannerTone === 'stuck'
      ? 'bg-amber-100 border-amber-700/60 text-amber-950'
      : bannerTone === 'nudge'
        ? 'bg-orange-100 border-orange-700/60 text-orange-950'
        : bannerTone === 'hint'
          ? 'bg-sky-100 border-sky-700/60 text-sky-950'
          : bannerTone === 'cheer'
            ? 'bg-emerald-100 border-emerald-700/60 text-emerald-950'
            : 'bg-black/5 border-black/15 text-inherit'

  return (
    <section
      aria-label={`Mission ${level.id}: ${copy.title.en}`}
      className="side-panel p-3.5 flex flex-col gap-2.5 w-full"
    >
      {/* Top Row: Mission title + Briefing button */}
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-0.5">
            <span className="stat-chip px-2 py-0.5 text-xs sm:text-sm font-extrabold uppercase tracking-wide">
              M{level.id} · {lang === 'en' ? copy.pieceLabel.en : lang === 'ja' ? copy.pieceLabel.ja : `${copy.pieceLabel.en} / ${copy.pieceLabel.ja}`}
            </span>
          </div>
          <h2 className="brand-heading text-lg sm:text-xl font-extrabold leading-tight">
            <BiText text={copy.title} lang={lang} />
          </h2>
        </div>

        <button
          type="button"
          onClick={onOpenBriefing}
          className="control-btn px-2.5 flex items-center gap-1.5 text-sm font-bold cursor-pointer shrink-0"
        >
          <span
            aria-hidden="true"
            className="w-5 h-5 rounded-full border-2 border-current flex items-center justify-center text-xs font-black leading-none shrink-0"
          >
            ?
          </span>
          <BiText text={UI_COPY.briefing} lang={lang} layout="compact" />
        </button>
      </div>

      {/* Prominent Goal + 5x5 Movement Diagram */}
      <div className="flex items-start gap-2.5">
        <PieceMoveDiagram
          pieceType={level.pieceType}
          theme={theme}
          className="w-20 sm:w-24"
        />

        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <p className="text-base font-bold leading-snug">
            <BiText text={copy.shortGoal} lang={lang} />
          </p>
          <p className="text-sm font-medium opacity-85 leading-snug">
            <BiText text={copy.howItMoves} lang={lang} />
          </p>
        </div>
      </div>

      {/* Read Aloud row (manual tap only) */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <SpeakButton text={readAloudText} lang={lang} muted={muted} compact />
        <div className="text-sm font-bold opacity-85 tabular-nums flex items-center gap-2">
          <span>3★ ≤ {level.starThresholds.three}</span>
          <span>2★ ≤ {level.starThresholds.two}</span>
        </div>
      </div>

      {/* Dynamic Tip / Hint / Nudge / Encouragement Banner */}
      <div
        role={bannerTone === 'stuck' || bannerTone === 'nudge' || bannerTone === 'hint' ? 'status' : undefined}
        className={`rounded-lg border-2 p-2.5 flex flex-col gap-1 ${bannerClasses}`}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wide">
            <BiText text={bannerBadge} lang={lang} layout="inline" />
          </span>
          {(bannerTone === 'hint' || bannerTone === 'stuck' || bannerTone === 'nudge') && (
            <SpeakButton text={bannerText} lang={lang} muted={muted} compact />
          )}
        </div>
        <p className="text-sm sm:text-base font-semibold leading-snug">
          <BiText text={bannerText} lang={lang} />
        </p>
      </div>

      {/* Live Progress Chips */}
      <div className="grid grid-cols-2 gap-2">
        <div className="stat-chip py-1.5 px-2.5 flex items-center justify-center gap-2">
          <EmeraldSvg theme={theme} className="w-5 h-5 shrink-0" />
          <span className="text-base sm:text-lg font-extrabold tabular-nums">
            {collected} / {totalEmeralds}
          </span>
        </div>
        <div className="stat-chip py-1.5 px-2.5 flex items-center justify-center gap-2">
          <span className="text-sm font-bold opacity-80">
            <BiText text={UI_COPY.moves} lang={lang} layout="inline" />
          </span>
          <span className="text-base sm:text-lg font-extrabold tabular-nums">{moves}</span>
        </div>
      </div>

      {/* Big Kid-Friendly Action Buttons */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={onHint}
          className="control-btn flex flex-col items-center justify-center px-2 text-sm sm:text-base font-extrabold cursor-pointer bg-amber-100 border-amber-700/70 text-amber-950"
        >
          <BiText text={UI_COPY.hint} lang={lang} layout="compact" />
        </button>
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className="control-btn flex flex-col items-center justify-center px-2 text-sm sm:text-base font-bold cursor-pointer"
        >
          <BiText text={UI_COPY.undo} lang={lang} layout="compact" />
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="control-btn flex flex-col items-center justify-center px-2 text-sm sm:text-base font-bold cursor-pointer"
        >
          <BiText text={UI_COPY.restart} lang={lang} layout="compact" />
        </button>
      </div>
    </section>
  )
}

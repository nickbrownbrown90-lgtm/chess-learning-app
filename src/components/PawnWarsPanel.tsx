import type { ThemeMode } from '../lib/chessEngine'
import type { CoachHint } from '../lib/coachHints'
import {
  COLOR_LABELS_I18N,
  UI_COPY,
  coachHintMessage,
  pawnWarsReasonI18n,
  type BilingualText,
  type LanguageMode,
} from '../lib/i18n'
import { PAWN_WARS_WIN_EMERALDS } from '../lib/progressStorage'
import type { PawnWarsPlayMode, PawnWarsState } from '../lib/pawnWarsEngine'
import { BiText, SpeakButton } from './BilingualUi'
import { EmeraldSvg } from './DojoSprites'
import { Piece } from './Piece'
import { PieceMoveDiagram } from './PieceMoveDiagram'

interface PawnWarsPanelProps {
  state: PawnWarsState
  playMode: PawnWarsPlayMode
  aiThinking: boolean
  dangerVision: boolean
  dangerCount: number
  pawnWarsWins: number
  theme: ThemeMode
  lang: LanguageMode
  muted: boolean
  coachHint: CoachHint | null
  onPlayModeChange: (mode: PawnWarsPlayMode) => void
  onToggleDangerVision: () => void
  onHint: () => void
  onUndo: () => void
  onReset: () => void
  onBackToHub?: () => void
}

function getStatusText(
  state: PawnWarsState,
  playMode: PawnWarsPlayMode,
  aiThinking: boolean,
): { label: BilingualText; isAlert: boolean } {
  if (state.outcome.status === 'win') {
    const reason = pawnWarsReasonI18n(state.outcome.reason)
    if (playMode === 'bot') {
      const winner =
        state.outcome.winner === 'w'
          ? UI_COPY.pawnWarsWinLouis
          : UI_COPY.pawnWarsLoseBot
      return {
        label: { en: `${winner.en} · ${reason.en}`, ja: `${winner.ja}・${reason.ja}` },
        isAlert: true,
      }
    }
    const color = COLOR_LABELS_I18N[state.outcome.winner]
    return {
      label: { en: `${color.en} Wins! · ${reason.en}`, ja: `${color.ja}の{勝|か}ち！・${reason.ja}` },
      isAlert: true,
    }
  }
  if (state.outcome.status === 'draw') {
    return { label: UI_COPY.pawnWarsDrawTitle, isAlert: false }
  }
  if (aiThinking) {
    return { label: UI_COPY.zombieThinking, isAlert: false }
  }
  if (playMode === 'bot') {
    return {
      label:
        state.turn === 'w'
          ? UI_COPY.louisTurnWhite
          : { en: 'Zombie Turn (Black)', ja: 'ゾンビのばん（くろ）' },
      isAlert: false,
    }
  }
  const turnColor = COLOR_LABELS_I18N[state.turn]
  return {
    label: { en: `${turnColor.en} to move`, ja: `${turnColor.ja}のばん` },
    isAlert: false,
  }
}

export function PawnWarsPanel({
  state,
  playMode,
  aiThinking,
  dangerVision,
  dangerCount,
  pawnWarsWins,
  theme,
  lang,
  muted,
  coachHint,
  onPlayModeChange,
  onToggleDangerVision,
  onHint,
  onUndo,
  onReset,
  onBackToHub,
}: PawnWarsPanelProps) {
  const status = getStatusText(state, playMode, aiThinking)
  const canUndo = state.history.length > 0
  const segmentedRadius = theme === 'blocky' ? '10px' : '12px'

  const hintText = coachHint
    ? coachHintMessage(
        coachHint.kind,
        coachHint.highlightSquare,
        coachHint.targetSquare,
        coachHint.pieceType,
      )
    : null

  return (
    <section className="side-panel p-4 flex flex-col gap-3 w-full">
      {onBackToHub && (
        <div>
          <button
            type="button"
            onClick={onBackToHub}
            className="control-btn px-3 text-sm font-bold cursor-pointer inline-flex items-center gap-1"
          >
            <BiText text={UI_COPY.backToHub} lang={lang} layout="inline" />
          </button>
        </div>
      )}
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <h2 className="brand-heading text-xl sm:text-2xl font-extrabold">
          <BiText text={UI_COPY.pawnWarsTitle} lang={lang} />
        </h2>
        <SpeakButton text={UI_COPY.pawnWarsRule} lang={lang} muted={muted} compact />
      </div>

      {/* Prominent Rule Card with Pawn Diagram */}
      <div className="flex items-start gap-3">
        <PieceMoveDiagram pieceType="p" theme={theme} className="w-20 sm:w-24" />
        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <p className="text-base font-bold leading-snug">
            <BiText text={UI_COPY.pawnWarsRule} lang={lang} />
          </p>
          <p className="text-sm font-medium opacity-80">
            <BiText text={UI_COPY.pawnDiagramNote} lang={lang} />
          </p>
        </div>
      </div>

      {/* vs. Bot / 2-Player toggle */}
      <div
        role="group"
        aria-label="Pawn Wars opponent"
        className="grid grid-cols-2 gap-1 p-1 border border-black/20 bg-black/5"
        style={{ borderRadius: segmentedRadius }}
      >
        <button
          type="button"
          aria-pressed={playMode === 'bot'}
          onClick={() => onPlayModeChange('bot')}
          className="control-btn border-0 px-2.5 text-sm sm:text-base font-bold cursor-pointer"
        >
          <BiText text={UI_COPY.vsBot} lang={lang} layout="compact" />
        </button>
        <button
          type="button"
          aria-pressed={playMode === 'local'}
          onClick={() => onPlayModeChange('local')}
          className="control-btn border-0 px-2.5 text-sm sm:text-base font-bold cursor-pointer"
        >
          <BiText text={UI_COPY.twoPlayer} lang={lang} layout="compact" />
        </button>
      </div>

      {/* Turn Status */}
      <div
        className={[
          'px-3 py-2.5 text-base font-extrabold text-center border-2 rounded-lg',
          status.isAlert
            ? 'bg-emerald-100 border-emerald-700/50 text-emerald-950'
            : 'bg-black/5 border-black/15',
        ].join(' ')}
      >
        <BiText text={status.label} lang={lang} layout="compact" />
      </div>

      {/* Live Pawn Counts */}
      <div className="grid grid-cols-2 gap-2">
        <div className="stat-chip py-2 px-2.5 flex flex-col items-center gap-0.5">
          <div className="flex items-center gap-1.5">
            <Piece type="p" color="w" theme={theme} className="w-7 h-7" />
            <span className="text-xl font-extrabold tabular-nums">{state.whiteCount}</span>
          </div>
          <span className="text-sm font-bold opacity-85 text-center">
            <BiText
              text={playMode === 'bot' ? UI_COPY.louisWhite : COLOR_LABELS_I18N.w}
              lang={lang}
              layout="compact"
            />
          </span>
        </div>

        <div className="stat-chip py-2 px-2.5 flex flex-col items-center gap-0.5">
          <div className="flex items-center gap-1.5">
            <Piece type="p" color="b" theme={theme} className="w-7 h-7" />
            <span className="text-xl font-extrabold tabular-nums">{state.blackCount}</span>
          </div>
          <span className="text-sm font-bold opacity-85 text-center">
            <BiText
              text={playMode === 'bot' ? UI_COPY.botBlack : COLOR_LABELS_I18N.b}
              lang={lang}
              layout="compact"
            />
          </span>
        </div>
      </div>

      {playMode === 'bot' && (
        <div className="stat-chip px-3 py-2 flex items-center justify-between text-sm sm:text-base font-bold flex-wrap gap-2">
          <span className="flex items-center gap-1.5">
            <EmeraldSvg theme={theme} className="w-5 h-5" />
            +{PAWN_WARS_WIN_EMERALDS}
          </span>
          <span className="tabular-nums opacity-85">
            <BiText text={UI_COPY.winsLabel} lang={lang} layout="inline" />: {pawnWarsWins}
          </span>
        </div>
      )}

      {/* Coach Hint Banner */}
      {hintText && (
        <div
          role="status"
          className="rounded-lg border-2 p-3 bg-sky-100 border-sky-700/60 text-sky-950 flex flex-col gap-1.5"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-sm font-extrabold uppercase tracking-wide">
              <BiText text={UI_COPY.coachTitle} lang={lang} layout="inline" />
            </span>
            <SpeakButton text={hintText} lang={lang} muted={muted} compact />
          </div>
          <p className="text-base font-semibold leading-snug">
            <BiText text={hintText} lang={lang} />
          </p>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onHint}
            className="control-btn flex flex-col items-center justify-center px-2.5 text-sm sm:text-base font-extrabold cursor-pointer bg-amber-100 border-amber-700/70 text-amber-950"
          >
            <BiText text={UI_COPY.hint} lang={lang} layout="compact" />
          </button>
          <button
            type="button"
            aria-pressed={dangerVision}
            onClick={onToggleDangerVision}
            className="control-btn control-btn-danger flex flex-col items-center justify-center px-2.5 text-sm sm:text-base font-bold cursor-pointer"
          >
            <BiText text={UI_COPY.dangerVision} lang={lang} layout="compact" />
            {dangerVision && <span className="text-xs tabular-nums">({dangerCount})</span>}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className="control-btn flex flex-col items-center justify-center px-2.5 text-sm sm:text-base font-bold cursor-pointer"
          >
            <BiText text={UI_COPY.undo} lang={lang} layout="compact" />
          </button>
          <button
            type="button"
            onClick={onReset}
            className="control-btn flex flex-col items-center justify-center px-2.5 text-sm sm:text-base font-bold cursor-pointer"
          >
            <BiText text={UI_COPY.rematch} lang={lang} layout="compact" />
          </button>
        </div>
      </div>
    </section>
  )
}

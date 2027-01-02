import type { ThemeMode } from '../lib/chessEngine'
import {
  COLOR_LABELS_I18N,
  UI_COPY,
  type BilingualText,
  type LanguageMode,
} from '../lib/i18n'
import type {
  KnightHuntHint,
  KnightHuntOpponent,
  KnightHuntState,
} from '../lib/knightHuntEngine'
import { KNIGHT_HUNT_WIN_EMERALDS } from '../lib/progressStorage'
import { BiText, SpeakButton } from './BilingualUi'
import { EmeraldSvg, TreasureCoinSvg } from './DojoSprites'
import { Piece } from './Piece'
import { PieceMoveDiagram } from './PieceMoveDiagram'

interface KnightHuntPanelProps {
  state: KnightHuntState
  opponent: KnightHuntOpponent
  aiThinking: boolean
  dangerVision: boolean
  dangerCount: number
  friendlyWins: number
  smartWins: number
  theme: ThemeMode
  lang: LanguageMode
  muted: boolean
  activeHint: KnightHuntHint | null
  onOpponentChange: (opponent: KnightHuntOpponent) => void
  onToggleDangerVision: () => void
  onHint: () => void
  onUndo: () => void
  onReset: () => void
  onBackToHub: () => void
}

function getStatusText(
  state: KnightHuntState,
  opponent: KnightHuntOpponent,
  aiThinking: boolean,
): { label: BilingualText; isAlert: boolean } {
  if (state.outcome.status === 'win') {
    if (opponent !== 'local') {
      return {
        label:
          state.outcome.winner === 'w' ? UI_COPY.knightHuntWinLouis : UI_COPY.knightHuntLoseBot,
        isAlert: true,
      }
    }
    const color = COLOR_LABELS_I18N[state.outcome.winner]
    return {
      label: { en: `${color.en} Wins!`, ja: `${color.ja}の{勝|か}ち！` },
      isAlert: true,
    }
  }
  if (aiThinking) {
    const botLabel = opponent === 'smart' ? UI_COPY.smartBot : UI_COPY.friendlyBot
    return {
      label: {
        en: `${botLabel.en} ${UI_COPY.botThinking.en}`,
        ja: `${botLabel.ja}が${UI_COPY.botThinking.ja}`,
      },
      isAlert: false,
    }
  }
  if (opponent !== 'local') {
    return {
      label:
        state.turn === 'w'
          ? UI_COPY.louisTurnWhite
          : opponent === 'smart'
            ? { en: 'Smart Bot Turn (Black)', ja: 'かしこいボットのばん（くろ）' }
            : { en: 'Friendly Bot Turn (Black)', ja: 'やさしいボットのばん（くろ）' },
      isAlert: false,
    }
  }
  const color = COLOR_LABELS_I18N[state.turn]
  return {
    label: { en: `${color.en} to move`, ja: `${color.ja}のばん` },
    isAlert: false,
  }
}

function CoinSlots({
  count,
  target,
  theme,
}: {
  count: number
  target: number
  theme: ThemeMode
}) {
  return (
    <div className="flex items-center justify-center gap-1" aria-label={`${count} of ${target} coins`}>
      {Array.from({ length: target }, (_, idx) => (
        <span
          key={idx}
          className={[
            'w-6 h-6 flex items-center justify-center rounded-full border',
            idx < count
              ? 'border-amber-700/60 bg-amber-100'
              : 'border-black/15 bg-black/5 opacity-40',
          ].join(' ')}
        >
          <TreasureCoinSvg theme={theme} className="w-4 h-4" />
        </span>
      ))}
    </div>
  )
}

export function KnightHuntPanel({
  state,
  opponent,
  aiThinking,
  dangerVision,
  dangerCount,
  friendlyWins,
  smartWins,
  theme,
  lang,
  muted,
  activeHint,
  onOpponentChange,
  onToggleDangerVision,
  onHint,
  onUndo,
  onReset,
  onBackToHub,
}: KnightHuntPanelProps) {
  const status = getStatusText(state, opponent, aiThinking)
  const canUndo = state.history.length > 0
  const segmentedRadius = theme === 'blocky' ? '10px' : '12px'

  const hintText: BilingualText | null = activeHint
    ? {
        en: `Hint for Louis: Hop your Knight to ${activeHint.to.toUpperCase()} (${activeHint.jumpsAway} ${activeHint.jumpsAway === 1 ? 'jump' : 'jumps'} to the coin)!`,
        ja: `{琉偉|ルイ}へのヒント：${activeHint.to.toUpperCase()}にジャンプしよう！（コインまであと${activeHint.jumpsAway}ジャンプ）`,
      }
    : null

  return (
    <section className="side-panel p-4 flex flex-col gap-3 w-full">
      <div>
        <button
          type="button"
          onClick={onBackToHub}
          className="control-btn px-3 text-sm font-bold cursor-pointer inline-flex items-center gap-1"
        >
          <BiText text={UI_COPY.backToHub} lang={lang} layout="inline" />
        </button>
      </div>

      <div className="flex items-start justify-between gap-2 flex-wrap">
        <h2 className="brand-heading text-xl sm:text-2xl font-extrabold">
          <BiText text={UI_COPY.knightHuntTitle} lang={lang} />
        </h2>
        <SpeakButton text={UI_COPY.knightHuntRule} lang={lang} muted={muted} compact />
      </div>

      {/* Rule Card with Knight L-Jump Diagram */}
      <div className="flex items-start gap-3">
        <PieceMoveDiagram pieceType="n" theme={theme} className="w-20 sm:w-24" />
        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <p className="text-base font-bold leading-snug">
            <BiText text={UI_COPY.knightHuntRule} lang={lang} />
          </p>
          <p className="text-sm font-medium opacity-80">
            <BiText text={UI_COPY.knightHuntDiagramNote} lang={lang} />
          </p>
        </div>
      </div>

      {/* 3-way Opponent Toggle */}
      <div
        role="group"
        aria-label="Knight Treasure Hunt opponent"
        className="grid grid-cols-3 gap-1 p-1 border border-black/20 bg-black/5"
        style={{ borderRadius: segmentedRadius }}
      >
        <button
          type="button"
          aria-pressed={opponent === 'friendly'}
          onClick={() => onOpponentChange('friendly')}
          className="control-btn border-0 px-1.5 text-xs sm:text-sm font-bold cursor-pointer flex flex-col items-center justify-center"
        >
          <BiText text={UI_COPY.friendlyBot} lang={lang} layout="compact" />
          <span className="text-[11px] font-extrabold opacity-80">+{KNIGHT_HUNT_WIN_EMERALDS.friendly}</span>
        </button>
        <button
          type="button"
          aria-pressed={opponent === 'smart'}
          onClick={() => onOpponentChange('smart')}
          className="control-btn border-0 px-1.5 text-xs sm:text-sm font-bold cursor-pointer flex flex-col items-center justify-center"
        >
          <BiText text={UI_COPY.smartBot} lang={lang} layout="compact" />
          <span className="text-[11px] font-extrabold opacity-80">+{KNIGHT_HUNT_WIN_EMERALDS.smart}</span>
        </button>
        <button
          type="button"
          aria-pressed={opponent === 'local'}
          onClick={() => onOpponentChange('local')}
          className="control-btn border-0 px-1.5 text-xs sm:text-sm font-bold cursor-pointer flex flex-col items-center justify-center"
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

      {/* Scorecards with 3 coin slots each */}
      <div className="grid grid-cols-2 gap-2">
        <div className="stat-chip py-2 px-2.5 flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-1.5">
            <Piece type="n" color="w" theme={theme} className="w-7 h-7" />
            <span className="text-xl font-extrabold tabular-nums">
              {state.whiteScore} / {state.targetScore}
            </span>
          </div>
          <CoinSlots count={state.whiteScore} target={state.targetScore} theme={theme} />
          <span className="text-xs sm:text-sm font-bold opacity-85 text-center">
            <BiText
              text={opponent !== 'local' ? UI_COPY.louisWhite : COLOR_LABELS_I18N.w}
              lang={lang}
              layout="compact"
            />
          </span>
        </div>

        <div className="stat-chip py-2 px-2.5 flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-1.5">
            <Piece type="n" color="b" theme={theme} className="w-7 h-7" />
            <span className="text-xl font-extrabold tabular-nums">
              {state.blackScore} / {state.targetScore}
            </span>
          </div>
          <CoinSlots count={state.blackScore} target={state.targetScore} theme={theme} />
          <span className="text-xs sm:text-sm font-bold opacity-85 text-center">
            <BiText
              text={
                opponent === 'friendly'
                  ? UI_COPY.friendlyBot
                  : opponent === 'smart'
                    ? UI_COPY.smartBot
                    : COLOR_LABELS_I18N.b
              }
              lang={lang}
              layout="compact"
            />
          </span>
        </div>
      </div>

      {opponent !== 'local' && (
        <div className="stat-chip px-3 py-2 flex items-center justify-between text-sm sm:text-base font-bold flex-wrap gap-2">
          <span className="flex items-center gap-1.5">
            <EmeraldSvg theme={theme} className="w-5 h-5" />
            +{KNIGHT_HUNT_WIN_EMERALDS[opponent]}
          </span>
          <span className="tabular-nums opacity-85">
            <BiText text={UI_COPY.winsLabel} lang={lang} layout="inline" />:{' '}
            {opponent === 'friendly' ? friendlyWins : smartWins}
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

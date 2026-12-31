import { BOT_LADDER, type FreePlayOpponent } from '../lib/bots'
import type { GameSnapshot, ThemeMode } from '../lib/chessEngine'
import type { CoachHint } from '../lib/coachHints'
import {
  BOT_TIER_COPY,
  COLOR_LABELS_I18N,
  UI_COPY,
  coachHintMessage,
  drawReasonI18n,
  type BilingualText,
  type LanguageMode,
} from '../lib/i18n'
import type { BotTierId } from '../lib/progressStorage'
import { BiText, SpeakButton } from './BilingualUi'
import { EmeraldSvg } from './DojoSprites'

interface FreePlayPanelProps {
  snapshot: GameSnapshot
  theme: ThemeMode
  lang: LanguageMode
  muted: boolean
  dangerVision: boolean
  opponent: FreePlayOpponent
  aiThinking: boolean
  badges: readonly BotTierId[]
  coachHint: CoachHint | null
  onOpponentChange: (opponent: FreePlayOpponent) => void
  onToggleDangerVision: () => void
  onHint: () => void
  onUndo: () => void
  onReset: () => void
}

function pickaxeEmoji(icon: 'wood' | 'stone' | 'iron' | 'diamond'): string {
  switch (icon) {
    case 'wood':
      return '🪵'
    case 'stone':
      return '🪨'
    case 'iron':
      return '⚒️'
    case 'diamond':
      return '💎'
  }
}

function getStatusText(
  snapshot: GameSnapshot,
  opponent: FreePlayOpponent,
  aiThinking: boolean,
): { label: BilingualText; isAlert: boolean } {
  const { outcome, turn, inCheck } = snapshot
  if (outcome.status === 'checkmate') {
    if (opponent !== 'local' && outcome.winner === 'w') {
      return { label: UI_COPY.checkmateWinLouis, isAlert: true }
    }
    const color = COLOR_LABELS_I18N[outcome.winner]
    return {
      label: {
        en: `Checkmate · ${color.en} wins`,
        ja: `チェックメイト・${color.ja}の{勝|か}ち`,
      },
      isAlert: true,
    }
  }
  if (outcome.status === 'stalemate') {
    return { label: UI_COPY.stalemateTitle, isAlert: true }
  }
  if (outcome.status === 'draw') {
    const reason = drawReasonI18n(outcome.reason)
    return {
      label: { en: `Draw · ${reason.en}`, ja: `ひきわけ・${reason.ja}` },
      isAlert: false,
    }
  }
  if (aiThinking && opponent !== 'local') {
    const botName = BOT_TIER_COPY[opponent].name
    return {
      label: {
        en: `${botName.en} ${UI_COPY.botThinking.en}`,
        ja: `${botName.ja}が${UI_COPY.botThinking.ja}`,
      },
      isAlert: false,
    }
  }
  if (inCheck) {
    if (opponent !== 'local' && turn === 'w') {
      return {
        label: { en: 'Louis, your King is in Check!', ja: '{琉偉|ルイ}、キングがチェックだよ！' },
        isAlert: true,
      }
    }
    const color = COLOR_LABELS_I18N[turn]
    return {
      label: { en: `${color.en} in Check!`, ja: `${color.ja}がチェック！` },
      isAlert: true,
    }
  }
  if (opponent !== 'local' && turn === 'w') {
    return { label: UI_COPY.louisTurnWhite, isAlert: false }
  }
  const color = COLOR_LABELS_I18N[turn]
  return {
    label: { en: `${color.en} to move`, ja: `${color.ja}のばん` },
    isAlert: false,
  }
}

export function FreePlayPanel({
  snapshot,
  theme,
  lang,
  muted,
  dangerVision,
  opponent,
  aiThinking,
  badges,
  coachHint,
  onOpponentChange,
  onToggleDangerVision,
  onHint,
  onUndo,
  onReset,
}: FreePlayPanelProps) {
  const status = getStatusText(snapshot, opponent, aiThinking)
  const fullMoveNumber = Math.floor(snapshot.moveCount / 2) + 1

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
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <h2 className="brand-heading text-xl sm:text-2xl font-extrabold">
          <BiText text={UI_COPY.freePlayTitle} lang={lang} />
        </h2>
        <SpeakButton text={UI_COPY.freePlayRule} lang={lang} muted={muted} compact />
      </div>

      <p className="text-base font-medium leading-snug opacity-90">
        <BiText text={UI_COPY.freePlayRule} lang={lang} />
      </p>

      {/* Turn Status */}
      <div
        className={[
          'flex items-center justify-center gap-2 px-3 py-2.5 text-base font-extrabold border-2 rounded-lg text-center',
          status.isAlert
            ? 'bg-red-600/15 border-red-600/50 text-red-950'
            : 'bg-black/5 border-black/15',
        ].join(' ')}
      >
        <span
          aria-hidden="true"
          className={[
            'inline-block w-3.5 h-3.5 border shrink-0',
            theme === 'blocky' ? 'rounded-[2px]' : 'rounded-full',
            snapshot.turn === 'w'
              ? 'bg-[#fffdf8] border-[#1f1b18]'
              : 'bg-[#262320] border-[#11100e]',
          ].join(' ')}
        />
        <BiText text={status.label} lang={lang} layout="compact" />
        <span className="opacity-65 font-bold tabular-nums text-sm">· M{fullMoveNumber}</span>
      </div>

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

      {/* Primary Action Buttons */}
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
            {dangerVision && (
              <span className="text-xs tabular-nums">({snapshot.dangerSquares.size})</span>
            )}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onUndo}
            disabled={!snapshot.canUndo}
            className="control-btn flex flex-col items-center justify-center px-2.5 text-sm sm:text-base font-bold cursor-pointer"
          >
            <BiText text={UI_COPY.undo} lang={lang} layout="compact" />
          </button>

          <button
            type="button"
            onClick={onReset}
            className="control-btn flex flex-col items-center justify-center px-2.5 text-sm sm:text-base font-bold cursor-pointer"
          >
            <BiText text={UI_COPY.newGame} lang={lang} layout="compact" />
          </button>
        </div>
      </div>

      {/* Opponent Selector: 2-Player + 4-Tier Bot Ladder */}
      <div className="border-t border-black/15 pt-3 flex flex-col gap-2">
        <h3 className="text-sm font-extrabold uppercase tracking-wide opacity-80">
          <BiText text={UI_COPY.opponentLabel} lang={lang} layout="inline" />
        </h3>

        <button
          type="button"
          aria-pressed={opponent === 'local'}
          onClick={() => onOpponentChange('local')}
          className="control-btn w-full px-3 py-2 flex items-center justify-between text-left cursor-pointer"
        >
          <span className="text-sm sm:text-base font-extrabold">
            👥 <BiText text={UI_COPY.twoPlayer} lang={lang} layout="inline" />
          </span>
        </button>

        <div className="grid grid-cols-1 gap-1.5">
          {BOT_LADDER.map((bot) => {
            const copy = BOT_TIER_COPY[bot.id]
            const earned = badges.includes(bot.id)
            const isSelected = opponent === bot.id
            return (
              <button
                key={bot.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onOpponentChange(bot.id)}
                className="control-btn w-full px-3 py-2 flex items-center gap-2.5 text-left cursor-pointer"
              >
                <span aria-hidden="true" className="text-xl shrink-0">
                  {pickaxeEmoji(bot.badgeIcon)}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm sm:text-base font-extrabold leading-tight">
                    T{bot.tier}: <BiText text={copy.name} lang={lang} layout="inline" />
                  </span>
                  <span className="block text-xs sm:text-sm opacity-85 mt-0.5 leading-snug">
                    <BiText text={copy.description} lang={lang} layout="compact" className="items-start" />
                  </span>
                </span>
                <span className="flex flex-col items-end gap-0.5 shrink-0">
                  <span className="flex items-center gap-1 text-sm font-extrabold tabular-nums">
                    <EmeraldSvg theme={theme} className="w-4 h-4" />+{bot.rewardEmeralds}
                  </span>
                  {earned && (
                    <span className="text-xs font-extrabold px-1.5 py-0.5 rounded bg-amber-300/80 text-amber-950">
                      ✓
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

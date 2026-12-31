import type { ThemeMode } from '../lib/chessEngine'
import { PAWN_WARS_WIN_EMERALDS } from '../lib/progressStorage'
import { pawnWarsReasonLabel, type PawnWarsPlayMode, type PawnWarsState } from '../lib/pawnWarsEngine'
import { EmeraldSvg } from './DojoSprites'
import { Piece } from './Piece'

interface PawnWarsPanelProps {
  state: PawnWarsState
  playMode: PawnWarsPlayMode
  aiThinking: boolean
  dangerVision: boolean
  dangerCount: number
  pawnWarsWins: number
  theme: ThemeMode
  variant: 'sidebar' | 'top-strip' | 'bottom-strip'
  onPlayModeChange: (mode: PawnWarsPlayMode) => void
  onToggleDangerVision: () => void
  onUndo: () => void
  onReset: () => void
}

function getStatusText(
  state: PawnWarsState,
  playMode: PawnWarsPlayMode,
  aiThinking: boolean,
): { label: string; isAlert: boolean } {
  if (state.outcome.status === 'win') {
    const winnerLabel =
      playMode === 'bot'
        ? state.outcome.winner === 'w'
          ? 'You Win!'
          : 'Zombie Wins'
        : state.outcome.winner === 'w'
          ? 'White Wins!'
          : 'Black Wins!'
    return {
      label: `${winnerLabel} · ${pawnWarsReasonLabel(state.outcome.reason)}`,
      isAlert: true,
    }
  }
  if (state.outcome.status === 'draw') {
    return { label: 'Draw · Equal Pawns', isAlert: false }
  }
  if (aiThinking) {
    return { label: 'Zombie thinking...', isAlert: false }
  }
  if (playMode === 'bot') {
    return {
      label: state.turn === 'w' ? 'Your Turn (White)' : 'Zombie Turn (Black)',
      isAlert: false,
    }
  }
  return {
    label: state.turn === 'w' ? 'White to move' : 'Black to move',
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
  variant,
  onPlayModeChange,
  onToggleDangerVision,
  onUndo,
  onReset,
}: PawnWarsPanelProps) {
  const status = getStatusText(state, playMode, aiThinking)
  const canUndo = state.history.length > 0
  const segmentedRadius = theme === 'blocky' ? '8px' : '11px'

  if (variant === 'top-strip') {
    return (
      <div className="w-full max-w-lg flex items-center justify-between gap-2 shrink-0">
        <div
          role="group"
          aria-label="Pawn Wars opponent"
          className="flex items-center gap-0.5 p-0.5 border border-black/20 bg-black/5 shrink-0"
          style={{ borderRadius: segmentedRadius }}
        >
          <button
            type="button"
            aria-pressed={playMode === 'bot'}
            onClick={() => onPlayModeChange('bot')}
            className="control-btn nav-btn border-0 px-2.5 text-[11px] font-bold cursor-pointer whitespace-nowrap"
          >
            vs. Bot
          </button>
          <button
            type="button"
            aria-pressed={playMode === 'local'}
            onClick={() => onPlayModeChange('local')}
            className="control-btn nav-btn border-0 px-2.5 text-[11px] font-bold cursor-pointer whitespace-nowrap"
          >
            2-Player
          </button>
        </div>

        <div className="side-panel px-2.5 py-1 flex items-center gap-2 text-xs font-extrabold tabular-nums">
          <span className="flex items-center gap-1">
            <Piece type="p" color="w" theme={theme} className="w-4 h-4" />
            {state.whiteCount}
          </span>
          <span className="opacity-50">vs</span>
          <span className="flex items-center gap-1">
            <Piece type="p" color="b" theme={theme} className="w-4 h-4" />
            {state.blackCount}
          </span>
        </div>
      </div>
    )
  }

  if (variant === 'bottom-strip') {
    return (
      <div className="w-full max-w-lg side-panel px-2.5 py-1.5 flex items-center justify-between gap-1.5 shrink-0">
        <span className="text-[11px] font-bold truncate min-w-0">{status.label}</span>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            aria-pressed={dangerVision}
            onClick={onToggleDangerVision}
            className="control-btn control-btn-danger px-2 text-[11px] font-bold cursor-pointer whitespace-nowrap"
          >
            Danger{dangerVision ? ` (${dangerCount})` : ''}
          </button>
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className="control-btn px-2 text-[11px] font-bold cursor-pointer whitespace-nowrap"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={onReset}
            className="control-btn px-2 text-[11px] font-bold cursor-pointer whitespace-nowrap"
          >
            Rematch
          </button>
        </div>
      </div>
    )
  }

  return (
    <aside className="hidden md:flex flex-col gap-2.5 w-64 lg:w-76 shrink-0">
      <section className="side-panel p-3 flex flex-col gap-2.5">
        <div>
          <h2 className="brand-heading text-sm font-bold">Pawn Wars</h2>
          <p className="text-[11px] opacity-80 mt-0.5 leading-snug">
            Reach the far row first, capture every pawn, or finish with more pawns!
          </p>
        </div>

        {/* vs. Bot / 2-Player toggle */}
        <div
          role="group"
          aria-label="Pawn Wars opponent"
          className="grid grid-cols-2 gap-0.5 p-0.5 border border-black/20 bg-black/5"
          style={{ borderRadius: segmentedRadius }}
        >
          <button
            type="button"
            aria-pressed={playMode === 'bot'}
            onClick={() => onPlayModeChange('bot')}
            className="control-btn border-0 px-2 text-xs font-bold cursor-pointer"
          >
            vs. Bot
          </button>
          <button
            type="button"
            aria-pressed={playMode === 'local'}
            onClick={() => onPlayModeChange('local')}
            className="control-btn border-0 px-2 text-xs font-bold cursor-pointer"
          >
            2-Player
          </button>
        </div>

        {/* Turn Status */}
        <div
          className={[
            'px-2.5 py-2 text-xs font-extrabold text-center border',
            theme === 'blocky' ? 'rounded-md' : 'rounded-full',
            status.isAlert
              ? 'bg-emerald-100 border-emerald-700/50 text-emerald-950'
              : 'bg-black/5 border-black/15',
          ].join(' ')}
        >
          {status.label}
        </div>

        {/* Live Pawn Counts */}
        <div className="grid grid-cols-2 gap-2">
          <div className="stat-chip py-2 px-2 flex flex-col items-center gap-0.5">
            <div className="flex items-center gap-1.5">
              <Piece type="p" color="w" theme={theme} className="w-6 h-6" />
              <span className="text-lg font-extrabold tabular-nums">{state.whiteCount}</span>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wide opacity-75">
              {playMode === 'bot' ? 'You (White)' : 'White'}
            </span>
          </div>

          <div className="stat-chip py-2 px-2 flex flex-col items-center gap-0.5">
            <div className="flex items-center gap-1.5">
              <Piece type="p" color="b" theme={theme} className="w-6 h-6" />
              <span className="text-lg font-extrabold tabular-nums">{state.blackCount}</span>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wide opacity-75">
              {playMode === 'bot' ? 'Bot (Black)' : 'Black'}
            </span>
          </div>
        </div>

        {playMode === 'bot' && (
          <div className="stat-chip px-2.5 py-1.5 flex items-center justify-between text-[11px] font-bold">
            <span className="flex items-center gap-1">
              <EmeraldSvg theme={theme} className="w-4 h-4" />
              +{PAWN_WARS_WIN_EMERALDS} per Bot win
            </span>
            <span className="tabular-nums opacity-80">Wins: {pawnWarsWins}</span>
          </div>
        )}

        {/* Controls */}
        <div className="flex flex-col gap-1.5 pt-0.5">
          <button
            type="button"
            aria-pressed={dangerVision}
            onClick={onToggleDangerVision}
            className="control-btn control-btn-danger w-full flex items-center justify-center gap-1.5 px-3 text-xs font-bold cursor-pointer"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="w-4 h-4 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M1.5 10s3-5.5 8.5-5.5S18.5 10 18.5 10s-3 5.5-8.5 5.5S1.5 10 1.5 10z" />
              <circle cx="10" cy="10" r="2.5" />
            </svg>
            <span>Danger Vision</span>
            {dangerVision && <span className="tabular-nums opacity-90">({dangerCount})</span>}
          </button>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              className="control-btn flex items-center justify-center gap-1 px-2 text-xs font-bold cursor-pointer"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="w-3.5 h-3.5 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 8h9a4 4 0 1 1 0 8H9" />
                <path d="M7 5L4 8l3 3" />
              </svg>
              <span>Time-Turn</span>
            </button>
            <button
              type="button"
              onClick={onReset}
              className="control-btn flex items-center justify-center gap-1 px-2 text-xs font-bold cursor-pointer"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="w-3.5 h-3.5 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 10a6 6 0 1 1-1.76-4.24" />
                <path d="M16 3v4h-4" />
              </svg>
              <span>Rematch</span>
            </button>
          </div>
        </div>
      </section>
    </aside>
  )
}

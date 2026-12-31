import { colorLabel, drawReasonLabel, type GameSnapshot, type ThemeMode } from '../lib/chessEngine'

interface ControlsProps {
  snapshot: GameSnapshot
  theme: ThemeMode
  dangerVision: boolean
  muted: boolean
  onThemeChange: (theme: ThemeMode) => void
  onToggleDangerVision: () => void
  onUndo: () => void
  onReset: () => void
  onToggleMute: () => void
}

function getStatusText(snapshot: GameSnapshot): { label: string; isAlert: boolean } {
  const { outcome, turn, inCheck } = snapshot
  if (outcome.status === 'checkmate') {
    return { label: `Checkmate · ${colorLabel(outcome.winner)} wins`, isAlert: true }
  }
  if (outcome.status === 'stalemate') {
    return { label: 'Stalemate · Draw', isAlert: true }
  }
  if (outcome.status === 'draw') {
    return { label: `Draw · ${drawReasonLabel(outcome.reason)}`, isAlert: false }
  }
  if (inCheck) {
    return { label: `${colorLabel(turn)} in Check!`, isAlert: true }
  }
  return { label: `${colorLabel(turn)} to move`, isAlert: false }
}

export function Controls({
  snapshot,
  theme,
  dangerVision,
  muted,
  onThemeChange,
  onToggleDangerVision,
  onUndo,
  onReset,
  onToggleMute,
}: ControlsProps) {
  const status = getStatusText(snapshot)
  const fullMoveNumber = Math.floor(snapshot.moveCount / 2) + 1

  return (
    <header className="safe-header shrink-0 w-full z-20">
      <div className="mx-auto max-w-6xl px-2.5 sm:px-4 py-1.5 sm:py-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
        {/* Brand & live game status */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <h1 className="brand-heading text-sm sm:text-base font-bold tracking-tight whitespace-nowrap">
            Meadow Chess
          </h1>
          <div
            className={[
              'flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold whitespace-nowrap border',
              theme === 'blocky' ? 'rounded-md' : 'rounded-full',
              status.isAlert
                ? 'bg-red-600/15 border-red-600/50 text-red-800'
                : 'bg-black/5 border-black/15 text-current',
            ].join(' ')}
          >
            <span
              aria-hidden="true"
              className={[
                'inline-block w-2.5 h-2.5 border',
                theme === 'blocky' ? 'rounded-[2px]' : 'rounded-full',
                snapshot.turn === 'w'
                  ? 'bg-[#fffdf8] border-[#1f1b18]'
                  : 'bg-[#262320] border-[#11100e]',
              ].join(' ')}
            />
            <span>{status.label}</span>
            <span className="opacity-60 font-semibold hidden sm:inline">
              · M{fullMoveNumber}
            </span>
          </div>
        </div>

        {/* Segmented Theme Toggle + Tactical & History Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          <div
            role="group"
            aria-label="Board theme"
            className="flex items-center gap-0.5 p-0.5 border border-black/20 bg-black/5"
            style={{ borderRadius: theme === 'blocky' ? '8px' : '11px' }}
          >
            <button
              type="button"
              aria-pressed={theme === 'blocky'}
              onClick={() => onThemeChange('blocky')}
              className="control-btn border-0 px-2.5 sm:px-3 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Blocky
            </button>
            <button
              type="button"
              aria-pressed={theme === 'classic'}
              onClick={() => onThemeChange('classic')}
              className="control-btn border-0 px-2.5 sm:px-3 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Classic
            </button>
          </div>

          <button
            type="button"
            aria-pressed={dangerVision}
            onClick={onToggleDangerVision}
            className="control-btn control-btn-danger flex items-center gap-1.5 px-2.5 sm:px-3 text-xs font-bold cursor-pointer whitespace-nowrap"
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
            <span>Danger</span>
            {dangerVision && (
              <span className="tabular-nums opacity-90">
                ({snapshot.dangerSquares.size})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onUndo}
            disabled={!snapshot.canUndo}
            className="control-btn flex items-center gap-1.5 px-2.5 sm:px-3 text-xs font-bold cursor-pointer whitespace-nowrap"
            aria-label="Time-Turn: undo last move"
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
              <path d="M4 8h9a4 4 0 1 1 0 8H9" />
              <path d="M7 5L4 8l3 3" />
            </svg>
            <span>Time-Turn</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            className="control-btn flex items-center gap-1.5 px-2.5 sm:px-3 text-xs font-bold cursor-pointer whitespace-nowrap"
            aria-label="New Game: reset board"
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
              <path d="M16 10a6 6 0 1 1-1.76-4.24" />
              <path d="M16 3v4h-4" />
            </svg>
            <span className="hidden sm:inline">New Game</span>
          </button>

          <button
            type="button"
            aria-pressed={muted}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            onClick={onToggleMute}
            className="control-btn flex items-center justify-center px-2 cursor-pointer"
          >
            {muted ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 8v4h3l4 3.5V4.5L6 8H3z" />
                <path d="M14 8l4 4M18 8l-4 4" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 8v4h3l4 3.5V4.5L6 8H3z" />
                <path d="M13.5 7.5a3.5 3.5 0 0 1 0 5" />
                <path d="M15.8 5.2a6.5 6.5 0 0 1 0 9.6" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  )
}

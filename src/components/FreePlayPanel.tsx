import { colorLabel, drawReasonLabel, type GameSnapshot, type ThemeMode } from '../lib/chessEngine'

interface FreePlayPanelProps {
  snapshot: GameSnapshot
  theme: ThemeMode
  dangerVision: boolean
  variant: 'sidebar' | 'bottom-strip'
  onToggleDangerVision: () => void
  onUndo: () => void
  onReset: () => void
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

export function FreePlayPanel({
  snapshot,
  theme,
  dangerVision,
  variant,
  onToggleDangerVision,
  onUndo,
  onReset,
}: FreePlayPanelProps) {
  const status = getStatusText(snapshot)
  const fullMoveNumber = Math.floor(snapshot.moveCount / 2) + 1

  if (variant === 'bottom-strip') {
    return (
      <div className="w-full max-w-lg side-panel px-2.5 py-1.5 flex items-center justify-between gap-1.5 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            aria-hidden="true"
            className={[
              'inline-block w-2.5 h-2.5 border shrink-0',
              theme === 'blocky' ? 'rounded-[2px]' : 'rounded-full',
              snapshot.turn === 'w'
                ? 'bg-[#fffdf8] border-[#1f1b18]'
                : 'bg-[#262320] border-[#11100e]',
            ].join(' ')}
          />
          <span className="text-[11px] font-bold truncate">{status.label}</span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            aria-pressed={dangerVision}
            onClick={onToggleDangerVision}
            className="control-btn control-btn-danger px-2 text-[11px] font-bold cursor-pointer whitespace-nowrap"
          >
            Danger{dangerVision ? ` (${snapshot.dangerSquares.size})` : ''}
          </button>
          <button
            type="button"
            onClick={onUndo}
            disabled={!snapshot.canUndo}
            className="control-btn px-2 text-[11px] font-bold cursor-pointer whitespace-nowrap"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={onReset}
            className="control-btn px-2 text-[11px] font-bold cursor-pointer whitespace-nowrap"
          >
            New
          </button>
        </div>
      </div>
    )
  }

  return (
    <aside className="hidden md:flex flex-col gap-2.5 w-64 lg:w-76 shrink-0">
      <section className="side-panel p-3 flex flex-col gap-2.5">
        <div>
          <h2 className="brand-heading text-sm font-bold">Free Play</h2>
          <p className="text-[11px] opacity-80 mt-0.5 leading-snug">
            Standard pass-and-play chess. Your match stays saved when you switch tabs.
          </p>
        </div>

        <div
          className={[
            'flex items-center justify-center gap-2 px-3 py-2 text-xs font-extrabold border',
            theme === 'blocky' ? 'rounded-md' : 'rounded-full',
            status.isAlert
              ? 'bg-red-600/15 border-red-600/50 text-red-900'
              : 'bg-black/5 border-black/15',
          ].join(' ')}
        >
          <span
            aria-hidden="true"
            className={[
              'inline-block w-2.5 h-2.5 border shrink-0',
              theme === 'blocky' ? 'rounded-[2px]' : 'rounded-full',
              snapshot.turn === 'w'
                ? 'bg-[#fffdf8] border-[#1f1b18]'
                : 'bg-[#262320] border-[#11100e]',
            ].join(' ')}
          />
          <span>{status.label}</span>
          <span className="opacity-60 font-semibold tabular-nums">· M{fullMoveNumber}</span>
        </div>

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
            {dangerVision && (
              <span className="tabular-nums opacity-90">({snapshot.dangerSquares.size})</span>
            )}
          </button>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={onUndo}
              disabled={!snapshot.canUndo}
              className="control-btn flex items-center justify-center gap-1 px-2 text-xs font-bold cursor-pointer"
              aria-label="Time-Turn: undo last move"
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
              aria-label="New Game: reset board"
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
              <span>New Game</span>
            </button>
          </div>
        </div>
      </section>
    </aside>
  )
}

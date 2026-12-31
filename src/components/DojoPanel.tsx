import type { ThemeMode } from '../lib/chessEngine'
import { DOJO_LEVELS, getDojoLevel, type DojoState } from '../lib/dojoEngine'
import type { CraftChessDojoProgress, DojoLevelId } from '../lib/progressStorage'
import { EmeraldSvg, StarIcon } from './DojoSprites'
import { Piece } from './Piece'

interface DojoPanelProps {
  state: DojoState
  progress: CraftChessDojoProgress
  theme: ThemeMode
  variant: 'sidebar' | 'top-strip' | 'bottom-strip'
  onSelectLevel: (levelId: DojoLevelId) => void
  onUndo: () => void
  onRestart: () => void
}

function LockIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      focusable="false"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="4" y="9" width="12" height="8" rx="1.5" />
      <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
    </svg>
  )
}

export function DojoPanel({
  state,
  progress,
  theme,
  variant,
  onSelectLevel,
  onUndo,
  onRestart,
}: DojoPanelProps) {
  const level = getDojoLevel(state.levelId)
  const totalEmeraldsInLevel = level.emeralds.length
  const collectedCount = totalEmeraldsInLevel - state.remainingEmeralds.size
  const canUndo = state.history.length > 0

  if (variant === 'top-strip') {
    return (
      <div
        role="group"
        aria-label="Piece Dojo levels"
        className="w-full max-w-lg grid grid-cols-4 gap-1.5 shrink-0"
      >
        {DOJO_LEVELS.map((cfg) => {
          const levelProg = progress.levels[cfg.id]
          const isUnlocked = cfg.id <= progress.unlockedLevel
          const isActive = cfg.id === state.levelId
          return (
            <button
              key={cfg.id}
              type="button"
              disabled={!isUnlocked}
              aria-pressed={isActive}
              aria-label={
                isUnlocked
                  ? `Level ${cfg.id}: ${cfg.title}, ${levelProg.stars} of 3 stars`
                  : `Level ${cfg.id}: ${cfg.title}, locked`
              }
              onClick={() => onSelectLevel(cfg.id)}
              className="control-btn flex flex-col items-center justify-center gap-0.5 px-1.5 py-1 text-[10px] font-bold cursor-pointer"
            >
              <div className="flex items-center gap-1">
                {isUnlocked ? (
                  <Piece type={cfg.pieceType} color="w" theme={theme} className="w-4 h-4" />
                ) : (
                  <LockIcon className="w-3.5 h-3.5" />
                )}
                <span>L{cfg.id}</span>
              </div>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3].map((n) => (
                  <StarIcon
                    key={n}
                    filled={n <= levelProg.stars}
                    className="w-2.5 h-2.5 opacity-95"
                  />
                ))}
              </div>
            </button>
          )
        })}
      </div>
    )
  }

  if (variant === 'bottom-strip') {
    return (
      <div className="w-full max-w-lg flex flex-col gap-1.5 shrink-0">
        {state.stuckHint && (
          <div
            role="status"
            className="side-panel px-2.5 py-1.5 text-[11px] font-semibold bg-amber-100/95 border-amber-700/60 text-amber-950 flex items-center justify-between gap-2"
          >
            <span className="leading-snug">{state.stuckHint}</span>
          </div>
        )}
        <div className="side-panel px-2.5 py-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 text-xs font-bold tabular-nums min-w-0">
            <span className="flex items-center gap-1 whitespace-nowrap">
              <EmeraldSvg theme={theme} className="w-4 h-4" />
              {collectedCount}/{totalEmeraldsInLevel}
            </span>
            <span className="whitespace-nowrap">Moves: {state.moves}</span>
            <span className="text-[11px] opacity-75 whitespace-nowrap hidden sm:inline">
              3★ ≤{level.starThresholds.three}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              className="control-btn px-2.5 text-[11px] font-bold cursor-pointer whitespace-nowrap"
            >
              Time-Turn
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="control-btn px-2.5 text-[11px] font-bold cursor-pointer whitespace-nowrap"
            >
              Restart
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <aside className="hidden md:flex flex-col gap-2.5 w-64 lg:w-76 shrink-0 max-h-full overflow-hidden">
      {/* Level-Select Shelf */}
      <section className="side-panel p-2.5 flex flex-col gap-1.5" aria-label="Piece Dojo levels">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="brand-heading text-xs font-bold uppercase tracking-wider opacity-85">
            Level Shelf
          </h2>
          <span className="text-[11px] font-bold opacity-75 tabular-nums">
            {progress.dojoEmeralds}/15 Dojo
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          {DOJO_LEVELS.map((cfg) => {
            const levelProg = progress.levels[cfg.id]
            const isUnlocked = cfg.id <= progress.unlockedLevel
            const isActive = cfg.id === state.levelId

            return (
              <button
                key={cfg.id}
                type="button"
                disabled={!isUnlocked}
                aria-pressed={isActive}
                onClick={() => onSelectLevel(cfg.id)}
                className={[
                  'dojo-level-card control-btn w-full px-2.5 py-2 flex items-center gap-2.5 text-left cursor-pointer',
                  !isUnlocked ? 'opacity-55' : '',
                ].join(' ')}
              >
                <span className="w-8 h-8 rounded-md bg-black/10 flex items-center justify-center shrink-0">
                  {isUnlocked ? (
                    <Piece type={cfg.pieceType} color="w" theme={theme} className="w-6 h-6" />
                  ) : (
                    <LockIcon className="w-4 h-4 opacity-80" />
                  )}
                </span>

                <span className="flex-1 min-w-0">
                  <span className="block text-xs font-extrabold leading-tight truncate">
                    L{cfg.id}: {cfg.title}
                  </span>
                  <span className="flex items-center gap-2 mt-0.5 text-[10px] font-semibold opacity-85">
                    <span>{cfg.pieceLabel}</span>
                    <span className="tabular-nums">
                      Best: {levelProg.bestMoves !== null ? levelProg.bestMoves : '—'}
                    </span>
                  </span>
                </span>

                <span className="flex items-center gap-0.5 shrink-0" aria-hidden="true">
                  {[1, 2, 3].map((n) => (
                    <StarIcon
                      key={n}
                      filled={n <= levelProg.stars}
                      className="w-3.5 h-3.5"
                    />
                  ))}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Active Level Status & Goal */}
      <section className="side-panel p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="brand-heading text-sm font-bold leading-tight truncate">
              {level.title}
            </h2>
            <p className="text-[11px] opacity-80 mt-0.5 leading-snug">{level.shortGoal}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5 text-center">
          <div className="stat-chip py-1.5 px-2 flex items-center justify-center gap-1.5">
            <EmeraldSvg theme={theme} className="w-4 h-4 shrink-0" />
            <span className="text-xs font-extrabold tabular-nums">
              {collectedCount} / {totalEmeraldsInLevel}
            </span>
          </div>
          <div className="stat-chip py-1.5 px-2 flex items-center justify-center gap-1">
            <span className="text-[11px] font-semibold opacity-75">Moves</span>
            <span className="text-xs font-extrabold tabular-nums">{state.moves}</span>
          </div>
        </div>

        <div className="text-[11px] font-semibold opacity-85 flex items-center justify-between px-0.5">
          <span>3★ ≤ {level.starThresholds.three} moves</span>
          <span>2★ ≤ {level.starThresholds.two} moves</span>
        </div>

        {state.stuckHint ? (
          <div
            role="status"
            className="rounded-md p-2 text-[11px] font-semibold leading-snug bg-amber-100 border border-amber-700/50 text-amber-950"
          >
            {state.stuckHint}
          </div>
        ) : (
          <p className="text-[11px] opacity-75 leading-snug border-t border-black/10 pt-1.5">
            {level.tip}
          </p>
        )}

        <div className="grid grid-cols-2 gap-1.5 pt-0.5">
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
            onClick={onRestart}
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
            <span>Restart</span>
          </button>
        </div>
      </section>
    </aside>
  )
}

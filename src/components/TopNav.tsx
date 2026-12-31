import type { ThemeMode } from '../lib/chessEngine'
import { EmeraldSvg } from './DojoSprites'

export type AppMode = 'dojo' | 'pawn-wars' | 'free-play'

interface TopNavProps {
  activeMode: AppMode
  theme: ThemeMode
  muted: boolean
  totalEmeralds: number
  onModeChange: (mode: AppMode) => void
  onThemeChange: (theme: ThemeMode) => void
  onToggleMute: () => void
}

const MODE_OPTIONS: readonly { id: AppMode; label: string; shortLabel: string }[] = [
  { id: 'dojo', label: 'Piece Dojo', shortLabel: 'Dojo' },
  { id: 'pawn-wars', label: 'Pawn Wars', shortLabel: 'Pawns' },
  { id: 'free-play', label: 'Free Play', shortLabel: 'Free' },
] as const

export function TopNav({
  activeMode,
  theme,
  muted,
  totalEmeralds,
  onModeChange,
  onThemeChange,
  onToggleMute,
}: TopNavProps) {
  const segmentedRadius = theme === 'blocky' ? '8px' : '11px'

  return (
    <header className="safe-header shrink-0 w-full z-20">
      <div className="mx-auto max-w-7xl px-2 sm:px-4 py-1.5 flex items-center justify-between gap-1.5 sm:gap-3 flex-wrap md:flex-nowrap">
        {/* Left: Brand & segmented mode selector */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <h1 className="brand-heading text-xs sm:text-sm lg:text-base font-bold tracking-tight whitespace-nowrap">
            Meadow Chess
          </h1>

          <nav
            aria-label="Game modes"
            className="flex items-center gap-0.5 p-0.5 border border-black/20 bg-black/5"
            style={{ borderRadius: segmentedRadius }}
          >
            {MODE_OPTIONS.map((option) => {
              const isActive = activeMode === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onModeChange(option.id)}
                  className="control-btn nav-btn border-0 px-2 sm:px-3 text-[11px] sm:text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  <span className="sm:hidden">{option.shortLabel}</span>
                  <span className="hidden sm:inline">{option.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        {/* Right: Emerald Wallet, Skin toggle, Audio Mute */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div
            aria-label={`${totalEmeralds} emeralds collected`}
            className="wallet-pill flex items-center gap-1.5 px-2 sm:px-2.5 text-xs font-extrabold tabular-nums whitespace-nowrap border"
            style={{ borderRadius: segmentedRadius }}
          >
            <EmeraldSvg theme={theme} className="w-4 h-4 shrink-0" />
            <span>{totalEmeralds}</span>
          </div>

          <div
            role="group"
            aria-label="Board theme"
            className="flex items-center gap-0.5 p-0.5 border border-black/20 bg-black/5"
            style={{ borderRadius: segmentedRadius }}
          >
            <button
              type="button"
              aria-pressed={theme === 'blocky'}
              onClick={() => onThemeChange('blocky')}
              className="control-btn nav-btn border-0 px-2 sm:px-2.5 text-[11px] sm:text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Blocky
            </button>
            <button
              type="button"
              aria-pressed={theme === 'classic'}
              onClick={() => onThemeChange('classic')}
              className="control-btn nav-btn border-0 px-2 sm:px-2.5 text-[11px] sm:text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Classic
            </button>
          </div>

          <button
            type="button"
            aria-pressed={muted}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            onClick={onToggleMute}
            className="control-btn nav-btn flex items-center justify-center px-2 cursor-pointer"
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

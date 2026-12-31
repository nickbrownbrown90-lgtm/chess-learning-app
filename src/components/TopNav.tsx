import type { ThemeMode } from '../lib/chessEngine'
import { UI_COPY, type BilingualText, type LanguageMode } from '../lib/i18n'
import { BiText } from './BilingualUi'
import { EmeraldSvg } from './DojoSprites'

export type AppMode = 'dojo' | 'pawn-wars' | 'free-play'

interface TopNavProps {
  activeMode: AppMode
  theme: ThemeMode
  lang: LanguageMode
  muted: boolean
  totalEmeralds: number
  onModeChange: (mode: AppMode) => void
  onThemeChange: (theme: ThemeMode) => void
  onLangChange: (lang: LanguageMode) => void
  onToggleMute: () => void
}

const MODE_OPTIONS: readonly { id: AppMode; label: BilingualText }[] = [
  { id: 'dojo', label: UI_COPY.modeDojo },
  { id: 'pawn-wars', label: UI_COPY.modePawnWars },
  { id: 'free-play', label: UI_COPY.modeFreePlay },
] as const

const LANG_OPTIONS: readonly { id: LanguageMode; label: string }[] = [
  { id: 'en', label: UI_COPY.langEn },
  { id: 'ja', label: UI_COPY.langJa },
  { id: 'both', label: UI_COPY.langBoth },
] as const

export function TopNav({
  activeMode,
  theme,
  lang,
  muted,
  totalEmeralds,
  onModeChange,
  onThemeChange,
  onLangChange,
  onToggleMute,
}: TopNavProps) {
  const segmentedRadius = theme === 'blocky' ? '10px' : '12px'

  return (
    <header className="safe-header shrink-0 w-full z-20">
      <div className="mx-auto max-w-7xl px-3 sm:px-5 py-2.5 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        {/* Top/Left: Personalized Brand + Mode selector */}
        <div className="flex flex-wrap items-center justify-between lg:justify-start gap-2.5 sm:gap-4">
          <h1 className="brand-heading text-lg sm:text-xl font-extrabold tracking-tight">
            <BiText text={UI_COPY.brandTitle} lang={lang} layout="compact" className="items-start" />
          </h1>

          <nav
            aria-label="Game modes"
            className="flex flex-wrap items-center gap-1 p-1 border border-black/20 bg-black/5"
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
                  className="control-btn nav-btn border-0 px-3 sm:px-3.5 text-sm sm:text-base font-bold cursor-pointer whitespace-nowrap"
                >
                  <BiText text={option.label} lang={lang} layout="compact" />
                </button>
              )
            })}
          </nav>
        </div>

        {/* Bottom/Right: Language switcher, Emerald Wallet, Theme toggle, Audio Mute */}
        <div className="flex flex-wrap items-center gap-2">
          {/* 3-way Language Switcher (EN / 日本語 / 両方) */}
          <div
            role="group"
            aria-label="Language"
            className="flex items-center gap-1 p-1 border border-black/20 bg-black/5"
            style={{ borderRadius: segmentedRadius }}
          >
            {LANG_OPTIONS.map((option) => {
              const isActive = lang === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onLangChange(option.id)}
                  className="control-btn nav-btn border-0 px-3 text-sm sm:text-base font-extrabold cursor-pointer whitespace-nowrap"
                >
                  {option.label}
                </button>
              )
            })}
          </div>

          <div
            aria-label={`${totalEmeralds} emeralds collected`}
            className="wallet-pill flex items-center gap-1.5 px-3 text-base sm:text-lg font-extrabold tabular-nums whitespace-nowrap border-2"
            style={{ borderRadius: segmentedRadius }}
          >
            <EmeraldSvg theme={theme} className="w-5 h-5 shrink-0" />
            <span>{totalEmeralds}</span>
          </div>

          <div
            role="group"
            aria-label="Board theme"
            className="flex items-center gap-1 p-1 border border-black/20 bg-black/5"
            style={{ borderRadius: segmentedRadius }}
          >
            <button
              type="button"
              aria-pressed={theme === 'blocky'}
              onClick={() => onThemeChange('blocky')}
              className="control-btn nav-btn border-0 px-2.5 sm:px-3 text-sm font-bold cursor-pointer whitespace-nowrap"
            >
              <BiText text={UI_COPY.themeBlocky} lang={lang} layout="compact" />
            </button>
            <button
              type="button"
              aria-pressed={theme === 'classic'}
              onClick={() => onThemeChange('classic')}
              className="control-btn nav-btn border-0 px-2.5 sm:px-3 text-sm font-bold cursor-pointer whitespace-nowrap"
            >
              <BiText text={UI_COPY.themeClassic} lang={lang} layout="compact" />
            </button>
          </div>

          <button
            type="button"
            aria-pressed={muted}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            onClick={onToggleMute}
            className="control-btn nav-btn flex items-center justify-center px-3 cursor-pointer"
          >
            {muted ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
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
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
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

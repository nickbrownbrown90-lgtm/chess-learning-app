import type { ThemeMode } from '../lib/chessEngine'
import { DOJO_LEVELS, type DojoState } from '../lib/dojoEngine'
import { DOJO_LEVEL_COPY, UI_COPY, stripRuby, type LanguageMode } from '../lib/i18n'
import {
  TOTAL_DOJO_EMERALDS,
  type CraftChessDojoProgress,
  type DojoLevelId,
} from '../lib/progressStorage'
import { BiText } from './BilingualUi'
import { StarIcon } from './DojoSprites'
import { Piece } from './Piece'

interface DojoShelfProps {
  state: DojoState
  progress: CraftChessDojoProgress
  theme: ThemeMode
  lang: LanguageMode
  onSelectLevel: (levelId: DojoLevelId) => void
  onToggleUnlockAll: () => void
}

function LockIcon({ className = 'w-5 h-5' }: { className?: string }) {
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

export function DojoShelf({
  state,
  progress,
  theme,
  lang,
  onSelectLevel,
  onToggleUnlockAll,
}: DojoShelfProps) {
  return (
    <section className="side-panel p-3.5 sm:p-4 flex flex-col gap-3 w-full" aria-label="Piece Dojo missions">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h2 className="brand-heading text-base sm:text-lg font-extrabold">
            <BiText text={UI_COPY.levelShelf} lang={lang} layout="inline" />
          </h2>
          <p className="text-sm font-bold opacity-80 tabular-nums">
            {progress.dojoEmeralds} / {TOTAL_DOJO_EMERALDS}{' '}
            <BiText text={UI_COPY.emeraldsLabel} lang={lang} layout="inline" />
          </p>
        </div>

        <button
          type="button"
          aria-pressed={progress.unlockAllDojo}
          onClick={onToggleUnlockAll}
          className="control-btn px-3 text-sm font-bold cursor-pointer whitespace-nowrap"
        >
          <BiText
            text={progress.unlockAllDojo ? UI_COPY.allUnlocked : UI_COPY.unlockAll}
            lang={lang}
            layout="compact"
          />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
        {DOJO_LEVELS.map((cfg) => {
          const copy = DOJO_LEVEL_COPY[cfg.id]
          const levelProg = progress.levels[cfg.id]
          const isUnlocked = progress.unlockAllDojo || cfg.id <= progress.unlockedLevel
          const isActive = cfg.id === state.levelId

          return (
            <button
              key={cfg.id}
              type="button"
              disabled={!isUnlocked}
              aria-pressed={isActive}
              aria-label={`Mission ${cfg.id}: ${copy.title.en} (${stripRuby(copy.title.ja)})${isUnlocked ? '' : ', locked'}`}
              onClick={() => onSelectLevel(cfg.id)}
              className={[
                'control-btn w-full px-3 py-2.5 flex items-center gap-3 text-left cursor-pointer',
                !isUnlocked ? 'opacity-55' : '',
              ].join(' ')}
            >
              <span className="w-10 h-10 rounded-lg bg-black/10 flex items-center justify-center shrink-0">
                {isUnlocked ? (
                  <Piece type={cfg.pieceType} color="w" theme={theme} className="w-8 h-8" />
                ) : (
                  <LockIcon className="w-5 h-5 opacity-85" />
                )}
              </span>

              <span className="flex-1 min-w-0">
                <span className="flex items-start gap-1.5 text-sm sm:text-base font-extrabold leading-tight">
                  <span className="shrink-0">M{cfg.id}:</span>
                  <BiText text={copy.title} lang={lang} layout="compact" className="items-start" />
                </span>
                <span className="flex items-center flex-wrap gap-x-2.5 gap-y-0.5 mt-1 text-sm font-semibold opacity-85">
                  <span>
                    <BiText text={copy.pieceLabel} lang={lang} layout="inline" />
                  </span>
                  <span className="tabular-nums">
                    {lang === 'ja' ? 'ベスト' : UI_COPY.best.en}:{' '}
                    {levelProg.bestMoves !== null ? levelProg.bestMoves : '—'}
                  </span>
                </span>
              </span>

              <span className="flex items-center gap-0.5 shrink-0" aria-hidden="true">
                {[1, 2, 3].map((n) => (
                  <StarIcon
                    key={n}
                    filled={n <= levelProg.stars}
                    className="w-4 h-4 sm:w-5 sm:h-5"
                  />
                ))}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

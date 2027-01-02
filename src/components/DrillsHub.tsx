import type { ThemeMode } from '../lib/chessEngine'
import { UI_COPY, stripRuby, type LanguageMode } from '../lib/i18n'
import {
  PAWN_WARS_WIN_EMERALDS,
  STRATEGY_LESSON_EMERALDS,
  KNIGHT_HUNT_WIN_EMERALDS,
  type CraftChessDojoProgress,
  type StrategyLessonId,
} from '../lib/progressStorage'
import { COMING_SOON_L2_LESSONS, STRATEGY_LESSONS } from '../lib/strategyCatalog'
import { BiText } from './BilingualUi'
import { EmeraldSvg, StarIcon, TreasureCoinSvg } from './DojoSprites'
import { Piece } from './Piece'

interface DrillsHubProps {
  progress: CraftChessDojoProgress
  theme: ThemeMode
  lang: LanguageMode
  onOpenPawnWars: () => void
  onOpenKnightHunt: () => void
  onOpenLesson: (lessonId: StrategyLessonId) => void
}

export function DrillsHub({
  progress,
  theme,
  lang,
  onOpenPawnWars,
  onOpenKnightHunt,
  onOpenLesson,
}: DrillsHubProps) {
  const level1Lessons = STRATEGY_LESSONS.filter((lesson) => lesson.level === 1)
  const level2Lessons = STRATEGY_LESSONS.filter((lesson) => lesson.level === 2)

  const clearedCount = STRATEGY_LESSONS.reduce(
    (sum, lesson) => sum + (progress.strategyLessons[lesson.id].completed ? 1 : 0),
    0,
  )
  const totalStars = STRATEGY_LESSONS.reduce(
    (sum, lesson) => sum + progress.strategyLessons[lesson.id].stars,
    0,
  )
  const maxStars = STRATEGY_LESSONS.length * 3
  const knightHuntWins = progress.knightHuntFriendlyWins + progress.knightHuntSmartWins

  return (
    <div className="drills-hub-container w-full max-w-6xl mx-auto flex flex-col gap-6 pb-6">
      {/* Header Banner */}
      <section className="side-panel p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="min-w-0">
          <h2 className="brand-heading text-2xl sm:text-3xl font-extrabold leading-tight">
            <BiText text={UI_COPY.hubTitle} lang={lang} />
          </h2>
          <p className="text-base font-medium opacity-85 mt-1 leading-snug" style={{ textWrap: 'pretty' }}>
            <BiText text={UI_COPY.hubSubtitle} lang={lang} />
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="stat-chip px-3 py-1.5 text-sm sm:text-base font-extrabold tabular-nums inline-flex items-center gap-1.5">
            <span aria-hidden="true">✓</span>
            <span>
              {clearedCount} / {STRATEGY_LESSONS.length}
            </span>
          </span>
          <span className="stat-chip px-3 py-1.5 text-sm sm:text-base font-extrabold tabular-nums inline-flex items-center gap-1.5">
            <StarIcon filled className="w-5 h-5" />
            <span>
              {totalStars} / {maxStars}
            </span>
          </span>
          <span className="stat-chip px-3 py-1.5 text-sm sm:text-base font-extrabold tabular-nums inline-flex items-center gap-1.5">
            <EmeraldSvg theme={theme} className="w-5 h-5" />
            <span>{progress.strategyEmeralds + progress.pawnWarsEmeralds + progress.knightHuntEmeralds}</span>
          </span>
        </div>
      </section>

      {/* Section 1: Mini-Games & Drills */}
      <section aria-labelledby="hub-minigames-heading" className="flex flex-col gap-3">
        <h3 id="hub-minigames-heading" className="brand-heading text-xl font-extrabold px-1">
          <BiText text={UI_COPY.miniGamesSection} lang={lang} layout="inline" />
        </h3>

        <div className="drills-hub-grid drills-hub-grid-games">
          {/* Pawn Wars (Pawn Race) Card */}
          <button
            type="button"
            onClick={onOpenPawnWars}
            aria-label={`${UI_COPY.pawnWarsTitle.en} (${stripRuby(UI_COPY.pawnWarsTitle.ja)})`}
            className="control-btn drills-card p-4 text-left flex flex-col gap-3 cursor-pointer"
          >
            <div className="flex items-start justify-between gap-3 w-full">
              <div className="flex items-center gap-2 shrink-0">
                <span className="w-12 h-12 rounded-xl bg-black/10 flex items-center justify-center">
                  <Piece type="p" color="w" theme={theme} className="w-10 h-10" />
                </span>
                <span className="w-12 h-12 rounded-xl bg-black/10 flex items-center justify-center -ml-3">
                  <Piece type="p" color="b" theme={theme} className="w-10 h-10" />
                </span>
              </div>
              <div className="flex flex-wrap justify-end gap-1.5">
                <span className="stat-chip px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide">
                  <BiText text={UI_COPY.pawnRaceBadge} lang={lang} layout="inline" />
                </span>
                <span className="stat-chip px-2.5 py-0.5 text-xs font-extrabold tabular-nums inline-flex items-center gap-1 bg-emerald-100 border-emerald-700/40 text-emerald-950">
                  <EmeraldSvg theme={theme} className="w-3.5 h-3.5" />+{PAWN_WARS_WIN_EMERALDS}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1 flex-1">
              <h4 className="brand-heading text-lg sm:text-xl font-extrabold leading-tight">
                <BiText text={UI_COPY.pawnWarsTitle} lang={lang} />
              </h4>
              <p className="text-sm sm:text-base font-medium opacity-85 leading-snug" style={{ textWrap: 'pretty' }}>
                <BiText text={UI_COPY.pawnWarsCardDesc} lang={lang} />
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 border-t border-black/10 w-full flex-wrap">
              <span className="text-sm font-bold opacity-85 tabular-nums">
                <BiText text={UI_COPY.winsLabel} lang={lang} layout="inline" />: {progress.pawnWarsWins}
              </span>
              <span className="text-sm font-extrabold text-emerald-900 bg-emerald-100 border border-emerald-700/40 rounded-md px-2.5 py-1">
                <BiText text={UI_COPY.playNow} lang={lang} layout="inline" />
              </span>
            </div>
          </button>

          {/* Knight Treasure Hunt Card */}
          <button
            type="button"
            onClick={onOpenKnightHunt}
            aria-label={`${UI_COPY.knightHuntTitle.en} (${stripRuby(UI_COPY.knightHuntTitle.ja)})`}
            className="control-btn drills-card p-4 text-left flex flex-col gap-3 cursor-pointer"
          >
            <div className="flex items-start justify-between gap-3 w-full">
              <div className="flex items-center gap-2 shrink-0">
                <span className="w-12 h-12 rounded-xl bg-black/10 flex items-center justify-center">
                  <Piece type="n" color="w" theme={theme} className="w-10 h-10" />
                </span>
                <span className="w-12 h-12 rounded-xl bg-amber-100 border border-amber-600/40 flex items-center justify-center -ml-2">
                  <TreasureCoinSvg theme={theme} className="w-9 h-9" />
                </span>
              </div>
              <div className="flex flex-wrap justify-end gap-1.5">
                <span className="stat-chip px-2.5 py-0.5 text-xs font-extrabold tabular-nums inline-flex items-center gap-1 bg-emerald-100 border-emerald-700/40 text-emerald-950">
                  <EmeraldSvg theme={theme} className="w-3.5 h-3.5" />+{KNIGHT_HUNT_WIN_EMERALDS.friendly} / +{KNIGHT_HUNT_WIN_EMERALDS.smart}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1 flex-1">
              <h4 className="brand-heading text-lg sm:text-xl font-extrabold leading-tight">
                <BiText text={UI_COPY.knightHuntTitle} lang={lang} />
              </h4>
              <p className="text-sm sm:text-base font-medium opacity-85 leading-snug" style={{ textWrap: 'pretty' }}>
                <BiText text={UI_COPY.knightHuntCardDesc} lang={lang} />
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 border-t border-black/10 w-full flex-wrap">
              <span className="text-sm font-bold opacity-85 tabular-nums">
                <BiText text={UI_COPY.winsLabel} lang={lang} layout="inline" />: {knightHuntWins}
              </span>
              <span className="text-sm font-extrabold text-emerald-900 bg-emerald-100 border border-emerald-700/40 rounded-md px-2.5 py-1">
                <BiText text={UI_COPY.playNow} lang={lang} layout="inline" />
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Section 2: Level 1 — Chess Tactics for Kids */}
      <section aria-labelledby="hub-level1-heading" className="flex flex-col gap-3">
        <h3 id="hub-level1-heading" className="brand-heading text-xl font-extrabold px-1">
          <BiText text={UI_COPY.level1Section} lang={lang} layout="inline" />
        </h3>

        <div className="drills-hub-grid drills-hub-grid-lessons">
          {level1Lessons.map((lesson) => {
            const lessonProg = progress.strategyLessons[lesson.id]
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onOpenLesson(lesson.id)}
                aria-label={`Level 1 Lesson ${lesson.number}: ${lesson.title.en} (${stripRuby(lesson.title.ja)})`}
                className="control-btn drills-card p-3.5 text-left flex flex-col gap-2.5 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-11 h-11 rounded-xl bg-black/10 flex items-center justify-center shrink-0">
                      <Piece type={lesson.pieceIcon} color="w" theme={theme} className="w-9 h-9" />
                    </span>
                    <span className="stat-chip px-2 py-0.5 text-xs font-extrabold uppercase tracking-wide shrink-0">
                      L1 · 0{lesson.number}
                    </span>
                  </div>

                  {lessonProg.completed ? (
                    <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-emerald-200 border border-emerald-800/35 text-emerald-950 whitespace-nowrap">
                      ✓ <BiText text={UI_COPY.completedLabel} lang={lang} layout="inline" />
                    </span>
                  ) : (
                    <span className="stat-chip px-2 py-0.5 text-xs font-extrabold tabular-nums inline-flex items-center gap-1 bg-emerald-100 border-emerald-700/40 text-emerald-950 shrink-0">
                      <EmeraldSvg theme={theme} className="w-3.5 h-3.5" />+{STRATEGY_LESSON_EMERALDS}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1 flex-1">
                  <h4 className="brand-heading text-base sm:text-lg font-extrabold leading-tight">
                    <BiText text={lesson.title} lang={lang} />
                  </h4>
                  <p className="text-sm font-medium opacity-85 leading-snug" style={{ textWrap: 'pretty' }}>
                    <BiText text={lesson.shortSubtitle} lang={lang} />
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-black/10 w-full">
                  <span className="flex items-center gap-0.5" aria-label={`${lessonProg.stars} out of 3 stars`}>
                    {[1, 2, 3].map((n) => (
                      <StarIcon key={n} filled={n <= lessonProg.stars} className="w-4 h-4 sm:w-5 sm:h-5" />
                    ))}
                  </span>
                  <span className="text-xs sm:text-sm font-extrabold opacity-90">
                    <BiText text={lessonProg.completed ? UI_COPY.replay : UI_COPY.startLesson} lang={lang} layout="inline" />
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Section 3: Level 2 — Tactics & Strategy */}
      <section aria-labelledby="hub-level2-heading" className="flex flex-col gap-3">
        <h3 id="hub-level2-heading" className="brand-heading text-xl font-extrabold px-1">
          <BiText text={UI_COPY.level2Section} lang={lang} layout="inline" />
        </h3>

        <div className="drills-hub-grid drills-hub-grid-lessons">
          {level2Lessons.map((lesson) => {
            const lessonProg = progress.strategyLessons[lesson.id]
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onOpenLesson(lesson.id)}
                aria-label={`Level 2 Lesson ${lesson.number}: ${lesson.title.en} (${stripRuby(lesson.title.ja)})`}
                className="control-btn drills-card p-3.5 text-left flex flex-col gap-2.5 cursor-pointer border-amber-700/60"
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-11 h-11 rounded-xl bg-amber-100 border border-amber-600/35 flex items-center justify-center shrink-0">
                      <Piece type={lesson.pieceIcon} color="w" theme={theme} className="w-9 h-9" />
                    </span>
                    <span className="stat-chip px-2 py-0.5 text-xs font-extrabold uppercase tracking-wide shrink-0 bg-amber-100 border-amber-700/40 text-amber-950">
                      L2 · 0{lesson.number}
                    </span>
                  </div>

                  {lessonProg.completed ? (
                    <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-emerald-200 border border-emerald-800/35 text-emerald-950 whitespace-nowrap">
                      ✓ <BiText text={UI_COPY.completedLabel} lang={lang} layout="inline" />
                    </span>
                  ) : (
                    <span className="stat-chip px-2 py-0.5 text-xs font-extrabold tabular-nums inline-flex items-center gap-1 bg-emerald-100 border-emerald-700/40 text-emerald-950 shrink-0">
                      <EmeraldSvg theme={theme} className="w-3.5 h-3.5" />+{STRATEGY_LESSON_EMERALDS}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1 flex-1">
                  <h4 className="brand-heading text-base sm:text-lg font-extrabold leading-tight">
                    <BiText text={lesson.title} lang={lang} />
                  </h4>
                  <p className="text-sm font-medium opacity-85 leading-snug" style={{ textWrap: 'pretty' }}>
                    <BiText text={lesson.shortSubtitle} lang={lang} />
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-black/10 w-full">
                  <span className="flex items-center gap-0.5" aria-label={`${lessonProg.stars} out of 3 stars`}>
                    {[1, 2, 3].map((n) => (
                      <StarIcon key={n} filled={n <= lessonProg.stars} className="w-4 h-4 sm:w-5 sm:h-5" />
                    ))}
                  </span>
                  <span className="text-xs sm:text-sm font-extrabold opacity-90">
                    <BiText text={lessonProg.completed ? UI_COPY.replay : UI_COPY.startLesson} lang={lang} layout="inline" />
                  </span>
                </div>
              </button>
            )
          })}

          {COMING_SOON_L2_LESSONS.map((roadmap) => (
            <button
              key={roadmap.id}
              type="button"
              disabled
              aria-label={`Level 2 Lesson ${roadmap.number}: ${roadmap.title.en}, coming soon`}
              className="control-btn drills-card p-3.5 text-left flex flex-col gap-2.5 opacity-65"
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-11 h-11 rounded-xl bg-black/10 flex items-center justify-center shrink-0">
                    <Piece type={roadmap.pieceIcon} color="w" theme={theme} className="w-9 h-9 opacity-60" />
                  </span>
                  <span className="stat-chip px-2 py-0.5 text-xs font-extrabold uppercase tracking-wide shrink-0">
                    L2 · 0{roadmap.number}
                  </span>
                </div>
                <span className="stat-chip px-2 py-0.5 text-xs font-extrabold uppercase tracking-wide shrink-0">
                  <BiText text={UI_COPY.comingSoon} lang={lang} layout="inline" />
                </span>
              </div>

              <div className="flex flex-col gap-1 flex-1">
                <h4 className="brand-heading text-base sm:text-lg font-extrabold leading-tight">
                  <BiText text={roadmap.title} lang={lang} />
                </h4>
                <p className="text-sm font-medium opacity-80 leading-snug" style={{ textWrap: 'pretty' }}>
                  <BiText text={roadmap.shortSubtitle} lang={lang} />
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Square as SquareName } from 'chess.js'
import { ChessEngine, type GameSnapshot, type ThemeMode } from '../lib/chessEngine'
import { UI_COPY, stripRuby, type BilingualText, type LanguageMode } from '../lib/i18n'
import type { StrategyLessonId } from '../lib/progressStorage'
import {
  getNextStrategyLessonId,
  type StrategyLesson,
  type TacticVisualOverlay,
} from '../lib/strategyCatalog'
import { sounds } from '../lib/sounds'
import { stopSpeech } from '../lib/speech'
import { BiText, SpeakButton } from './BilingualUi'
import { BoardCanvas } from './Board'
import type { EmeraldBurstEvent } from './BoardEffects'
import { Piece } from './Piece'
import { StrategyClearDialog, type StrategyClearSummary } from './StrategyClearDialog'

type LessonStepId = 'demo' | 'p1' | 'p2' | 'p3' | 'quiz'

const STEP_LIST: readonly LessonStepId[] = ['demo', 'p1', 'p2', 'p3', 'quiz'] as const
const EMPTY_LEGAL_MOVES = new Map<SquareName, { isCapture: boolean }>()

function stepToPuzzleIndex(step: LessonStepId): number | null {
  if (step === 'p1') return 0
  if (step === 'p2') return 1
  if (step === 'p3') return 2
  return null
}

function buildSnapshotFromFen(fen: string, moveFrom?: SquareName, moveTo?: SquareName): GameSnapshot {
  const engine = new ChessEngine(fen)
  if (moveFrom && moveTo) {
    engine.makeMove(moveFrom, moveTo)
  }
  return engine.getSnapshot()
}

interface StrategyLessonViewProps {
  lesson: StrategyLesson
  theme: ThemeMode
  lang: LanguageMode
  muted: boolean
  dangerVision: boolean
  bursts: readonly EmeraldBurstEvent[]
  showConfetti: boolean
  confettiKey: number
  onToggleDangerVision: () => void
  onEmeraldBurst: (square: SquareName) => void
  onConfetti: () => void
  onAnnounce: (message: string) => void
  onLessonComplete: (
    lessonId: StrategyLessonId,
    stars: number,
  ) => { newlyEarnedEmeralds: number; isNewBest: boolean }
  onBackToHub: () => void
  onSelectLesson: (lessonId: StrategyLessonId) => void
}

export function StrategyLessonView({
  lesson,
  theme,
  lang,
  muted,
  dangerVision,
  bursts,
  showConfetti,
  confettiKey,
  onToggleDangerVision,
  onEmeraldBurst,
  onConfetti,
  onAnnounce,
  onLessonComplete,
  onBackToHub,
  onSelectLesson,
}: StrategyLessonViewProps) {
  const [step, setStep] = useState<LessonStepId>('demo')

  // Demo state
  const [demoPlayed, setDemoPlayed] = useState(false)
  const [demoSelectedSquare, setDemoSelectedSquare] = useState<SquareName | null>(null)
  const [demoSnapshot, setDemoSnapshot] = useState<GameSnapshot>(() =>
    buildSnapshotFromFen(lesson.demo.fen),
  )

  // Puzzle state
  const [puzzleSnapshots, setPuzzleSnapshots] = useState<readonly [GameSnapshot, GameSnapshot, GameSnapshot]>(() => [
    buildSnapshotFromFen(lesson.puzzles[0].fen),
    buildSnapshotFromFen(lesson.puzzles[1].fen),
    buildSnapshotFromFen(lesson.puzzles[2].fen),
  ])
  const [puzzleSolved, setPuzzleSolved] = useState<readonly [boolean, boolean, boolean]>([
    false,
    false,
    false,
  ])
  const [puzzleSelectedSquare, setPuzzleSelectedSquare] = useState<SquareName | null>(null)
  const [puzzleHintLevel, setPuzzleHintLevel] = useState<0 | 1 | 2>(0)
  const [puzzleCallout, setPuzzleCallout] = useState<{
    tone: 'trap' | 'nudge' | 'success' | 'hint'
    text: BilingualText
  } | null>(null)
  const [nudgeSquare, setNudgeSquare] = useState<SquareName | null>(null)

  // Quiz state
  const [quizIndex, setQuizIndex] = useState<0 | 1 | 2>(0)
  const [quizSolved, setQuizSolved] = useState<readonly [boolean, boolean, boolean]>([
    false,
    false,
    false,
  ])
  const [quizTriedOptions, setQuizTriedOptions] = useState<readonly [readonly string[], readonly string[], readonly string[]]>([
    [],
    [],
    [],
  ])
  const [quizFeedback, setQuizFeedback] = useState<{ isCorrect: boolean; text: BilingualText } | null>(null)

  // Scoring & completion dialog
  const [mistakes, setMistakes] = useState(0)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [clearSummary, setClearSummary] = useState<StrategyClearSummary | null>(null)
  const [showClearDialog, setShowClearDialog] = useState(false)

  const demoTimerRef = useRef<number | null>(null)
  const nudgeTimerRef = useRef<number | null>(null)

  const clearTimers = useCallback(() => {
    if (demoTimerRef.current !== null) {
      window.clearTimeout(demoTimerRef.current)
      demoTimerRef.current = null
    }
    if (nudgeTimerRef.current !== null) {
      window.clearTimeout(nudgeTimerRef.current)
      nudgeTimerRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => {
      clearTimers()
      stopSpeech()
    }
  }, [clearTimers])

  const triggerNudge = useCallback((square: SquareName) => {
    if (nudgeTimerRef.current !== null) {
      window.clearTimeout(nudgeTimerRef.current)
    }
    setNudgeSquare(square)
    nudgeTimerRef.current = window.setTimeout(() => {
      nudgeTimerRef.current = null
      setNudgeSquare(null)
    }, 350)
  }, [])

  const nextLessonId = getNextStrategyLessonId(lesson.id)

  const playDemoMoveNow = useCallback(() => {
    const engine = new ChessEngine(lesson.demo.fen)
    const executed = engine.makeMove(lesson.demo.from, lesson.demo.to)
    if (!executed) return
    const after = engine.getSnapshot()
    setDemoSnapshot(after)
    setDemoPlayed(true)
    setDemoSelectedSquare(null)
    if (after.outcome.status === 'checkmate') {
      sounds.playVictoryFanfare()
    } else if (after.inCheck) {
      sounds.playCheck()
    } else if (executed.isCapture()) {
      sounds.playCapture(theme)
    } else {
      sounds.playMove(theme)
    }
    onEmeraldBurst(lesson.demo.to)
    onAnnounce(lesson.demo.afterCaption.en)
  }, [lesson.demo, onAnnounce, onEmeraldBurst, theme])

  const handlePlayDemo = useCallback(() => {
    clearTimers()
    stopSpeech()
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    setDemoSnapshot(buildSnapshotFromFen(lesson.demo.fen))
    setDemoPlayed(false)
    setDemoSelectedSquare(null)

    if (prefersReduced) {
      playDemoMoveNow()
      return
    }

    demoTimerRef.current = window.setTimeout(() => {
      demoTimerRef.current = null
      playDemoMoveNow()
    }, 280)
  }, [clearTimers, lesson.demo.fen, playDemoMoveNow])

  const handleSelectStep = useCallback(
    (nextStep: LessonStepId) => {
      clearTimers()
      stopSpeech()
      setNudgeSquare(null)
      setPuzzleSelectedSquare(null)
      setPuzzleHintLevel(0)
      setPuzzleCallout(null)
      setDemoSelectedSquare(null)
      if (nextStep === 'quiz') {
        // Anchor quiz visually with the solved Demo position + tactic overlay
        setDemoSnapshot(buildSnapshotFromFen(lesson.demo.fen, lesson.demo.from, lesson.demo.to))
        setDemoPlayed(true)
        setQuizFeedback(null)
      }
      setStep(nextStep)
      sounds.playSelect()
    },
    [clearTimers, lesson.demo.fen, lesson.demo.from, lesson.demo.to],
  )

  const handleResetPuzzle = useCallback(
    (puzzleIdx: number) => {
      clearTimers()
      setNudgeSquare(null)
      setPuzzleSelectedSquare(null)
      setPuzzleHintLevel(0)
      setPuzzleCallout(null)
      setPuzzleSnapshots((prev) => {
        const next: [GameSnapshot, GameSnapshot, GameSnapshot] = [prev[0], prev[1], prev[2]]
        next[puzzleIdx] = buildSnapshotFromFen(lesson.puzzles[puzzleIdx].fen)
        return next
      })
      setPuzzleSolved((prev) => {
        const next: [boolean, boolean, boolean] = [prev[0], prev[1], prev[2]]
        next[puzzleIdx] = false
        return next
      })
      sounds.playUndo()
    },
    [clearTimers, lesson.puzzles],
  )

  const handleReplayLesson = useCallback(() => {
    clearTimers()
    stopSpeech()
    setStep('demo')
    setDemoPlayed(false)
    setDemoSelectedSquare(null)
    setDemoSnapshot(buildSnapshotFromFen(lesson.demo.fen))
    setPuzzleSnapshots([
      buildSnapshotFromFen(lesson.puzzles[0].fen),
      buildSnapshotFromFen(lesson.puzzles[1].fen),
      buildSnapshotFromFen(lesson.puzzles[2].fen),
    ])
    setPuzzleSolved([false, false, false])
    setPuzzleSelectedSquare(null)
    setPuzzleHintLevel(0)
    setPuzzleCallout(null)
    setNudgeSquare(null)
    setQuizIndex(0)
    setQuizSolved([false, false, false])
    setQuizTriedOptions([[], [], []])
    setQuizFeedback(null)
    setMistakes(0)
    setHintsUsed(0)
    setClearSummary(null)
    setShowClearDialog(false)
    sounds.playToggle(true)
  }, [clearTimers, lesson.demo.fen, lesson.puzzles])

  // Board data derivation based on active step
  const activePuzzleIndex = stepToPuzzleIndex(step)
  const activePuzzle = activePuzzleIndex !== null ? lesson.puzzles[activePuzzleIndex] : null

  const activeSnapshot = useMemo(() => {
    if (activePuzzleIndex !== null) {
      return puzzleSnapshots[activePuzzleIndex]
    }
    return demoSnapshot
  }, [activePuzzleIndex, demoSnapshot, puzzleSnapshots])

  const activeSelectedSquare =
    activePuzzleIndex !== null ? puzzleSelectedSquare : step === 'demo' ? demoSelectedSquare : null

  const activeLegalMoves = useMemo(() => {
    if (step === 'quiz') return EMPTY_LEGAL_MOVES
    if (activePuzzleIndex !== null && puzzleSolved[activePuzzleIndex]) return EMPTY_LEGAL_MOVES
    if (step === 'demo' && demoPlayed) return EMPTY_LEGAL_MOVES
    if (!activeSelectedSquare) return EMPTY_LEGAL_MOVES
    return activeSnapshot.legalMovesBySquare.get(activeSelectedSquare) ?? EMPTY_LEGAL_MOVES
  }, [activePuzzleIndex, activeSelectedSquare, activeSnapshot.legalMovesBySquare, demoPlayed, puzzleSolved, step])

  const activeOverlay: TacticVisualOverlay | null = useMemo(() => {
    if (step === 'demo' && demoPlayed) {
      return lesson.demo.overlay
    }
    if (step === 'quiz') {
      return lesson.demo.overlay
    }
    if (activePuzzleIndex !== null && puzzleSolved[activePuzzleIndex]) {
      return lesson.puzzles[activePuzzleIndex].overlay
    }
    return null
  }, [activePuzzleIndex, demoPlayed, lesson.demo.overlay, lesson.puzzles, puzzleSolved, step])

  const hintSquare: SquareName | null = useMemo(() => {
    if (activePuzzle && puzzleHintLevel >= 1 && !puzzleSolved[activePuzzleIndex ?? 0]) {
      return activePuzzle.solutionFrom
    }
    return null
  }, [activePuzzle, activePuzzleIndex, puzzleHintLevel, puzzleSolved])

  const hintTargetSquare: SquareName | null = useMemo(() => {
    if (activePuzzle && puzzleHintLevel >= 2 && !puzzleSolved[activePuzzleIndex ?? 0]) {
      return activePuzzle.solutionTo
    }
    return null
  }, [activePuzzle, activePuzzleIndex, puzzleHintLevel, puzzleSolved])

  const squareMap = useMemo(() => {
    const map = new Map<SquareName, (typeof activeSnapshot.squares)[number]>()
    for (const sq of activeSnapshot.squares) {
      map.set(sq.square, sq)
    }
    return map
  }, [activeSnapshot.squares])

  const handleBoardSquarePress = useCallback(
    (square: SquareName) => {
      if (step === 'quiz') {
        return
      }

      // Demo direct-play support
      if (step === 'demo') {
        if (demoPlayed) return
        const tapped = squareMap.get(square)
        if (!tapped) return

        if (demoSelectedSquare) {
          if (demoSelectedSquare === square) {
            setDemoSelectedSquare(null)
            sounds.playToggle(false)
            return
          }
          if (activeLegalMoves.has(square)) {
            if (demoSelectedSquare === lesson.demo.from && square === lesson.demo.to) {
              playDemoMoveNow()
              return
            }
            sounds.playDangerWarning()
            triggerNudge(square)
            setDemoSelectedSquare(null)
            return
          }
          if (tapped.piece && tapped.piece.color === 'w') {
            setDemoSelectedSquare(square)
            sounds.playSelect()
            return
          }
          setDemoSelectedSquare(null)
          return
        }

        if (tapped.piece && tapped.piece.color === 'w') {
          setDemoSelectedSquare(square)
          sounds.playSelect()
        }
        return
      }

      // Puzzle interaction
      if (activePuzzleIndex === null || !activePuzzle) return
      if (puzzleSolved[activePuzzleIndex]) return

      const tapped = squareMap.get(square)
      if (!tapped) return

      if (puzzleSelectedSquare) {
        if (puzzleSelectedSquare === square) {
          setPuzzleSelectedSquare(null)
          sounds.playToggle(false)
          return
        }

        if (activeLegalMoves.has(square)) {
          const fromSq = puzzleSelectedSquare
          if (fromSq === activePuzzle.solutionFrom && square === activePuzzle.solutionTo) {
            const engine = new ChessEngine(activePuzzle.fen)
            const executed = engine.makeMove(fromSq, square)
            if (!executed) return
            const after = engine.getSnapshot()
            setPuzzleSnapshots((prev) => {
              const next: [GameSnapshot, GameSnapshot, GameSnapshot] = [prev[0], prev[1], prev[2]]
              next[activePuzzleIndex] = after
              return next
            })
            setPuzzleSolved((prev) => {
              const next: [boolean, boolean, boolean] = [prev[0], prev[1], prev[2]]
              next[activePuzzleIndex] = true
              return next
            })
            setPuzzleSelectedSquare(null)
            setPuzzleHintLevel(0)
            setPuzzleCallout({ tone: 'success', text: activePuzzle.successExplanation })
            onEmeraldBurst(square)
            if (after.outcome.status === 'checkmate') {
              sounds.playVictoryFanfare()
            } else {
              sounds.playEmeraldPickup()
            }
            onAnnounce(activePuzzle.successExplanation.en)
            return
          }

          // Wrong legal move: snap back gently with trap-specific hint or nudge
          const trap = activePuzzle.trapHints.find((item) => item.from === fromSq && item.to === square)
          setMistakes((prev) => prev + 1)
          setPuzzleSelectedSquare(null)
          triggerNudge(square)
          sounds.playDangerWarning()
          const msg = trap ? trap.message : activePuzzle.wrongMoveNudge
          setPuzzleCallout({ tone: trap ? 'trap' : 'nudge', text: msg })
          onAnnounce(msg.en)
          return
        }

        if (tapped.piece && tapped.piece.color === 'w') {
          setPuzzleSelectedSquare(square)
          sounds.playSelect()
          return
        }

        setPuzzleSelectedSquare(null)
        return
      }

      if (tapped.piece && tapped.piece.color === 'w') {
        setPuzzleSelectedSquare(square)
        sounds.playSelect()
      }
    },
    [
      activeLegalMoves,
      activePuzzle,
      activePuzzleIndex,
      demoPlayed,
      demoSelectedSquare,
      lesson.demo.from,
      lesson.demo.to,
      onAnnounce,
      onEmeraldBurst,
      playDemoMoveNow,
      puzzleSelectedSquare,
      puzzleSolved,
      squareMap,
      step,
      triggerNudge,
    ],
  )

  const handlePuzzleHint = useCallback(() => {
    if (!activePuzzle || activePuzzleIndex === null || puzzleSolved[activePuzzleIndex]) {
      return
    }
    setHintsUsed((prev) => prev + 1)
    setPuzzleHintLevel((prev) => (prev === 0 ? 1 : 2))
    setPuzzleCallout({ tone: 'hint', text: activePuzzle.hint })
    sounds.playSelect()
    onAnnounce(activePuzzle.hint.en)
  }, [activePuzzle, activePuzzleIndex, onAnnounce, puzzleSolved])

  const handleQuizOptionPress = useCallback(
    (optionId: string) => {
      const currentQ = lesson.quiz[quizIndex]
      const option = currentQ.options.find((opt) => opt.id === optionId)
      if (!option) return
      if (quizSolved[quizIndex]) return

      if (option.isCorrect) {
        sounds.playEmeraldPickup()
        setQuizSolved((prev) => {
          const next: [boolean, boolean, boolean] = [prev[0], prev[1], prev[2]]
          next[quizIndex] = true
          return next
        })
        setQuizFeedback({ isCorrect: true, text: option.feedback })
        onAnnounce(option.feedback.en)
      } else {
        sounds.playDangerWarning()
        setMistakes((prev) => prev + 1)
        setQuizTriedOptions((prev) => {
          const existing = prev[quizIndex]
          if (existing.includes(optionId)) return prev
          const next: [readonly string[], readonly string[], readonly string[]] = [
            prev[0],
            prev[1],
            prev[2],
          ]
          next[quizIndex] = [...existing, optionId]
          return next
        })
        setQuizFeedback({ isCorrect: false, text: option.feedback })
        onAnnounce(option.feedback.en)
      }
    },
    [lesson.quiz, onAnnounce, quizIndex, quizSolved],
  )

  const handleFinishLesson = useCallback(() => {
    const scorePenalty = mistakes + hintsUsed
    const stars = scorePenalty <= 1 ? 3 : scorePenalty <= 3 ? 2 : 1
    const result = onLessonComplete(lesson.id, stars)
    setClearSummary({
      stars,
      newlyEarnedEmeralds: result.newlyEarnedEmeralds,
      isNewBest: result.isNewBest,
    })
    setShowClearDialog(true)
    sounds.playVictoryFanfare()
    onConfetti()
    onAnnounce(`Awesome job, Louis! ${lesson.title.en} completed with ${stars} stars!`)
  }, [hintsUsed, lesson.id, lesson.title.en, mistakes, onAnnounce, onConfetti, onLessonComplete])

  const currentQuestion = lesson.quiz[quizIndex]
  const currentQuestionSolved = quizSolved[quizIndex]
  const currentTriedList = quizTriedOptions[quizIndex]

  const bannerClasses =
    puzzleCallout?.tone === 'trap'
      ? 'bg-orange-100 border-orange-700/60 text-orange-950'
      : puzzleCallout?.tone === 'nudge'
        ? 'bg-amber-100 border-amber-700/60 text-amber-950'
        : puzzleCallout?.tone === 'success'
          ? 'bg-emerald-100 border-emerald-700/60 text-emerald-950'
          : 'bg-sky-100 border-sky-700/60 text-sky-950'

  const stageHeadingBadge =
    step === 'demo' ? UI_COPY.seeItLabel : step === 'quiz' ? UI_COPY.checkItLabel : UI_COPY.tryItLabel

  return (
    <>
      {/* Chessboard Column */}
      <div className="flex flex-col items-center justify-center shrink-0 lg:sticky lg:top-4">
        <BoardCanvas
          squares={activeSnapshot.squares}
          theme={theme}
          dangerVision={dangerVision}
          selectedSquare={activeSelectedSquare}
          lastMove={activeSnapshot.lastMove}
          legalMoves={activeLegalMoves}
          checkedKingSquare={activeSnapshot.checkedKingSquare}
          hintSquare={hintSquare}
          hintTargetSquare={hintTargetSquare}
          nudgeSquare={nudgeSquare}
          tacticOverlay={activeOverlay}
          bursts={bursts}
          showConfetti={showConfetti}
          confettiKey={confettiKey}
          ariaLabel={`${lesson.title.en} chessboard`}
          onSquarePress={handleBoardSquarePress}
        />
      </div>

      {/* Right / Bottom Lesson Panel */}
      <section className="side-panel p-4 flex flex-col gap-3 w-full max-w-2xl lg:w-[25rem] xl:w-[27rem] shrink-0">
        {/* Back to Hub & Lesson Badge */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              clearTimers()
              stopSpeech()
              onBackToHub()
            }}
            className="control-btn px-3 text-sm font-bold cursor-pointer inline-flex items-center gap-1"
          >
            <BiText text={UI_COPY.backToHub} lang={lang} layout="inline" />
          </button>

          <span className="stat-chip px-2.5 py-1 text-xs sm:text-sm font-extrabold uppercase tracking-wide inline-flex items-center gap-1.5">
            <Piece type={lesson.pieceIcon} color="w" theme={theme} className="w-5 h-5" />
            <span>
              L{lesson.level} · 0{lesson.number}
            </span>
          </span>
        </div>

        {/* Title */}
        <div>
          <h2 className="brand-heading text-xl sm:text-2xl font-extrabold leading-tight">
            <BiText text={lesson.title} lang={lang} />
          </h2>
          <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wide opacity-75 mt-1">
            <BiText text={stageHeadingBadge} lang={lang} layout="inline" />
          </p>
        </div>

        {/* Clickable 5-step stepper */}
        <nav
          aria-label="Lesson steps"
          className="flex flex-wrap gap-1.5 p-1 border border-black/15 bg-black/5 rounded-lg"
        >
          {STEP_LIST.map((stepId) => {
            const isCurrent = step === stepId
            const pIdx = stepToPuzzleIndex(stepId)
            const isDone =
              (stepId === 'demo' && demoPlayed) ||
              (pIdx !== null && puzzleSolved[pIdx]) ||
              (stepId === 'quiz' && quizSolved.every(Boolean))

            const labelText: BilingualText =
              stepId === 'demo'
                ? UI_COPY.demoStep
                : stepId === 'quiz'
                  ? UI_COPY.quizStep
                  : { en: `P${(pIdx ?? 0) + 1}`, ja: `P${(pIdx ?? 0) + 1}` }

            return (
              <button
                key={stepId}
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                aria-pressed={isCurrent}
                aria-label={`${stripRuby(labelText.en)}${isDone ? ', completed' : ''}`}
                onClick={() => handleSelectStep(stepId)}
                className="control-btn border-0 flex-1 px-2 text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1"
              >
                <span>
                  <BiText text={labelText} lang={lang} layout="compact" />
                </span>
                {isDone && (
                  <span aria-hidden="true" className="text-emerald-600 font-black">
                    ✓
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* STAGE 1: INTERACTIVE DEMO */}
        {step === 'demo' && (
          <div className="flex flex-col gap-3">
            <div className="stat-chip p-3 bg-black/5 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <h3 className="brand-heading text-base sm:text-lg font-extrabold leading-snug">
                  <BiText text={lesson.demo.title} lang={lang} />
                </h3>
                <SpeakButton
                  text={demoPlayed ? lesson.demo.afterCaption : lesson.demo.intro}
                  lang={lang}
                  muted={muted}
                  compact
                />
              </div>

              <p className="text-sm sm:text-base font-medium leading-snug" style={{ textWrap: 'pretty' }}>
                <BiText text={lesson.conceptSummary} lang={lang} />
              </p>
            </div>

            <div
              role="status"
              className={[
                'rounded-lg border-2 p-3 flex flex-col gap-1.5',
                demoPlayed
                  ? 'bg-emerald-100 border-emerald-700/60 text-emerald-950'
                  : 'bg-sky-100 border-sky-700/60 text-sky-950',
              ].join(' ')}
            >
              <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wide">
                <BiText text={demoPlayed ? UI_COPY.whyItWorks : UI_COPY.seeItLabel} lang={lang} layout="inline" />
              </span>
              <p className="text-sm sm:text-base font-semibold leading-snug" style={{ textWrap: 'pretty' }}>
                <BiText text={demoPlayed ? lesson.demo.afterCaption : lesson.demo.intro} lang={lang} />
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handlePlayDemo}
                className={[
                  'control-btn w-full py-3 text-base font-extrabold cursor-pointer',
                  demoPlayed ? '' : 'control-btn-active',
                ].join(' ')}
              >
                <BiText
                  text={demoPlayed ? UI_COPY.replayDemo : UI_COPY.playDemo}
                  lang={lang}
                  layout="inline"
                />
              </button>

              <button
                type="button"
                onClick={() => handleSelectStep('p1')}
                className={[
                  'control-btn w-full py-3 text-base font-extrabold cursor-pointer',
                  demoPlayed ? 'control-btn-active' : '',
                ].join(' ')}
              >
                <BiText text={UI_COPY.startPuzzles} lang={lang} layout="inline" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 2: BOARD PUZZLES (P1–P3) */}
        {activePuzzle !== null && activePuzzleIndex !== null && (
          <div className="flex flex-col gap-3">
            <div className="stat-chip p-3 bg-black/5 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <h3 className="brand-heading text-base sm:text-lg font-extrabold leading-snug">
                  <span className="mr-1.5">P{activePuzzleIndex + 1}:</span>
                  <BiText text={activePuzzle.title} lang={lang} layout="inline" />
                </h3>
                <SpeakButton text={activePuzzle.prompt} lang={lang} muted={muted} compact />
              </div>

              <p className="text-sm sm:text-base font-semibold leading-snug" style={{ textWrap: 'pretty' }}>
                <BiText text={activePuzzle.prompt} lang={lang} />
              </p>
            </div>

            {puzzleCallout && (
              <div role="status" className={`rounded-lg border-2 p-3 flex flex-col gap-1.5 ${bannerClasses}`}>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wide">
                    <BiText
                      text={
                        puzzleCallout.tone === 'success'
                          ? UI_COPY.whyItWorks
                          : puzzleCallout.tone === 'hint'
                            ? UI_COPY.hint
                            : UI_COPY.coachTitle
                      }
                      lang={lang}
                      layout="inline"
                    />
                  </span>
                  <SpeakButton text={puzzleCallout.text} lang={lang} muted={muted} compact />
                </div>
                <p className="text-sm sm:text-base font-semibold leading-snug" style={{ textWrap: 'pretty' }}>
                  <BiText text={puzzleCallout.text} lang={lang} />
                </p>
              </div>
            )}

            {puzzleSolved[activePuzzleIndex] ? (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (activePuzzleIndex < 2) {
                      handleSelectStep((['p1', 'p2', 'p3'] as const)[activePuzzleIndex + 1])
                    } else {
                      handleSelectStep('quiz')
                    }
                  }}
                  className="control-btn control-btn-active w-full py-3 text-base font-extrabold cursor-pointer"
                >
                  <BiText
                    text={activePuzzleIndex < 2 ? UI_COPY.nextPuzzle : UI_COPY.startQuiz}
                    lang={lang}
                    layout="inline"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => handleResetPuzzle(activePuzzleIndex)}
                  className="control-btn w-full py-2.5 text-sm sm:text-base font-bold cursor-pointer"
                >
                  <BiText text={UI_COPY.resetPuzzle} lang={lang} layout="inline" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handlePuzzleHint}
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
                      <span className="text-xs tabular-nums">({activeSnapshot.dangerSquares.size})</span>
                    )}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleResetPuzzle(activePuzzleIndex)}
                  className="control-btn w-full py-2 text-sm font-bold cursor-pointer"
                >
                  <BiText text={UI_COPY.resetPuzzle} lang={lang} layout="inline" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* STAGE 3: 3-QUESTION BILINGUAL QUIZ */}
        {step === 'quiz' && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="stat-chip px-2.5 py-1 text-sm font-extrabold tabular-nums">
                <BiText text={UI_COPY.quizStep} lang={lang} layout="inline" /> {quizIndex + 1} / 3
              </span>
              <SpeakButton text={currentQuestion.question} lang={lang} muted={muted} compact />
            </div>

            <div className="stat-chip p-3 bg-black/5">
              <h3 className="brand-heading text-base sm:text-lg font-extrabold leading-snug">
                <BiText text={currentQuestion.question} lang={lang} />
              </h3>
            </div>

            <div className="flex flex-col gap-2">
              {currentQuestion.options.map((opt, idx) => {
                const triedWrong = currentTriedList.includes(opt.id)
                const isSelectedCorrect = currentQuestionSolved && opt.isCorrect
                const letter = ['A', 'B', 'C'][idx] ?? ''

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={currentQuestionSolved && !opt.isCorrect}
                    onClick={() => handleQuizOptionPress(opt.id)}
                    className={[
                      'control-btn w-full px-3 py-2.5 text-left flex items-start gap-2.5 text-sm sm:text-base font-bold cursor-pointer',
                      isSelectedCorrect
                        ? 'quiz-option-correct'
                        : triedWrong
                          ? 'quiz-option-wrong'
                          : '',
                    ].join(' ')}
                  >
                    <span className="shrink-0 w-6 h-6 rounded-full bg-black/10 flex items-center justify-center text-xs font-black">
                      {isSelectedCorrect ? '✓' : letter}
                    </span>
                    <span className="flex-1 min-w-0 leading-snug">
                      <BiText text={opt.label} lang={lang} />
                    </span>
                  </button>
                )
              })}
            </div>

            {quizFeedback && (
              <div
                role="status"
                className={[
                  'rounded-lg border-2 p-3 flex flex-col gap-1.5',
                  quizFeedback.isCorrect
                    ? 'bg-emerald-100 border-emerald-700/60 text-emerald-950'
                    : 'bg-orange-100 border-orange-700/60 text-orange-950',
                ].join(' ')}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wide">
                    <BiText
                      text={quizFeedback.isCorrect ? UI_COPY.correctAnswer : UI_COPY.tryAnotherAnswer}
                      lang={lang}
                      layout="inline"
                    />
                  </span>
                  <SpeakButton text={quizFeedback.text} lang={lang} muted={muted} compact />
                </div>
                <p className="text-sm sm:text-base font-semibold leading-snug" style={{ textWrap: 'pretty' }}>
                  <BiText text={quizFeedback.text} lang={lang} />
                </p>
              </div>
            )}

            {currentQuestionSolved && (
              <button
                type="button"
                onClick={() => {
                  stopSpeech()
                  setQuizFeedback(null)
                  if (quizIndex < 2) {
                    setQuizIndex((quizIndex + 1) as 0 | 1 | 2)
                  } else {
                    handleFinishLesson()
                  }
                }}
                className="control-btn control-btn-active w-full py-3 text-base font-extrabold cursor-pointer"
              >
                <BiText
                  text={quizIndex < 2 ? UI_COPY.nextQuestion : UI_COPY.finishLesson}
                  lang={lang}
                  layout="inline"
                />
              </button>
            )}
          </div>
        )}
      </section>

      <StrategyClearDialog
        lesson={lesson}
        summary={clearSummary}
        showDialog={showClearDialog}
        hasNextLesson={nextLessonId !== null}
        theme={theme}
        lang={lang}
        muted={muted}
        onNextLesson={() => {
          setShowClearDialog(false)
          if (nextLessonId) {
            onSelectLesson(nextLessonId)
          }
        }}
        onReplay={handleReplayLesson}
        onBackToHub={() => {
          setShowClearDialog(false)
          onBackToHub()
        }}
        onDismiss={() => setShowClearDialog(false)}
      />
    </>
  )
}

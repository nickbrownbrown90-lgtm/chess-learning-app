import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Square as SquareName } from 'chess.js'
import { Board, BoardCanvas } from './components/Board'
import type { EmeraldBurstEvent } from './components/BoardEffects'
import { DojoDialogs, type DojoClearSummary } from './components/DojoDialogs'
import { DojoShelf } from './components/DojoPanel'
import { DrillsHub } from './components/DrillsHub'
import { FreePlayPanel } from './components/FreePlayPanel'
import { KnightHuntDialog } from './components/KnightHuntDialog'
import { KnightHuntPanel } from './components/KnightHuntPanel'
import { MissionCard, type MissionCallout } from './components/MissionCard'
import { PawnWarsDialog } from './components/PawnWarsDialog'
import { PawnWarsPanel } from './components/PawnWarsPanel'
import { StrategyLessonView } from './components/StrategyLessonView'
import { TopNav, type AppMode } from './components/TopNav'
import { chooseBotMove, type FreePlayOpponent } from './lib/bots'
import {
  ChessEngine,
  PIECE_NAMES,
  colorLabel,
  drawReasonLabel,
  type GameSnapshot,
  type PendingPromotion,
  type PromotionPiece,
  type ThemeMode,
} from './lib/chessEngine'
import {
  getFreePlayCoachHint,
  getPawnWarsCoachHint,
  type CoachHint,
} from './lib/coachHints'
import {
  applyDojoMove,
  buildDojoBoardSquares,
  craftDiamondQueen,
  createDojoState,
  getDojoHint,
  getDojoLegalMoves,
  getDojoLevel,
  getGuardianSquareSet,
  getObstacleMap,
  undoDojoMove,
  type DojoHint,
  type DojoState,
} from './lib/dojoEngine'
import {
  DOJO_LEVEL_COPY,
  EMERALD_CHEERS,
  loadLanguageMode,
  saveLanguageMode,
  themeAnnouncement,
  type LanguageMode,
} from './lib/i18n'
import {
  applyKnightHuntMove,
  buildKnightHuntBoardSquares,
  chooseKnightHuntAiMove,
  createKnightHuntState,
  getKnightHuntHint,
  getKnightHuntLegalMoves,
  undoKnightHuntMove,
  type KnightHuntHint,
  type KnightHuntOpponent,
  type KnightHuntState,
} from './lib/knightHuntEngine'
import {
  applyPawnWarsMove,
  buildPawnWarsBoardSquares,
  choosePawnWarsAiMove,
  createPawnWarsState,
  getPawnWarsLegalMoves,
  pawnWarsReasonLabel,
  undoPawnWarsMove,
  type PawnWarsPlayMode,
  type PawnWarsState,
} from './lib/pawnWarsEngine'
import {
  BOT_WIN_EMERALDS,
  loadDojoProgress,
  recordDojoLevelCompletion,
  recordFreePlayBotWin,
  recordKnightHuntBotWin,
  recordPawnWarsBotWin,
  recordStrategyLessonCompletion,
  saveDojoProgress,
  setUnlockAllDojo,
  type BotTierId,
  type CraftChessDojoProgress,
  type DojoLevelId,
  type StrategyLessonId,
} from './lib/progressStorage'
import { getStrategyLesson } from './lib/strategyCatalog'
import { sounds } from './lib/sounds'
import { stopSpeech } from './lib/speech'

type DrillsSubView =
  | { kind: 'hub' }
  | { kind: 'pawn-wars' }
  | { kind: 'knight-hunt' }
  | { kind: 'strategy'; lessonId: StrategyLessonId }

const EMPTY_LEGAL_MOVES = new Map<SquareName, { isCapture: boolean }>()

export default function App() {
  const [activeMode, setActiveMode] = useState<AppMode>('dojo')
  const [drillsView, setDrillsView] = useState<DrillsSubView>({ kind: 'hub' })
  const [theme, setTheme] = useState<ThemeMode>('blocky')
  const [lang, setLang] = useState<LanguageMode>(() => loadLanguageMode())
  const [dangerVision, setDangerVision] = useState(false)
  const [muted, setMuted] = useState(() => sounds.isMuted())
  const [progress, setProgress] = useState<CraftChessDojoProgress>(() => loadDojoProgress())
  const [announcement, setAnnouncement] = useState(
    "Louis's Meadow Chess loaded. Piece Dojo Mission 1: Minecart Express.",
  )

  // Shared transient visual FX state
  const [bursts, setBursts] = useState<EmeraldBurstEvent[]>([])
  const [showConfetti, setShowConfetti] = useState(false)
  const [confettiKey, setConfettiKey] = useState(0)

  // Piece Dojo state
  const [activeDojoLevelId, setActiveDojoLevelId] = useState<DojoLevelId>(1)
  const [dojoState, setDojoState] = useState<DojoState>(() => createDojoState(1))
  const [dojoSelectedSquare, setDojoSelectedSquare] = useState<SquareName | null>(() => {
    const initial = createDojoState(1)
    return initial.pieceSquare
  })
  const [showDojoBriefing, setShowDojoBriefing] = useState(true)
  const [dojoActiveHint, setDojoActiveHint] = useState<DojoHint | null>(null)
  const [dojoCallout, setDojoCallout] = useState<MissionCallout>(null)
  const [dojoNudgeSquare, setDojoNudgeSquare] = useState<SquareName | null>(null)
  const [dojoClearSummary, setDojoClearSummary] = useState<DojoClearSummary | null>(null)
  const [showDojoClearDialog, setShowDojoClearDialog] = useState(false)
  const cheerIndexRef = useRef(0)

  // Pawn Wars state (inside Drills & Strategies)
  const [pawnWarsPlayMode, setPawnWarsPlayMode] = useState<PawnWarsPlayMode>('bot')
  const [pawnWarsState, setPawnWarsState] = useState<PawnWarsState>(() => createPawnWarsState())
  const [pawnWarsSelectedSquare, setPawnWarsSelectedSquare] = useState<SquareName | null>(null)
  const [pawnWarsDialogDismissed, setPawnWarsDialogDismissed] = useState(false)
  const [pawnWarsLastReward, setPawnWarsLastReward] = useState(0)
  const [pawnWarsCoachHint, setPawnWarsCoachHint] = useState<CoachHint | null>(null)

  const pawnWarsAiThinking =
    activeMode === 'drills' &&
    drillsView.kind === 'pawn-wars' &&
    pawnWarsPlayMode === 'bot' &&
    pawnWarsState.outcome.status === 'playing' &&
    pawnWarsState.turn === 'b'

  // Knight Treasure Hunt state (inside Drills & Strategies)
  const [knightHuntOpponent, setKnightHuntOpponent] = useState<KnightHuntOpponent>('friendly')
  const [knightHuntState, setKnightHuntState] = useState<KnightHuntState>(() =>
    createKnightHuntState(),
  )
  const [knightHuntSelectedSquare, setKnightHuntSelectedSquare] = useState<SquareName | null>(null)
  const [knightHuntDialogDismissed, setKnightHuntDialogDismissed] = useState(false)
  const [knightHuntLastReward, setKnightHuntLastReward] = useState(0)
  const [knightHuntHint, setKnightHuntHint] = useState<KnightHuntHint | null>(null)

  const knightHuntAiThinking =
    activeMode === 'drills' &&
    drillsView.kind === 'knight-hunt' &&
    knightHuntOpponent !== 'local' &&
    knightHuntState.outcome.status === 'playing' &&
    knightHuntState.turn === 'b'

  // Free Play state (preserved in memory when switching tabs)
  const [freePlayEngine] = useState(() => new ChessEngine())
  const [freePlaySnapshot, setFreePlaySnapshot] = useState<GameSnapshot>(() =>
    freePlayEngine.getSnapshot(),
  )
  const [freePlayOpponent, setFreePlayOpponent] = useState<FreePlayOpponent>('tier1')
  const [freePlaySelectedSquare, setFreePlaySelectedSquare] = useState<SquareName | null>(null)
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null)
  const [freePlayGameOverDismissed, setFreePlayGameOverDismissed] = useState(false)
  const [freePlayCoachHint, setFreePlayCoachHint] = useState<CoachHint | null>(null)
  const [freePlayLastBotReward, setFreePlayLastBotReward] = useState(0)
  const [freePlayLastBotBadge, setFreePlayLastBotBadge] = useState<BotTierId | null>(null)

  const freePlayAiThinking =
    activeMode === 'free-play' &&
    freePlayOpponent !== 'local' &&
    freePlaySnapshot.outcome.status === 'playing' &&
    freePlaySnapshot.turn === 'b'

  // Timer refs for clean cancellation on mode switch / reset / undo / unmount
  const aiTimerRef = useRef<number | null>(null)
  const knightAiTimerRef = useRef<number | null>(null)
  const freePlayAiTimerRef = useRef<number | null>(null)
  const fxTimerRef = useRef<number | null>(null)
  const nudgeTimerRef = useRef<number | null>(null)
  const burstTimersRef = useRef<Set<number>>(new Set())
  const burstIdRef = useRef(0)

  const clearAiTimer = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current)
      aiTimerRef.current = null
    }
  }, [])

  const clearKnightAiTimer = useCallback(() => {
    if (knightAiTimerRef.current !== null) {
      window.clearTimeout(knightAiTimerRef.current)
      knightAiTimerRef.current = null
    }
  }, [])

  const clearFreePlayAiTimer = useCallback(() => {
    if (freePlayAiTimerRef.current !== null) {
      window.clearTimeout(freePlayAiTimerRef.current)
      freePlayAiTimerRef.current = null
    }
  }, [])

  const clearTransientFx = useCallback(() => {
    if (fxTimerRef.current !== null) {
      window.clearTimeout(fxTimerRef.current)
      fxTimerRef.current = null
    }
    if (nudgeTimerRef.current !== null) {
      window.clearTimeout(nudgeTimerRef.current)
      nudgeTimerRef.current = null
    }
    for (const id of burstTimersRef.current) {
      window.clearTimeout(id)
    }
    burstTimersRef.current.clear()
    setBursts([])
    setShowConfetti(false)
    setDojoNudgeSquare(null)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = lang === 'ja' ? 'ja' : 'en'
  }, [lang])

  useEffect(() => {
    const burstTimers = burstTimersRef.current
    return () => {
      stopSpeech()
      if (aiTimerRef.current !== null) window.clearTimeout(aiTimerRef.current)
      if (knightAiTimerRef.current !== null) window.clearTimeout(knightAiTimerRef.current)
      if (freePlayAiTimerRef.current !== null) window.clearTimeout(freePlayAiTimerRef.current)
      if (fxTimerRef.current !== null) window.clearTimeout(fxTimerRef.current)
      if (nudgeTimerRef.current !== null) window.clearTimeout(nudgeTimerRef.current)
      for (const id of burstTimers) {
        window.clearTimeout(id)
      }
      burstTimers.clear()
    }
  }, [])

  const spawnEmeraldBurst = useCallback((square: SquareName) => {
    const id = burstIdRef.current + 1
    burstIdRef.current = id
    setBursts((prev) => [...prev, { id, square }])
    const timeoutId = window.setTimeout(() => {
      burstTimersRef.current.delete(timeoutId)
      setBursts((prev) => prev.filter((item) => item.id !== id))
    }, 750)
    burstTimersRef.current.add(timeoutId)
  }, [])

  const triggerConfetti = useCallback(() => {
    setConfettiKey((prev) => prev + 1)
    setShowConfetti(true)
  }, [])

  const triggerNudgeSquare = useCallback((square: SquareName) => {
    if (nudgeTimerRef.current !== null) {
      window.clearTimeout(nudgeTimerRef.current)
    }
    setDojoNudgeSquare(square)
    nudgeTimerRef.current = window.setTimeout(() => {
      nudgeTimerRef.current = null
      setDojoNudgeSquare(null)
    }, 350)
  }, [])

  const persistDojoCompletion = useCallback(
    (levelId: DojoLevelId, moves: number, stars: number) => {
      const level = getDojoLevel(levelId)
      const result = recordDojoLevelCompletion(
        progress,
        levelId,
        moves,
        stars,
        level.emeralds.length,
      )
      setProgress(result.next)
      saveDojoProgress(result.next)
      setDojoClearSummary({
        levelId,
        moves,
        stars,
        newlyEarnedEmeralds: result.newlyEarnedEmeralds,
        isNewBest: result.isNewBest,
        unlockedNewLevel: result.unlockedNewLevel,
      })
      setShowDojoClearDialog(true)
      return result
    },
    [progress],
  )

  const handleLangChange = useCallback(
    (nextLang: LanguageMode) => {
      if (nextLang === lang) return
      stopSpeech()
      setLang(nextLang)
      saveLanguageMode(nextLang)
      sounds.playToggle(true)
      setAnnouncement(
        nextLang === 'en'
          ? 'Language set to English.'
          : nextLang === 'ja'
            ? 'Language set to Japanese.'
            : 'Language set to English and Japanese.',
      )
    },
    [lang],
  )

  const resetMiniGameStates = useCallback(() => {
    setPawnWarsState(createPawnWarsState())
    setPawnWarsSelectedSquare(null)
    setPawnWarsDialogDismissed(false)
    setPawnWarsLastReward(0)
    setPawnWarsCoachHint(null)

    setKnightHuntState(createKnightHuntState())
    setKnightHuntSelectedSquare(null)
    setKnightHuntDialogDismissed(false)
    setKnightHuntLastReward(0)
    setKnightHuntHint(null)
  }, [])

  const openDrillsSubView = useCallback(
    (nextView: DrillsSubView) => {
      stopSpeech()
      clearAiTimer()
      clearKnightAiTimer()
      clearTransientFx()
      resetMiniGameStates()
      setActiveMode('drills')
      setDrillsView(nextView)
      sounds.playToggle(true)
      if (nextView.kind === 'hub') {
        setAnnouncement('Drills and Strategies Hub.')
      } else if (nextView.kind === 'pawn-wars') {
        setAnnouncement("Switched to Pawn Wars. Louis's turn to move.")
      } else if (nextView.kind === 'knight-hunt') {
        setAnnouncement("Switched to Knight Treasure Hunt. Louis's turn to move.")
      } else {
        const lesson = getStrategyLesson(nextView.lessonId)
        setAnnouncement(`Opened strategy lesson: ${lesson.title.en}.`)
      }
    },
    [clearAiTimer, clearKnightAiTimer, clearTransientFx, resetMiniGameStates],
  )

  const handleModeChange = useCallback(
    (nextMode: AppMode) => {
      if (nextMode === activeMode) {
        if (nextMode === 'drills' && drillsView.kind !== 'hub') {
          openDrillsSubView({ kind: 'hub' })
        }
        return
      }
      stopSpeech()
      clearAiTimer()
      clearKnightAiTimer()
      clearFreePlayAiTimer()
      clearTransientFx()

      setFreePlaySelectedSquare(null)
      setPendingPromotion(null)
      setFreePlayGameOverDismissed(false)
      setFreePlayCoachHint(null)

      const freshDojo = createDojoState(activeDojoLevelId)
      setDojoState(freshDojo)
      setDojoSelectedSquare(freshDojo.pieceSquare)
      setDojoActiveHint(null)
      setDojoCallout(null)
      setDojoClearSummary(null)
      setShowDojoClearDialog(false)
      setShowDojoBriefing(false)

      resetMiniGameStates()
      if (nextMode === 'drills') {
        setDrillsView({ kind: 'hub' })
      }

      setActiveMode(nextMode)
      sounds.playToggle(true)

      if (nextMode === 'dojo') {
        const copy = DOJO_LEVEL_COPY[activeDojoLevelId]
        setAnnouncement(`Switched to Piece Dojo. Mission ${activeDojoLevelId}: ${copy.title.en}.`)
      } else if (nextMode === 'drills') {
        setAnnouncement('Switched to Drills and Strategies Hub.')
      } else {
        setAnnouncement(
          `Switched to Free Play. ${colorLabel(freePlaySnapshot.turn)} to move.`,
        )
      }
    },
    [
      activeDojoLevelId,
      activeMode,
      clearAiTimer,
      clearFreePlayAiTimer,
      clearKnightAiTimer,
      clearTransientFx,
      drillsView.kind,
      freePlaySnapshot.turn,
      openDrillsSubView,
      resetMiniGameStates,
    ],
  )

  const handleThemeChange = useCallback(
    (nextTheme: ThemeMode) => {
      if (nextTheme === theme) {
        return
      }
      setTheme(nextTheme)
      sounds.playToggle(nextTheme === 'blocky')
      setAnnouncement(themeAnnouncement(nextTheme).en)
    },
    [theme],
  )

  const handleToggleMute = useCallback(() => {
    const nextMuted = sounds.toggleMuted()
    if (nextMuted) {
      stopSpeech()
    }
    setMuted(nextMuted)
    setAnnouncement(nextMuted ? 'Sound effects muted.' : 'Sound effects enabled.')
  }, [])

  // ---------------------------------------------------------------------------
  // Piece Dojo derived values & handlers
  // ---------------------------------------------------------------------------
  const dojoLevelConfig = useMemo(() => getDojoLevel(activeDojoLevelId), [activeDojoLevelId])
  const dojoObstacles = useMemo(() => getObstacleMap(dojoLevelConfig), [dojoLevelConfig])
  const dojoGuardianSquares = useMemo(
    () => getGuardianSquareSet(dojoLevelConfig),
    [dojoLevelConfig],
  )
  const dojoSquares = useMemo(() => buildDojoBoardSquares(dojoState), [dojoState])
  const dojoLegalMoves = useMemo(() => {
    if (dojoSelectedSquare !== dojoState.pieceSquare || dojoState.status !== 'playing') {
      return EMPTY_LEGAL_MOVES
    }
    return getDojoLegalMoves(dojoState)
  }, [dojoSelectedSquare, dojoState])

  const loadDojoLevel = useCallback(
    (levelId: DojoLevelId, openBriefing: boolean) => {
      stopSpeech()
      clearTransientFx()
      const fresh = createDojoState(levelId)
      setActiveDojoLevelId(levelId)
      setDojoState(fresh)
      setDojoSelectedSquare(fresh.pieceSquare)
      setDojoActiveHint(null)
      setDojoCallout(null)
      setDojoClearSummary(null)
      setShowDojoClearDialog(false)
      setShowDojoBriefing(openBriefing)
      const copy = DOJO_LEVEL_COPY[levelId]
      setAnnouncement(`Mission ${levelId}: ${copy.title.en}. ${copy.shortGoal.en}`)
    },
    [clearTransientFx],
  )

  const handleDojoSelectLevel = useCallback(
    (levelId: DojoLevelId) => {
      const isUnlocked = progress.unlockAllDojo || levelId <= progress.unlockedLevel
      if (!isUnlocked) {
        return
      }
      sounds.playToggle(true)
      loadDojoLevel(levelId, true)
    },
    [loadDojoLevel, progress.unlockAllDojo, progress.unlockedLevel],
  )

  const handleToggleUnlockAll = useCallback(() => {
    const next = setUnlockAllDojo(progress, !progress.unlockAllDojo)
    setProgress(next)
    saveDojoProgress(next)
    sounds.playToggle(next.unlockAllDojo)
    setAnnouncement(
      next.unlockAllDojo
        ? 'All Piece Dojo missions unlocked for practice.'
        : 'Progressive mission unlocking enabled.',
    )
  }, [progress])

  const handleDojoHint = useCallback(() => {
    if (dojoState.status !== 'playing') {
      return
    }
    const hint = getDojoHint(dojoState)
    if (!hint) {
      return
    }
    setDojoCallout(null)
    setDojoActiveHint(hint)
    sounds.playSelect()
    setAnnouncement(
      hint.targetSquare
        ? `Hint for Louis: try ${hint.targetSquare.toUpperCase()}.`
        : 'Hint for Louis: tap Undo to go back.',
    )
  }, [dojoState])

  const handleDojoSquarePress = useCallback(
    (square: SquareName) => {
      if (dojoState.status !== 'playing') {
        return
      }

      // Keep piece selected when tapping own piece
      if (square === dojoState.pieceSquare) {
        setDojoSelectedSquare(square)
        sounds.playSelect()
        return
      }

      const currentMoves = getDojoLegalMoves(dojoState)
      if (currentMoves.has(square)) {
        const result = applyDojoMove(dojoState, square)
        if (!result) {
          return
        }
        setDojoState(result.state)
        setDojoSelectedSquare(result.state.status === 'playing' ? result.state.pieceSquare : null)
        setDojoActiveHint(null)

        if (result.collectedEmerald) {
          spawnEmeraldBurst(result.collectedEmerald)
          const cheer = EMERALD_CHEERS[cheerIndexRef.current % EMERALD_CHEERS.length]
          cheerIndexRef.current += 1
          setDojoCallout({ tone: 'cheer', text: cheer })

          if (result.capturedEnemy) {
            sounds.playPawnCapture()
            if (fxTimerRef.current !== null) {
              window.clearTimeout(fxTimerRef.current)
            }
            fxTimerRef.current = window.setTimeout(() => {
              fxTimerRef.current = null
              sounds.playEmeraldPickup()
            }, 90)
          } else {
            sounds.playEmeraldPickup()
          }
        } else {
          setDojoCallout(null)
          if (result.capturedEnemy) {
            sounds.playPawnCapture()
          } else {
            sounds.playMove(theme)
          }
        }

        if (result.becameStuck) {
          sounds.playDangerWarning()
          setAnnouncement('Piece is stuck, Louis! Tap Undo or Restart.')
          return
        }

        if (result.needsEmeraldsForPortal) {
          sounds.playDangerWarning()
          setAnnouncement('Grab all remaining emeralds before entering the portal, Louis!')
          return
        }

        if (result.awaitingCraftNow) {
          setAnnouncement('Louis reached E8 with both emeralds! Craft Diamond Queen ready.')
          return
        }

        if (result.completedNow) {
          sounds.playVictoryFanfare()
          triggerConfetti()
          const completion = persistDojoCompletion(
            result.state.levelId,
            result.state.moves,
            result.state.earnedStars,
          )
          setAnnouncement(
            `Awesome job, Louis! Mission ${result.state.levelId} cleared in ${result.state.moves} moves! ${result.state.earnedStars} stars.${
              completion.newlyEarnedEmeralds > 0
                ? ` Earned ${completion.newlyEarnedEmeralds} emeralds.`
                : ''
            }`,
          )
          return
        }

        setAnnouncement(
          result.collectedEmerald
            ? `Nice grab, Louis! Emerald on ${square.toUpperCase()}. ${result.state.remainingEmeralds.size} left.`
            : `Moved to ${square.toUpperCase()}.`,
        )
        return
      }

      // Friendly mis-tap handling: keep Louis's piece selected, nudge gently, and explain movement!
      setDojoSelectedSquare(dojoState.pieceSquare)
      triggerNudgeSquare(square)
      const nudgeCopy = DOJO_LEVEL_COPY[dojoState.levelId].misTapNudge
      setDojoCallout({ tone: 'nudge', text: nudgeCopy })
      sounds.playDangerWarning()
      setAnnouncement(nudgeCopy.en)
    },
    [
      dojoState,
      persistDojoCompletion,
      spawnEmeraldBurst,
      theme,
      triggerConfetti,
      triggerNudgeSquare,
    ],
  )

  const handleCraftDiamondQueen = useCallback(() => {
    if (dojoState.status !== 'awaiting_craft') {
      return
    }
    const crafted = craftDiamondQueen(dojoState)
    setDojoState(crafted)
    setDojoSelectedSquare(null)
    sounds.playVictoryFanfare()
    triggerConfetti()
    const completion = persistDojoCompletion(crafted.levelId, crafted.moves, crafted.earnedStars)
    setAnnouncement(
      `Diamond Queen crafted, Louis! Villager March cleared in ${crafted.moves} moves with ${crafted.earnedStars} stars.${
        completion.newlyEarnedEmeralds > 0
          ? ` Earned ${completion.newlyEarnedEmeralds} emeralds.`
          : ''
      }`,
    )
  }, [dojoState, persistDojoCompletion, triggerConfetti])

  const handleDojoUndo = useCallback(() => {
    const undone = undoDojoMove(dojoState)
    if (!undone) {
      return
    }
    clearTransientFx()
    setDojoState(undone)
    setDojoSelectedSquare(undone.pieceSquare)
    setDojoActiveHint(null)
    setDojoCallout(null)
    setShowDojoClearDialog(false)
    setDojoClearSummary(null)
    sounds.playUndo()
    setAnnouncement(`Undo: back to ${undone.pieceSquare.toUpperCase()}. Moves: ${undone.moves}.`)
  }, [clearTransientFx, dojoState])

  const handleDojoRestart = useCallback(() => {
    sounds.playToggle(true)
    loadDojoLevel(activeDojoLevelId, false)
  }, [activeDojoLevelId, loadDojoLevel])

  const handleDojoNextLevel = useCallback(() => {
    const nextId = Math.min(6, activeDojoLevelId + 1) as DojoLevelId
    sounds.playToggle(true)
    loadDojoLevel(nextId, true)
  }, [activeDojoLevelId, loadDojoLevel])

  // ---------------------------------------------------------------------------
  // Pawn Wars derived values & handlers
  // ---------------------------------------------------------------------------
  const pawnWarsDangerAttacker = useMemo(
    () => (pawnWarsPlayMode === 'bot' ? 'b' : pawnWarsState.turn === 'w' ? 'b' : 'w'),
    [pawnWarsPlayMode, pawnWarsState.turn],
  )
  const pawnWarsSquares = useMemo(
    () => buildPawnWarsBoardSquares(pawnWarsState, pawnWarsDangerAttacker),
    [pawnWarsDangerAttacker, pawnWarsState],
  )
  const pawnWarsDangerCount = useMemo(
    () => pawnWarsSquares.reduce((acc, sq) => (sq.isDanger ? acc + 1 : acc), 0),
    [pawnWarsSquares],
  )
  const pawnWarsLegalMovesBySquare = useMemo(
    () => getPawnWarsLegalMoves(pawnWarsState.board, pawnWarsState.turn),
    [pawnWarsState.board, pawnWarsState.turn],
  )
  const pawnWarsSelectedLegalMoves = useMemo(() => {
    if (!pawnWarsSelectedSquare || pawnWarsState.outcome.status !== 'playing') {
      return EMPTY_LEGAL_MOVES
    }
    if (pawnWarsPlayMode === 'bot' && pawnWarsState.turn !== 'w') {
      return EMPTY_LEGAL_MOVES
    }
    return pawnWarsLegalMovesBySquare.get(pawnWarsSelectedSquare) ?? EMPTY_LEGAL_MOVES
  }, [
    pawnWarsLegalMovesBySquare,
    pawnWarsPlayMode,
    pawnWarsSelectedSquare,
    pawnWarsState.outcome.status,
    pawnWarsState.turn,
  ])

  const finalizePawnWarsMove = useCallback(
    (nextState: PawnWarsState, isCapture: boolean, movedTo: SquareName) => {
      setPawnWarsState(nextState)
      setPawnWarsSelectedSquare(null)
      setPawnWarsDialogDismissed(false)
      setPawnWarsCoachHint(null)

      if (nextState.outcome.status === 'win') {
        const { winner, reason } = nextState.outcome
        const isCelebratedWin = pawnWarsPlayMode === 'local' || winner === 'w'
        if (isCelebratedWin) {
          sounds.playVictoryFanfare()
          triggerConfetti()
        } else {
          sounds.playGameOver(false)
        }

        if (pawnWarsPlayMode === 'bot' && winner === 'w') {
          const reward = recordPawnWarsBotWin(progress)
          setProgress(reward.next)
          saveDojoProgress(reward.next)
          setPawnWarsLastReward(reward.earnedEmeralds)
          setAnnouncement(
            `Awesome win, Louis! ${pawnWarsReasonLabel(reason)} Earned ${reward.earnedEmeralds} emeralds.`,
          )
        } else {
          setPawnWarsLastReward(0)
          setAnnouncement(`${colorLabel(winner)} wins! ${pawnWarsReasonLabel(reason)}`)
        }
        return
      }

      if (nextState.outcome.status === 'draw') {
        setPawnWarsLastReward(0)
        sounds.playGameOver(false)
        setAnnouncement('Pawn Wars ended in a draw with equal pawns remaining.')
        return
      }

      if (isCapture) {
        sounds.playPawnCapture()
      } else {
        sounds.playMove(theme)
      }
      setAnnouncement(
        `${isCapture ? 'Captured on' : 'Moved to'} ${movedTo.toUpperCase()}. ${colorLabel(nextState.turn)} to move.`,
      )
    },
    [pawnWarsPlayMode, progress, theme, triggerConfetti],
  )

  useEffect(() => {
    if (
      activeMode !== 'drills' ||
      drillsView.kind !== 'pawn-wars' ||
      pawnWarsPlayMode !== 'bot' ||
      pawnWarsState.outcome.status !== 'playing' ||
      pawnWarsState.turn !== 'b'
    ) {
      return
    }

    const timerId = window.setTimeout(() => {
      aiTimerRef.current = null
      const aiMove = choosePawnWarsAiMove(pawnWarsState.board)
      if (!aiMove) return
      const applied = applyPawnWarsMove(pawnWarsState, aiMove.from, aiMove.to)
      if (!applied) return
      finalizePawnWarsMove(applied.state, applied.isCapture, aiMove.to)
    }, 400)
    aiTimerRef.current = timerId

    return () => {
      window.clearTimeout(timerId)
      if (aiTimerRef.current === timerId) {
        aiTimerRef.current = null
      }
    }
  }, [activeMode, drillsView.kind, finalizePawnWarsMove, pawnWarsPlayMode, pawnWarsState])

  const handlePawnWarsSquarePress = useCallback(
    (square: SquareName) => {
      if (pawnWarsState.outcome.status !== 'playing' || pawnWarsAiThinking) {
        return
      }
      if (pawnWarsPlayMode === 'bot' && pawnWarsState.turn !== 'w') {
        return
      }

      const occupiedColor = pawnWarsState.board.get(square) ?? null
      if (pawnWarsSelectedSquare) {
        if (pawnWarsSelectedSquare === square) {
          setPawnWarsSelectedSquare(null)
          sounds.playToggle(false)
          return
        }
        if (pawnWarsSelectedLegalMoves.has(square)) {
          const applied = applyPawnWarsMove(pawnWarsState, pawnWarsSelectedSquare, square)
          if (applied) {
            finalizePawnWarsMove(applied.state, applied.isCapture, square)
          }
          return
        }
        if (occupiedColor === pawnWarsState.turn) {
          setPawnWarsSelectedSquare(square)
          sounds.playSelect()
          return
        }
        setPawnWarsSelectedSquare(null)
        return
      }

      if (occupiedColor === pawnWarsState.turn) {
        setPawnWarsSelectedSquare(square)
        sounds.playSelect()
      }
    },
    [
      finalizePawnWarsMove,
      pawnWarsAiThinking,
      pawnWarsPlayMode,
      pawnWarsSelectedLegalMoves,
      pawnWarsSelectedSquare,
      pawnWarsState,
    ],
  )

  const handlePawnWarsHint = useCallback(() => {
    const hint = getPawnWarsCoachHint(pawnWarsState, pawnWarsPlayMode)
    setPawnWarsCoachHint(hint)
    sounds.playSelect()
    setAnnouncement('Coach hint ready for Louis.')
  }, [pawnWarsPlayMode, pawnWarsState])

  const handlePawnWarsUndo = useCallback(() => {
    const wasAiThinking = aiTimerRef.current !== null
    clearAiTimer()
    const plies: 1 | 2 =
      pawnWarsPlayMode === 'bot' && !wasAiThinking && pawnWarsState.turn === 'w' ? 2 : 1
    const restored = undoPawnWarsMove(pawnWarsState, plies)
    if (!restored) {
      return
    }
    clearTransientFx()
    setPawnWarsState(restored)
    setPawnWarsSelectedSquare(null)
    setPawnWarsDialogDismissed(false)
    setPawnWarsLastReward(0)
    setPawnWarsCoachHint(null)
    sounds.playUndo()
    setAnnouncement(`Undo: ${colorLabel(restored.turn)} to move.`)
  }, [clearAiTimer, clearTransientFx, pawnWarsPlayMode, pawnWarsState])

  const handlePawnWarsReset = useCallback(() => {
    clearAiTimer()
    clearTransientFx()
    setPawnWarsState(createPawnWarsState())
    setPawnWarsSelectedSquare(null)
    setPawnWarsDialogDismissed(false)
    setPawnWarsLastReward(0)
    setPawnWarsCoachHint(null)
    sounds.playToggle(true)
    setAnnouncement("Pawn Wars reset. Louis's turn.")
  }, [clearAiTimer, clearTransientFx])

  const handlePawnWarsPlayModeChange = useCallback(
    (nextPlayMode: PawnWarsPlayMode) => {
      if (nextPlayMode === pawnWarsPlayMode) {
        return
      }
      clearAiTimer()
      clearTransientFx()
      setPawnWarsPlayMode(nextPlayMode)
      setPawnWarsState(createPawnWarsState())
      setPawnWarsSelectedSquare(null)
      setPawnWarsDialogDismissed(false)
      setPawnWarsLastReward(0)
      setPawnWarsCoachHint(null)
      sounds.playToggle(true)
      setAnnouncement(
        nextPlayMode === 'bot'
          ? "Pawn Wars set to vs. Bot. Louis's turn."
          : 'Pawn Wars set to 2-Player local. White to move.',
      )
    },
    [clearAiTimer, clearTransientFx, pawnWarsPlayMode],
  )

  // ---------------------------------------------------------------------------
  // Knight Treasure Hunt derived values & handlers
  // ---------------------------------------------------------------------------
  const knightHuntDangerAttacker = useMemo(
    () => (knightHuntOpponent !== 'local' ? 'b' : knightHuntState.turn === 'w' ? 'b' : 'w'),
    [knightHuntOpponent, knightHuntState.turn],
  )
  const knightHuntSquares = useMemo(
    () => buildKnightHuntBoardSquares(knightHuntState, knightHuntDangerAttacker),
    [knightHuntDangerAttacker, knightHuntState],
  )
  const knightHuntDangerCount = useMemo(
    () => knightHuntSquares.reduce((acc, sq) => (sq.isDanger ? acc + 1 : acc), 0),
    [knightHuntSquares],
  )
  const knightHuntLegalMoves = useMemo(() => {
    const activeSquare =
      knightHuntState.turn === 'w' ? knightHuntState.whiteSquare : knightHuntState.blackSquare
    if (
      knightHuntState.outcome.status !== 'playing' ||
      knightHuntSelectedSquare !== activeSquare
    ) {
      return EMPTY_LEGAL_MOVES
    }
    if (knightHuntOpponent !== 'local' && knightHuntState.turn !== 'w') {
      return EMPTY_LEGAL_MOVES
    }
    return getKnightHuntLegalMoves(knightHuntState)
  }, [knightHuntOpponent, knightHuntSelectedSquare, knightHuntState])

  const finalizeKnightHuntMove = useCallback(
    (
      nextState: KnightHuntState,
      collectedCoin: boolean,
      coinCollectedAt: SquareName | null,
      wonNow: boolean,
      movedTo: SquareName,
    ) => {
      setKnightHuntState(nextState)
      setKnightHuntSelectedSquare(null)
      setKnightHuntDialogDismissed(false)
      setKnightHuntHint(null)

      if (collectedCoin && coinCollectedAt) {
        spawnEmeraldBurst(coinCollectedAt)
      }

      if (wonNow && nextState.outcome.status === 'win') {
        const { winner } = nextState.outcome
        const isCelebratedWin = knightHuntOpponent === 'local' || winner === 'w'
        if (isCelebratedWin) {
          sounds.playVictoryFanfare()
          triggerConfetti()
        } else {
          sounds.playGameOver(false)
        }

        if (knightHuntOpponent !== 'local' && winner === 'w') {
          const reward = recordKnightHuntBotWin(progress, knightHuntOpponent)
          setProgress(reward.next)
          saveDojoProgress(reward.next)
          setKnightHuntLastReward(reward.earnedEmeralds)
          setAnnouncement(
            `Treasure Master, Louis! You collected 3 coins and earned ${reward.earnedEmeralds} emeralds!`,
          )
        } else {
          setKnightHuntLastReward(0)
          setAnnouncement(`${colorLabel(winner)} wins Knight Treasure Hunt!`)
        }
        return
      }

      if (collectedCoin) {
        sounds.playEmeraldPickup()
        setAnnouncement(
          `Coin collected on ${movedTo.toUpperCase()}! Score: White ${nextState.whiteScore}, Black ${nextState.blackScore}.`,
        )
      } else {
        sounds.playMove(theme)
        setAnnouncement(`Knight hopped to ${movedTo.toUpperCase()}. ${colorLabel(nextState.turn)} to move.`)
      }
    },
    [knightHuntOpponent, progress, spawnEmeraldBurst, theme, triggerConfetti],
  )

  useEffect(() => {
    if (
      activeMode !== 'drills' ||
      drillsView.kind !== 'knight-hunt' ||
      knightHuntOpponent === 'local' ||
      knightHuntState.outcome.status !== 'playing' ||
      knightHuntState.turn !== 'b'
    ) {
      return
    }

    const timerId = window.setTimeout(() => {
      knightAiTimerRef.current = null
      const target = chooseKnightHuntAiMove(knightHuntState, knightHuntOpponent)
      if (!target) return
      const applied = applyKnightHuntMove(knightHuntState, target)
      if (!applied) return
      finalizeKnightHuntMove(
        applied.state,
        applied.collectedCoin,
        applied.coinCollectedAt,
        applied.wonNow,
        target,
      )
    }, 400)
    knightAiTimerRef.current = timerId

    return () => {
      window.clearTimeout(timerId)
      if (knightAiTimerRef.current === timerId) {
        knightAiTimerRef.current = null
      }
    }
  }, [activeMode, drillsView.kind, finalizeKnightHuntMove, knightHuntOpponent, knightHuntState])

  const handleKnightHuntSquarePress = useCallback(
    (square: SquareName) => {
      if (knightHuntState.outcome.status !== 'playing' || knightHuntAiThinking) {
        return
      }
      if (knightHuntOpponent !== 'local' && knightHuntState.turn !== 'w') {
        return
      }

      const activeSquare =
        knightHuntState.turn === 'w' ? knightHuntState.whiteSquare : knightHuntState.blackSquare

      if (knightHuntSelectedSquare === activeSquare) {
        if (square === activeSquare) {
          setKnightHuntSelectedSquare(null)
          sounds.playToggle(false)
          return
        }
        if (knightHuntLegalMoves.has(square)) {
          const applied = applyKnightHuntMove(knightHuntState, square)
          if (applied) {
            finalizeKnightHuntMove(
              applied.state,
              applied.collectedCoin,
              applied.coinCollectedAt,
              applied.wonNow,
              square,
            )
          }
          return
        }
        setKnightHuntSelectedSquare(null)
        return
      }

      if (square === activeSquare) {
        setKnightHuntSelectedSquare(square)
        sounds.playSelect()
        return
      }

      // Friendly convenience: if Louis taps a direct L-jump target without first selecting his knight, move right away!
      const directMoves = getKnightHuntLegalMoves(knightHuntState)
      if (directMoves.has(square)) {
        const applied = applyKnightHuntMove(knightHuntState, square)
        if (applied) {
          finalizeKnightHuntMove(
            applied.state,
            applied.collectedCoin,
            applied.coinCollectedAt,
            applied.wonNow,
            square,
          )
        }
      }
    },
    [
      finalizeKnightHuntMove,
      knightHuntAiThinking,
      knightHuntLegalMoves,
      knightHuntOpponent,
      knightHuntSelectedSquare,
      knightHuntState,
    ],
  )

  const handleKnightHuntHint = useCallback(() => {
    const hint = getKnightHuntHint(knightHuntState)
    if (!hint) return
    setKnightHuntHint(hint)
    sounds.playSelect()
    setAnnouncement(`Hint for Louis: hop Knight to ${hint.to.toUpperCase()}.`)
  }, [knightHuntState])

  const handleKnightHuntUndo = useCallback(() => {
    const wasAiThinking = knightAiTimerRef.current !== null
    clearKnightAiTimer()
    const plies: 1 | 2 =
      knightHuntOpponent !== 'local' && !wasAiThinking && knightHuntState.turn === 'w' ? 2 : 1
    const restored = undoKnightHuntMove(knightHuntState, plies)
    if (!restored) return
    clearTransientFx()
    setKnightHuntState(restored)
    setKnightHuntSelectedSquare(null)
    setKnightHuntDialogDismissed(false)
    setKnightHuntLastReward(0)
    setKnightHuntHint(null)
    sounds.playUndo()
    setAnnouncement(`Undo: ${colorLabel(restored.turn)} to move.`)
  }, [clearKnightAiTimer, clearTransientFx, knightHuntOpponent, knightHuntState])

  const handleKnightHuntReset = useCallback(() => {
    clearKnightAiTimer()
    clearTransientFx()
    setKnightHuntState(createKnightHuntState())
    setKnightHuntSelectedSquare(null)
    setKnightHuntDialogDismissed(false)
    setKnightHuntLastReward(0)
    setKnightHuntHint(null)
    sounds.playToggle(true)
    setAnnouncement("Knight Treasure Hunt reset. Louis's turn.")
  }, [clearKnightAiTimer, clearTransientFx])

  const handleKnightHuntOpponentChange = useCallback(
    (nextOpponent: KnightHuntOpponent) => {
      if (nextOpponent === knightHuntOpponent) return
      clearKnightAiTimer()
      clearTransientFx()
      setKnightHuntOpponent(nextOpponent)
      setKnightHuntState(createKnightHuntState())
      setKnightHuntSelectedSquare(null)
      setKnightHuntDialogDismissed(false)
      setKnightHuntLastReward(0)
      setKnightHuntHint(null)
      sounds.playToggle(true)
      setAnnouncement(
        nextOpponent === 'local'
          ? 'Knight Treasure Hunt set to 2-Player local.'
          : `Knight Treasure Hunt opponent set to ${nextOpponent} bot.`,
      )
    },
    [clearKnightAiTimer, clearTransientFx, knightHuntOpponent],
  )

  const handleStrategyLessonComplete = useCallback(
    (lessonId: StrategyLessonId, stars: number) => {
      const result = recordStrategyLessonCompletion(progress, lessonId, stars)
      setProgress(result.next)
      saveDojoProgress(result.next)
      return {
        newlyEarnedEmeralds: result.newlyEarnedEmeralds,
        isNewBest: result.isNewBest,
      }
    },
    [progress],
  )

  // ---------------------------------------------------------------------------
  // Free Play derived values & handlers (4-tier Bot Ladder + 2-Player)
  // ---------------------------------------------------------------------------
  const freePlayLegalMoves = useMemo(() => {
    if (!freePlaySelectedSquare) {
      return EMPTY_LEGAL_MOVES
    }
    return freePlaySnapshot.legalMovesBySquare.get(freePlaySelectedSquare) ?? EMPTY_LEGAL_MOVES
  }, [freePlaySelectedSquare, freePlaySnapshot.legalMovesBySquare])

  const freePlaySquareMap = useMemo(() => {
    const map = new Map<SquareName, (typeof freePlaySnapshot.squares)[number]>()
    for (const sq of freePlaySnapshot.squares) {
      map.set(sq.square, sq)
    }
    return map
  }, [freePlaySnapshot.squares])

  const commitFreePlayMove = useCallback(
    (from: SquareName, to: SquareName, promotion?: PromotionPiece) => {
      const executed = freePlayEngine.makeMove(from, to, promotion)
      if (!executed) {
        return
      }
      const next = freePlayEngine.getSnapshot()
      setFreePlaySnapshot(next)
      setFreePlaySelectedSquare(null)
      setPendingPromotion(null)
      setFreePlayGameOverDismissed(false)
      setFreePlayCoachHint(null)

      const isCapture = executed.isCapture()
      if (next.outcome.status === 'checkmate') {
        if (freePlayOpponent !== 'local' && next.outcome.winner === 'w') {
          sounds.playVictoryFanfare()
          triggerConfetti()
          const res = recordFreePlayBotWin(
            progress,
            freePlayOpponent,
            BOT_WIN_EMERALDS[freePlayOpponent],
          )
          setProgress(res.next)
          saveDojoProgress(res.next)
          setFreePlayLastBotReward(res.earnedEmeralds)
          setFreePlayLastBotBadge(res.newlyEarnedBadge ? freePlayOpponent : null)
          setAnnouncement(
            `Amazing checkmate, Louis! You beat the bot and earned ${res.earnedEmeralds} emeralds.`,
          )
        } else {
          setFreePlayLastBotReward(0)
          setFreePlayLastBotBadge(null)
          sounds.playGameOver(freePlayOpponent === 'local')
          setAnnouncement(
            `Move ${executed.san}. Checkmate! ${colorLabel(next.outcome.winner)} wins.`,
          )
        }
      } else if (next.outcome.status === 'stalemate') {
        setFreePlayLastBotReward(0)
        setFreePlayLastBotBadge(null)
        sounds.playGameOver(false)
        setAnnouncement(`Move ${executed.san}. Stalemate draw.`)
      } else if (next.outcome.status === 'draw') {
        setFreePlayLastBotReward(0)
        setFreePlayLastBotBadge(null)
        sounds.playGameOver(false)
        setAnnouncement(`Move ${executed.san}. Draw by ${drawReasonLabel(next.outcome.reason)}.`)
      } else if (next.inCheck) {
        sounds.playCheck()
        setAnnouncement(`Move ${executed.san}. ${colorLabel(next.turn)} is in check.`)
      } else {
        if (isCapture) {
          sounds.playCapture(theme)
        } else {
          sounds.playMove(theme)
        }
        setAnnouncement(`Move ${executed.san}. ${colorLabel(next.turn)} to move.`)
      }
    },
    [freePlayEngine, freePlayOpponent, progress, theme, triggerConfetti],
  )

  // Automated Black Bot reply in Free Play when playing against Tiers 1–4
  useEffect(() => {
    if (
      activeMode !== 'free-play' ||
      freePlayOpponent === 'local' ||
      freePlaySnapshot.outcome.status !== 'playing' ||
      freePlaySnapshot.turn !== 'b'
    ) {
      return
    }

    const timerId = window.setTimeout(() => {
      freePlayAiTimerRef.current = null
      const botMove = chooseBotMove(freePlaySnapshot.fen, freePlayOpponent)
      if (!botMove) return
      commitFreePlayMove(botMove.from, botMove.to, botMove.promotion)
    }, 450)
    freePlayAiTimerRef.current = timerId

    return () => {
      window.clearTimeout(timerId)
      if (freePlayAiTimerRef.current === timerId) {
        freePlayAiTimerRef.current = null
      }
    }
  }, [activeMode, commitFreePlayMove, freePlayOpponent, freePlaySnapshot.fen, freePlaySnapshot.outcome.status, freePlaySnapshot.turn])

  const handleFreePlaySquarePress = useCallback(
    (square: SquareName) => {
      if (pendingPromotion || freePlayAiThinking) {
        return
      }
      if (freePlayOpponent !== 'local' && freePlaySnapshot.turn !== 'w') {
        return
      }
      const tapped = freePlaySquareMap.get(square)
      if (!tapped) {
        return
      }
      if (freePlaySnapshot.outcome.status !== 'playing') {
        setFreePlaySelectedSquare(null)
        return
      }
      if (freePlaySelectedSquare) {
        if (freePlaySelectedSquare === square) {
          setFreePlaySelectedSquare(null)
          sounds.playToggle(false)
          return
        }
        if (freePlayLegalMoves.has(square)) {
          if (freePlayEngine.isPromotionMove(freePlaySelectedSquare, square)) {
            setPendingPromotion({
              from: freePlaySelectedSquare,
              to: square,
              color: freePlaySnapshot.turn,
            })
            return
          }
          commitFreePlayMove(freePlaySelectedSquare, square)
          return
        }
        if (tapped.piece && tapped.piece.color === freePlaySnapshot.turn) {
          setFreePlaySelectedSquare(square)
          sounds.playSelect()
          setAnnouncement(
            `Selected ${colorLabel(tapped.piece.color)} ${PIECE_NAMES[tapped.piece.type]} on ${square.toUpperCase()}.`,
          )
          return
        }
        setFreePlaySelectedSquare(null)
        return
      }

      if (tapped.piece && tapped.piece.color === freePlaySnapshot.turn) {
        setFreePlaySelectedSquare(square)
        sounds.playSelect()
        setAnnouncement(
          `Selected ${colorLabel(tapped.piece.color)} ${PIECE_NAMES[tapped.piece.type]} on ${square.toUpperCase()}.`,
        )
      }
    },
    [
      commitFreePlayMove,
      freePlayAiThinking,
      freePlayEngine,
      freePlayLegalMoves,
      freePlayOpponent,
      freePlaySelectedSquare,
      freePlaySnapshot.outcome.status,
      freePlaySnapshot.turn,
      freePlaySquareMap,
      pendingPromotion,
    ],
  )

  const handleToggleDangerVision = useCallback(() => {
    const next = !dangerVision
    setDangerVision(next)
    sounds.playToggle(next)
    if (next) {
      sounds.playDangerWarning()
      const count =
        activeMode === 'drills' && drillsView.kind === 'pawn-wars'
          ? pawnWarsDangerCount
          : activeMode === 'drills' && drillsView.kind === 'knight-hunt'
            ? knightHuntDangerCount
            : freePlaySnapshot.dangerSquares.size
      setAnnouncement(`Danger Vision enabled. ${count} squares attacked.`)
    } else {
      setAnnouncement('Danger Vision disabled.')
    }
  }, [
    activeMode,
    dangerVision,
    drillsView.kind,
    freePlaySnapshot.dangerSquares.size,
    knightHuntDangerCount,
    pawnWarsDangerCount,
  ])

  const handleFreePlayHint = useCallback(() => {
    const hint = getFreePlayCoachHint(freePlaySnapshot.fen)
    setFreePlayCoachHint(hint)
    sounds.playSelect()
    setAnnouncement('Coach hint ready for Louis.')
  }, [freePlaySnapshot.fen])

  const handleFreePlayUndo = useCallback(() => {
    const wasAiThinking = freePlayAiTimerRef.current !== null
    clearFreePlayAiTimer()
    clearTransientFx()

    const firstUndo = freePlayEngine.undo()
    if (!firstUndo) {
      return
    }
    // Undo the bot's reply too so Louis is back on his turn
    if (freePlayOpponent !== 'local' && !wasAiThinking && freePlaySnapshot.turn === 'w') {
      freePlayEngine.undo()
    }

    const next = freePlayEngine.getSnapshot()
    setFreePlaySnapshot(next)
    setFreePlaySelectedSquare(null)
    setPendingPromotion(null)
    setFreePlayGameOverDismissed(false)
    setFreePlayCoachHint(null)
    setFreePlayLastBotReward(0)
    setFreePlayLastBotBadge(null)
    sounds.playUndo()
    setAnnouncement(`Undo: ${colorLabel(next.turn)} to move.`)
  }, [clearFreePlayAiTimer, clearTransientFx, freePlayEngine, freePlayOpponent, freePlaySnapshot.turn])

  const handleFreePlayReset = useCallback(() => {
    clearFreePlayAiTimer()
    clearTransientFx()
    freePlayEngine.reset()
    setFreePlaySnapshot(freePlayEngine.getSnapshot())
    setFreePlaySelectedSquare(null)
    setPendingPromotion(null)
    setFreePlayGameOverDismissed(false)
    setFreePlayCoachHint(null)
    setFreePlayLastBotReward(0)
    setFreePlayLastBotBadge(null)
    sounds.playToggle(true)
    setAnnouncement("New Free Play game started. Louis's turn.")
  }, [clearFreePlayAiTimer, clearTransientFx, freePlayEngine])

  const handleFreePlayOpponentChange = useCallback(
    (nextOpponent: FreePlayOpponent) => {
      if (nextOpponent === freePlayOpponent) return
      clearFreePlayAiTimer()
      clearTransientFx()
      setFreePlayOpponent(nextOpponent)
      freePlayEngine.reset()
      setFreePlaySnapshot(freePlayEngine.getSnapshot())
      setFreePlaySelectedSquare(null)
      setPendingPromotion(null)
      setFreePlayGameOverDismissed(false)
      setFreePlayCoachHint(null)
      setFreePlayLastBotReward(0)
      setFreePlayLastBotBadge(null)
      sounds.playToggle(true)
      setAnnouncement(
        nextOpponent === 'local'
          ? 'Free Play set to 2-Player pass-and-play.'
          : `Free Play opponent set to ${nextOpponent}. Louis plays White.`,
      )
    },
    [clearFreePlayAiTimer, clearTransientFx, freePlayEngine, freePlayOpponent],
  )

  const showFreePlayGameOver =
    freePlaySnapshot.outcome.status !== 'playing' && !freePlayGameOverDismissed

  return (
    <div className="app-shell flex flex-col select-none">
      <TopNav
        activeMode={activeMode}
        theme={theme}
        lang={lang}
        muted={muted}
        totalEmeralds={progress.totalEmeralds}
        onModeChange={handleModeChange}
        onThemeChange={handleThemeChange}
        onLangChange={handleLangChange}
        onToggleMute={handleToggleMute}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-5 py-4 flex flex-col lg:flex-row items-center lg:items-start justify-center gap-4 lg:gap-6">
        {activeMode === 'dojo' && (
          <>
            {/* Mobile/Portrait Mission Card ALWAYS prominently visible ABOVE the board */}
            <div className="lg:hidden w-full max-w-2xl">
              <MissionCard
                level={dojoLevelConfig}
                theme={theme}
                lang={lang}
                muted={muted}
                moves={dojoState.moves}
                remainingEmeralds={dojoState.remainingEmeralds.size}
                canUndo={dojoState.history.length > 0}
                stuckReason={dojoState.stuckReason}
                activeHint={dojoActiveHint}
                callout={dojoCallout}
                onOpenBriefing={() => setShowDojoBriefing(true)}
                onHint={handleDojoHint}
                onUndo={handleDojoUndo}
                onRestart={handleDojoRestart}
              />
            </div>

            {/* Chessboard Column */}
            <div className="flex flex-col items-center justify-center shrink-0 lg:sticky lg:top-4">
              <BoardCanvas
                squares={dojoSquares}
                theme={theme}
                dangerVision={Boolean(dojoLevelConfig.autoDangerVision)}
                selectedSquare={dojoSelectedSquare}
                lastMove={dojoState.lastMove}
                legalMoves={dojoLegalMoves}
                emeralds={dojoState.remainingEmeralds}
                obstacles={dojoObstacles}
                zombieSquares={dojoState.remainingEnemies}
                guardianSquares={dojoGuardianSquares}
                diamondQueenSquare={dojoState.pieceType === 'q' ? dojoState.pieceSquare : null}
                promotionBeaconSquare={dojoLevelConfig.promotionSquare ?? null}
                safetyPortalSquare={dojoLevelConfig.goalSquare ?? null}
                hintSquare={dojoActiveHint?.targetSquare ?? null}
                nudgeSquare={dojoNudgeSquare}
                bursts={bursts}
                showConfetti={showConfetti}
                confettiKey={confettiKey}
                ariaLabel={`Piece Dojo Mission ${dojoLevelConfig.id}: ${DOJO_LEVEL_COPY[dojoLevelConfig.id].title.en}`}
                onSquarePress={handleDojoSquarePress}
              />
            </div>

            {/* Desktop Right Panel: Mission Card TOP + 6-level Shelf BELOW */}
            <aside className="hidden lg:flex flex-col gap-4 w-[25rem] xl:w-[27rem] shrink-0">
              <MissionCard
                level={dojoLevelConfig}
                theme={theme}
                lang={lang}
                muted={muted}
                moves={dojoState.moves}
                remainingEmeralds={dojoState.remainingEmeralds.size}
                canUndo={dojoState.history.length > 0}
                stuckReason={dojoState.stuckReason}
                activeHint={dojoActiveHint}
                callout={dojoCallout}
                onOpenBriefing={() => setShowDojoBriefing(true)}
                onHint={handleDojoHint}
                onUndo={handleDojoUndo}
                onRestart={handleDojoRestart}
              />
              <DojoShelf
                state={dojoState}
                progress={progress}
                theme={theme}
                lang={lang}
                onSelectLevel={handleDojoSelectLevel}
                onToggleUnlockAll={handleToggleUnlockAll}
              />
            </aside>

            {/* Mobile/Portrait 6-Level Shelf below the board */}
            <div className="lg:hidden w-full max-w-2xl">
              <DojoShelf
                state={dojoState}
                progress={progress}
                theme={theme}
                lang={lang}
                onSelectLevel={handleDojoSelectLevel}
                onToggleUnlockAll={handleToggleUnlockAll}
              />
            </div>

            <DojoDialogs
              state={dojoState}
              theme={theme}
              lang={lang}
              muted={muted}
              showBriefing={showDojoBriefing}
              clearSummary={dojoClearSummary}
              showClearDialog={showDojoClearDialog}
              onDismissBriefing={() => setShowDojoBriefing(false)}
              onCraftDiamondQueen={handleCraftDiamondQueen}
              onNextLevel={handleDojoNextLevel}
              onGoToPawnWars={() => openDrillsSubView({ kind: 'pawn-wars' })}
              onReplay={handleDojoRestart}
              onDismissClear={() => setShowDojoClearDialog(false)}
            />
          </>
        )}

        {activeMode === 'drills' && drillsView.kind === 'hub' && (
          <DrillsHub
            progress={progress}
            theme={theme}
            lang={lang}
            onOpenPawnWars={() => openDrillsSubView({ kind: 'pawn-wars' })}
            onOpenKnightHunt={() => openDrillsSubView({ kind: 'knight-hunt' })}
            onOpenLesson={(lessonId) => openDrillsSubView({ kind: 'strategy', lessonId })}
          />
        )}

        {activeMode === 'drills' && drillsView.kind === 'pawn-wars' && (
          <>
            <div className="flex flex-col items-center justify-center shrink-0 lg:sticky lg:top-4">
              <BoardCanvas
                squares={pawnWarsSquares}
                theme={theme}
                dangerVision={dangerVision}
                selectedSquare={pawnWarsSelectedSquare}
                lastMove={pawnWarsState.lastMove}
                legalMoves={pawnWarsSelectedLegalMoves}
                hintSquare={pawnWarsCoachHint?.highlightSquare ?? null}
                hintTargetSquare={pawnWarsCoachHint?.targetSquare ?? null}
                showConfetti={showConfetti}
                confettiKey={confettiKey}
                ariaLabel="Pawn Wars chessboard"
                onSquarePress={handlePawnWarsSquarePress}
              />
            </div>

            <div className="w-full max-w-2xl lg:w-[25rem] xl:w-[27rem] shrink-0">
              <PawnWarsPanel
                state={pawnWarsState}
                playMode={pawnWarsPlayMode}
                aiThinking={pawnWarsAiThinking}
                dangerVision={dangerVision}
                dangerCount={pawnWarsDangerCount}
                pawnWarsWins={progress.pawnWarsWins}
                theme={theme}
                lang={lang}
                muted={muted}
                coachHint={pawnWarsCoachHint}
                onPlayModeChange={handlePawnWarsPlayModeChange}
                onToggleDangerVision={handleToggleDangerVision}
                onHint={handlePawnWarsHint}
                onUndo={handlePawnWarsUndo}
                onReset={handlePawnWarsReset}
                onBackToHub={() => openDrillsSubView({ kind: 'hub' })}
              />
            </div>

            <PawnWarsDialog
              state={pawnWarsState}
              playMode={pawnWarsPlayMode}
              theme={theme}
              lang={lang}
              muted={muted}
              showDialog={!pawnWarsDialogDismissed}
              lastRewardEmeralds={pawnWarsLastReward}
              onRematch={handlePawnWarsReset}
              onUndo={handlePawnWarsUndo}
              onDismiss={() => setPawnWarsDialogDismissed(true)}
            />
          </>
        )}

        {activeMode === 'drills' && drillsView.kind === 'knight-hunt' && (
          <>
            <div className="flex flex-col items-center justify-center shrink-0 lg:sticky lg:top-4">
              <BoardCanvas
                squares={knightHuntSquares}
                theme={theme}
                dangerVision={dangerVision}
                selectedSquare={knightHuntSelectedSquare}
                lastMove={knightHuntState.lastMove}
                legalMoves={knightHuntLegalMoves}
                treasureCoinSquare={
                  knightHuntState.outcome.status === 'playing' ? knightHuntState.coinSquare : null
                }
                hintSquare={knightHuntHint?.from ?? null}
                hintTargetSquare={knightHuntHint?.to ?? null}
                bursts={bursts}
                showConfetti={showConfetti}
                confettiKey={confettiKey}
                ariaLabel="Knight Treasure Hunt chessboard"
                onSquarePress={handleKnightHuntSquarePress}
              />
            </div>

            <div className="w-full max-w-2xl lg:w-[25rem] xl:w-[27rem] shrink-0">
              <KnightHuntPanel
                state={knightHuntState}
                opponent={knightHuntOpponent}
                aiThinking={knightHuntAiThinking}
                dangerVision={dangerVision}
                dangerCount={knightHuntDangerCount}
                friendlyWins={progress.knightHuntFriendlyWins}
                smartWins={progress.knightHuntSmartWins}
                theme={theme}
                lang={lang}
                muted={muted}
                activeHint={knightHuntHint}
                onOpponentChange={handleKnightHuntOpponentChange}
                onToggleDangerVision={handleToggleDangerVision}
                onHint={handleKnightHuntHint}
                onUndo={handleKnightHuntUndo}
                onReset={handleKnightHuntReset}
                onBackToHub={() => openDrillsSubView({ kind: 'hub' })}
              />
            </div>

            <KnightHuntDialog
              state={knightHuntState}
              opponent={knightHuntOpponent}
              theme={theme}
              lang={lang}
              muted={muted}
              showDialog={!knightHuntDialogDismissed}
              lastRewardEmeralds={knightHuntLastReward}
              onRematch={handleKnightHuntReset}
              onUndo={handleKnightHuntUndo}
              onBackToHub={() => openDrillsSubView({ kind: 'hub' })}
              onDismiss={() => setKnightHuntDialogDismissed(true)}
            />
          </>
        )}

        {activeMode === 'drills' && drillsView.kind === 'strategy' && (
          <StrategyLessonView
            key={drillsView.lessonId}
            lesson={getStrategyLesson(drillsView.lessonId)}
            theme={theme}
            lang={lang}
            muted={muted}
            dangerVision={dangerVision}
            bursts={bursts}
            showConfetti={showConfetti}
            confettiKey={confettiKey}
            onToggleDangerVision={handleToggleDangerVision}
            onEmeraldBurst={spawnEmeraldBurst}
            onConfetti={triggerConfetti}
            onAnnounce={setAnnouncement}
            onLessonComplete={handleStrategyLessonComplete}
            onBackToHub={() => openDrillsSubView({ kind: 'hub' })}
            onSelectLesson={(lessonId) => openDrillsSubView({ kind: 'strategy', lessonId })}
          />
        )}

        {activeMode === 'free-play' && (
          <>
            <div className="flex flex-col items-center justify-center shrink-0 lg:sticky lg:top-4">
              <Board
                snapshot={freePlaySnapshot}
                theme={theme}
                lang={lang}
                muted={muted}
                dangerVision={dangerVision}
                selectedSquare={freePlaySelectedSquare}
                legalMoves={freePlayLegalMoves}
                hintSquare={freePlayCoachHint?.highlightSquare ?? null}
                hintTargetSquare={freePlayCoachHint?.targetSquare ?? null}
                pendingPromotion={pendingPromotion}
                showGameOver={showFreePlayGameOver}
                playModeVsBot={freePlayOpponent !== 'local'}
                botRewardEmeralds={freePlayLastBotReward}
                botBadgeEarned={freePlayLastBotBadge}
                showConfetti={showConfetti}
                confettiKey={confettiKey}
                onSquarePress={handleFreePlaySquarePress}
                onPromote={(piece) => {
                  if (pendingPromotion) {
                    commitFreePlayMove(pendingPromotion.from, pendingPromotion.to, piece)
                  }
                }}
                onCancelPromotion={() => {
                  setPendingPromotion(null)
                  setFreePlaySelectedSquare(null)
                  setAnnouncement('Promotion cancelled.')
                }}
                onPlayAgain={handleFreePlayReset}
                onUndoFromDialog={handleFreePlayUndo}
                onDismissGameOver={() => setFreePlayGameOverDismissed(true)}
              />
            </div>

            <div className="w-full max-w-2xl lg:w-[25rem] xl:w-[27rem] shrink-0">
              <FreePlayPanel
                snapshot={freePlaySnapshot}
                theme={theme}
                lang={lang}
                muted={muted}
                dangerVision={dangerVision}
                opponent={freePlayOpponent}
                aiThinking={freePlayAiThinking}
                badges={progress.badges}
                coachHint={freePlayCoachHint}
                onOpponentChange={handleFreePlayOpponentChange}
                onToggleDangerVision={handleToggleDangerVision}
                onHint={handleFreePlayHint}
                onUndo={handleFreePlayUndo}
                onReset={handleFreePlayReset}
              />
            </div>
          </>
        )}
      </main>

      <div aria-live="polite" aria-atomic="true" className="visually-hidden">
        {announcement}
      </div>
    </div>
  )
}

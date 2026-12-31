import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Square as SquareName } from 'chess.js'
import { Board, BoardCanvas } from './components/Board'
import type { EmeraldBurstEvent } from './components/BoardEffects'
import { DojoDialogs, type DojoClearSummary } from './components/DojoDialogs'
import { DojoPanel } from './components/DojoPanel'
import { FreePlayPanel } from './components/FreePlayPanel'
import { PawnWarsDialog } from './components/PawnWarsDialog'
import { PawnWarsPanel } from './components/PawnWarsPanel'
import { TopNav, type AppMode } from './components/TopNav'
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
  applyDojoMove,
  buildDojoBoardSquares,
  craftDiamondQueen,
  createDojoState,
  getDojoLegalMoves,
  getDojoLevel,
  getObstacleMap,
  undoDojoMove,
  type DojoState,
} from './lib/dojoEngine'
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
  loadDojoProgress,
  recordDojoLevelCompletion,
  recordPawnWarsBotWin,
  saveDojoProgress,
  type CraftChessDojoProgress,
  type DojoLevelId,
} from './lib/progressStorage'
import { sounds } from './lib/sounds'

const EMPTY_LEGAL_MOVES = new Map<SquareName, { isCapture: boolean }>()

export default function App() {
  const [activeMode, setActiveMode] = useState<AppMode>('dojo')
  const [theme, setTheme] = useState<ThemeMode>('blocky')
  const [dangerVision, setDangerVision] = useState(false)
  const [muted, setMuted] = useState(() => sounds.isMuted())
  const [progress, setProgress] = useState<CraftChessDojoProgress>(() => loadDojoProgress())
  const [announcement, setAnnouncement] = useState(
    'Piece Dojo loaded. Level 1: Minecart Express. Rook on A1.',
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
  const [dojoClearSummary, setDojoClearSummary] = useState<DojoClearSummary | null>(null)
  const [showDojoClearDialog, setShowDojoClearDialog] = useState(false)

  // Pawn Wars state
  const [pawnWarsPlayMode, setPawnWarsPlayMode] = useState<PawnWarsPlayMode>('bot')
  const [pawnWarsState, setPawnWarsState] = useState<PawnWarsState>(() => createPawnWarsState())
  const [pawnWarsSelectedSquare, setPawnWarsSelectedSquare] = useState<SquareName | null>(null)
  const [pawnWarsDialogDismissed, setPawnWarsDialogDismissed] = useState(false)
  const [pawnWarsLastReward, setPawnWarsLastReward] = useState(0)

  const aiThinking =
    activeMode === 'pawn-wars' &&
    pawnWarsPlayMode === 'bot' &&
    pawnWarsState.outcome.status === 'playing' &&
    pawnWarsState.turn === 'b'

  // Free Play state (preserved in memory when switching tabs)
  const [freePlayEngine] = useState(() => new ChessEngine())
  const [freePlaySnapshot, setFreePlaySnapshot] = useState<GameSnapshot>(() =>
    freePlayEngine.getSnapshot(),
  )
  const [freePlaySelectedSquare, setFreePlaySelectedSquare] = useState<SquareName | null>(null)
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null)
  const [freePlayGameOverDismissed, setFreePlayGameOverDismissed] = useState(false)

  // Timer refs for clean cancellation on mode switch / reset / undo / unmount
  const aiTimerRef = useRef<number | null>(null)
  const fxTimerRef = useRef<number | null>(null)
  const burstTimersRef = useRef<Set<number>>(new Set())
  const burstIdRef = useRef(0)

  const clearAiTimer = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current)
      aiTimerRef.current = null
    }
  }, [])

  const clearTransientFx = useCallback(() => {
    if (fxTimerRef.current !== null) {
      window.clearTimeout(fxTimerRef.current)
      fxTimerRef.current = null
    }
    for (const id of burstTimersRef.current) {
      window.clearTimeout(id)
    }
    burstTimersRef.current.clear()
    setBursts([])
    setShowConfetti(false)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    const burstTimers = burstTimersRef.current
    return () => {
      if (aiTimerRef.current !== null) {
        window.clearTimeout(aiTimerRef.current)
      }
      if (fxTimerRef.current !== null) {
        window.clearTimeout(fxTimerRef.current)
      }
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

  const handleModeChange = useCallback(
    (nextMode: AppMode) => {
      if (nextMode === activeMode) {
        return
      }
      clearAiTimer()
      clearTransientFx()

      // Clear transient selections and dialogs across modes
      setFreePlaySelectedSquare(null)
      setPendingPromotion(null)
      setFreePlayGameOverDismissed(false)

      // Reset transient Piece Dojo run (keep unlocked progress & active level)
      const freshDojo = createDojoState(activeDojoLevelId)
      setDojoState(freshDojo)
      setDojoSelectedSquare(freshDojo.pieceSquare)
      setDojoClearSummary(null)
      setShowDojoClearDialog(false)

      // Reset transient Pawn Wars run
      setPawnWarsState(createPawnWarsState())
      setPawnWarsSelectedSquare(null)
      setPawnWarsDialogDismissed(false)
      setPawnWarsLastReward(0)

      setActiveMode(nextMode)
      sounds.playToggle(true)

      if (nextMode === 'dojo') {
        const cfg = getDojoLevel(activeDojoLevelId)
        setAnnouncement(`Switched to Piece Dojo. Level ${cfg.id}: ${cfg.title}.`)
      } else if (nextMode === 'pawn-wars') {
        setAnnouncement('Switched to Pawn Wars. White to move.')
      } else {
        setAnnouncement(
          `Switched to Free Play. ${colorLabel(freePlaySnapshot.turn)} to move.`,
        )
      }
    },
    [activeDojoLevelId, activeMode, clearAiTimer, clearTransientFx, freePlaySnapshot.turn],
  )

  const handleThemeChange = useCallback(
    (nextTheme: ThemeMode) => {
      if (nextTheme === theme) {
        return
      }
      setTheme(nextTheme)
      sounds.playToggle(nextTheme === 'blocky')
      setAnnouncement(
        nextTheme === 'blocky' ? 'Switched to Blocky Mode.' : 'Switched to Classic Mode.',
      )
    },
    [theme],
  )

  const handleToggleMute = useCallback(() => {
    const nextMuted = sounds.toggleMuted()
    setMuted(nextMuted)
    setAnnouncement(nextMuted ? 'Sound effects muted.' : 'Sound effects enabled.')
  }, [])

  // ---------------------------------------------------------------------------
  // Piece Dojo derived values & handlers
  // ---------------------------------------------------------------------------
  const dojoLevelConfig = useMemo(() => getDojoLevel(activeDojoLevelId), [activeDojoLevelId])
  const dojoObstacles = useMemo(() => getObstacleMap(dojoLevelConfig), [dojoLevelConfig])
  const dojoSquares = useMemo(() => buildDojoBoardSquares(dojoState), [dojoState])
  const dojoLegalMoves = useMemo(() => {
    if (dojoSelectedSquare !== dojoState.pieceSquare || dojoState.status !== 'playing') {
      return EMPTY_LEGAL_MOVES
    }
    return getDojoLegalMoves(dojoState)
  }, [dojoSelectedSquare, dojoState])

  const loadDojoLevel = useCallback(
    (levelId: DojoLevelId) => {
      clearTransientFx()
      const fresh = createDojoState(levelId)
      setActiveDojoLevelId(levelId)
      setDojoState(fresh)
      setDojoSelectedSquare(fresh.pieceSquare)
      setDojoClearSummary(null)
      setShowDojoClearDialog(false)
      const cfg = getDojoLevel(levelId)
      setAnnouncement(`Level ${cfg.id}: ${cfg.title}. ${cfg.shortGoal}`)
    },
    [clearTransientFx],
  )

  const handleDojoSelectLevel = useCallback(
    (levelId: DojoLevelId) => {
      if (levelId > progress.unlockedLevel) {
        return
      }
      sounds.playToggle(true)
      loadDojoLevel(levelId)
    },
    [loadDojoLevel, progress.unlockedLevel],
  )

  const handleDojoSquarePress = useCallback(
    (square: SquareName) => {
      if (dojoState.status !== 'playing') {
        return
      }

      if (square === dojoState.pieceSquare) {
        if (dojoSelectedSquare === square) {
          setDojoSelectedSquare(null)
          sounds.playToggle(false)
        } else {
          setDojoSelectedSquare(square)
          sounds.playSelect()
        }
        return
      }

      const currentMoves = getDojoLegalMoves(dojoState)
      if (dojoSelectedSquare === dojoState.pieceSquare && currentMoves.has(square)) {
        const result = applyDojoMove(dojoState, square)
        if (!result) {
          return
        }
        setDojoState(result.state)
        setDojoSelectedSquare(result.state.status === 'playing' ? result.state.pieceSquare : null)

        if (result.collectedEmerald) {
          spawnEmeraldBurst(result.collectedEmerald)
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
        } else if (result.capturedEnemy) {
          sounds.playPawnCapture()
        } else {
          sounds.playMove(theme)
        }

        if (result.becameStuck) {
          sounds.playDangerWarning()
          setAnnouncement(result.state.stuckHint ?? 'Piece is stuck. Tap Time-Turn to undo.')
          return
        }

        if (result.awaitingCraftNow) {
          setAnnouncement('Reached E8 with both emeralds! Craft Diamond Queen ready.')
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
            `Level ${result.state.levelId} cleared in ${result.state.moves} moves! ${result.state.earnedStars} stars.${
              completion.newlyEarnedEmeralds > 0
                ? ` Earned ${completion.newlyEarnedEmeralds} emeralds.`
                : ''
            }`,
          )
          return
        }

        setAnnouncement(
          result.collectedEmerald
            ? `Collected emerald on ${square.toUpperCase()}! ${result.state.remainingEmeralds.size} left.`
            : `Moved to ${square.toUpperCase()}.`,
        )
        return
      }

      // If tapping outside while unselected, allow quick re-selection of the player piece
      setDojoSelectedSquare(null)
    },
    [
      dojoSelectedSquare,
      dojoState,
      persistDojoCompletion,
      spawnEmeraldBurst,
      theme,
      triggerConfetti,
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
      `Diamond Queen crafted! Villager March cleared in ${crafted.moves} moves with ${crafted.earnedStars} stars.${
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
    setShowDojoClearDialog(false)
    setDojoClearSummary(null)
    sounds.playUndo()
    setAnnouncement(`Time-Turn: back to ${undone.pieceSquare.toUpperCase()}. Moves: ${undone.moves}.`)
  }, [clearTransientFx, dojoState])

  const handleDojoRestart = useCallback(() => {
    sounds.playToggle(true)
    loadDojoLevel(activeDojoLevelId)
  }, [activeDojoLevelId, loadDojoLevel])

  const handleDojoNextLevel = useCallback(() => {
    const nextId = Math.min(4, activeDojoLevelId + 1) as DojoLevelId
    sounds.playToggle(true)
    loadDojoLevel(nextId)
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
  }, [pawnWarsLegalMovesBySquare, pawnWarsPlayMode, pawnWarsSelectedSquare, pawnWarsState.outcome.status, pawnWarsState.turn])

  const finalizePawnWarsMove = useCallback(
    (nextState: PawnWarsState, isCapture: boolean, movedTo: SquareName) => {
      setPawnWarsState(nextState)
      setPawnWarsSelectedSquare(null)
      setPawnWarsDialogDismissed(false)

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
            `Victory! ${pawnWarsReasonLabel(reason)} Earned ${reward.earnedEmeralds} emeralds.`,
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

  // Automated Black AI turn with 400ms thinking delay in vs. Bot mode
  useEffect(() => {
    if (
      activeMode !== 'pawn-wars' ||
      pawnWarsPlayMode !== 'bot' ||
      pawnWarsState.outcome.status !== 'playing' ||
      pawnWarsState.turn !== 'b'
    ) {
      return
    }

    const timerId = window.setTimeout(() => {
      aiTimerRef.current = null
      const aiMove = choosePawnWarsAiMove(pawnWarsState.board)
      if (!aiMove) {
        return
      }
      const applied = applyPawnWarsMove(pawnWarsState, aiMove.from, aiMove.to)
      if (!applied) {
        return
      }
      finalizePawnWarsMove(applied.state, applied.isCapture, aiMove.to)
    }, 400)
    aiTimerRef.current = timerId

    return () => {
      window.clearTimeout(timerId)
      if (aiTimerRef.current === timerId) {
        aiTimerRef.current = null
      }
    }
  }, [activeMode, finalizePawnWarsMove, pawnWarsPlayMode, pawnWarsState])

  const handlePawnWarsSquarePress = useCallback(
    (square: SquareName) => {
      if (pawnWarsState.outcome.status !== 'playing' || aiThinking) {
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
      aiThinking,
      finalizePawnWarsMove,
      pawnWarsPlayMode,
      pawnWarsSelectedLegalMoves,
      pawnWarsSelectedSquare,
      pawnWarsState,
    ],
  )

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
    sounds.playUndo()
    setAnnouncement(`Time-Turn: ${colorLabel(restored.turn)} to move.`)
  }, [clearAiTimer, clearTransientFx, pawnWarsPlayMode, pawnWarsState])

  const handlePawnWarsReset = useCallback(() => {
    clearAiTimer()
    clearTransientFx()
    setPawnWarsState(createPawnWarsState())
    setPawnWarsSelectedSquare(null)
    setPawnWarsDialogDismissed(false)
    setPawnWarsLastReward(0)
    sounds.playToggle(true)
    setAnnouncement('Pawn Wars reset. White to move.')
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
      sounds.playToggle(true)
      setAnnouncement(
        nextPlayMode === 'bot'
          ? 'Pawn Wars set to vs. Bot. White to move.'
          : 'Pawn Wars set to 2-Player local. White to move.',
      )
    },
    [clearAiTimer, clearTransientFx, pawnWarsPlayMode],
  )

  // ---------------------------------------------------------------------------
  // Free Play derived values & handlers (preserved in memory across mode switches)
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

      const isCapture = executed.isCapture()
      if (next.outcome.status === 'checkmate') {
        sounds.playGameOver(true)
        setAnnouncement(
          `Move ${executed.san}. Checkmate! ${colorLabel(next.outcome.winner)} wins.`,
        )
      } else if (next.outcome.status === 'stalemate') {
        sounds.playGameOver(false)
        setAnnouncement(`Move ${executed.san}. Stalemate draw.`)
      } else if (next.outcome.status === 'draw') {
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
    [freePlayEngine, theme],
  )

  const handleFreePlaySquarePress = useCallback(
    (square: SquareName) => {
      if (pendingPromotion) {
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
      freePlayEngine,
      freePlayLegalMoves,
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
        activeMode === 'pawn-wars' ? pawnWarsDangerCount : freePlaySnapshot.dangerSquares.size
      setAnnouncement(`Danger Vision enabled. ${count} squares attacked.`)
    } else {
      setAnnouncement('Danger Vision disabled.')
    }
  }, [activeMode, dangerVision, freePlaySnapshot.dangerSquares.size, pawnWarsDangerCount])

  const handleFreePlayUndo = useCallback(() => {
    const undone = freePlayEngine.undo()
    if (!undone) {
      return
    }
    const next = freePlayEngine.getSnapshot()
    setFreePlaySnapshot(next)
    setFreePlaySelectedSquare(null)
    setPendingPromotion(null)
    setFreePlayGameOverDismissed(false)
    sounds.playUndo()
    setAnnouncement(`Time-Turn: undid ${undone.san}. ${colorLabel(next.turn)} to move.`)
  }, [freePlayEngine])

  const handleFreePlayReset = useCallback(() => {
    freePlayEngine.reset()
    setFreePlaySnapshot(freePlayEngine.getSnapshot())
    setFreePlaySelectedSquare(null)
    setPendingPromotion(null)
    setFreePlayGameOverDismissed(false)
    sounds.playToggle(true)
    setAnnouncement('New Free Play game started. White to move.')
  }, [freePlayEngine])

  const showFreePlayGameOver =
    freePlaySnapshot.outcome.status !== 'playing' && !freePlayGameOverDismissed

  return (
    <div className="app-shell flex flex-col select-none">
      <TopNav
        activeMode={activeMode}
        theme={theme}
        muted={muted}
        totalEmeralds={progress.totalEmeralds}
        onModeChange={handleModeChange}
        onThemeChange={handleThemeChange}
        onToggleMute={handleToggleMute}
      />

      <main className="flex-1 min-h-0 w-full flex flex-col md:flex-row items-center justify-center gap-2 md:gap-4 px-2 py-1.5 sm:px-4 sm:py-2 overflow-hidden">
        {activeMode === 'dojo' && (
          <>
            <div className="md:hidden w-full flex justify-center shrink-0">
              <DojoPanel
                state={dojoState}
                progress={progress}
                theme={theme}
                variant="top-strip"
                onSelectLevel={handleDojoSelectLevel}
                onUndo={handleDojoUndo}
                onRestart={handleDojoRestart}
              />
            </div>

            <div className="flex-1 md:flex-initial min-h-0 w-full md:w-auto flex items-center justify-center overflow-hidden">
              <BoardCanvas
                squares={dojoSquares}
                theme={theme}
                dangerVision={false}
                selectedSquare={dojoSelectedSquare}
                lastMove={dojoState.lastMove}
                legalMoves={dojoLegalMoves}
                emeralds={dojoState.remainingEmeralds}
                obstacles={dojoObstacles}
                zombieSquares={dojoState.remainingEnemies}
                diamondQueenSquare={dojoState.pieceType === 'q' ? dojoState.pieceSquare : null}
                promotionBeaconSquare={dojoLevelConfig.promotionSquare ?? null}
                bursts={bursts}
                showConfetti={showConfetti}
                confettiKey={confettiKey}
                ariaLabel={`Piece Dojo Level ${dojoLevelConfig.id}: ${dojoLevelConfig.title}`}
                onSquarePress={handleDojoSquarePress}
              />
            </div>

            <DojoPanel
              state={dojoState}
              progress={progress}
              theme={theme}
              variant="sidebar"
              onSelectLevel={handleDojoSelectLevel}
              onUndo={handleDojoUndo}
              onRestart={handleDojoRestart}
            />

            <div className="md:hidden w-full flex justify-center shrink-0">
              <DojoPanel
                state={dojoState}
                progress={progress}
                theme={theme}
                variant="bottom-strip"
                onSelectLevel={handleDojoSelectLevel}
                onUndo={handleDojoUndo}
                onRestart={handleDojoRestart}
              />
            </div>

            <DojoDialogs
              state={dojoState}
              theme={theme}
              clearSummary={dojoClearSummary}
              showClearDialog={showDojoClearDialog}
              onCraftDiamondQueen={handleCraftDiamondQueen}
              onNextLevel={handleDojoNextLevel}
              onGoToPawnWars={() => handleModeChange('pawn-wars')}
              onReplay={handleDojoRestart}
              onDismissClear={() => setShowDojoClearDialog(false)}
            />
          </>
        )}

        {activeMode === 'pawn-wars' && (
          <>
            <div className="md:hidden w-full flex justify-center shrink-0">
              <PawnWarsPanel
                state={pawnWarsState}
                playMode={pawnWarsPlayMode}
                aiThinking={aiThinking}
                dangerVision={dangerVision}
                dangerCount={pawnWarsDangerCount}
                pawnWarsWins={progress.pawnWarsWins}
                theme={theme}
                variant="top-strip"
                onPlayModeChange={handlePawnWarsPlayModeChange}
                onToggleDangerVision={handleToggleDangerVision}
                onUndo={handlePawnWarsUndo}
                onReset={handlePawnWarsReset}
              />
            </div>

            <div className="flex-1 md:flex-initial min-h-0 w-full md:w-auto flex items-center justify-center overflow-hidden">
              <BoardCanvas
                squares={pawnWarsSquares}
                theme={theme}
                dangerVision={dangerVision}
                selectedSquare={pawnWarsSelectedSquare}
                lastMove={pawnWarsState.lastMove}
                legalMoves={pawnWarsSelectedLegalMoves}
                showConfetti={showConfetti}
                confettiKey={confettiKey}
                ariaLabel="Pawn Wars chessboard"
                onSquarePress={handlePawnWarsSquarePress}
              />
            </div>

            <PawnWarsPanel
              state={pawnWarsState}
              playMode={pawnWarsPlayMode}
              aiThinking={aiThinking}
              dangerVision={dangerVision}
              dangerCount={pawnWarsDangerCount}
              pawnWarsWins={progress.pawnWarsWins}
              theme={theme}
              variant="sidebar"
              onPlayModeChange={handlePawnWarsPlayModeChange}
              onToggleDangerVision={handleToggleDangerVision}
              onUndo={handlePawnWarsUndo}
              onReset={handlePawnWarsReset}
            />

            <div className="md:hidden w-full flex justify-center shrink-0">
              <PawnWarsPanel
                state={pawnWarsState}
                playMode={pawnWarsPlayMode}
                aiThinking={aiThinking}
                dangerVision={dangerVision}
                dangerCount={pawnWarsDangerCount}
                pawnWarsWins={progress.pawnWarsWins}
                theme={theme}
                variant="bottom-strip"
                onPlayModeChange={handlePawnWarsPlayModeChange}
                onToggleDangerVision={handleToggleDangerVision}
                onUndo={handlePawnWarsUndo}
                onReset={handlePawnWarsReset}
              />
            </div>

            <PawnWarsDialog
              state={pawnWarsState}
              playMode={pawnWarsPlayMode}
              theme={theme}
              showDialog={!pawnWarsDialogDismissed}
              lastRewardEmeralds={pawnWarsLastReward}
              onRematch={handlePawnWarsReset}
              onUndo={handlePawnWarsUndo}
              onDismiss={() => setPawnWarsDialogDismissed(true)}
            />
          </>
        )}

        {activeMode === 'free-play' && (
          <>
            <div className="flex-1 md:flex-initial min-h-0 w-full md:w-auto flex items-center justify-center overflow-hidden">
              <Board
                snapshot={freePlaySnapshot}
                theme={theme}
                dangerVision={dangerVision}
                selectedSquare={freePlaySelectedSquare}
                legalMoves={freePlayLegalMoves}
                pendingPromotion={pendingPromotion}
                showGameOver={showFreePlayGameOver}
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

            <FreePlayPanel
              snapshot={freePlaySnapshot}
              theme={theme}
              dangerVision={dangerVision}
              variant="sidebar"
              onToggleDangerVision={handleToggleDangerVision}
              onUndo={handleFreePlayUndo}
              onReset={handleFreePlayReset}
            />

            <div className="md:hidden w-full flex justify-center shrink-0">
              <FreePlayPanel
                snapshot={freePlaySnapshot}
                theme={theme}
                dangerVision={dangerVision}
                variant="bottom-strip"
                onToggleDangerVision={handleToggleDangerVision}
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

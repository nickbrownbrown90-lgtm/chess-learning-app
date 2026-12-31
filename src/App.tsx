import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Square as SquareName } from 'chess.js'
import { Board } from './components/Board'
import { Controls } from './components/Controls'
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
import { sounds } from './lib/sounds'

const EMPTY_LEGAL_MOVES = new Map<SquareName, { isCapture: boolean }>()

export default function App() {
  const [engine] = useState(() => new ChessEngine())

  const [snapshot, setSnapshot] = useState<GameSnapshot>(() => engine.getSnapshot())
  const [theme, setTheme] = useState<ThemeMode>('blocky')
  const [dangerVision, setDangerVision] = useState(false)
  const [selectedSquare, setSelectedSquare] = useState<SquareName | null>(null)
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null)
  const [gameOverDismissed, setGameOverDismissed] = useState(false)
  const [muted, setMuted] = useState(() => sounds.isMuted())
  const [announcement, setAnnouncement] = useState('New game started. White to move.')

  // Apply active theme attribute on documentElement for consistent backdrop & dialog styling.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const legalMoves = useMemo(() => {
    if (!selectedSquare) {
      return EMPTY_LEGAL_MOVES
    }
    return snapshot.legalMovesBySquare.get(selectedSquare) ?? EMPTY_LEGAL_MOVES
  }, [selectedSquare, snapshot.legalMovesBySquare])

  const squareMap = useMemo(() => {
    const map = new Map<SquareName, (typeof snapshot.squares)[number]>()
    for (const sq of snapshot.squares) {
      map.set(sq.square, sq)
    }
    return map
  }, [snapshot.squares])

  const commitMove = useCallback(
    (from: SquareName, to: SquareName, promotion?: PromotionPiece) => {
      const executed = engine.makeMove(from, to, promotion)
      if (!executed) {
        return
      }
      const next = engine.getSnapshot()
      setSnapshot(next)
      setSelectedSquare(null)
      setPendingPromotion(null)
      setGameOverDismissed(false)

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
    [engine, theme],
  )

  const handleSquarePress = useCallback(
    (square: SquareName) => {
      if (pendingPromotion) {
        return
      }
      const tapped = squareMap.get(square)
      if (!tapped) {
        return
      }

      // If game is over, ignore moves until Reset or Time-Turn.
      if (snapshot.outcome.status !== 'playing') {
        setSelectedSquare(null)
        return
      }

      // If a square is already selected:
      if (selectedSquare) {
        // 1. Tapping the same square clears selection.
        if (selectedSquare === square) {
          setSelectedSquare(null)
          sounds.playToggle(false)
          return
        }

        // 2. Tapping a legal target executes move (or opens promotion picker).
        if (legalMoves.has(square)) {
          if (engine.isPromotionMove(selectedSquare, square)) {
            setPendingPromotion({
              from: selectedSquare,
              to: square,
              color: snapshot.turn,
            })
            return
          }
          commitMove(selectedSquare, square)
          return
        }

        // 3. Tapping another friendly piece swaps selection.
        if (tapped.piece && tapped.piece.color === snapshot.turn) {
          setSelectedSquare(square)
          sounds.playSelect()
          setAnnouncement(
            `Selected ${colorLabel(tapped.piece.color)} ${PIECE_NAMES[tapped.piece.type]} on ${square.toUpperCase()}.`,
          )
          return
        }

        // 4. Tapping an ineligible empty or enemy square clears selection.
        setSelectedSquare(null)
        return
      }

      // Nothing selected yet: select piece if it belongs to the active turn.
      if (tapped.piece && tapped.piece.color === snapshot.turn) {
        setSelectedSquare(square)
        sounds.playSelect()
        setAnnouncement(
          `Selected ${colorLabel(tapped.piece.color)} ${PIECE_NAMES[tapped.piece.type]} on ${square.toUpperCase()}.`,
        )
      }
    },
    [commitMove, engine, legalMoves, pendingPromotion, selectedSquare, snapshot.outcome.status, snapshot.turn, squareMap],
  )

  const handleThemeChange = useCallback(
    (nextTheme: ThemeMode) => {
      if (nextTheme === theme) {
        return
      }
      setTheme(nextTheme)
      sounds.playToggle(nextTheme === 'blocky')
      setAnnouncement(nextTheme === 'blocky' ? 'Switched to Blocky Mode.' : 'Switched to Classic Mode.')
    },
    [theme],
  )

  const handleToggleDangerVision = useCallback(() => {
    const next = !dangerVision
    setDangerVision(next)
    sounds.playToggle(next)
    setAnnouncement(
      next
        ? `Danger Vision enabled. ${snapshot.dangerSquares.size} squares attacked by Black.`
        : 'Danger Vision disabled.',
    )
  }, [dangerVision, snapshot.dangerSquares.size])

  const handleUndo = useCallback(() => {
    const undone = engine.undo()
    if (!undone) {
      return
    }
    const next = engine.getSnapshot()
    setSnapshot(next)
    setSelectedSquare(null)
    setPendingPromotion(null)
    setGameOverDismissed(false)
    sounds.playUndo()
    setAnnouncement(`Time-Turn: undid ${undone.san}. ${colorLabel(next.turn)} to move.`)
  }, [engine])

  const handleReset = useCallback(() => {
    engine.reset()
    const next = engine.getSnapshot()
    setSnapshot(next)
    setSelectedSquare(null)
    setPendingPromotion(null)
    setGameOverDismissed(false)
    sounds.playToggle(true)
    setAnnouncement('New game started. White to move.')
  }, [engine])

  const handleToggleMute = useCallback(() => {
    const nextMuted = sounds.toggleMuted()
    setMuted(nextMuted)
    setAnnouncement(nextMuted ? 'Sound effects muted.' : 'Sound effects enabled.')
  }, [])

  const handlePromote = useCallback(
    (piece: PromotionPiece) => {
      if (!pendingPromotion) {
        return
      }
      commitMove(pendingPromotion.from, pendingPromotion.to, piece)
    },
    [commitMove, pendingPromotion],
  )

  const handleCancelPromotion = useCallback(() => {
    setPendingPromotion(null)
    setSelectedSquare(null)
    setAnnouncement('Promotion cancelled.')
  }, [])

  const showGameOver = snapshot.outcome.status !== 'playing' && !gameOverDismissed

  return (
    <div className="app-shell flex flex-col select-none">
      <Controls
        snapshot={snapshot}
        theme={theme}
        dangerVision={dangerVision}
        muted={muted}
        onThemeChange={handleThemeChange}
        onToggleDangerVision={handleToggleDangerVision}
        onUndo={handleUndo}
        onReset={handleReset}
        onToggleMute={handleToggleMute}
      />

      <main className="flex-1 min-h-0 w-full flex items-center justify-center p-2 sm:p-3 overflow-hidden">
        <Board
          snapshot={snapshot}
          theme={theme}
          dangerVision={dangerVision}
          selectedSquare={selectedSquare}
          legalMoves={legalMoves}
          pendingPromotion={pendingPromotion}
          showGameOver={showGameOver}
          onSquarePress={handleSquarePress}
          onPromote={handlePromote}
          onCancelPromotion={handleCancelPromotion}
          onPlayAgain={handleReset}
          onUndoFromDialog={handleUndo}
          onDismissGameOver={() => setGameOverDismissed(true)}
        />
      </main>

      <div aria-live="polite" aria-atomic="true" className="visually-hidden">
        {announcement}
      </div>
    </div>
  )
}

import { useEffect, useRef } from 'react'
import type { Square as SquareName } from 'chess.js'
import {
  FILES,
  PIECE_NAMES,
  PROMOTION_PIECES,
  RANKS,
  colorLabel,
  drawReasonLabel,
  type GameSnapshot,
  type PendingPromotion,
  type PromotionPiece,
  type ThemeMode,
} from '../lib/chessEngine'
import { Piece } from './Piece'
import { Square } from './Square'

interface BoardProps {
  snapshot: GameSnapshot
  theme: ThemeMode
  dangerVision: boolean
  selectedSquare: SquareName | null
  legalMoves: Map<SquareName, { isCapture: boolean }>
  pendingPromotion: PendingPromotion | null
  showGameOver: boolean
  onSquarePress: (square: SquareName) => void
  onPromote: (piece: PromotionPiece) => void
  onCancelPromotion: () => void
  onPlayAgain: () => void
  onUndoFromDialog: () => void
  onDismissGameOver: () => void
}

export function Board({
  snapshot,
  theme,
  dangerVision,
  selectedSquare,
  legalMoves,
  pendingPromotion,
  showGameOver,
  onSquarePress,
  onPromote,
  onCancelPromotion,
  onPlayAgain,
  onUndoFromDialog,
  onDismissGameOver,
}: BoardProps) {
  const promoDialogRef = useRef<HTMLDialogElement | null>(null)
  const gameOverDialogRef = useRef<HTMLDialogElement | null>(null)

  useEffect(() => {
    const dialog = promoDialogRef.current
    if (!dialog) return
    if (pendingPromotion && !dialog.open) {
      dialog.showModal()
    } else if (!pendingPromotion && dialog.open) {
      dialog.close()
    }
  }, [pendingPromotion])

  useEffect(() => {
    const dialog = gameOverDialogRef.current
    if (!dialog) return
    if (showGameOver && !dialog.open) {
      dialog.showModal()
    } else if (!showGameOver && dialog.open) {
      dialog.close()
    }
  }, [showGameOver])

  const { outcome } = snapshot
  const gameOverTitle =
    outcome.status === 'checkmate'
      ? 'Checkmate!'
      : outcome.status === 'stalemate'
        ? 'Stalemate'
        : outcome.status === 'draw'
          ? 'Draw'
          : ''

  const gameOverSubtitle =
    outcome.status === 'checkmate'
      ? `${colorLabel(outcome.winner)} wins the game.`
      : outcome.status === 'stalemate'
        ? 'No legal moves remain. The game is a draw.'
        : outcome.status === 'draw'
          ? `${drawReasonLabel(outcome.reason)}.`
          : ''

  const fileLabels = FILES.map((file) => file.toUpperCase())

  return (
    <>
      <div
        className="board-frame relative aspect-square w-[min(80vmin,calc(100dvh-6.25rem),calc(100vw-1.25rem))] max-h-[80vmin] max-w-[80vmin] select-none"
        style={{
          display: 'grid',
          gridTemplateColumns: 'clamp(18px, 3.6%, 28px) minmax(0, 1fr) clamp(18px, 3.6%, 28px)',
          gridTemplateRows: 'clamp(18px, 3.6%, 28px) minmax(0, 1fr) clamp(18px, 3.6%, 28px)',
        }}
      >
        {/* Top-left corner spacer */}
        <span aria-hidden="true" />

        {/* Top file rail (A-H) */}
        <div
          aria-hidden="true"
          className="grid grid-cols-8 items-center justify-items-center"
        >
          {fileLabels.map((label) => (
            <span key={`top-${label}`} className="board-coord font-bold">
              {label}
            </span>
          ))}
        </div>

        {/* Top-right corner spacer */}
        <span aria-hidden="true" />

        {/* Left rank rail (8-1) */}
        <div
          aria-hidden="true"
          className="grid grid-rows-8 items-center justify-items-center"
        >
          {RANKS.map((rank) => (
            <span key={`left-${rank}`} className="board-coord font-bold">
              {rank}
            </span>
          ))}
        </div>

        {/* 8x8 Chessboard grid */}
        <div
          role="group"
          aria-label="Chessboard"
          className="board-grid-inset grid grid-cols-8 grid-rows-8 w-full h-full overflow-hidden"
        >
          {snapshot.squares.map((sq) => {
            const moveMeta = legalMoves.get(sq.square)
            const isLastMove =
              snapshot.lastMove !== null &&
              (snapshot.lastMove.from === sq.square || snapshot.lastMove.to === sq.square)

            return (
              <Square
                key={sq.square}
                data={sq}
                theme={theme}
                isSelected={selectedSquare === sq.square}
                isLastMove={isLastMove}
                isLegalMove={Boolean(moveMeta)}
                isCaptureTarget={Boolean(moveMeta?.isCapture)}
                isInCheck={snapshot.checkedKingSquare === sq.square}
                showDanger={dangerVision && sq.isDanger}
                onSelect={onSquarePress}
              />
            )
          })}
        </div>

        {/* Right rank rail (8-1) */}
        <div
          aria-hidden="true"
          className="grid grid-rows-8 items-center justify-items-center"
        >
          {RANKS.map((rank) => (
            <span key={`right-${rank}`} className="board-coord font-bold">
              {rank}
            </span>
          ))}
        </div>

        {/* Bottom-left corner spacer */}
        <span aria-hidden="true" />

        {/* Bottom file rail (A-H) */}
        <div
          aria-hidden="true"
          className="grid grid-cols-8 items-center justify-items-center"
        >
          {fileLabels.map((label) => (
            <span key={`bottom-${label}`} className="board-coord font-bold">
              {label}
            </span>
          ))}
        </div>

        {/* Bottom-right corner spacer */}
        <span aria-hidden="true" />
      </div>

      {/* Native modal dialog for pawn promotion */}
      <dialog
        ref={promoDialogRef}
        aria-labelledby="promotion-dialog-title"
        onCancel={(event) => {
          event.preventDefault()
          onCancelPromotion()
        }}
        onClick={(event) => {
          if (event.target === promoDialogRef.current) {
            onCancelPromotion()
          }
        }}
        className="game-dialog"
        {...({ closedby: 'any' } as Record<string, string>)}
      >
        {pendingPromotion && (
          <div className="p-5 flex flex-col gap-4">
            <div className="text-center">
              <h2 id="promotion-dialog-title" className="brand-heading text-lg font-bold">
                Promote Pawn
              </h2>
              <p className="text-sm opacity-80 mt-1">
                Choose a new piece for {pendingPromotion.to.toUpperCase()}.
              </p>
            </div>
            <div className="grid grid-cols-4 gap-2.5">
              {PROMOTION_PIECES.map((pieceType) => (
                <button
                  key={pieceType}
                  type="button"
                  onClick={() => onPromote(pieceType)}
                  className="control-btn flex flex-col items-center justify-center gap-1 p-2 aspect-square cursor-pointer"
                  aria-label={`Promote to ${PIECE_NAMES[pieceType]}`}
                >
                  <Piece
                    type={pieceType}
                    color={pendingPromotion.color}
                    theme={theme}
                    className="w-10 h-10"
                  />
                  <span className="text-[11px] font-bold tracking-tight">
                    {PIECE_NAMES[pieceType]}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onCancelPromotion}
              className="control-btn w-full py-2 text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </dialog>

      {/* Native modal dialog for Checkmate / Stalemate / Draw */}
      <dialog
        ref={gameOverDialogRef}
        aria-labelledby="gameover-dialog-title"
        onCancel={(event) => {
          event.preventDefault()
          onDismissGameOver()
        }}
        onClick={(event) => {
          if (event.target === gameOverDialogRef.current) {
            onDismissGameOver()
          }
        }}
        className="game-dialog"
        {...({ closedby: 'any' } as Record<string, string>)}
      >
        <div className="p-6 flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 flex items-center justify-center rounded-xl bg-black/5">
            <Piece
              type="k"
              color={outcome.status === 'checkmate' ? outcome.winner : snapshot.turn}
              theme={theme}
              className="w-12 h-12"
            />
          </div>
          <div>
            <h2 id="gameover-dialog-title" className="brand-heading text-2xl font-bold">
              {gameOverTitle}
            </h2>
            <p className="text-sm mt-1.5 opacity-85">{gameOverSubtitle}</p>
          </div>
          <div className="flex flex-col w-full gap-2">
            <button
              type="button"
              onClick={onPlayAgain}
              className="control-btn control-btn-active w-full py-2.5 text-sm font-bold cursor-pointer"
            >
              Play Again
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onUndoFromDialog}
                className="control-btn py-2 text-sm font-semibold cursor-pointer"
              >
                Time-Turn
              </button>
              <button
                type="button"
                onClick={onDismissGameOver}
                className="control-btn py-2 text-sm font-semibold cursor-pointer"
              >
                Inspect Board
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  )
}

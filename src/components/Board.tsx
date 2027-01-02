import { useEffect, useRef } from 'react'
import type { Square as SquareName } from 'chess.js'
import {
  FILES,
  PROMOTION_PIECES,
  RANKS,
  type BoardSquareData,
  type GameSnapshot,
  type LastMove,
  type PendingPromotion,
  type PromotionPiece,
  type ThemeMode,
} from '../lib/chessEngine'
import type { ObstacleKind } from '../lib/dojoEngine'
import type { TacticVisualOverlay } from '../lib/strategyCatalog'
import {
  BOT_TIER_COPY,
  COLOR_LABELS_I18N,
  PIECE_NAMES_I18N,
  UI_COPY,
  badgeUnlockedText,
  drawReasonI18n,
  earnedEmeraldsText,
  type BilingualText,
  type LanguageMode,
} from '../lib/i18n'
import type { BotTierId } from '../lib/progressStorage'
import { BiText, SpeakButton } from './BilingualUi'
import { BoardEffects, type EmeraldBurstEvent } from './BoardEffects'
import { EmeraldSvg } from './DojoSprites'
import { Piece } from './Piece'
import { Square } from './Square'
import { TacticOverlay } from './TacticOverlay'

export interface BoardCanvasProps {
  squares: readonly BoardSquareData[]
  theme: ThemeMode
  dangerVision: boolean
  selectedSquare: SquareName | null
  lastMove: LastMove | null
  legalMoves: Map<SquareName, { isCapture: boolean }>
  checkedKingSquare?: SquareName | null
  emeralds?: ReadonlySet<SquareName>
  treasureCoinSquare?: SquareName | null
  obstacles?: ReadonlyMap<SquareName, ObstacleKind>
  zombieSquares?: ReadonlySet<SquareName>
  guardianSquares?: ReadonlySet<SquareName>
  diamondQueenSquare?: SquareName | null
  promotionBeaconSquare?: SquareName | null
  safetyPortalSquare?: SquareName | null
  hintSquare?: SquareName | null
  hintTargetSquare?: SquareName | null
  nudgeSquare?: SquareName | null
  tacticOverlay?: TacticVisualOverlay | null
  bursts?: readonly EmeraldBurstEvent[]
  showConfetti?: boolean
  confettiKey?: number
  ariaLabel?: string
  onSquarePress: (square: SquareName) => void
}

export function BoardCanvas({
  squares,
  theme,
  dangerVision,
  selectedSquare,
  lastMove,
  legalMoves,
  checkedKingSquare = null,
  emeralds,
  treasureCoinSquare = null,
  obstacles,
  zombieSquares,
  guardianSquares,
  diamondQueenSquare = null,
  promotionBeaconSquare = null,
  safetyPortalSquare = null,
  hintSquare = null,
  hintTargetSquare = null,
  nudgeSquare = null,
  tacticOverlay = null,
  bursts = [],
  showConfetti = false,
  confettiKey = 0,
  ariaLabel = 'Chessboard',
  onSquarePress,
}: BoardCanvasProps) {
  const fileLabels = FILES.map((file) => file.toUpperCase())

  return (
    <div
      className="board-frame board-responsive relative aspect-square select-none shrink-0"
      style={{
        display: 'grid',
        gridTemplateColumns: 'clamp(22px, 4.4%, 34px) minmax(0, 1fr) clamp(22px, 4.4%, 34px)',
        gridTemplateRows: 'clamp(22px, 4.4%, 34px) minmax(0, 1fr) clamp(22px, 4.4%, 34px)',
      }}
    >
      <span aria-hidden="true" />

      {/* Top file rail (A-H) */}
      <div aria-hidden="true" className="grid grid-cols-8 items-center justify-items-center">
        {fileLabels.map((label) => (
          <span key={`top-${label}`} className="board-coord font-extrabold">
            {label}
          </span>
        ))}
      </div>

      <span aria-hidden="true" />

      {/* Left rank rail (8-1) */}
      <div aria-hidden="true" className="grid grid-rows-8 items-center justify-items-center">
        {RANKS.map((rank) => (
          <span key={`left-${rank}`} className="board-coord font-extrabold">
            {rank}
          </span>
        ))}
      </div>

      {/* 8x8 grid + unclipped particle overlay wrapper */}
      <div className="relative w-full h-full">
        <div
          role="group"
          aria-label={ariaLabel}
          className="board-grid-inset grid grid-cols-8 grid-rows-8 w-full h-full overflow-hidden"
        >
          {squares.map((sq) => {
            const moveMeta = legalMoves.get(sq.square)
            const isLastMove =
              lastMove !== null && (lastMove.from === sq.square || lastMove.to === sq.square)

            return (
              <Square
                key={sq.square}
                data={sq}
                theme={theme}
                isSelected={selectedSquare === sq.square}
                isLastMove={isLastMove}
                isLegalMove={Boolean(moveMeta)}
                isCaptureTarget={Boolean(moveMeta?.isCapture)}
                isInCheck={checkedKingSquare === sq.square}
                showDanger={dangerVision && sq.isDanger}
                hasEmerald={emeralds ? emeralds.has(sq.square) : false}
                hasTreasureCoin={treasureCoinSquare === sq.square}
                obstacle={obstacles ? obstacles.get(sq.square) ?? null : null}
                isZombieDummy={zombieSquares ? zombieSquares.has(sq.square) : false}
                isGuardian={guardianSquares ? guardianSquares.has(sq.square) : false}
                isDiamondQueen={diamondQueenSquare === sq.square}
                isPromotionBeacon={promotionBeaconSquare === sq.square}
                isSafetyPortal={safetyPortalSquare === sq.square}
                isHintTarget={hintSquare === sq.square || hintTargetSquare === sq.square}
                isNudging={nudgeSquare === sq.square}
                onSelect={onSquarePress}
              />
            )
          })}
        </div>

        <TacticOverlay overlay={tacticOverlay} />

        <BoardEffects bursts={bursts} showConfetti={showConfetti} confettiKey={confettiKey} />
      </div>

      {/* Right rank rail (8-1) */}
      <div aria-hidden="true" className="grid grid-rows-8 items-center justify-items-center">
        {RANKS.map((rank) => (
          <span key={`right-${rank}`} className="board-coord font-extrabold">
            {rank}
          </span>
        ))}
      </div>

      <span aria-hidden="true" />

      {/* Bottom file rail (A-H) */}
      <div aria-hidden="true" className="grid grid-cols-8 items-center justify-items-center">
        {fileLabels.map((label) => (
          <span key={`bottom-${label}`} className="board-coord font-extrabold">
            {label}
          </span>
        ))}
      </div>

      <span aria-hidden="true" />
    </div>
  )
}

interface BoardProps {
  snapshot: GameSnapshot
  theme: ThemeMode
  lang: LanguageMode
  muted: boolean
  dangerVision: boolean
  selectedSquare: SquareName | null
  legalMoves: Map<SquareName, { isCapture: boolean }>
  hintSquare?: SquareName | null
  hintTargetSquare?: SquareName | null
  pendingPromotion: PendingPromotion | null
  showGameOver: boolean
  playModeVsBot?: boolean
  botRewardEmeralds?: number
  botBadgeEarned?: BotTierId | null
  showConfetti?: boolean
  confettiKey?: number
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
  lang,
  muted,
  dangerVision,
  selectedSquare,
  legalMoves,
  hintSquare = null,
  hintTargetSquare = null,
  pendingPromotion,
  showGameOver,
  playModeVsBot = false,
  botRewardEmeralds = 0,
  botBadgeEarned = null,
  showConfetti = false,
  confettiKey = 0,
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
  let gameOverTitle: BilingualText = UI_COPY.drawTitle
  let gameOverSubtitle: BilingualText = { en: '', ja: '' }

  if (outcome.status === 'checkmate') {
    const winnerLabel = COLOR_LABELS_I18N[outcome.winner]
    if (playModeVsBot && outcome.winner === 'w') {
      gameOverTitle = UI_COPY.checkmateWinLouis
      gameOverSubtitle = {
        en: 'You defeated the Bot! Awesome strategy, Louis!',
        ja: 'ボットに{勝|か}ったよ！すごい{作戦|さくせん}だね、{琉偉|ルイ}！',
      }
    } else if (playModeVsBot && outcome.winner === 'b') {
      gameOverTitle = UI_COPY.checkmateTitle
      gameOverSubtitle = {
        en: 'Great match, Louis! Ready for a rematch?',
        ja: 'いい{勝負|しょうぶ}だったよ、{琉偉|ルイ}！もう{一度|いちど}ちょうせんしよう！',
      }
    } else {
      gameOverTitle = UI_COPY.checkmateTitle
      gameOverSubtitle = {
        en: `${winnerLabel.en} wins the game!`,
        ja: `${winnerLabel.ja}の{勝|か}ちだよ！`,
      }
    }
  } else if (outcome.status === 'stalemate') {
    gameOverTitle = UI_COPY.stalemateTitle
    gameOverSubtitle = {
      en: 'No legal moves remain. The game is a draw.',
      ja: '{動|うご}かせるこまがないから、ひきわけだよ。',
    }
  } else if (outcome.status === 'draw') {
    gameOverTitle = UI_COPY.drawTitle
    gameOverSubtitle = drawReasonI18n(outcome.reason)
  }

  return (
    <>
      <BoardCanvas
        squares={snapshot.squares}
        theme={theme}
        dangerVision={dangerVision}
        selectedSquare={selectedSquare}
        lastMove={snapshot.lastMove}
        legalMoves={legalMoves}
        checkedKingSquare={snapshot.checkedKingSquare}
        hintSquare={hintSquare}
        hintTargetSquare={hintTargetSquare}
        showConfetti={showConfetti}
        confettiKey={confettiKey}
        ariaLabel="Free Play chessboard"
        onSquarePress={onSquarePress}
      />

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
          <div className="p-6 flex flex-col gap-4">
            <div className="text-center">
              <h1 id="promotion-dialog-title" className="brand-heading text-2xl font-extrabold">
                <BiText text={UI_COPY.promoteTitle} lang={lang} />
              </h1>
              <p className="text-base opacity-85 mt-1.5">
                <BiText
                  lang={lang}
                  text={{
                    en: `Choose a new piece for ${pendingPromotion.to.toUpperCase()}.`,
                    ja: `${pendingPromotion.to.toUpperCase()}でしんかするこまをえらぼう！`,
                  }}
                />
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {PROMOTION_PIECES.map((pieceType, idx) => (
                <button
                  key={pieceType}
                  type="button"
                  autoFocus={idx === 0}
                  onClick={() => onPromote(pieceType)}
                  className="control-btn flex flex-col items-center justify-center gap-1 p-2.5 cursor-pointer"
                  aria-label={`Promote to ${PIECE_NAMES_I18N[pieceType].en}`}
                >
                  <Piece
                    type={pieceType}
                    color={pendingPromotion.color}
                    theme={theme}
                    className="w-12 h-12"
                  />
                  <span className="text-sm font-bold tracking-tight">
                    <BiText text={PIECE_NAMES_I18N[pieceType]} lang={lang} layout="compact" />
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onCancelPromotion}
              className="control-btn w-full py-2.5 text-base font-bold cursor-pointer"
            >
              <BiText text={UI_COPY.cancel} lang={lang} layout="inline" />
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
          <div className="w-16 h-16 flex items-center justify-center rounded-xl bg-black/5">
            <Piece
              type="k"
              color={outcome.status === 'checkmate' ? outcome.winner : snapshot.turn}
              theme={theme}
              className="w-14 h-14"
            />
          </div>
          <div>
            <h1 id="gameover-dialog-title" className="brand-heading text-2xl sm:text-3xl font-extrabold">
              <BiText text={gameOverTitle} lang={lang} />
            </h1>
            <p className="text-base sm:text-lg mt-2 opacity-90 font-semibold">
              <BiText text={gameOverSubtitle} lang={lang} />
            </p>
          </div>

          {(botRewardEmeralds > 0 || botBadgeEarned) && (
            <div className="flex items-center justify-center gap-2 flex-wrap">
              {botRewardEmeralds > 0 && (
                <span className="stat-chip px-3.5 py-2 text-base font-extrabold flex items-center gap-2 text-emerald-900 bg-emerald-100 border-emerald-700/50">
                  <EmeraldSvg theme={theme} className="w-5 h-5" />
                  <BiText text={earnedEmeraldsText(botRewardEmeralds)} lang={lang} layout="inline" />
                </span>
              )}
              {botBadgeEarned && (
                <span className="stat-chip px-3.5 py-2 text-base font-extrabold text-amber-950 bg-amber-100 border-amber-700/50">
                  ⛏ <BiText text={badgeUnlockedText(BOT_TIER_COPY[botBadgeEarned].badgeName)} lang={lang} layout="inline" />
                </span>
              )}
            </div>
          )}

          <SpeakButton
            text={{
              en: `${gameOverTitle.en} ${gameOverSubtitle.en}`,
              ja: `${gameOverTitle.ja} ${gameOverSubtitle.ja}`,
            }}
            lang={lang}
            muted={muted}
          />

          <div className="flex flex-col w-full gap-2.5">
            <button
              type="button"
              autoFocus
              onClick={onPlayAgain}
              className="control-btn control-btn-active w-full py-3 text-base font-extrabold cursor-pointer"
            >
              <BiText text={UI_COPY.playAgain} lang={lang} layout="inline" />
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onUndoFromDialog}
                className="control-btn py-2.5 text-base font-bold cursor-pointer"
              >
                <BiText text={UI_COPY.undo} lang={lang} layout="compact" />
              </button>
              <button
                type="button"
                onClick={onDismissGameOver}
                className="control-btn py-2.5 text-base font-bold cursor-pointer"
              >
                <BiText text={UI_COPY.inspectBoard} lang={lang} layout="compact" />
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  )
}

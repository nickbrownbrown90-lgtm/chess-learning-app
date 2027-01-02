import type { Square as SquareName } from 'chess.js'
import { PIECE_NAMES, colorLabel, type BoardSquareData, type ThemeMode } from '../lib/chessEngine'
import type { ObstacleKind } from '../lib/dojoEngine'
import { DiamondQueenSvg, EmeraldSvg, ObstacleTile, TreasureCoinSvg, ZombiePawnSvg } from './DojoSprites'
import { Piece } from './Piece'

interface SquareProps {
  data: BoardSquareData
  theme: ThemeMode
  isSelected: boolean
  isLastMove: boolean
  isLegalMove: boolean
  isCaptureTarget: boolean
  isInCheck: boolean
  showDanger: boolean
  hasEmerald?: boolean
  hasTreasureCoin?: boolean
  obstacle?: ObstacleKind | null
  isZombieDummy?: boolean
  isGuardian?: boolean
  isDiamondQueen?: boolean
  isPromotionBeacon?: boolean
  isSafetyPortal?: boolean
  isHintTarget?: boolean
  isNudging?: boolean
  onSelect: (square: SquareName) => void
}

export function Square({
  data,
  theme,
  isSelected,
  isLastMove,
  isLegalMove,
  isCaptureTarget,
  isInCheck,
  showDanger,
  hasEmerald = false,
  hasTreasureCoin = false,
  obstacle = null,
  isZombieDummy = false,
  isGuardian = false,
  isDiamondQueen = false,
  isPromotionBeacon = false,
  isSafetyPortal = false,
  isHintTarget = false,
  isNudging = false,
  onSelect,
}: SquareProps) {
  const { square, isLight, piece } = data

  const labelParts: string[] = [square.toUpperCase()]
  if (obstacle === 'lava') {
    labelParts.push('lava obstacle, blocked')
  } else if (obstacle === 'cobblestone') {
    labelParts.push('cobblestone obstacle, blocked')
  } else if (isDiamondQueen) {
    labelParts.push('White Diamond Queen')
  } else if (isZombieDummy) {
    labelParts.push('Zombie pawn dummy')
  } else if (isGuardian && piece) {
    labelParts.push(`Enemy guardian ${PIECE_NAMES[piece.type]}`)
  } else if (piece) {
    labelParts.push(`${colorLabel(piece.color)} ${PIECE_NAMES[piece.type]}`)
  } else {
    labelParts.push('empty')
  }

  if (hasEmerald) {
    labelParts.push('emerald collectible')
  }
  if (hasTreasureCoin) {
    labelParts.push('treasure coin goal')
  }
  if (isPromotionBeacon && !isDiamondQueen) {
    labelParts.push('promotion goal')
  }
  if (isSafetyPortal) {
    labelParts.push('safety portal goal')
  }
  if (isSelected) {
    labelParts.push('selected')
  }
  if (isHintTarget) {
    labelParts.push('recommended hint square')
  }
  if (isCaptureTarget) {
    labelParts.push('capture target')
  } else if (isLegalMove) {
    labelParts.push('legal move')
  }
  if (isInCheck) {
    labelParts.push('in check')
  }
  if (showDanger) {
    labelParts.push('attacked danger square')
  }

  const isBlockedObstacle = obstacle !== null

  return (
    <button
      type="button"
      data-square={square}
      aria-label={labelParts.join(', ')}
      aria-pressed={isSelected}
      aria-disabled={isBlockedObstacle || undefined}
      onClick={() => onSelect(square)}
      className={[
        'square-tile flex items-center justify-center w-full h-full overflow-hidden select-none',
        isBlockedObstacle ? 'cursor-not-allowed' : 'cursor-pointer',
        isLight ? 'square-tile-light' : 'square-tile-dark',
        isNudging ? 'square-nudge-shake' : '',
      ].join(' ')}
    >
      {/* Non-traversable obstacle tile (Lava / Cobblestone) */}
      {obstacle && <ObstacleTile kind={obstacle} theme={theme} />}

      {/* Promotion goal beacon (e.g. e8 in Level 4 Villager March) */}
      {isPromotionBeacon && !isDiamondQueen && (
        <span
          aria-hidden="true"
          className="promotion-beacon pointer-events-none absolute inset-0 z-[6] flex items-center justify-center"
        >
          <span className="w-[74%] h-[74%] rounded-md border-2 border-dashed border-cyan-300/95 flex items-center justify-center">
            <span className="text-sm sm:text-base font-black tracking-tight text-cyan-50 drop-shadow-[0_1px_2px_rgba(8,51,68,0.95)]">
              ★
            </span>
          </span>
        </span>
      )}

      {/* Safety Portal beacon (Level 6 Escape the Lava) */}
      {isSafetyPortal && (
        <span
          aria-hidden="true"
          className="portal-beacon pointer-events-none absolute inset-0 z-[6] flex items-center justify-center"
        >
          <span className="w-[78%] h-[78%] rounded-xl border-[3px] border-emerald-200 flex items-center justify-center bg-emerald-500/25">
            <svg viewBox="0 0 24 24" className="w-[72%] h-[72%] text-emerald-50 drop-shadow-[0_1px_3px_rgba(6,78,59,0.95)]" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="8" strokeDasharray="4 3" />
              <path d="M12 8v8M8 12h8" />
            </svg>
          </span>
        </span>
      )}

      {/* Last-move warm gold tint */}
      {isLastMove && !isSelected && !obstacle && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5] bg-amber-300/32"
        />
      )}

      {/* Selected origin square highlight */}
      {isSelected && !obstacle && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[6] bg-amber-300/45 shadow-[inset_0_0_0_3px_#facc15]"
        />
      )}

      {/* Danger Vision overlay */}
      {showDanger && !obstacle && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 danger-overlay danger-overlay-pulse z-10"
        />
      )}

      {/* Checked King highlight */}
      {isInCheck && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 check-king-overlay check-king-pulse z-10"
        />
      )}

      {/* Smart Hint Target pulsing highlight */}
      {isHintTarget && (
        <span
          aria-hidden="true"
          className="hint-target-pulse pointer-events-none absolute inset-[3%] z-[35] rounded-md"
        />
      )}

      {/* Piece sprite (normal, Zombie dummy, or crafted Diamond Queen) */}
      {piece && !obstacle && (
        <span
          className={[
            'piece-wrapper pointer-events-none relative z-20 flex items-center justify-center w-full h-full',
            isSelected ? 'scale-110 -translate-y-[3%]' : 'scale-100',
          ].join(' ')}
        >
          {isDiamondQueen ? (
            <DiamondQueenSvg theme={theme} className="w-[84%] h-[84%]" />
          ) : isZombieDummy ? (
            <ZombiePawnSvg theme={theme} className="w-[82%] h-[82%]" />
          ) : (
            <Piece
              type={piece.type}
              color={piece.color}
              theme={theme}
              className="w-[82%] h-[82%]"
            />
          )}
        </span>
      )}

      {/* Guardian warning badge for Level 6 enemy pieces creating Danger Vision rays */}
      {isGuardian && !obstacle && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[4%] left-[4%] z-[26] w-[30%] h-[30%] rounded-full bg-red-600 border-2 border-red-950 flex items-center justify-center text-[10px] font-black text-white shadow-sm"
        >
          !
        </span>
      )}

      {/* Collectible Emerald: centered on empty tile, or corner badge when held by Zombie */}
      {hasEmerald && !piece && !obstacle && (
        <span
          aria-hidden="true"
          className="emerald-float pointer-events-none absolute inset-0 z-[25] flex items-center justify-center"
        >
          <EmeraldSvg theme={theme} className="w-[62%] h-[62%]" />
        </span>
      )}

      {hasEmerald && piece && !obstacle && (
        <span
          aria-hidden="true"
          className="emerald-float pointer-events-none absolute top-[3%] right-[3%] z-[25] w-[42%] h-[42%] flex items-center justify-center"
        >
          <EmeraldSvg theme={theme} className="w-full h-full" />
        </span>
      )}

      {/* Treasure Coin goal for Knight Treasure Hunt */}
      {hasTreasureCoin && !piece && !obstacle && (
        <span
          aria-hidden="true"
          className="emerald-float pointer-events-none absolute inset-0 z-[25] flex items-center justify-center"
        >
          <TreasureCoinSvg theme={theme} className="w-[68%] h-[68%]" />
        </span>
      )}

      {/* Empty legal move dot */}
      {isLegalMove && !isCaptureTarget && !obstacle && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute z-30 w-[30%] h-[30%] rounded-full bg-emerald-400/90 ring-2 ring-emerald-950/60 shadow-sm"
        />
      )}

      {/* Legal capture / emerald target outer ring */}
      {isCaptureTarget && !obstacle && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[6%] z-30 rounded-full border-[4px] sm:border-[5px] md:border-[6px] border-emerald-400/95 shadow-[0_0_0_1.5px_rgba(6,78,59,0.72),inset_0_0_0_1px_rgba(6,78,59,0.5)]"
        />
      )}
    </button>
  )
}

import type { Square as SquareName } from 'chess.js'
import { PIECE_NAMES, colorLabel, type BoardSquareData, type ThemeMode } from '../lib/chessEngine'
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
  onSelect,
}: SquareProps) {
  const { square, isLight, piece } = data

  const labelParts: string[] = [square.toUpperCase()]
  if (piece) {
    labelParts.push(`${colorLabel(piece.color)} ${PIECE_NAMES[piece.type]}`)
  } else {
    labelParts.push('empty')
  }
  if (isSelected) {
    labelParts.push('selected')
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
    labelParts.push('attacked by Black')
  }

  return (
    <button
      type="button"
      data-square={square}
      aria-label={labelParts.join(', ')}
      aria-pressed={isSelected}
      onClick={() => onSelect(square)}
      className={[
        'square-tile flex items-center justify-center w-full h-full overflow-hidden select-none cursor-pointer',
        isLight ? 'square-tile-light' : 'square-tile-dark',
      ].join(' ')}
    >
      {/* Last-move warm gold tint */}
      {isLastMove && !isSelected && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-amber-300/32"
        />
      )}

      {/* Selected origin square highlight */}
      {isSelected && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-amber-300/45 shadow-[inset_0_0_0_3px_#facc15]"
        />
      )}

      {/* Danger Vision overlay (squares attacked by Black) */}
      {showDanger && (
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

      {/* Piece sprite */}
      {piece && (
        <span
          className={[
            'piece-wrapper pointer-events-none relative z-20 flex items-center justify-center w-full h-full',
            isSelected ? 'scale-110 -translate-y-[3%]' : 'scale-100',
          ].join(' ')}
        >
          <Piece
            type={piece.type}
            color={piece.color}
            theme={theme}
            className="w-[82%] h-[82%]"
          />
        </span>
      )}

      {/* Empty legal move dot — bright translucent green with dark forest rim for crisp legibility on grass & soil */}
      {isLegalMove && !isCaptureTarget && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute z-30 w-[30%] h-[30%] rounded-full bg-emerald-400/90 ring-2 ring-emerald-950/60 shadow-sm"
        />
      )}

      {/* Legal capture outer ring */}
      {isCaptureTarget && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[6%] z-30 rounded-full border-[4px] sm:border-[5px] md:border-[6px] border-emerald-400/95 shadow-[0_0_0_1.5px_rgba(6,78,59,0.72),inset_0_0_0_1px_rgba(6,78,59,0.5)]"
        />
      )}
    </button>
  )
}

import type { PieceType, ThemeMode } from '../lib/chessEngine'
import { Piece } from './Piece'

interface PieceMoveDiagramProps {
  pieceType: PieceType
  theme: ThemeMode
  className?: string
}

type CellMark = 'none' | 'move' | 'capture' | 'jump'

function getCellMark(pieceType: PieceType, dr: number, dc: number): CellMark {
  if (dr === 0 && dc === 0) return 'none'
  const adr = Math.abs(dr)
  const adc = Math.abs(dc)

  switch (pieceType) {
    case 'r':
      return dr === 0 || dc === 0 ? 'move' : 'none'
    case 'b':
      return adr === adc ? 'move' : 'none'
    case 'q':
      return dr === 0 || dc === 0 || adr === adc ? 'move' : 'none'
    case 'k':
      return adr <= 1 && adc <= 1 ? 'move' : 'none'
    case 'n':
      if ((adr === 2 && adc === 1) || (adr === 1 && adc === 2)) return 'jump'
      return 'none'
    case 'p':
      // Center piece sits on (2,2); show 1-step & 2-step forward (dr=-1, -2) + diagonal captures (dr=-1, dc=+-1)
      if (dc === 0 && (dr === -1 || dr === -2)) return 'move'
      if (dr === -1 && adc === 1) return 'capture'
      return 'none'
  }
}

export function PieceMoveDiagram({
  pieceType,
  theme,
  className = '',
}: PieceMoveDiagramProps) {
  const centerRow = pieceType === 'p' ? 3 : 2
  const centerCol = 2

  const cells: { row: number; col: number; isLight: boolean; mark: CellMark; isCenter: boolean }[] = []
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const dr = row - centerRow
      const dc = col - centerCol
      cells.push({
        row,
        col,
        isLight: (row + col) % 2 === 0,
        mark: getCellMark(pieceType, dr, dc),
        isCenter: row === centerRow && col === centerCol,
      })
    }
  }

  return (
    <div
      aria-hidden="true"
      className={[
        'grid grid-cols-5 grid-rows-5 aspect-square overflow-hidden border-2 shrink-0',
        theme === 'blocky'
          ? 'border-[#4a3321] rounded-md shadow-[0_2px_0_rgba(38,24,13,0.3)]'
          : 'border-[#3b2a1e] rounded-lg shadow-sm',
        className || 'w-24 sm:w-28',
      ].join(' ')}
    >
      {cells.map((cell) => (
        <div
          key={`${cell.row}-${cell.col}`}
          className={[
            'relative flex items-center justify-center',
            cell.isLight
              ? theme === 'blocky'
                ? 'bg-[#8fb05f]'
                : 'bg-[#f2e6cf]'
              : theme === 'blocky'
                ? 'bg-[#63472e]'
                : 'bg-[#a97b56]',
          ].join(' ')}
        >
          {cell.isCenter && (
            <Piece type={pieceType} color="w" theme={theme} className="w-[88%] h-[88%] relative z-10" />
          )}

          {cell.mark === 'move' && (
            <span className="w-[46%] h-[46%] rounded-full bg-emerald-400 ring-2 ring-emerald-950/70" />
          )}

          {cell.mark === 'jump' && (
            <span className="w-[54%] h-[54%] rounded-full bg-amber-300 ring-2 ring-amber-950/70 flex items-center justify-center text-[9px] font-black text-amber-950">
              ★
            </span>
          )}

          {cell.mark === 'capture' && (
            <span className="w-[62%] h-[62%] rounded-full border-[3px] border-rose-500 bg-rose-500/25 flex items-center justify-center text-[9px] font-black text-rose-50 leading-none">
              ×
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

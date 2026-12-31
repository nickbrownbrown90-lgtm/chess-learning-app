import type { PieceColor, PieceType, ThemeMode } from '../lib/chessEngine'

interface PieceProps {
  type: PieceType
  color: PieceColor
  theme: ThemeMode
  className?: string
}

/**
 * 16x16 pixel-art matrices for Blocky Mode.
 * Legend:
 *  . = transparent
 *  O = outer outline
 *  H = highlight edge
 *  B = main body fill
 *  S = shadow edge
 *  A = accent jewel/trim (gold on King/Queen)
 */
const VOXEL_GRIDS: Record<PieceType, readonly string[]> = {
  p: [
    '................',
    '................',
    '......OOOO......',
    '.....OHHBBO.....',
    '.....OHBBBO.....',
    '.....OBBSSO.....',
    '......OOOO......',
    '.....OHBBBO.....',
    '......OBSO......',
    '......OBSO......',
    '.....OHBSSO.....',
    '....OHBBBSSO....',
    '...OHBBBBSSSO...',
    '...OSSSSSSSSO...',
    '....OOOOOOOO....',
    '................',
  ],
  r: [
    '................',
    '..OOO..OO..OOO..',
    '..OHOBBOOBBOHO..',
    '..OHBBBBBBBBHO..',
    '..OBBSSSSSSBSO..',
    '...OHBBBBBBBO...',
    '....OBBBBBSS....',
    '....OHBBBSSO....',
    '....OHBBBSSO....',
    '....OHBBBSSO....',
    '...OHBBBBBBSSO..',
    '..OHBBBBBBBBSSO.',
    '..OBBBBBBBBBBBO.',
    '..OSSSSSSSSSSSO.',
    '...OOOOOOOOOOO..',
    '................',
  ],
  n: [
    '................',
    '.....OOOOOO.....',
    '....OHBBAAOO....',
    '...OHBBBBBBBO...',
    '..OHBBOHBBBBBO..',
    '..OHBBBBBSSSSO..',
    '..OBBSSSS.OOO...',
    '...OOO.OHBBBO...',
    '......OHBBBSSO..',
    '.....OHBBBBSSO..',
    '....OHBBBBBSSO..',
    '...OHBBBBBBSSO..',
    '..OHBBBBBBBBSSO.',
    '..OSSSSSSSSSSSO.',
    '...OOOOOOOOOOO..',
    '................',
  ],
  b: [
    '................',
    '.......OO.......',
    '......OHAO......',
    '.....OHBBBO.....',
    '....OHBOOBBO....',
    '....OHBBOOBO....',
    '....OBBBBBSSO...',
    '.....OHBBSSO....',
    '.....OHBBSSO...',
    '....OHBBBBSSO...',
    '.....OBBBSSO....',
    '....OHBBBBSSO...',
    '...OHBBBBBBSSO..',
    '..OSSSSSSSSSSSO.',
    '...OOOOOOOOOOO..',
    '................',
  ],
  q: [
    '................',
    '.OO...OOOO...OO.',
    'OAAO.OHAAHO.OAAO',
    '.OO..OABBAO..OO.',
    '..O..OHBBBO..O..',
    '.OHBOOHBBBBOOBO.',
    '..OHBBBBBBBBSO..',
    '..OHBBABBABBSO..',
    '...OHBBBBBBSSO..',
    '...OHBBBBBBSO...',
    '....OHBBBBSSO...',
    '...OHBBBBBBSSO..',
    '..OHBBBBBBBBSSO.',
    '..OSSSSSSSSSSSO.',
    '...OOOOOOOOOOO..',
    '................',
  ],
  k: [
    '................',
    '.......OO.......',
    '......OAAO......',
    '.....OAAAAO.....',
    '......OAAO......',
    '..OOOOOAAOOOOO..',
    '.OHBBBOHHOOBBSO.',
    '.OHBBBBBBBBBBBO.',
    '..OHBBABBABBSO..',
    '..OHBBBBBBBSSO..',
    '...OHBBBBBSSO...',
    '...OHBBBBBSSO...',
    '..OHBBBBBBBBSSO.',
    '..OSSSSSSSSSSSO.',
    '...OOOOOOOOOOO..',
    '................',
  ],
}

interface RectSpan {
  x: number
  y: number
  width: number
  fill: string
}

function getVoxelPalette(color: PieceColor): Record<string, string> {
  if (color === 'w') {
    return {
      O: '#1C1917',
      H: '#FFFFFF',
      B: '#F6F1E2',
      S: '#C8BFA8',
      A: '#F59E0B',
    }
  }
  return {
    O: '#0E1116',
    H: '#7B8AA3',
    B: '#2E3440',
    S: '#191D24',
    A: '#D97706',
  }
}

function compileVoxelRects(type: PieceType, color: PieceColor): RectSpan[] {
  const rows = VOXEL_GRIDS[type]
  const palette = getVoxelPalette(color)
  const spans: RectSpan[] = []

  rows.forEach((rawRow, y) => {
    const row = rawRow.padEnd(16, '.').slice(0, 16)
    let x = 0
    while (x < 16) {
      const ch = row[x]
      if (ch === '.' || !palette[ch]) {
        x += 1
        continue
      }
      let end = x + 1
      while (end < 16 && row[end] === ch) {
        end += 1
      }
      spans.push({ x, y, width: end - x, fill: palette[ch] })
      x = end
    }
  })

  return spans
}

const VOXEL_CACHE: Record<string, RectSpan[]> = {}

function getCachedVoxelRects(type: PieceType, color: PieceColor): RectSpan[] {
  const key = `${color}-${type}`
  if (!VOXEL_CACHE[key]) {
    VOXEL_CACHE[key] = compileVoxelRects(type, color)
  }
  return VOXEL_CACHE[key]
}

function VoxelPieceSvg({
  type,
  color,
  className,
}: {
  type: PieceType
  color: PieceColor
  className?: string
}) {
  const spans = getCachedVoxelRects(type, color)
  const contrastClass = color === 'b' ? 'piece-voxel-black' : 'piece-voxel-white'

  return (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      className={`${contrastClass} ${className ?? ''}`}
    >
      {spans.map((span, idx) => (
        <rect
          key={idx}
          x={span.x}
          y={span.y}
          width={span.width}
          height={1}
          fill={span.fill}
        />
      ))}
    </svg>
  )
}

function StauntonPieceSvg({
  type,
  color,
  className,
}: {
  type: PieceType
  color: PieceColor
  className?: string
}) {
  const isWhite = color === 'w'
  const fill = isWhite ? '#FFFDF8' : '#24201D'
  const stroke = isWhite ? '#1F1B18' : '#12100E'
  const detail = isWhite ? '#1F1B18' : '#EFE6D5'
  const accentShade = isWhite ? '#E5DAC5' : '#3E3731'

  return (
    <svg
      viewBox="0 0 45 45"
      aria-hidden="true"
      focusable="false"
      className={`piece-staunton ${className ?? ''}`}
    >
      {type === 'p' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"
            fill={fill}
          />
          <path d="M13 36.5h19" stroke={detail} strokeWidth="1.2" opacity="0.65" />
        </g>
      )}

      {type === 'r' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" fill={fill} />
          <path d="M34 14l-3 3H14l-3-3" fill={accentShade} />
          <path d="M31 17v12.5H14V17" fill={fill} />
          <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" fill={accentShade} />
          <path d="M11 14h23M14 17h17M14 29.5h17M12 32h21M9 36h27" fill="none" stroke={detail} strokeWidth="1.2" />
        </g>
      )}

      {type === 'n' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"
            fill={fill}
          />
          <path
            d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"
            fill={fill}
          />
          <path d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0z" fill={detail} stroke={detail} />
          <path
            d="M14.933 15.75a.5 1.5 30 1 1-.866-.5.5 1.5 30 1 1 .866.5z"
            fill={detail}
            stroke={detail}
          />
          <path
            d="M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39"
            fill="none"
            stroke={detail}
            strokeWidth="1.4"
            opacity="0.7"
          />
        </g>
      )}

      {type === 'b' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z"
            fill={fill}
          />
          <path
            d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"
            fill={fill}
          />
          <circle cx="22.5" cy="8" r="2.5" fill={fill} />
          <path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" fill="none" stroke={detail} strokeWidth="1.5" />
        </g>
      )}

      {type === 'q' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"
            fill={fill}
          />
          <path
            d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"
            fill={fill}
          />
          <circle cx="6" cy="12" r="2" fill={fill} />
          <circle cx="14" cy="9" r="2" fill={fill} />
          <circle cx="22.5" cy="8" r="2" fill={fill} />
          <circle cx="31" cy="9" r="2" fill={fill} />
          <circle cx="39" cy="12" r="2" fill={fill} />
          <path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" stroke={detail} strokeWidth="1.35" />
        </g>
      )}

      {type === 'k' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22.5 11.63V6M20 8h5" fill="none" stroke={stroke} strokeWidth="1.8" />
          <path
            d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"
            fill={fill}
          />
          <path
            d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"
            fill={fill}
          />
          <path
            d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0"
            fill="none"
            stroke={detail}
            strokeWidth="1.4"
          />
        </g>
      )}
    </svg>
  )
}

export function Piece({ type, color, theme, className = 'w-[82%] h-[82%]' }: PieceProps) {
  if (theme === 'blocky') {
    return <VoxelPieceSvg type={type} color={color} className={className} />
  }
  return <StauntonPieceSvg type={type} color={color} className={className} />
}

import type { ThemeMode } from '../lib/chessEngine'
import type { ObstacleKind } from '../lib/dojoEngine'
import { Piece } from './Piece'

interface PixelRect {
  x: number
  y: number
  w: number
  fill: string
}

function compilePixelGrid(
  rows: readonly string[],
  palette: Record<string, string>,
): PixelRect[] {
  const rects: PixelRect[] = []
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
      rects.push({ x, y, w: end - x, fill: palette[ch] })
      x = end
    }
  })
  return rects
}

const EMERALD_GRID = [
  '................',
  '......OOOO......',
  '.....OLHHLO.....',
  '....OLHMMMLO....',
  '...OLHMMMMDLO...',
  '..OLHMMMMMDDLO..',
  '..OLHMMMMMDDLO..',
  '..OLHMMWMMDDLO..',
  '..OLHMMMMMDDLO..',
  '..OLHMMMMMDDLO..',
  '...OLDMMMDDLO...',
  '....OLDDDDLO....',
  '.....ODDDDO.....',
  '......OOOO......',
  '................',
  '................',
] as const

const EMERALD_RECTS = compilePixelGrid(EMERALD_GRID, {
  O: '#064e3b',
  L: '#047857',
  H: '#6ee7b7',
  M: '#10b981',
  D: '#059669',
  W: '#d1fae5',
})

const LAVA_GRID = [
  'DDLLMMHHMMLLDDDD',
  'DMMHHYYHHMMLLDDD',
  'MMHHYYYYHHMMLMDD',
  'LLMMHHHHMMLLMMHH',
  'DDLMMMMLLDDMMHYY',
  'MDDLLLLDDDLLMHHY',
  'HHMMDDMMMMLLMMHH',
  'YHHMMLLMMHHMMLLD',
  'YYHHMMLLHHYYHHMD',
  'YHHMMDDMMHYYYHMD',
  'HHMMDDLLMMHHMMLD',
  'LMMDDLLLLMMMMLLD',
  'DDDDMMHLLDDLLMMH',
  'DDMMHYYHMDDDLLMH',
  'DLLMMHHMMLLLLMMH',
  'DDLLLLMMLLDDDDLL',
] as const

const LAVA_RECTS = compilePixelGrid(LAVA_GRID, {
  D: '#991b1b',
  L: '#dc2626',
  M: '#ea580c',
  H: '#f97316',
  Y: '#fde047',
})

const COBBLE_GRID = [
  'DDDDDDDLDDDDDDDD',
  'DHHHHHHDHLLLLLLD',
  'DHLLLLLDHLMMMMMD',
  'DHMMLMMDHLMMMSSD',
  'DHMMMMMDHSSSSSSD',
  'DSSSSSSDDLLLLDDD',
  'DDDDDDDDHLLLLLLD',
  'HLLLLLLDHMMMMSSD',
  'HLMMMMMDHMMMMSSD',
  'HLMMMSSDSSSSSSDD',
  'DSSSSSSDDDDDDLLD',
  'DLLLLDDDHLLLLLLD',
  'HLLLLLLDHLMMMMMD',
  'HLMMMSSDHLMMMSSD',
  'DSSSSSSDSSSSSSSD',
  'DDDDDDDDDDDDDDDD',
] as const

const COBBLE_RECTS = compilePixelGrid(COBBLE_GRID, {
  D: '#3f3f46',
  S: '#52525b',
  M: '#71717a',
  L: '#a1a1aa',
  H: '#d4d4d8',
})

const ZOMBIE_PAWN_GRID = [
  '................',
  '......OOOO......',
  '.....OGHGGO.....',
  '.....OGBBGO.....',
  '.....OGEOEO.....',
  '.....OGDDGO.....',
  '......OOOO......',
  '.....OTTTTO.....',
  '....OTTTTSSO....',
  '.....OBBBBO.....',
  '.....OPPPPO.....',
  '....OPPPPPPO....',
  '...OPPPSSSPPO...',
  '...OSSSSSSSSO...',
  '....OOOOOOOO....',
  '................',
] as const

const ZOMBIE_PAWN_RECTS = compilePixelGrid(ZOMBIE_PAWN_GRID, {
  O: '#141914',
  H: '#84cc16',
  G: '#65a30d',
  B: '#4d7c0f',
  D: '#365314',
  E: '#111827',
  T: '#06b6d4',
  S: '#0e7490',
  P: '#4338ca',
})

const DIAMOND_QUEEN_GRID = [
  '................',
  '.OO...OOOO...OO.',
  'OCCO.OCWWCO.OCCO',
  '.OO..OCCCCO..OO.',
  '..O..OCWWCO..O..',
  '.OCBOOCCWWCOOBO.',
  '..OCCCCCCCCSSO..',
  '..OCCWWCCWWCSO..',
  '...OCCCCCBBSSO..',
  '...OCCCCCCBSSO...',
  '....OCCBBBSSO...',
  '...OCCCCCCBSSO..',
  '..OCCCCCBBBSSO..',
  '..OSSSSSSSSSSSO.',
  '...OOOOOOOOOOO..',
  '................',
] as const

const DIAMOND_QUEEN_RECTS = compilePixelGrid(DIAMOND_QUEEN_GRID, {
  O: '#083344',
  W: '#ecfeff',
  C: '#22d3ee',
  B: '#06b6d4',
  S: '#0e7490',
})

export function EmeraldSvg({
  theme,
  className = 'w-6 h-6',
}: {
  theme: ThemeMode
  className?: string
}) {
  if (theme === 'blocky') {
    return (
      <svg
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        aria-hidden="true"
        focusable="false"
        className={`drop-shadow-[0_2px_2px_rgba(6,78,59,0.55)] ${className}`}
      >
        {EMERALD_RECTS.map((rect, idx) => (
          <rect key={idx} x={rect.x} y={rect.y} width={rect.w} height={1} fill={rect.fill} />
        ))}
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      className={`drop-shadow-[0_2px_2px_rgba(6,78,59,0.45)] ${className}`}
    >
      <polygon
        points="16,2 27,10 27,22 16,30 5,22 5,10"
        fill="#10b981"
        stroke="#064e3b"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <polygon points="16,5 23,11 23,21 16,27 9,21 9,11" fill="#34d399" />
      <polygon points="16,5 23,11 16,16 9,11" fill="#a7f3d0" opacity="0.85" />
      <polygon points="16,16 23,21 16,27 9,21" fill="#059669" opacity="0.85" />
    </svg>
  )
}

export function ObstacleTile({
  kind,
  theme,
}: {
  kind: ObstacleKind
  theme: ThemeMode
}) {
  if (theme === 'blocky') {
    const rects = kind === 'lava' ? LAVA_RECTS : COBBLE_RECTS
    return (
      <div
        aria-hidden="true"
        className={[
          'absolute inset-0 z-[5] pointer-events-none',
          kind === 'lava' ? 'lava-tile shadow-[inset_0_0_0_2px_#7f1d1d]' : 'shadow-[inset_0_0_0_2px_#27272a]',
        ].join(' ')}
      >
        <svg
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          className="w-full h-full block"
          focusable="false"
        >
          {rects.map((rect, idx) => (
            <rect key={idx} x={rect.x} y={rect.y} width={rect.w} height={1} fill={rect.fill} />
          ))}
        </svg>
      </div>
    )
  }

  return (
    <div
      aria-hidden="true"
      className={[
        'absolute inset-0 z-[5] pointer-events-none flex items-center justify-center',
        kind === 'lava'
          ? 'bg-gradient-to-br from-red-900 via-orange-800 to-red-950 shadow-[inset_0_0_0_2px_rgba(251,146,60,0.55)]'
          : 'bg-gradient-to-br from-slate-600 via-slate-700 to-slate-800 shadow-[inset_0_0_0_2px_rgba(15,23,42,0.7)]',
      ].join(' ')}
    >
      <svg viewBox="0 0 24 24" className="w-[52%] h-[52%] opacity-80" fill="none" stroke="currentColor" strokeWidth="2.5">
        {kind === 'lava' ? (
          <path d="M12 3c2 4 5 5 5 10a5 5 0 0 1-10 0c0-3 1.5-5 3-6.5.5 2 1.5 2.5 2 2.5V3z" fill="#fb923c" stroke="#fef08a" strokeWidth="1.5" />
        ) : (
          <path d="M6 6l12 12M18 6L6 18" stroke="#cbd5e1" strokeLinecap="round" />
        )}
      </svg>
    </div>
  )
}

export function ZombiePawnSvg({
  theme,
  className = 'w-[82%] h-[82%]',
}: {
  theme: ThemeMode
  className?: string
}) {
  if (theme === 'blocky') {
    return (
      <svg
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        aria-hidden="true"
        focusable="false"
        className={`piece-voxel-black ${className}`}
      >
        {ZOMBIE_PAWN_RECTS.map((rect, idx) => (
          <rect key={idx} x={rect.x} y={rect.y} width={rect.w} height={1} fill={rect.fill} />
        ))}
      </svg>
    )
  }

  return (
    <span className={`relative inline-flex items-center justify-center ${className}`}>
      <Piece type="p" color="b" theme="classic" className="w-full h-full" />
      <span
        aria-hidden="true"
        className="absolute -bottom-[2%] -left-[2%] w-[32%] h-[32%] rounded-full bg-lime-600 border-2 border-lime-950 flex items-center justify-center text-[8px] font-black text-white shadow-sm"
      >
        Z
      </span>
    </span>
  )
}

export function DiamondQueenSvg({
  theme,
  className = 'w-[84%] h-[84%]',
}: {
  theme: ThemeMode
  className?: string
}) {
  if (theme === 'blocky') {
    return (
      <svg
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        aria-hidden="true"
        focusable="false"
        className={`drop-shadow-[0_0_8px_rgba(34,211,238,0.65)] drop-shadow-[0_2px_1px_rgba(8,51,68,0.6)] ${className}`}
      >
        {DIAMOND_QUEEN_RECTS.map((rect, idx) => (
          <rect key={idx} x={rect.x} y={rect.y} width={rect.w} height={1} fill={rect.fill} />
        ))}
      </svg>
    )
  }

  return (
    <span className={`relative inline-flex items-center justify-center ${className}`}>
      <Piece type="q" color="w" theme="classic" className="w-full h-full drop-shadow-[0_0_8px_rgba(6,182,212,0.7)]" />
      <span
        aria-hidden="true"
        className="absolute -top-[4%] -right-[4%] w-[30%] h-[30%] rounded-full bg-cyan-400 border-2 border-cyan-900 shadow-sm"
      />
    </span>
  )
}

const TREASURE_COIN_GRID = [
  '................',
  '.....OOOOOO.....',
  '...OOHYYYYHOO...',
  '..OHYWWWWWWYHO..',
  '..OYWWYYYYWWYO..',
  '.OHYWYOOOOWYWHO.',
  '.OYWYOYHHYOWWYO.',
  '.OYWYOYHHYOWDYO.',
  '.OYWYOYDDYOWDYO.',
  '.OYWYOYDDYOWDYO.',
  '.ODYWYOOOOWDDYO.',
  '..OYDWWDDWWDDYO.',
  '..OHDDWWWWDDHO..',
  '...OODDDDDDOO...',
  '.....OOOOOO.....',
  '................',
] as const

const TREASURE_COIN_RECTS = compilePixelGrid(TREASURE_COIN_GRID, {
  O: '#78350f',
  H: '#fef08a',
  W: '#fef9c3',
  Y: '#facc15',
  D: '#d97706',
})

export function TreasureCoinSvg({
  theme,
  className = 'w-6 h-6',
}: {
  theme: ThemeMode
  className?: string
}) {
  if (theme === 'blocky') {
    return (
      <svg
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        aria-hidden="true"
        focusable="false"
        className={`drop-shadow-[0_2px_2px_rgba(120,53,15,0.55)] ${className}`}
      >
        {TREASURE_COIN_RECTS.map((rect, idx) => (
          <rect key={idx} x={rect.x} y={rect.y} width={rect.w} height={1} fill={rect.fill} />
        ))}
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      className={`drop-shadow-[0_2px_3px_rgba(120,53,15,0.45)] ${className}`}
    >
      <circle cx="16" cy="16" r="13" fill="#f59e0b" stroke="#78350f" strokeWidth="2.2" />
      <circle cx="16" cy="16" r="9.5" fill="#fde047" stroke="#b45309" strokeWidth="1.4" />
      <path
        d="M16 10l1.6 3.5 3.8.4-2.8 2.6.8 3.7L16 18.4l-3.4 1.8.8-3.7-2.8-2.6 3.8-.4z"
        fill="#d97706"
        stroke="#92400e"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function StarIcon({
  filled,
  className = 'w-4 h-4',
}: {
  filled: boolean
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={className}
      fill={filled ? '#facc15' : 'none'}
      stroke={filled ? '#a16207' : 'currentColor'}
      strokeWidth={filled ? '1.8' : '2'}
      strokeLinejoin="round"
    >
      <path d="M12 2.5l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.4l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.5z" />
    </svg>
  )
}

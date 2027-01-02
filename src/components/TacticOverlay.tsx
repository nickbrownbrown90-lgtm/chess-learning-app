import type { Square } from 'chess.js'
import { FILES } from '../lib/chessEngine'
import type { TacticTone, TacticVisualOverlay } from '../lib/strategyCatalog'

interface TacticOverlayProps {
  overlay: TacticVisualOverlay | null
}

const TONE_COLOR: Record<TacticTone, { stroke: string; fill: string; badgeBg: string; badgeInk: string }> = {
  fork: { stroke: '#f59e0b', fill: 'rgba(245, 158, 11, 0.28)', badgeBg: '#b45309', badgeInk: '#fffbeb' },
  pin: { stroke: '#0ea5e9', fill: 'rgba(14, 165, 233, 0.28)', badgeBg: '#0369a1', badgeInk: '#f0f9ff' },
  skewer: { stroke: '#8b5cf6', fill: 'rgba(139, 92, 246, 0.28)', badgeBg: '#6d28d9', badgeInk: '#f5f3ff' },
  discovered: { stroke: '#f97316', fill: 'rgba(249, 115, 22, 0.28)', badgeBg: '#c2410c', badgeInk: '#fff7ed' },
  snack: { stroke: '#10b981', fill: 'rgba(16, 185, 129, 0.30)', badgeBg: '#047857', badgeInk: '#ecfdf5' },
  danger: { stroke: '#ef4444', fill: 'rgba(239, 68, 68, 0.28)', badgeBg: '#b91c1c', badgeInk: '#fef2f2' },
  mate: { stroke: '#e11d48', fill: 'rgba(225, 29, 72, 0.32)', badgeBg: '#9f1239', badgeInk: '#fff1f2' },
  gold: { stroke: '#eab308', fill: 'rgba(250, 204, 21, 0.32)', badgeBg: '#a16207', badgeInk: '#fefce8' },
  castle: { stroke: '#06b6d4', fill: 'rgba(6, 182, 212, 0.28)', badgeBg: '#0e7490', badgeInk: '#ecfeff' },
}

function squareToGrid(square: Square): { x: number; y: number; col: number; row: number } {
  const fileIndex = FILES.indexOf(square[0] as (typeof FILES)[number])
  const col = fileIndex >= 0 ? fileIndex : 0
  const rank = Number(square[1])
  const row = 8 - rank
  return {
    x: col * 100 + 50,
    y: row * 100 + 50,
    col,
    row,
  }
}

export function TacticOverlay({ overlay }: TacticOverlayProps) {
  if (!overlay || (overlay.arrows.length === 0 && overlay.squares.length === 0)) {
    return null
  }

  const usedTones = Array.from(new Set(overlay.arrows.map((arrow) => arrow.tone)))

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 800 800"
      className="pointer-events-none absolute inset-0 z-[32] w-full h-full overflow-visible tactic-overlay-svg"
    >
      <defs>
        {usedTones.map((tone) => (
          <marker
            key={tone}
            id={`tactic-arrow-${tone}`}
            viewBox="0 0 12 12"
            refX="9"
            refY="6"
            markerWidth="4.2"
            markerHeight="4.2"
            orient="auto-start-reverse"
          >
            <path
              d="M 1 1.5 L 10.5 6 L 1 10.5 z"
              fill={TONE_COLOR[tone].stroke}
              stroke="rgba(17, 24, 39, 0.45)"
              strokeWidth="0.7"
              strokeLinejoin="round"
            />
          </marker>
        ))}
      </defs>

      {/* Square highlight tints & compact corner badges */}
      {overlay.squares.map((mark, idx) => {
        const { col, row } = squareToGrid(mark.square)
        const colors = TONE_COLOR[mark.tone]
        const x = col * 100
        const y = row * 100
        return (
          <g key={`sq-${mark.square}-${idx}`} className="tactic-square-mark">
            <rect
              x={x + 4}
              y={y + 4}
              width={92}
              height={92}
              rx={10}
              fill={colors.fill}
              stroke={colors.stroke}
              strokeWidth={6}
            />
            {mark.badge && (
              <g transform={`translate(${x + 76}, ${y + 24})`}>
                <circle
                  cx={0}
                  cy={0}
                  r={18}
                  fill={colors.badgeBg}
                  stroke="#ffffff"
                  strokeWidth={3}
                />
                <text
                  x={0}
                  y={1}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={colors.badgeInk}
                  fontSize={mark.badge.length >= 3 ? 13 : 18}
                  fontWeight={900}
                >
                  {mark.badge}
                </text>
              </g>
            )}
          </g>
        )
      })}

      {/* Tactic beam / arrow overlays */}
      {overlay.arrows.map((arrow, idx) => {
        const fromPt = squareToGrid(arrow.from)
        const toPt = squareToGrid(arrow.to)
        const colors = TONE_COLOR[arrow.tone]

        const dx = toPt.x - fromPt.x
        const dy = toPt.y - fromPt.y
        const len = Math.hypot(dx, dy) || 1
        const ux = dx / len
        const uy = dy / len

        const startTrim = 22
        const endTrim = 26
        const sx = fromPt.x + ux * startTrim
        const sy = fromPt.y + uy * startTrim
        const ex = toPt.x - ux * endTrim
        const ey = toPt.y - uy * endTrim

        const dashArray = arrow.dashed ? '18 12' : undefined

        if (arrow.curved) {
          const midX = (sx + ex) / 2
          const midY = (sy + ey) / 2
          // Arc upward neatly (e.g. castling Rook hop h1 -> f1)
          const curveOffset = Math.min(82, len * 0.48)
          const cx = midX
          const cy = Math.max(24, midY - curveOffset)
          const d = `M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`

          return (
            <g key={`ar-${arrow.from}-${arrow.to}-${idx}`} className="tactic-beam-enter">
              <path
                d={d}
                fill="none"
                stroke="rgba(15, 23, 42, 0.42)"
                strokeWidth={14}
                strokeLinecap="round"
              />
              <path
                d={d}
                fill="none"
                stroke={colors.stroke}
                strokeWidth={9}
                strokeLinecap="round"
                strokeDasharray={dashArray}
                markerEnd={`url(#tactic-arrow-${arrow.tone})`}
              />
            </g>
          )
        }

        return (
          <g key={`ar-${arrow.from}-${arrow.to}-${idx}`} className="tactic-beam-enter">
            <line
              x1={sx}
              y1={sy}
              x2={ex}
              y2={ey}
              stroke="rgba(15, 23, 42, 0.42)"
              strokeWidth={15}
              strokeLinecap="round"
            />
            <line
              x1={sx}
              y1={sy}
              x2={ex}
              y2={ey}
              stroke={colors.stroke}
              strokeWidth={9.5}
              strokeLinecap="round"
              strokeDasharray={dashArray}
              markerEnd={`url(#tactic-arrow-${arrow.tone})`}
            />
          </g>
        )
      })}
    </svg>
  )
}

import type { CSSProperties } from 'react'
import type { Square } from 'chess.js'
import { FILES } from '../lib/chessEngine'

export interface EmeraldBurstEvent {
  id: number
  square: Square
}

interface BoardEffectsProps {
  bursts: readonly EmeraldBurstEvent[]
  showConfetti: boolean
  confettiKey: number
}

interface BurstVector {
  dx: number
  dy: number
  size: number
  color: string
  rot: number
  delayMs: number
}

const BURST_VECTORS: readonly BurstVector[] = [
  { dx: -44, dy: -36, size: 7, color: '#34d399', rot: -25, delayMs: 0 },
  { dx: -14, dy: -52, size: 6, color: '#6ee7b7', rot: 20, delayMs: 25 },
  { dx: 18, dy: -48, size: 7, color: '#10b981', rot: 35, delayMs: 10 },
  { dx: 46, dy: -30, size: 6, color: '#34d399', rot: -30, delayMs: 30 },
  { dx: 52, dy: 4, size: 5, color: '#059669', rot: 45, delayMs: 15 },
  { dx: 38, dy: 40, size: 7, color: '#6ee7b7', rot: -15, delayMs: 20 },
  { dx: 8, dy: 50, size: 6, color: '#10b981', rot: 25, delayMs: 0 },
  { dx: -26, dy: 46, size: 7, color: '#34d399', rot: -40, delayMs: 35 },
  { dx: -52, dy: 18, size: 5, color: '#059669', rot: 15, delayMs: 10 },
  { dx: -48, dy: -8, size: 6, color: '#10b981', rot: -18, delayMs: 25 },
] as const

interface ConfettiSpec {
  leftPct: number
  driftX: number
  delayMs: number
  durationMs: number
  rotDeg: number
  isStar: boolean
  color: string
  size: number
}

const CONFETTI_SPECS: readonly ConfettiSpec[] = Array.from({ length: 32 }, (_, idx) => {
  const isStar = idx % 2 === 1
  const emeraldShades = ['#10b981', '#34d399', '#6ee7b7', '#059669']
  const goldShades = ['#facc15', '#fbbf24', '#fde047', '#f59e0b']
  const lane = ((idx * 37) % 94) + 3
  const drift = ((idx % 5) - 2) * 18
  const delay = (idx % 8) * 90 + (idx > 15 ? 180 : 0)
  const duration = 1400 + (idx % 4) * 260
  const rot = (idx % 2 === 0 ? 1 : -1) * (180 + (idx % 4) * 75)
  const size = isStar ? 14 : 9 + (idx % 3) * 2

  return {
    leftPct: lane,
    driftX: drift,
    delayMs: delay,
    durationMs: duration,
    rotDeg: rot,
    isStar,
    color: isStar ? goldShades[idx % goldShades.length] : emeraldShades[idx % emeraldShades.length],
    size,
  }
})

function squareCenterPercent(square: Square): { leftPct: number; topPct: number } {
  const fileIndex = FILES.indexOf(square[0] as (typeof FILES)[number])
  const rankNumber = Number(square[1])
  const safeFile = fileIndex >= 0 ? fileIndex : 0
  const rowIndex = 8 - rankNumber
  return {
    leftPct: safeFile * 12.5 + 6.25,
    topPct: rowIndex * 12.5 + 6.25,
  }
}

export function BoardEffects({ bursts, showConfetti, confettiKey }: BoardEffectsProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-40 overflow-visible"
    >
      {/* Emerald collection pixel bursts */}
      {bursts.map((burst) => {
        const { leftPct, topPct } = squareCenterPercent(burst.square)
        return (
          <div
            key={burst.id}
            className="absolute"
            style={{
              left: `${leftPct}%`,
              top: `${topPct}%`,
            }}
          >
            {/* Subtle reduced-motion friendly pulse ring */}
            <span className="emerald-burst-ring absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-md border-2 border-emerald-300" />
            {BURST_VECTORS.map((vec, idx) => {
              const style = {
                '--dx': `${vec.dx}px`,
                '--dy': `${vec.dy}px`,
                '--rot': `${vec.rot}deg`,
                '--delay': `${vec.delayMs}ms`,
                width: `${vec.size}px`,
                height: `${vec.size}px`,
                backgroundColor: vec.color,
              } as CSSProperties
              return (
                <span
                  key={idx}
                  className="emerald-burst-particle absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2"
                  style={style}
                />
              )
            })}
          </div>
        )
      })}

      {/* Victory confetti cascade */}
      {showConfetti && (
        <div
          key={confettiKey}
          className="victory-confetti-layer absolute inset-0 overflow-hidden"
        >
          {CONFETTI_SPECS.map((spec, idx) => {
            const style = {
              left: `${spec.leftPct}%`,
              '--drift-x': `${spec.driftX}px`,
              '--rot': `${spec.rotDeg}deg`,
              '--delay': `${spec.delayMs}ms`,
              '--duration': `${spec.durationMs}ms`,
              width: `${spec.size}px`,
              height: `${spec.size}px`,
              color: spec.color,
            } as CSSProperties

            if (spec.isStar) {
              return (
                <svg
                  key={idx}
                  viewBox="0 0 24 24"
                  className="confetti-piece absolute -top-4"
                  style={style}
                  fill="currentColor"
                >
                  <path d="M12 2l2.6 6.1 6.4.6-4.8 4.3 1.4 6.4L12 16.1 6.4 19.4 7.8 13 3 8.7l6.4-.6L12 2z" />
                </svg>
              )
            }

            return (
              <span
                key={idx}
                className="confetti-piece absolute -top-3 border border-emerald-950/35"
                style={{
                  ...style,
                  backgroundColor: spec.color,
                }}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}

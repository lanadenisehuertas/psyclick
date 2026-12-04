import { m, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'

/*
 * Soft colour fields behind a section, in the logo's mint, cyan, periwinkle
 * and a little amber. Scrolling moves, turns and swells them, so they move for
 * every reader; a slow drift on top stops when the OS asks for less motion.
 */

const SETS = {
  paper: [
    { c: '#8ff0cf', x: '-8%', y: '8%', s: 46, o: 0.55 },
    { c: '#93abf3', x: '62%', y: '-6%', s: 40, o: 0.45 },
    { c: '#68d8e8', x: '38%', y: '58%', s: 36, o: 0.4 },
    { c: '#f6c58a', x: '82%', y: '64%', s: 22, o: 0.35 },
  ],
  night: [
    { c: '#12a5bd', x: '-10%', y: '-4%', s: 48, o: 0.32 },
    { c: '#4d6fd6', x: '66%', y: '18%', s: 42, o: 0.3 },
    { c: '#8ff0cf', x: '30%', y: '70%', s: 34, o: 0.18 },
    { c: '#f5a623', x: '86%', y: '78%', s: 18, o: 0.14 },
  ],
} as const

export default function Blobs({ tone = 'paper' }: { tone?: 'paper' | 'night' }) {
  const box = useRef<HTMLDivElement>(null)
  const { scrollYProgress: p } = useScroll({ target: box, offset: ['start end', 'end start'] })
  const y0 = useTransform(p, [0, 1], ['-14%', '18%'])
  const y1 = useTransform(p, [0, 1], ['16%', '-20%'])
  const x2 = useTransform(p, [0, 1], ['-12%', '14%'])
  const r = useTransform(p, [0, 1], [-30, 40])
  const s = useTransform(p, [0, 0.5, 1], [0.85, 1.12, 0.9])
  const motionFor = [{ y: y0, rotate: r }, { y: y1, scale: s }, { x: x2, rotate: r }, { y: y1, x: x2 }]

  return (
    <div ref={box} className={`t-blobs ${tone}`} aria-hidden="true">
      {SETS[tone].map((b, i) => (
        <m.i
          key={i}
          style={{
            left: b.x,
            top: b.y,
            width: `${b.s}vw`,
            height: `${b.s * 0.8}vw`,
            opacity: b.o,
            ...motionFor[i],
          }}
        >
          <span style={{ background: `radial-gradient(closest-side, ${b.c}, transparent)`, animationDelay: `${i * -6}s` }} />
        </m.i>
      ))}
    </div>
  )
}

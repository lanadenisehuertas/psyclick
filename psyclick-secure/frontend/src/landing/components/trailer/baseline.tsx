import { m, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { Check, X } from 'lucide-react'
import { useRef, useState } from 'react'

import { FLIGHT, PAUSE_INDEX, TASK_MEAN, TASK_T, WARMUP_FLIGHT, WARMUP_MEAN, WARMUP_T } from '../../lib/session-sample'
import Blobs from './blobs'
import { Odometer } from './odometer'

/*
 * The personal baseline. Two traces of the same person on one time scale: the
 * warm-up (copying neutral text) and the answer. Scroll draws the warm-up,
 * then the answer, while the stack turns from a tilted pair to two flat rows;
 * the difference rolls up on the left. A loupe over the answer reads each gap.
 */

const W = 640
const SPAN = Math.max(TASK_T[TASK_T.length - 1], WARMUP_T[WARMUP_T.length - 1])
const x = (t: number) => 16 + (t / SPAN) * (W - 32)
const UP = Math.round(((TASK_MEAN - WARMUP_MEAN) / WARMUP_MEAN) * 100)
const RECORDS = ['How long each key is held', 'The time between keys', 'Pauses and corrections', 'Cursor speed and path']
const NEVER = ['What the words mean', 'The screen or other apps', 'Microphone or camera']

function Trace({ times, gaps, shown, task }: { times: number[]; gaps: number[]; shown: number; task?: boolean }) {
  return (
    <svg className="t-bl-svg" viewBox={`0 0 ${W} 120`} aria-hidden="true">
      {[0, 1000, 2000, 3000].map((t) => (
        <g key={t} className="tick">
          <line x1={x(t)} x2={x(t)} y1="18" y2="96" />
          <text x={x(t)} y="114">{t / 1000} s</text>
        </g>
      ))}
      <line className="base" x1="0" x2={W} y1="92" y2="92" />
      {task && shown > PAUSE_INDEX && (
        <rect className="gap" x={x(times[PAUSE_INDEX - 1]) + 4} y="20" width={x(times[PAUSE_INDEX]) - x(times[PAUSE_INDEX - 1]) - 8} height="72" rx="6" />
      )}
      {times.map((t, i) => (
        <line
          key={i}
          className={`mark${i < shown ? ' on' : ''}${task && i === PAUSE_INDEX ? ' amber' : ''}`}
          x1={x(t)}
          x2={x(t)}
          y1="92"
          y2={task && i === PAUSE_INDEX ? 22 : 46 + ((gaps[i] * 7) % 13)}
        />
      ))}
    </svg>
  )
}

function Loupe({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState<{ x: number; y: number; w: number; h: number } | null>(null)
  const Z = 2.4
  const R = 64
  const onMove = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect()
    setAt({ x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height })
  }
  // the key gap under the lens
  let label = ''
  if (at) {
    const t = ((at.x / at.w) * W - 16) / (W - 32) * SPAN
    const i = TASK_T.findIndex((v) => v >= t)
    if (i > 0) label = i === PAUSE_INDEX ? `${FLIGHT[i]} ms · pause` : `${FLIGHT[i]} ms`
  }
  return (
    <div ref={box} className="t-loupe-box" onPointerMove={onMove} onPointerLeave={() => setAt(null)}>
      {children}
      {at && (
        <div className="t-loupe" style={{ left: at.x - R, top: at.y - R, width: R * 2, height: R * 2 }} aria-hidden="true">
          <div style={{ width: at.w, height: at.h, transform: `translate(${R - at.x * Z}px, ${R - at.y * Z}px) scale(${Z})` }}>{children}</div>
          {label && <span>{label}</span>}
        </div>
      )}
    </div>
  )
}

export default function Baseline() {
  const section = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const [warm, setWarm] = useState(0)
  const [task, setTask] = useState(0)
  const [pct, setPct] = useState(0)
  useMotionValueEvent(p, 'change', (raw) => {
    // phones and tablets scroll this section in the flow, so it shows the finished state
    const v = window.innerWidth <= 900 ? 1 : raw
    const w = Math.round(Math.max(0, Math.min(1, (v - 0.04) / 0.26)) * WARMUP_T.length)
    const t = Math.round(Math.max(0, Math.min(1, (v - 0.3) / 0.3)) * TASK_T.length)
    setWarm((o) => (o === w ? o : w))
    setTask((o) => (o === t ? o : t))
    const q = Math.round(Math.max(0, Math.min(1, (v - 0.32) / 0.34)) * UP)
    setPct((o) => (o === q ? o : q))
  })

  const rotX = useTransform(p, [0, 0.7], [54, 0])
  const rotZ = useTransform(p, [0, 0.7], [-24, 0])
  const sc = useTransform(p, [0, 0.7], [0.86, 1])
  const topY = useTransform(p, [0, 0.7], [-30, -8])
  const botY = useTransform(p, [0, 0.7], [40, 8])
  const botZ = useTransform(p, [0, 0.7], [90, 0])
  const playX = useTransform(p, [0.04, 0.3, 0.3, 0.6], ['0%', '100%', '0%', '100%'])
  const playO = useTransform(p, [0.02, 0.05, 0.58, 0.62], [0, 1, 1, 0])

  return (
    <section ref={section} id="baseline" className="t-bl" aria-labelledby="baseline-h">
      <div className="t-bl-stick">
        <Blobs tone="paper" />
        <div className="wrap t-bl-grid">
          <div className="t-bl-copy">
            <h2 id="baseline-h" className="t-h2">
              Measured against their own warm-up.
            </h2>
            <p className="t-big amber-ink" aria-label={`${UP}% longer gaps between keys than in the warm-up`}>
              +<Odometer value={String(pct).padStart(2, '0')} />%
            </p>
            <p className="t-bl-note">
              longer gaps between keys in the answer ({TASK_MEAN} ms) than in the warm-up ({WARMUP_MEAN} ms). Illustrative session.
            </p>
            <div className="t-bl-lists">
              <ul aria-label="Recorded">
                {RECORDS.map((r) => (
                  <li key={r}>
                    <Check size={16} aria-hidden="true" /> {r}
                  </li>
                ))}
              </ul>
              <ul className="never" aria-label="Never recorded">
                {NEVER.map((r) => (
                  <li key={r}>
                    <X size={16} aria-hidden="true" /> {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="t-bl-stage">
            <m.div className="t-bl-obj" style={{ rotateX: rotX, rotateZ: rotZ, scale: sc }}>
              <m.div className="t-bl-card" style={{ y: topY }}>
                <p className="t-bl-h">
                  Warm-up <span>mean {WARMUP_MEAN} ms</span>
                </p>
                <Trace times={WARMUP_T} gaps={WARMUP_FLIGHT} shown={warm} />
              </m.div>
              <m.div className="t-bl-card task" style={{ y: botY, z: botZ }}>
                <p className="t-bl-h">
                  The answer <span>mean {TASK_MEAN} ms</span>
                </p>
                <Loupe>
                  <Trace times={TASK_T} gaps={FLIGHT} shown={task} task />
                </Loupe>
              </m.div>
              <m.i className="t-bl-play" style={{ left: playX, opacity: playO }} aria-hidden="true" />
            </m.div>
            <p className="t-hint">Hover the answer to read each gap</p>
          </div>
        </div>
      </div>
    </section>
  )
}

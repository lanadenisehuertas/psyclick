import { m, useMotionValueEvent, useScroll } from 'motion/react'
import { Activity, BarChart3, Brain, Database, HeartPulse, MousePointer2, ShieldCheck, Users } from 'lucide-react'
import { useRef, useState } from 'react'

import AlgoVisual from '../algo-visual'
import Blobs from './blobs'
import { ALGORITHM_STEPS } from '../../lib/landing-data'

/*
 * The eight-step stepper, kept as approved: icon steps on a progress line,
 * scroll walks them, a click jumps. Each step now holds for most of a screen
 * of scroll, and the detail cards sit in a 3D deck: the current card in front,
 * the next ones stacked behind it, the done ones lifting away.
 */

const ICONS = [Activity, MousePointer2, BarChart3, Database, Brain, HeartPulse, ShieldCheck, Users]
const PLAIN = [
  'Every key press and cursor move is logged with a timestamp.',
  'Shaky hand jitter is removed from the cursor path.',
  'Raw timing becomes eight measures, such as the time between keys.',
  'The warm-up becomes this client’s normal for today.',
  'All eight measures are checked together for an unusual shift.',
  'The shift is labelled as slowed down or sped up.',
  'Seven simple rules turn the results into one of four flags.',
  'Each measure is placed against 71 healthy adults.',
]
const BUILT_ON = [
  'Key down / up · mouse x, y · ms timestamps',
  'Weighted kernel 0.1 · 0.2 · 0.4 · 0.2 · 0.1',
  'Eight-feature vector',
  'EWMA, λ = 0.2',
  'Hotelling T² · shrinkage covariance',
  'Psychomotor Slowing and Agitation Indices',
  'Fuzzy logic, seven rules',
  '71 healthy adults · percentile ranks',
]

export default function Method() {
  const hold = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: hold, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const i = Math.min(7, Math.max(0, Math.floor(v * 8)))
    setActive((p) => (p === i ? p : i))
  })

  const goTo = (i: number) => {
    setActive(i)
    const el = hold.current
    if (!el || window.matchMedia('(max-width: 900px)').matches) return
    const r = el.getBoundingClientRect()
    const y0 = r.top + window.scrollY
    const y1 = r.bottom + window.scrollY - window.innerHeight
    window.scrollTo({ top: y0 + ((i + 0.5) / 8) * (y1 - y0), behavior: 'smooth' })
  }

  return (
    <section id="method" className="method t-method" aria-labelledby="method-h">
      <div ref={hold} className="t-method-hold">
        <div className="t-method-stick">
          <Blobs tone="night" />
          <div className="t-guides" aria-hidden="true" />
          <div className="wrap">
            <div className="t-method-head">
              <h2 id="method-h" className="t-h2">
                Eight steps <span className="dim">from keystroke to flag.</span>
              </h2>
              <p>All on the clinic computer. Scroll through them, or pick one.</p>
            </div>
            <div className="algo-tl">
              <div className="algo-track" aria-hidden="true">
                <m.i animate={{ scaleX: active / 7 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} />
              </div>
              <ol className="algo-steps" aria-label="Algorithm steps">
                {ALGORITHM_STEPS.map((s, i) => {
                  const StepIcon = ICONS[i]
                  return (
                    <li key={s.num}>
                      <button type="button" aria-current={active === i ? 'step' : undefined} className={active === i ? 'on' : i < active ? 'past' : ''} onClick={() => goTo(i)}>
                        <span className="algo-dot">
                          <StepIcon size={16} aria-hidden="true" />
                        </span>
                        <span className="algo-num">{s.num.padStart(2, '0')}</span>
                        <span className="algo-title">{s.title}</span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </div>
            <div className="t-deck" aria-live="polite">
              {ALGORITHM_STEPS.map((s, i) => {
                const o = i - active
                const Icon = ICONS[i]
                return (
                  <article
                    key={s.num}
                    className="t-card"
                    data-o={Math.max(-2, Math.min(3, o))}
                    aria-hidden={o !== 0}
                    style={{ zIndex: 20 - Math.abs(o) }}
                  >
                    <div className="t-card-num" aria-hidden="true">
                      {s.num.padStart(2, '0')}
                    </div>
                    <div className="t-card-text">
                      <h3>
                        <Icon size={20} aria-hidden="true" /> {s.title}
                      </h3>
                      <p className="t-card-plain">{PLAIN[i]}</p>
                      <p className="t-card-built">{BUILT_ON[i]}</p>
                    </div>
                    <div className="t-card-vis">{Math.abs(o) <= 1 && <AlgoVisual step={i} />}</div>
                  </article>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

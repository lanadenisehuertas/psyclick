import { m, useInView, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { useRef, useState } from 'react'

import Blobs from './blobs'
import { Odometer } from './odometer'

/*
 * The thesis study, told as what the team set out to fix and what they
 * measured. Figures are from the PsyClick thesis (FEU Institute of
 * Technology, 2026). Each card pairs one number with what it means; the
 * charts move with the scroll. Agreement with clinicians was not measured and
 * the page says so.
 */

const SETUPS = [
  { name: 'Membrane keyboard · 800 DPI mouse', pre: 8.43, post: 0.89 },
  { name: 'Mechanical keyboard · 800 DPI mouse', pre: 7.21, post: 0.76 },
  { name: 'Mechanical keyboard · 1600 DPI mouse', pre: 9.18, post: 0.94 },
  { name: 'Laptop keyboard · trackpad', pre: 11.32, post: 1.12 },
]
const TOPICS = [
  { name: 'Time & workload', v: 88.6 },
  { name: 'Relationships', v: 90.5 },
  { name: 'Performance', v: 89.5 },
  { name: 'Self-image', v: 90.5 },
]
const ISO = [
  { name: 'Performance efficiency', v: 4.85 },
  { name: 'Usability', v: 4.85 },
  { name: 'Security', v: 4.7 },
  { name: 'Reliability', v: 4.55 },
  { name: 'Functional suitability', v: 4.25 },
]

// a baseline estimate that wanders, then settles after about 27 windows
const BASE = Array.from({ length: 41 }, (_, i) => {
  const damp = Math.exp(-i / 9)
  return 50 + Math.sin(i * 1.3) * 34 * damp + Math.cos(i * 2.7) * 12 * damp
})
const BX = (i: number) => 12 + i * 9
const BY = (v: number) => 112 - v * 1.6
const BASE_D = BASE.map((v, i) => `${i ? 'L' : 'M'}${BX(i).toFixed(1)} ${BY(v).toFixed(1)}`).join(' ')

// only the bars re-render as the card scrolls through
function Bars({ target }: { target: React.RefObject<HTMLDivElement | null> }) {
  const [k, setK] = useState(0)
  const { scrollYProgress } = useScroll({ target, offset: ['start 80%', 'center 45%'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const n = Math.round(Math.max(0, Math.min(1, v)) * 100) / 100
    setK((o) => (o === n ? o : n))
  })
  return (
    <ol className="t-bars" aria-label="How much the score varies on each setup, before and after correction">
      {SETUPS.map((s) => {
        const v = s.pre + (s.post - s.pre) * k
        return (
          <li key={s.name} aria-label={`${s.name}: variance ${s.pre} before, ${s.post} after`}>
            <span className="t-bar-name">{s.name}</span>
            <span className="t-bar-track">
              <i className="ghost" style={{ width: `${(s.pre / 12) * 100}%` }} />
              <i style={{ width: `${(v / 12) * 100}%` }} />
            </span>
            <span className="t-bar-v">{v.toFixed(2)}</span>
          </li>
        )
      })}
    </ol>
  )
}

const rise = {
  initial: { opacity: 0, y: 48 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -12% 0px' },
}

export default function Evidence() {
  const grid = useRef<HTMLDivElement>(null)
  const chart = useRef<HTMLDivElement>(null)
  const base = useRef<HTMLDivElement>(null)
  const live = useInView(grid, { once: true, margin: '0px 0px -25% 0px' })
  const { scrollYProgress: bp } = useScroll({ target: base, offset: ['start 85%', 'end 55%'] })
  const draw = useTransform(bp, [0, 1], [0, 1])
  const settle = useTransform(bp, [0.62, 0.8], [0, 1])

  return (
    <section id="evidence" className="t-ev" aria-labelledby="evidence-h">
      <Blobs tone="night" />
      <div className="t-guides" aria-hidden="true" />
      <div className="wrap">
        <div className="t-ev-head">
          <h2 id="evidence-h" className="t-h2">
            Built for clinics with too few clinicians. Then tested.
          </h2>
          <div className="t-ev-lede">
            <p className="t-ev-gap">
              2–3<small>per 100,000</small>
            </p>
            <p>
              Psychologists and psychiatrists in the Philippines: about 2,100 for 110 million people. Questionnaires can be answered to look fine,
              and there were no Filipino typing norms to compare against. So the team built a screen that compares each person with their own
              warm-up, and measured whether it holds.
            </p>
          </div>
        </div>

        <div className="t-ev-grid" ref={grid}>
          <m.div className="t-ev-card t-ev-dev" ref={chart} {...rise}>
            <p className="t-ev-k">Four keyboard and mouse setups</p>
            <h3 className="t-ev-h">Any keyboard gives the same reading.</h3>
            <p className="t-ev-big">
              <Odometer value={live ? '90' : '00'} />
              <small>% of the device noise removed</small>
            </p>
            <p className="t-ev-sub">
              A fast gaming keyboard and an old laptop time keys differently. Before correction the same behaviour scored differently on each; after,
              the setups agree.
            </p>
            <div className="t-legend" aria-hidden="true">
              <span className="pre">Before correction</span>
              <span className="post">After</span>
            </div>
            <Bars target={chart} />
            <p className="t-ev-src">Variance of the change score per setup · 89.4–90.1% removed · Levene’s p &gt; .05 after correction</p>
          </m.div>

          <m.div className="t-ev-card t-ev-base" ref={base} {...rise} transition={{ delay: 0.08 }}>
            <p className="t-ev-k">Personal baseline</p>
            <h3 className="t-ev-h">Learns the person in one sitting.</h3>
            <svg className="t-conv" viewBox="0 0 384 128" aria-hidden="true">
              <m.rect className="zone" x={BX(26)} y="8" width={BX(40) - BX(26)} height="112" rx="8" style={{ opacity: settle }} />
              <line className="axis" x1="12" x2="372" y1={BY(50)} y2={BY(50)} />
              <m.path d={BASE_D} style={{ pathLength: draw }} />
              <m.text className="lab" x={BX(27) + 8} y="24" style={{ opacity: settle }}>
                settled
              </m.text>
            </svg>
            <p className="t-ev-fig">
              <b>25–30</b> short typing windows until it settles
            </p>
            <p className="t-ev-sub">Kept as 72 numbers, under 600 bytes, and updated in the same time however long the session runs.</p>
          </m.div>

          <m.div className="t-ev-card t-ev-topics" {...rise} transition={{ delay: 0.12 }}>
            <p className="t-ev-k">Emotional prompts, 4 topics</p>
            <h3 className="t-ev-h">The prompts move behaviour in every topic.</h3>
            <ul className="t-topics">
              {TOPICS.map((t, i) => (
                <li key={t.name}>
                  <span>{t.name}</span>
                  <i>
                    <em style={{ width: live ? `${t.v}%` : '0%', transitionDelay: `${0.3 + i * 0.12}s` }} />
                  </i>
                  <b>{t.v}%</b>
                </li>
              ))}
            </ul>
            <p className="t-ev-sub">of sessions crossed the person’s own threshold, so the task does what it is for in about 9 of 10 sessions.</p>
          </m.div>

          <m.div className="t-ev-card t-ev-people" {...rise}>
            <p className="t-ev-k">Who took part</p>
            <p className="t-ev-big sm">
              <Odometer value={live ? '105' : '000'} />
              <small>adults, 18 to 64</small>
            </p>
            <div className={`t-dots${live ? ' on' : ''}`} aria-hidden="true">
              {Array.from({ length: 120 }, (_, i) => (
                <i key={i} className={i >= 105 ? 'clin' : ''} style={{ transitionDelay: `${i * 9}ms` }} />
              ))}
            </div>
            <p className="t-ev-sub">
              plus <b className="amber">15 sessions in a clinic</b> with a licensed psychologist, who called it “very helpful to a clinician”.
            </p>
          </m.div>

          <m.div className="t-ev-card t-ev-iso" {...rise} transition={{ delay: 0.08 }}>
            <p className="t-ev-k">Software quality, ISO/IEC 25010</p>
            <p className="t-ev-big sm">
              <Odometer value={live ? '4.64' : '0.00'} />
              <small>/ 5 overall</small>
            </p>
            <ul className="t-iso">
              {ISO.map((q, i) => (
                <li key={q.name}>
                  <span>{q.name}</span>
                  <i>
                    <em style={{ width: live ? `${(q.v / 5) * 100}%` : '0%', transitionDelay: `${0.2 + i * 0.1}s` }} />
                  </i>
                  <b>{q.v.toFixed(2)}</b>
                </li>
              ))}
            </ul>
          </m.div>

          <m.div className="t-ev-card t-ev-open" {...rise} transition={{ delay: 0.16 }}>
            <p className="t-ev-k">How a flag is reached</p>
            <h3 className="t-ev-h">No black box.</h3>
            <p className="t-formula" aria-label="T squared equals delta x transposed, times S inverse, times delta x">
              T² = Δxᵀ · S⁻¹ · Δx
            </p>
            <p className="t-ev-sub">
              One distance from the person’s own warm-up, across eight timing features. Every flag traces back to them, and it all runs offline on the
              clinic computer.
            </p>
          </m.div>
        </div>

        <p className="t-ev-limit">
          <b>A pilot.</b> Agreement between flags and blinded clinician ratings has not been measured yet, and the psychologist noted that fidgeting
          with the mouse may affect the data. Source: the PsyClick thesis study, FEU Institute of Technology, 2026.
        </p>
      </div>
    </section>
  )
}

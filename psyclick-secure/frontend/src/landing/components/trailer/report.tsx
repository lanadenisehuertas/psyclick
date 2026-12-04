import { m, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react'
import { useLenis } from 'lenis/react'
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  CloudRain,
  FileDown,
  LayoutDashboard,
  Lock,
  MessagesSquare,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Users,
  Wind,
} from 'lucide-react'
import { Fragment, useCallback, useEffect, useRef, useState } from 'react'

import { MONITOR } from '../device-meta'
import Blobs from './blobs'
import {
  ATTENTION,
  CHAPTERS,
  FEATURES,
  FLAGS,
  LEVELS,
  PAI,
  PROMPT_P95,
  PSI,
  T2_P95,
  T2_P99,
  TOPICS,
  gadLabel,
  phqLabel,
  type Flag,
} from './report-data'

/*
 * The Assessment report as the app shows it, on the Blender studio monitor.
 * Scroll turns the monitor to face the reader, then reads the report panel by
 * panel: the page scrolls the report inside the screen while the list on the
 * left names each panel and how to read it. The four buttons switch between
 * the four results. Every value is illustrative; the wording is the app's.
 */

const DW = 1040
const DH = Math.round(DW * ((MONITOR.screen.h * MONITOR.h) / (MONITOR.screen.w * MONITOR.w)))
const N = CHAPTERS.length
const A0 = 0.1
const LEN = (0.97 - A0) / N
const STATUS_ICON = { clear: CheckCircle2, follow: AlertTriangle, review: AlertOctagon, repeat: RotateCcw }

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/* ── small visuals ── */

function Ring({ value, max, warn }: { value: number; max: number; warn: boolean }) {
  const c = 2 * Math.PI * 22
  return (
    <svg className="ar-ring" viewBox="0 0 56 56" aria-hidden="true">
      <circle cx="28" cy="28" r="22" />
      <circle cx="28" cy="28" r="22" className={warn ? 'warn' : ''} strokeDasharray={`${(value / max) * c} ${c}`} />
    </svg>
  )
}

function Spark({ values }: { values: number[] }) {
  const x = (i: number) => 4 + (i / (values.length - 1)) * 112
  const y = (v: number) => 40 - (v / 40) * 36
  return (
    <svg className="ar-spark" viewBox="0 0 120 44" aria-hidden="true">
      <rect x="0" y={y(PROMPT_P95)} width="120" height={40 - y(PROMPT_P95)} />
      <polyline points={values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} />
    </svg>
  )
}

function Segments({ above }: { above: number }) {
  return (
    <div className="ar-seg" aria-hidden="true">
      {TOPICS.map((t, i) => (
        <i key={t} className={i < 4 - above ? '' : 'up'} />
      ))}
    </div>
  )
}

function Trace({ f }: { f: Flag }) {
  const W = 780
  const x = (i: number) => 50 + i * ((W - 80) / 11)
  const y = (v: number) => 176 - (v / 40) * 150
  if (!f.prompts) return <p className="ar-empty">Not enough typing in the answers to draw the session.</p>
  const pts = f.prompts
  return (
    <svg className="ar-trace" viewBox={`0 0 ${W} 216`} aria-hidden="true">
      <rect className="band" x="30" y={y(PROMPT_P95)} width={W - 40} height={176 - y(PROMPT_P95)} rx="6" />
      <text className="band-t" x={W - 14} y={y(PROMPT_P95) + 16} textAnchor="end">
        healthy range
      </text>
      {[1, 2].map((g) => (
        <line key={g} className="sep" x1={(x(g * 4 - 1) + x(g * 4)) / 2} x2={(x(g * 4 - 1) + x(g * 4)) / 2} y1="20" y2="180" />
      ))}
      {LEVELS.map((l, g) => (
        <text key={l} className="lvl" x={(x(g * 4) + x(g * 4 + 3)) / 2} y="206" textAnchor="middle">
          {l} prompts
        </text>
      ))}
      <polyline points={pts.map((v, i) => `${x(i)},${y(v)}`).join(' ')} />
      {pts.map((v, i) => (
        <circle key={i} className={v > PROMPT_P95 ? 'up' : ''} cx={x(i)} cy={y(v)} r={i === 8 ? 8 : 6} />
      ))}
      {pts[8] > PROMPT_P95 && (
        <g className="call">
          <line x1={x(8)} x2={x(8)} y1={y(pts[8]) - 12} y2="14" />
          <text x={x(8) - 10} y="22" textAnchor="end">
            Prompt 9 · “Describe a decision you doubted.”
          </text>
        </g>
      )}
    </svg>
  )
}

function Grid({ f }: { f: Flag }) {
  return (
    <div className="ar-grid" aria-hidden="true">
      <span />
      {LEVELS.map((l) => (
        <b key={l}>{l}</b>
      ))}
      {TOPICS.map((t, r) => (
        <div key={t} className="row">
          <span>{t}</span>
          {LEVELS.map((l, c) => {
            const v = f.prompts ? f.prompts[c * 4 + r] : 0
            return (
              <i key={l} className={v > PROMPT_P95 ? 'up' : ''} style={{ '--a': f.prompts ? clamp(v / 36, 0.08, 1) : 0.04 } as React.CSSProperties}>
                {f.prompts ? v : ''}
              </i>
            )
          })}
        </div>
      ))}
    </div>
  )
}

function Attention() {
  return (
    <p className="ar-words">
      {ATTENTION.map(([w, ms], i) => (
        <Fragment key={i}>
          <span style={{ '--a': clamp(ms / 3400) } as React.CSSProperties}>
            {w}
            {ms >= 1500 && <small>{(ms / 1000).toFixed(1)} s</small>}
          </span>{' '}
        </Fragment>
      ))}
    </p>
  )
}

function Zone({ name, tech, v, ref95, max, tone }: { name: string; tech: string; v: number | null; ref95: number; max: number; tone: string }) {
  const at = v === null ? 0 : clamp(v / max) * 100
  const up = v !== null && v > ref95
  return (
    <div className="ar-zone">
      <p>
        <b>{name}</b> <span>{tech}</span>
      </p>
      <div className="track">
        <i className="ok" style={{ width: `${(ref95 / max) * 100}%` }} />
        {v !== null && <em className={up ? 'up' : ''} style={{ left: `${at}%`, '--tone': tone } as React.CSSProperties} />}
      </div>
      <p className={`verdict${up ? ' up' : ''}`}>{v === null ? 'Not scored' : up ? 'Above 95% of healthy adults' : 'Within the healthy range'}</p>
    </div>
  )
}

function Radar({ f }: { f: Flag }) {
  const R = 84
  const pt = (i: number, r: number) => {
    const a = (i / FEATURES.length) * Math.PI * 2 - Math.PI / 2
    return [110 + Math.cos(a) * r, 106 + Math.sin(a) * r]
  }
  const poly = (vals: number[]) => vals.map((v, i) => pt(i, (v / 100) * R).join(',')).join(' ')
  return (
    <svg className="ar-radar" viewBox="0 0 220 214" aria-hidden="true">
      {[0.5, 1].map((k) => (
        <polygon key={k} className="web" points={poly(FEATURES.map(() => k * 100))} />
      ))}
      <polygon className="p95" points={poly(FEATURES.map(() => 95))} />
      {FEATURES.map((n, i) => {
        const [lx, ly] = pt(i, R + 16)
        return (
          <text key={n} x={lx} y={ly + 4} textAnchor={Math.abs(lx - 110) < 8 ? 'middle' : lx > 110 ? 'start' : 'end'}>
            {n}
          </text>
        )
      })}
      {f.profile && <polygon className="me" points={poly(f.profile)} />}
    </svg>
  )
}

/* ── the app window ── */

function ReportWindow({ f, active, y, panels }: { f: Flag; active: number; y: ReturnType<typeof useSpring>; panels: React.MutableRefObject<(HTMLElement | null)[]> }) {
  const Icon = STATUS_ICON[f.id]
  const t2Level = f.t2 === null ? 1 : f.t2 > T2_P99 ? 3 : f.t2 > T2_P95 ? 2 : f.t2 > 0.8 * T2_P95 ? 1 : 0
  const phqLevel = f.item9 ? 4 : f.phq >= 15 ? 3 : f.phq >= 10 ? 2 : f.phq >= 5 ? 1 : 0
  const gadLevel = f.gad >= 15 ? 3 : f.gad >= 10 ? 2 : f.gad >= 5 ? 1 : 0
  const topicLevel = f.above.length >= 3 ? 3 : f.above.length ? 2 : 0
  const kpis = [
    {
      k: 't2',
      level: t2Level,
      icon: Activity,
      title: 'Behaviour change',
      tech: `T² vs own warm-up · healthy limit ${T2_P95}`,
      value: f.t2 === null ? '—' : String(f.t2),
      suffix: '',
      verdict: f.t2 === null ? 'Not enough typing to score' : f.t2 > T2_P99 ? 'Much higher than healthy adults' : f.t2 > T2_P95 ? 'Higher than most healthy adults' : 'Within the healthy range',
      visual: f.prompts ? <Spark values={f.prompts} /> : null,
    },
    {
      k: 'phq',
      level: phqLevel,
      icon: CloudRain,
      title: 'Depression',
      tech: 'PHQ-9 · last 2 weeks',
      value: String(f.phq),
      suffix: '/ 27',
      verdict: `${phqLabel(f.phq)} symptoms`,
      extra: f.item9 ? 'Question 9 (self-harm): “Several days”' : '',
      visual: <Ring value={f.phq} max={27} warn={f.phq >= 10} />,
    },
    {
      k: 'gad',
      level: gadLevel,
      icon: Wind,
      title: 'Anxiety',
      tech: 'GAD-7 · last 2 weeks',
      value: String(f.gad),
      suffix: '/ 21',
      verdict: `${gadLabel(f.gad)} symptoms`,
      visual: <Ring value={f.gad} max={21} warn={f.gad >= 10} />,
    },
    {
      k: 'topics',
      level: topicLevel,
      icon: MessagesSquare,
      title: 'Topics that stood out',
      tech: 'Topic averages above healthy adults',
      value: f.prompts ? String(f.above.length) : '—',
      suffix: f.prompts ? 'of 4' : '',
      verdict: !f.prompts ? 'Not scored' : f.above.length ? f.above.join(', ') : 'All within the healthy range',
      visual: f.prompts ? <Segments above={f.above.length} /> : null,
    },
  ]
    .map((c, i) => ({ c, i }))
    .sort((a, b) => b.c.level - a.c.level || a.i - b.i)
    .map((x) => x.c)

  const set = (i: number) => (el: HTMLElement | null) => {
    panels.current[i] = el
  }
  const on = (i: number) => `ar-panel${active === i ? ' on' : ''}`

  return (
    <div className={`ar tone-${f.id}`}>
      <aside className="ar-side">
        <p className="ar-brand">
          <img src="./psyclick-mark.webp" alt="" width={22} height={22} />
          PsyClick
        </p>
        <span>
          <LayoutDashboard size={17} /> Dashboard
        </span>
        <span className="on">
          <Users size={17} /> Clients
        </span>
        <span>
          <ClipboardList size={17} /> Audit log
        </span>
        <span>
          <ShieldCheck size={17} /> Security center
        </span>
        <p className="ar-user">
          <i>RM</i> Clinician
        </p>
      </aside>
      <div className="ar-main">
        <div className="ar-crumbs">
          <span>Clients</span>/<span>{f.client}</span>/<b>Session {f.session}</b>
          <em>Illustrative data</em>
        </div>
        <div className="ar-view">
          <m.div className="ar-scroll" style={{ y }}>
            <section ref={set(0)} className={on(0)}>
              <div className="ar-head">
                <div>
                  <small>
                    Client {f.client} · session {f.session}
                  </small>
                  <h4>Assessment report</h4>
                  <p>29 Nov 2026 · Screening and decision support. Not a diagnosis.</p>
                </div>
                <div className="ar-btns">
                  <span>
                    <Lock size={15} /> Encrypted copy
                  </span>
                  <span className="pri">
                    <FileDown size={15} /> Save as PDF
                  </span>
                </div>
              </div>
              {f.item9 && (
                <div className="ar-alert">
                  <ShieldAlert size={22} />
                  <div>
                    <b>Thoughts of self-harm reported</b>
                    <p>PHQ-9 question 9: “Several days”. Complete a structured suicide-risk assessment in this session.</p>
                  </div>
                </div>
              )}
              <div className="ar-status">
                <i>
                  <Icon size={30} />
                </i>
                <div>
                  <small>Overall result</small>
                  <b>{f.label}</b>
                  <h5>{f.headline}</h5>
                  <p>{f.meaning}</p>
                </div>
              </div>
            </section>

            <section ref={set(1)} className={`${on(1)} ar-kpis`}>
              {kpis.map((c) => {
                const KIcon = c.icon
                return (
                  <div key={c.k} className={`ar-kpi lv-${c.level}`}>
                    <p className="t">
                      <KIcon size={16} /> {c.title}
                    </p>
                    <p className="tech">{c.tech}</p>
                    <div className="v">
                      <b>{c.value}</b>
                      {c.suffix && <span>{c.suffix}</span>}
                      {c.visual}
                    </div>
                    <p className="verdict">{c.verdict}</p>
                    {'extra' in c && c.extra && <p className="extra">{c.extra}</p>}
                  </div>
                )
              })}
            </section>

            <section ref={set(2)} className={`${on(2)} ar-card`}>
              <h6>The session, prompt by prompt</h6>
              <Trace f={f} />
            </section>

            <section ref={set(3)} className={`${on(3)} ar-two`}>
              <div className="ar-card">
                <h6>Where the change happened</h6>
                <Grid f={f} />
              </div>
              <div className="ar-card">
                <h6>Where attention lingered</h6>
                <p className="ar-sub">Prompt 9, while reading</p>
                <Attention />
              </div>
            </section>

            <section ref={set(4)} className={`${on(4)} ar-two`}>
              <div className="ar-card">
                <h6>Slowing and restlessness</h6>
                <p className="ar-sub">Green is where 95 of 100 healthy adults fall.</p>
                <Zone name="Slowing" tech="Psychomotor Slowing Index" v={f.psi} ref95={PSI.p95} max={PSI.max} tone="#d98a00" />
                <Zone name="Restlessness" tech="Psychomotor Agitation Index" v={f.pai} ref95={PAI.p95} max={PAI.max} tone="#5b6fd6" />
              </div>
              <div className="ar-card">
                <h6>Profile against healthy adults</h6>
                <Radar f={f} />
              </div>
            </section>

            <section ref={set(5)} className={`${on(5)} ar-card`}>
              <h6>Suggested next steps</h6>
              <p className="ar-sub">Use the ones that fit your clinical judgement.</p>
              <ol className="ar-steps">
                {f.steps.map((s) => (
                  <li key={s.title} className={s.tone}>
                    <b>{s.title}</b>
                    <p>{s.desc}</p>
                  </li>
                ))}
              </ol>
            </section>
          </m.div>
        </div>
      </div>
    </div>
  )
}

export default function Report() {
  const section = useRef<HTMLElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const panels = useRef<(HTMLElement | null)[]>([])
  const [scale, setScale] = useState(0.5)
  const [flag, setFlag] = useState<Flag>(FLAGS[1])
  const [active, setActive] = useState(0)
  const lenis = useLenis()

  useEffect(() => {
    const el = screen.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / DW))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // where each panel sits in the report, clamped to how far the report can
  // scroll; measured on mount, resize and result change, never per frame
  const off = useRef<number[]>(Array(N).fill(0))
  const measure = useCallback(() => {
    const els = panels.current
    const view = els[0]?.closest('.ar-view') as HTMLElement | null
    const body = els[0]?.parentElement
    if (!view || !body) return
    const max = Math.max(0, body.scrollHeight - view.clientHeight + 20)
    off.current = els.map((e) => Math.min(max, Math.max(0, (e?.offsetTop ?? 0) - 16)))
  }, [])
  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  const yRaw = useMotionValue(0)
  const y = useSpring(yRaw, { stiffness: 170, damping: 30 })

  const { scrollYProgress: p } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const rotX = useTransform(p, [0, A0], [20, 0])
  const sc = useTransform(p, [0, A0], [0.9, 1])
  const rotY = useSpring(
    useTransform(p, [A0, A0 + LEN, A0 + 2 * LEN, A0 + 3 * LEN, A0 + 4 * LEN, A0 + 5 * LEN, 1], [-7, 5, -5, 6, -4, 4, 0]),
    { stiffness: 80, damping: 20 },
  )

  useMotionValueEvent(p, 'change', (v) => {
    if (window.innerWidth <= 900) return
    const t = (v - A0) / LEN
    const c = clamp(Math.floor(t), 0, N - 1)
    setActive((o) => (o === c ? o : c))
    list.current?.style.setProperty('--f', String(clamp(t - c)))
    const o = off.current
    const seg = c < N - 1 ? ease(clamp((t - c - 0.62) / 0.38)) : 0
    yRaw.set(-(o[c] + seg * ((o[c + 1] ?? o[c]) - o[c])))
  })

  // phones: the list drives the report; desktops: the list jumps the page
  const go = (i: number) => {
    const s = section.current
    if (!s) return
    if (window.innerWidth <= 900) {
      setActive(i)
      yRaw.set(-off.current[i])
      return
    }
    const top = s.getBoundingClientRect().top + window.scrollY
    const target = top + (A0 + (i + 0.3) * LEN) * (s.offsetHeight - window.innerHeight)
    if (lenis) lenis.scrollTo(target, { duration: 1.1 })
    else window.scrollTo({ top: target, behavior: 'smooth' })
  }

  // a new result changes panel heights; keep the current panel in view
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      measure()
      yRaw.set(-off.current[active])
    })
    return () => cancelAnimationFrame(id)
    // only when the result changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flag])

  const s = MONITOR.screen
  return (
    <section ref={section} id="report" className="t-report" aria-labelledby="report-h">
      <div className="t-report-stick">
        <Blobs tone="paper" />
        <div className="wrap t-report-grid">
          <div className="t-report-copy">
            <h2 id="report-h" className="t-h2">
              A report the clinician can trace.
            </h2>
            <ol ref={list} className="t-chap" aria-label="Panels of the report">
              {CHAPTERS.map((c, i) => (
                <li key={c.title} className={active === i ? 'on' : ''}>
                  <button type="button" onClick={() => go(i)} aria-current={active === i ? 'step' : undefined}>
                    <span className="n">{String(i + 1).padStart(2, '0')}</span>
                    <b>{c.title}</b>
                  </button>
                  <p>{c.line}</p>
                  <i aria-hidden="true" />
                </li>
              ))}
            </ol>
            <div className="t-flags" role="radiogroup" aria-labelledby="flags-l">
              <p id="flags-l" className="t-flags-l">
                See the report for each result
              </p>
              {FLAGS.map((f) => (
                <button key={f.id} type="button" role="radio" aria-checked={flag.id === f.id} className={`tone-${f.id}`} onClick={() => setFlag(f)}>
                  <i aria-hidden="true" />
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <m.div className="t-mon-stage" style={{ rotateX: rotX, scale: sc }}>
            <m.div
              className="monitor t-monitor"
              style={{ rotateY: rotY }}
              role="img"
              aria-label={`Illustrative PsyClick Assessment report for client ${flag.client}: ${flag.label}. ${flag.headline}. Behaviour change ${flag.t2 ?? 'not scored'} against a healthy limit of ${T2_P95}; PHQ-9 ${flag.phq}; GAD-7 ${flag.gad}.`}
            >
              <img src={MONITOR.src} alt="" width={MONITOR.w} height={MONITOR.h} loading="lazy" />
              <div ref={screen} className="monitor-screen" style={{ left: `${s.l}%`, top: `${s.t}%`, width: `${s.w}%`, height: `${s.h}%` }}>
                <div className="monitor-display" style={{ width: DW, height: DH, transform: `scale(${scale})` }}>
                  <ReportWindow f={flag} active={active} y={y} panels={panels} />
                </div>
              </div>
              <p key={active} className="t-key" aria-hidden="true">
                {CHAPTERS[active].key}
              </p>
            </m.div>
          </m.div>
        </div>
      </div>
    </section>
  )
}

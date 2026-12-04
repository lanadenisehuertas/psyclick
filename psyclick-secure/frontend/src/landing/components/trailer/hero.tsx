import { animate, m, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'
import { ArrowDown, Download } from 'lucide-react'
import { Fragment, useEffect, useRef, useState } from 'react'

import { LAPTOP } from '../device-meta'
import { INSTALLER } from '../../lib/installer'
import { ANSWER, DWELL, FLIGHT, PAUSE_INDEX } from '../../lib/session-sample'
import TaskScreen from '../film/task-screen'
import { useFrames } from '../film/frames'
import { Odometer } from './odometer'

/*
 * Opening shot. The Blender laptop opens on load, the task window lights up
 * and the illustrative answer types itself with its real key timing, then
 * starts again. Two live panels float in depth around the laptop: the event
 * log PsyClick writes, and the longest pause so far on a rolling counter.
 * Scrolling pushes the camera into the laptop and hands over to the night
 * keystroke scene.
 */

const LAST = LAPTOP.frames - 1
const src = (i: number) => `./art/laptop/f${String(i).padStart(3, '0')}.webp`
// the opening only needs enough poses to read as motion: every 2nd frame,
// every 3rd on phones; nothing else ever shows the in-between frames
const openOrder = (step: number) => [0, LAST, ...Array.from({ length: LAST }, (_, i) => i).filter((i) => i > 0 && i % step === 0)]
const DISPLAY_W = 800
const WORDS = ['Typing-rhythm', 'screening', 'for', 'mental', 'health', 'clinics.']

function show(c: string) {
  return c === ' ' ? '␣' : c
}

export default function Hero() {
  const section = useRef<HTMLElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState(0)
  const [scale, setScale] = useState(0.6)
  const [order] = useState(() => openOrder(typeof window !== 'undefined' && window.innerWidth <= 640 ? 3 : 2))

  const { canvas, draw, ready } = useFrames({
    count: LAPTOP.frames,
    src,
    order,
    active: true,
    paint: (ctx, img, i, W, H) => {
      const [cx, by, bw] = LAPTOP.base[i]
      const pool = (rx: number, ry: number, a: number) => {
        ctx.save()
        ctx.translate((cx / 100) * W, (by / 100) * H)
        ctx.scale(1, ry / rx)
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx)
        g.addColorStop(0, `rgba(12, 38, 46, ${a})`)
        g.addColorStop(1, 'rgba(12, 38, 46, 0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(0, 0, rx, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
      pool((bw / 100) * W * 0.62, H * 0.06, 0.18)
      pool((bw / 100) * W * 0.48, H * 0.014, 0.22)
      ctx.drawImage(img, 0, 0, W, H)
      ctx.canvas.parentElement?.classList.add('is-painted')
    },
  })

  // the lid opens once on load, when its frames have arrived (or after 2.5 s)
  useEffect(() => {
    let stop = () => {}
    let started = false
    const t0 = performance.now()
    const go = () => {
      if (started) return
      started = true
      const c = animate(0, LAST, {
        duration: 1.7,
        ease: [0.45, 0, 0.2, 1],
        onUpdate: (v) => draw(v),
        onComplete: () => {
          draw(LAST, true)
          setOpen(true)
        },
      })
      stop = () => c.stop()
    }
    const wait = window.setInterval(() => {
      draw(0)
      const all = order.every(ready)
      if (all || (performance.now() - t0 > 4000 && ready(0) && ready(LAST))) {
        window.clearInterval(wait)
        window.setTimeout(go, 500)
      }
    }, 60)
    return () => {
      window.clearInterval(wait)
      stop()
    }
    // draw and ready are stable for the component's life
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // type the answer with its real intervals, hold it, then type it again
  useEffect(() => {
    if (!open) return
    let k = 0
    let timer = 0
    const next = () => {
      k += 1
      setTyped(k)
      if (k < ANSWER.length) timer = window.setTimeout(next, FLIGHT[k] * 1.35)
      else
        timer = window.setTimeout(() => {
          k = 0
          setTyped(0)
          timer = window.setTimeout(next, 900)
        }, 3600)
    }
    timer = window.setTimeout(next, 600)
    return () => window.clearTimeout(timer)
  }, [open])

  useEffect(() => {
    const el = screen.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / DISPLAY_W))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // scroll: the headline lifts away, the camera pushes into the laptop
  const { scrollYProgress: p } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const headY = useTransform(p, [0, 0.45], [0, -140])
  const headO = useTransform(p, [0, 0.35], [1, 0])
  const lapS = useTransform(p, [0, 1], [1, 1.9])
  const lapY = useTransform(p, [0, 1], ['0vh', '-16vh'])
  const spreadL = useTransform(p, [0, 0.8], [0, -260])
  const spreadR = useTransform(p, [0, 0.8], [0, 260])
  const panelO = useTransform(p, [0.35, 0.7], [1, 0])
  const night = useTransform(p, [0.72, 1], [0, 1])

  // pointer parallax for the floating panels
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 })
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 })
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    mx.set(e.clientX / window.innerWidth - 0.5)
    my.set(e.clientY / window.innerHeight - 0.5)
  }
  const lx = useTransform([spreadL, mx] as const, ([a, b]: number[]) => a + b * -36)
  const rx = useTransform([spreadR, mx] as const, ([a, b]: number[]) => a + b * 48)
  const py = useTransform(my, (v) => v * -24)
  const lapRX = useTransform(my, (v) => v * -4)
  const lapRY = useTransform(mx, (v) => v * 6)

  // the event log: the last six keys typed
  const rows = Array.from({ length: typed }, (_, i) => i).slice(-6)
  const longest = typed === 0 ? 0 : Math.max(...FLIGHT.slice(1, typed + 1).concat(0))
  const s = LAPTOP.screen

  return (
    <section ref={section} id="top" className="t-hero" onPointerMove={onMove} aria-labelledby="hero-h">
      <div className="t-hero-stick">
        <div className="t-horizon" aria-hidden="true" />
        <m.div className="wrap t-hero-head" style={{ y: headY, opacity: headO }}>
          <h1 id="hero-h" className="t-display">
            {WORDS.map((w, i) => (
              <Fragment key={w}>
                <span className="t-word-mask">
                  <span className={`t-rise${i >= 3 ? ' grad' : ''}`} style={{ '--d': `${80 + i * 70}ms` } as React.CSSProperties}>
                    {w}
                  </span>
                </span>{' '}
              </Fragment>
            ))}
          </h1>
          <p className="t-lead t-fade" style={{ '--d': '520ms' } as React.CSSProperties}>
            PsyClick times every key and cursor move while a client answers, then flags slowing or agitation for the clinician to review.
          </p>
          <div className="btn-row t-fade" style={{ '--d': '640ms' } as React.CSSProperties}>
            <a className="btn t-btn-primary" href={INSTALLER.href} target="_blank" rel="noopener noreferrer">
              <Download size={18} aria-hidden="true" /> Download for Windows
            </a>
            <a className="btn btn-secondary" href="#session">
              Watch a session <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
        </m.div>

        <div className="t-hero-stage">
          <m.div className="t-lap-wrap" style={{ scale: lapS, y: lapY, rotateX: lapRX, rotateY: lapRY }}>
            <div
              className="laptop t-laptop"
              role="img"
              aria-label="PsyClick on a clinic laptop: a client types “It worked out fine.” with a 0.90 second pause before “fine”. Illustrative session."
              style={{ aspectRatio: `${LAPTOP.w} / ${LAPTOP.h}` }}
            >
              <img className="laptop-poster" src={src(LAST)} alt="" width={1400} height={875} fetchPriority="high" />
              <canvas ref={canvas} width={LAPTOP.w} height={LAPTOP.h} />
              <div
                ref={screen}
                className={`laptop-screen${open ? ' on' : ''}`}
                style={{ left: `${s.l}%`, top: `${s.t}%`, width: `${s.w}%`, height: `${s.h}%` }}
              >
                <div className="laptop-display" style={{ width: DISPLAY_W, height: 500, transform: `scale(${scale})` }}>
                  <TaskScreen typed={typed} />
                </div>
              </div>
            </div>
          </m.div>

          <m.div className="t-float t-log" style={{ x: lx, y: py, opacity: panelO }} aria-hidden="true">
            <p className="t-float-h">
              <i className="t-rec" /> Event log <span>illustrative</span>
            </p>
            <ol>
              {rows.map((i) => (
                <li key={i} className={i === PAUSE_INDEX ? 'amber' : i === typed - 1 ? 'now' : ''}>
                  <b>{show(ANSWER[i])}</b>
                  <span>+{FLIGHT[i]} ms</span>
                  <span>held {DWELL[i]}</span>
                </li>
              ))}
              {rows.length === 0 && <li className="wait">waiting for the first key</li>}
            </ol>
          </m.div>

          <m.div className="t-float t-gap" style={{ x: rx, y: py, opacity: panelO }} aria-hidden="true">
            <p className="t-float-h">Longest pause</p>
            <p className={`t-gap-v${longest >= 900 ? ' amber' : ''}`}>
              <Odometer value={(longest / 1000).toFixed(2)} />
              <small>s</small>
            </p>
            <p className="t-gap-n">{longest >= 900 ? 'before “fine”, prompt 9' : `${typed} of ${ANSWER.length} keys`}</p>
          </m.div>
        </div>
        <m.div className="t-night-cover" style={{ opacity: night }} aria-hidden="true" />
      </div>
    </section>
  )
}

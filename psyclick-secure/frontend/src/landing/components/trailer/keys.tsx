import { m, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { ANSWER, FLIGHT, PAUSE_INDEX, TASK_T, keyX } from '../../lib/session-sample'
import { loadOrder, useFrames } from '../film/frames'
import { Odometer } from './odometer'

/*
 * The keystroke close-up: a Blender render (art-src/blender/keys_scene.py) of
 * the studio laptop typing the illustrative answer with its own timing, one
 * frame per 40 ms. The camera cranes from the whole keyboard down to the home
 * row and pushes in on the "f" during the pause. Scroll scrubs the shot; the
 * pause holds a third of the scroll, while a counter rolls up to 0.90 s.
 */

export const KEYS = { frames: 113, w: 1600, h: 1000, lead: 14, msPerFrame: 40 }
const LAST = KEYS.frames - 1
const src = (i: number) => `./art/keys/k${String(i).padStart(3, '0')}.webp`
const PRESS = TASK_T.map((t) => KEYS.lead + t / KEYS.msPerFrame)
const ORDER = loadOrder(KEYS.frames, [0, Math.round(PRESS[PAUSE_INDEX]), LAST, Math.round(PRESS[PAUSE_INDEX - 1]), 28])
const TW = 1000
const TX = keyX(TW, 8)

export default function Keys() {
  const section = useRef<HTMLElement>(null)
  const [near, setNear] = useState(false)
  const [frame, setFrame] = useState(0)

  const { canvas, draw } = useFrames({
    count: KEYS.frames,
    src,
    order: ORDER,
    active: near,
    paint: (ctx, img, _i, W, H) => {
      ctx.drawImage(img, 0, 0, W, H)
      ctx.canvas.parentElement?.classList.add('is-painted')
    },
  })

  // the 2 MB of frames load once the reader starts scrolling (or lands past
  // the hero), so a visitor who only reads the first screen never pays for them;
  // a reload part-way down the page counts as scrolled
  useEffect(() => {
    const check = () => {
      if (window.scrollY > window.innerHeight * 0.1) {
        setNear(true)
        window.removeEventListener('scroll', check)
      }
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [])

  const { scrollYProgress: p } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const target = useTransform(p, [0, 0.36, 0.72, 0.94], [0, PRESS[PAUSE_INDEX - 1], PRESS[PAUSE_INDEX], LAST], { clamp: true })
  const pos = useSpring(target, { stiffness: 140, damping: 26, mass: 0.5 })
  useMotionValueEvent(pos, 'change', (v) => {
    draw(v)
    const f = Math.round(v * 2) / 2
    setFrame((prev) => (prev === f ? prev : f))
  })
  useEffect(() => {
    if (near) draw(pos.get(), true)
  }, [near, draw, pos])

  const headO = useTransform(p, [0, 0.06, 0.3, 0.38], [0, 1, 1, 0.25])
  const headY = useTransform(p, [0, 0.08], [40, 0])

  const typed = PRESS.filter((x) => x <= frame + 0.25).length
  const from = PRESS[PAUSE_INDEX - 1]
  const to = PRESS[PAUSE_INDEX]
  const waiting = Math.max(0, Math.min(1, (frame - from) / (to - from)))
  const inPause = typed === PAUSE_INDEX && waiting > 0
  const sinceMs = typed > PAUSE_INDEX ? 900 : inPause ? Math.round((waiting * FLIGHT[PAUSE_INDEX]) / 10) * 10 : typed ? FLIGHT[typed - 1] : 0

  return (
    <section ref={section} id="session" className="t-keys" aria-labelledby="session-h">
      <div className="t-keys-stick">
        <div className="t-keys-frame" aria-hidden="true">
          <img className="scene-poster" src={src(LAST)} alt="" width={KEYS.w} height={KEYS.h} loading="lazy" />
          <canvas ref={canvas} width={KEYS.w} height={KEYS.h} />
        </div>
        <div className="t-guides" aria-hidden="true" />
        <div className="wrap t-keys-copy">
          <m.div className="t-keys-head" style={{ opacity: headO, y: headY }}>
            <h2 id="session-h" className="t-h2">
              Every key, timed to the millisecond.
            </h2>
            <p>When each key goes down and comes up. Never what the words mean.</p>
          </m.div>

          <div className={`t-since${inPause || typed > PAUSE_INDEX ? ' amber' : ''}`} aria-hidden="true">
            <p className="t-since-h">{typed > PAUSE_INDEX ? 'Pause before “fine”' : inPause ? 'Waiting for the next key' : 'Since the last key'}</p>
            <p className="t-since-v">
              <Odometer value={(sinceMs / 1000).toFixed(2)} />
              <small>s</small>
            </p>
          </div>

          <figure className="t-trace" aria-label="Illustrative answer “It worked out fine.”: 19 keys, with a 0.90 second pause before “fine”.">
            <p className="t-trace-text" aria-hidden="true">
              {ANSWER.split('').map((c, i) => (
                <span key={i} className={`${i < typed ? 'on' : ''}${i === PAUSE_INDEX ? ' amber' : ''}`}>
                  {c === ' ' ? ' ' : c}
                </span>
              ))}
            </p>
            <svg viewBox={`0 0 ${TW} 64`} aria-hidden="true">
              {Array.from({ length: 41 }, (_, i) => (
                <line key={`r${i}`} className="ruler" x1={i * 25} x2={i * 25} y1="60" y2={i % 4 === 0 ? 50 : 55} />
              ))}
              <rect
                className="gap"
                x={TX[PAUSE_INDEX - 1] + 6}
                y="6"
                height="44"
                rx="6"
                width={Math.max(0, (TX[PAUSE_INDEX] - TX[PAUSE_INDEX - 1] - 12) * (typed > PAUSE_INDEX ? 1 : waiting))}
              />
              {TX.map((x, i) => (
                <line
                  key={i}
                  className={`mark${i < typed ? ' on' : ''}${i === PAUSE_INDEX ? ' amber' : ''}`}
                  x1={x}
                  x2={x}
                  y1="50"
                  y2={i === PAUSE_INDEX ? 2 : 18 + ((i * 7) % 11)}
                />
              ))}
            </svg>
            <figcaption>Illustrative session · client C-002 · prompt 9 of 12</figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}

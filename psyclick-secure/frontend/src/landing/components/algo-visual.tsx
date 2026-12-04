import { m } from 'motion/react'
import { CURSOR_D, DWELL, FLIGHT, PAUSE_INDEX, keyX } from '../lib/session-sample'

/*
 * One visual change per algorithm step, drawn on the same illustrative answer
 * the capture scene showed (client C-002). Values are illustrative and match
 * the sample report: T² 69.7 against the healthy 95th percentile of 59.1.
 */

const W = 560
const H = 190
const BASE = 150
const KX = keyX(W, 24)
const F = PAUSE_INDEX
const n = FLIGHT.length
// interval mean for this answer: 168 ms; warm-up mean (illustrative): 121 ms, +38%
const WARM = 121
const GHOST = Array.from({ length: n }, (_, i) => 24 + i * ((WARM / 167.5) * ((W - 48) / (n - 1))))
// a jittery version of the cursor path for the smoothing step
const JITTER = CURSOR_D.replace(/(\d+),(\d+)/g, (_, x, y) => `${x},${Number(y) + ((Number(x) * 7) % 11) - 5}`)

const T2 = { value: 69.7, p95: 59.1, p99: 86.5, max: 100 }

function Marks({ dim = false, amber = true }: { dim?: boolean; amber?: boolean }) {
  return (
    <g className={dim ? 'av-dim' : undefined}>
      <line className="av-base" x1="12" x2={W - 12} y1={BASE} y2={BASE} />
      {KX.map((x, i) => (
        <line key={i} className={`av-mark${amber && i === F ? ' amber' : ''}`} x1={x} x2={x} y1={BASE} y2={BASE - DWELL[i] * 0.8} />
      ))}
    </g>
  )
}

const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.5, delay: 0.15 } }

export default function AlgoVisual({ step }: { step: number }) {
  return (
    <svg className="av" viewBox={`0 0 ${W} ${H + 20}`} aria-hidden="true">
      {step === 0 && (
        <>
          <Marks />
          <m.g {...fade}>
            {KX.map((x, i) => (
              <text key={i} x={x} y={BASE + 22} className="av-tick mono">
                {i % 3 === 0 ? `${Math.round(FLIGHT.slice(0, i + 1).reduce((a, b) => a + b, 0))}` : ''}
              </text>
            ))}
            <text x="12" y="20" className="av-label mono" textAnchor="start">
              key down / up, in ms
            </text>
          </m.g>
        </>
      )}

      {step === 1 && (
        <g transform={`translate(0 10) scale(${W / 900} 1.1)`}>
          <path className="av-raw" d={JITTER} vectorEffect="non-scaling-stroke" />
          <m.path
            className="av-smooth"
            d={CURSOR_D}
            vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, ease: 'easeInOut' }}
          />
        </g>
      )}

      {step === 2 && (
        <>
          <Marks />
          <m.g {...fade} className="av-ann">
            <path d={`M${KX[F - 1]},${BASE + 8} v5 H${KX[F]} v-5`} />
            <text x={(KX[F - 1] + KX[F]) / 2} y={BASE + 30} className="mono">
              interval
            </text>
            <path d={`M${KX[F] + 7},${BASE} h5 V${BASE - DWELL[F] * 0.8} h-5`} />
            <text x={KX[F] + 16} y={BASE - 40} className="mono" textAnchor="start">
              hold
            </text>
            <text x="12" y="20" className="av-label mono" textAnchor="start">
              8 measures · interval, hold, speed, errors, pauses, cursor speed, jerk, path entropy
            </text>
          </m.g>
        </>
      )}

      {step === 3 && (
        <>
          <g className="av-ghost">
            {GHOST.map((x, i) => (
              <line key={i} x1={x} x2={x} y1={70} y2={70 - 26} />
            ))}
            <text x="12" y="20" className="av-label mono" textAnchor="start">
              warm-up rhythm · interval {WARM} ms
            </text>
          </g>
          <m.g {...fade}>
            <Marks />
            <text x={W - 12} y={BASE + 24} className="av-label mono" textAnchor="end">
              this answer · 168 ms, +38%
            </text>
          </m.g>
        </>
      )}

      {step === 4 && (
        <g transform="translate(24 70)">
          <rect className="av-track" width={W - 48} height="14" rx="7" />
          <m.rect
            className="av-fill"
            height="14"
            rx="7"
            initial={{ width: 0 }}
            animate={{ width: ((W - 48) * T2.value) / T2.max }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          />
          {[
            [T2.p95, 'healthy 95th · 59.1'],
            [T2.p99, '99th · 86.5'],
          ].map(([v, l]) => (
            <g key={l} transform={`translate(${((W - 48) * Number(v)) / T2.max} 0)`}>
              <line className="av-limit" y1="-10" y2="24" />
              <text y="44" className="mono av-tick">
                {l}
              </text>
            </g>
          ))}
          <text x={((W - 48) * T2.value) / T2.max} y="-18" className="mono av-val">
            T² 69.7
          </text>
        </g>
      )}

      {step === 5 && (
        <g transform="translate(24 52)">
          {[
            ['PSI · slowing', 0.72, 'amber'],
            ['PAI · agitation', 0.28, ''],
          ].map(([l, v, c], i) => (
            <g key={String(l)} transform={`translate(0 ${i * 58})`}>
              <text y="-8" className="mono av-label" textAnchor="start">
                {l}
              </text>
              <rect className="av-track" width={W - 48} height="14" rx="7" />
              <m.rect
                className={`av-fill ${c}`}
                height="14"
                rx="7"
                initial={{ width: 0 }}
                animate={{ width: (W - 48) * Number(v) }}
                transition={{ duration: 0.7, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
              />
            </g>
          ))}
        </g>
      )}

      {step === 6 && (
        <g transform="translate(24 40)">
          {['No concerns', 'Follow up', 'Review now', 'Repeat session'].map((l, i) => (
            <m.g
              key={l}
              initial={{ opacity: 0.35 }}
              animate={{ opacity: i === 1 ? 1 : 0.35 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              transform={`translate(${i * ((W - 48) / 4)} 0)`}
            >
              <rect className={`av-flag${i === 1 ? ' on' : ''}`} width={(W - 48) / 4 - 10} height="40" rx="20" />
              <text x={((W - 48) / 4 - 10) / 2} y="25" className="av-flag-t">
                {l}
              </text>
            </m.g>
          ))}
          <text y="100" className="mono av-label" textAnchor="start">
            pattern: psychomotor slowing
          </text>
        </g>
      )}

      {step === 7 && (
        <g transform="translate(24 50)">
          {Array.from({ length: 71 }, (_, i) => (
            <circle key={i} cx={(i % 24) * ((W - 48) / 23)} cy={Math.floor(i / 24) * 22} r="5" className="av-dot" />
          ))}
          <m.circle
            cx={W - 48 + 2}
            cy={66}
            r="8"
            className="av-dot me"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          />
          <text y="100" className="mono av-label" textAnchor="start">
            71 healthy adults · this session’s typing slower than 95% of them
          </text>
        </g>
      )}
    </svg>
  )
}

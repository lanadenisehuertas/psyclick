import { Fragment } from 'react'
import { ANSWER, PROMPT, keyX } from '../../lib/session-sample'

/*
 * The PsyClick task window, maximised on the clinic laptop. The caller says how
 * many characters are typed; the trace under the field puts each key at its
 * moment in time, so the 0.90 s gap before "fine" shows as space.
 */
const W = 640
const X = keyX(W, 0)
const PAUSE_AT = ANSWER.indexOf('fine')

export default function TaskScreen({ typed }: { typed: number }) {
  return (
    <div className="ts">
      <div className="ts-bar">
        <img src="./psyclick-mark.webp" alt="" width={18} height={18} />
        <b>PsyClick</b>
        <span>Emotional response task</span>
        <span className="ts-rec">
          <i /> timing only
        </span>
      </div>
      <div className="ts-body">
        <small>
          {PROMPT.level} · {PROMPT.kind} · prompt 9 of 12
        </small>
        <p className="ts-q">{PROMPT.text}</p>
        <div className="ts-input">
          {ANSWER.slice(0, typed)}
          <span className="ts-caret" />
        </div>
        <svg className="ts-trace" viewBox={`0 0 ${W} 40`} aria-hidden="true">
          <line x1="0" x2={W} y1="39" y2="39" />
          {typed > PAUSE_AT - 1 && (
            <rect className={typed > PAUSE_AT ? 'gap on' : 'gap'} x={X[PAUSE_AT - 1] + 4} y="2" width={X[PAUSE_AT] - X[PAUSE_AT - 1] - 8} height="36" rx="4" />
          )}
          {X.map((x, i) => (
            <Fragment key={i}>
              <line className={`${i < typed ? 'on' : ''}${i === PAUSE_AT ? ' amber' : ''}`} x1={x + 1} x2={x + 1} y1="39" y2={i === PAUSE_AT ? 6 : 14 + ((i * 7) % 9)} />
            </Fragment>
          ))}
        </svg>
        <div className="ts-foot">
          <span>{typed} / 500</span>
          <span className="ts-next">Next</span>
        </div>
      </div>
    </div>
  )
}

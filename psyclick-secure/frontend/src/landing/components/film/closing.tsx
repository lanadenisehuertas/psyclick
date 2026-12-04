import { Download, Mail } from 'lucide-react'

import { INSTALLER } from '../../lib/installer'
import { TEAM_MEMBERS } from '../../lib/landing-data'
import { keyX } from '../../lib/session-sample'

/* Evidence, the team and the download close. */

export function Evidence() {
  return (
    <section
      id="evidence"
      className="section night"
      aria-labelledby="evidence-h"
    >
      <div className="wrap">
        <h2 id="evidence-h">Piloted on 105 adults and 15 clinical sessions.</h2>
        <blockquote className="ev-quote">
          <p>“Very helpful to a clinician.”</p>
          <footer>The attending licensed psychologist, after the 15 clinical sessions</footer>
        </blockquote>
        <div className="ev-figs" data-moment="counter-rolls">
          <div>
            <p className="ev-num">
              <span data-count>89.4</span>–<span data-count>90.1</span>%
            </p>
            <p>of timing variance between keyboards and mice removed, across 4 tested setups</p>
          </div>
          <div>
            <p className="ev-num">
              <span data-count>4.64</span> / 5
            </p>
            <p>software quality under ISO/IEC 25010, rated by 5 software engineers</p>
          </div>
          <div>
            <p className="ev-num">
              <span data-count>71</span>
            </p>
            <p>healthy adults aged 18 to 64 form the reference every result is ranked against</p>
          </div>
        </div>
        <p className="ev-limit">
          <b>A pilot.</b> Agreement between flags and blinded clinician ratings has not been measured yet, and the
          psychologist noted that fidgeting with the mouse may affect the data. Source: the PsyClick thesis study, FEU
          Institute of Technology, 2026.
        </p>
      </div>
    </section>
  )
}



export function Team() {
  return (
    <section
      id="team"
      className="section"
      data-moment="line-carries-colour"
      data-moment-opts='{"from": "base"}'
      aria-labelledby="team-h"
    >
      <div className="wrap">
        <div className="head split">
          <h2 id="team-h">Built by ByteMe at FEU Institute of Technology.</h2>
          <p>
            A BS Computer Science (Software Engineering) thesis group, advised by Mr. Justine Jude C. Pura.
          </p>
        </div>
        <ul className="team">
          {TEAM_MEMBERS.map((m) => (
            <li key={m.name}>
              <div className="team-photo">
                <img src={m.photo} alt={`Portrait of ${m.name}`} width={480} height={600} loading="lazy" />
              </div>
              <p className="team-name">{m.name}</p>
              <p>{m.role}</p>
              <a className="link" href={`mailto:${m.email}`}>
                <Mail size={15} aria-hidden="true" /> Email {m.name.split(' ')[0]}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const EDGE = keyX(1280, 0)

export function Closing() {
  return (
    <footer id="download" className="closing">
      <div className="wrap">
        <div className="close-row">
          <svg className="close-marks" viewBox="0 0 1280 40" preserveAspectRatio="none" aria-hidden="true">
            {EDGE.map((x, i) => (
              <line key={i} className={i === 14 ? 'amber' : ''} x1={x} x2={x} y1="40" y2={i === 14 ? 2 : 14 + ((i * 7) % 12)} />
            ))}
          </svg>
          <h2>Download PsyClick for Windows.</h2>
          <p>
            One installer for administrators, clinicians and auditors. Windows 10 or later, a keyboard and mouse, works
            offline. Sessions are stored on the clinic computer, with a hash-chained audit log and encrypted backups. Use requires clinic or research authorization.
          </p>
          <a className="btn t-btn-primary btn-xl" href={INSTALLER.href} target="_blank" rel="noopener noreferrer">
            <Download size={20} aria-hidden="true" /> Download for Windows
          </a>
          <p className="close-note">
            Opens “{INSTALLER.file}” on {INSTALLER.host}. If Windows SmartScreen warns, choose More info, then Run anyway.
          </p>
        </div>
        <div className="foot-row">
          <p className="wordmark" aria-hidden="true">
            PsyClick
          </p>
          <nav aria-label="Footer">
            <a href="#session">How it works</a>
            <a href="#report">Report</a>
            <a href="#evidence">Evidence</a>
            <a href="#team">Team</a>
            <a href="#top">Back to top</a>
          </nav>
          <p className="legal">
            Clinical decision support, not a diagnostic tool. © 2026 ByteMe, FEU
            Institute of Technology.
          </p>
        </div>
      </div>
    </footer>
  )
}

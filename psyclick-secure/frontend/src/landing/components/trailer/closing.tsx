import { ArrowUp, Download, HardDrive, ShieldCheck, Users, WifiOff } from 'lucide-react'

import { INSTALLER } from '../../lib/installer'
import Blobs from './blobs'
import FooterWord from './footer-word'

/* The download call, a footer of columns, and the dithered wordmark. */

const SPECS = [
  { icon: HardDrive, b: 'Windows 10 or later', s: 'One installer for the whole clinic' },
  { icon: Users, b: 'Three roles', s: 'Administrators, clinicians and auditors' },
  { icon: WifiOff, b: 'Works offline', s: 'Sessions stay on the clinic computer' },
  { icon: ShieldCheck, b: 'Tamper-evident audit log', s: 'Plus encrypted, verified backups' },
]

const COLS = [
  {
    h: 'The product',
    links: [
      ['How it works', '#session'],
      ['The baseline', '#baseline'],
      ['The report', '#report'],
    ],
  },
  {
    h: 'The study',
    links: [
      ['Evidence', '#evidence'],
      ['Team', '#team'],
    ],
  },
  {
    h: 'Get it',
    links: [
      ['Download for Windows', INSTALLER.href],
      ['Back to top', '#top'],
    ],
  },
]

export default function Closing() {
  return (
    <footer id="download" className="t-close">
      <Blobs tone="night" />
      <div className="t-horizon night" aria-hidden="true" />
      <div className="wrap t-close-grid">
        <div className="t-close-cta">
          <h2 className="t-display small">Download PsyClick for Windows.</h2>
          <a className="btn t-btn-primary btn-xl" href={INSTALLER.href} target="_blank" rel="noopener noreferrer">
            <Download size={20} aria-hidden="true" /> Download for Windows
          </a>
          <p className="t-close-note">
            Opens “{INSTALLER.file}” on {INSTALLER.host}. If Windows SmartScreen warns, choose More info, then Run anyway. Use requires clinic or
            research authorization.
          </p>
        </div>
        <ul className="t-specs">
          {SPECS.map(({ icon: Icon, b, s }) => (
            <li key={b}>
              <Icon size={20} aria-hidden="true" />
              <b>{b}</b>
              <span>{s}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="wrap t-foot-cols">
        <div className="t-foot-brand">
          <p className="brand">
            <img src="./psyclick-mark.webp" alt="" width={28} height={28} />
            PsyClick
          </p>
          <p>Typing-rhythm screening for mental health clinics. Clinical decision support, not a diagnostic tool.</p>
        </div>
        {COLS.map((c) => (
          <nav key={c.h} aria-label={c.h}>
            <p>{c.h}</p>
            {c.links.map(([label, href]) => (
              <a key={label} href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                {label}
              </a>
            ))}
          </nav>
        ))}
      </div>

      <div className="t-foot">
        <FooterWord />
        <div className="wrap t-foot-row">
          <p>© 2026 ByteMe · FEU Institute of Technology</p>
          <a href="#top">
            Back to top <ArrowUp size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  )
}

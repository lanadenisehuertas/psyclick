import { LazyMotion, MotionConfig } from 'motion/react'
import { ReactLenis } from 'lenis/react'
import { Download, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Team } from '../film/closing'
import { INSTALLER } from '../../lib/installer'
import Baseline from './baseline'
import Closing from './closing'
import Evidence from './evidence'
import Hero from './hero'
import Keys from './keys'
import Method from './method'
import Report from './report'

/*
 * PsyClick as a scrollable trailer: the laptop opens and a client types; the
 * camera cranes down to the keys for the pause; the warm-up gives the pause
 * its meaning; eight steps turn it into a flag; the report lifts off the
 * monitor; the pilot study shows how far it has been tested; the page ends on
 * the download over the dithered wordmark.
 *
 * Scroll-scrubbed scenes run whatever the OS motion setting, because the
 * reader drives them; the only autoplay is the hero's typing.
 */

const loadFeatures = () => import('./motion-features').then((r) => r.default)

const LINKS = [
  ['How it works', '#session'],
  ['Report', '#report'],
  ['Evidence', '#evidence'],
  ['Team', '#team'],
] as const

function Nav() {
  const [open, setOpen] = useState(false)
  const [dark, setDark] = useState(false)
  useEffect(() => {
    const onScroll = () => {
      const probe = document.elementsFromPoint(window.innerWidth / 2, 40).find((el) => el.closest('[data-ground]'))
      setDark(probe?.closest('[data-ground]')?.getAttribute('data-ground') === 'night')
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <header className={`t-nav${dark ? ' on-night' : ''}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="t-nav-pill">
        <a className="brand" href="#top" aria-label="PsyClick, back to top">
          <img src="./psyclick-mark.webp" alt="" width={26} height={26} />
          PsyClick
        </a>
        <nav className={`nav-links${open ? ' open' : ''}`} aria-label="Sections">
          {LINKS.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </nav>
        <a className="btn t-btn-primary nav-cta" href={INSTALLER.href} target="_blank" rel="noopener noreferrer">
          <Download size={16} aria-hidden="true" /> Download
        </a>
        <button type="button" className="nav-toggle" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  )
}

export default function Trailer() {
  useEffect(() => {
    document.documentElement.classList.add('is-ready')
  }, [])
  return (
    <ReactLenis root options={{ lerp: 0.1, smoothWheel: true, anchors: { offset: -80 } }}>
      <LazyMotion features={loadFeatures}>
      <MotionConfig reducedMotion="never">
        <div className="film trailer">
          <Nav />
          <main id="main">
            <div data-ground="paper">
              <Hero />
            </div>
            <div data-ground="night">
              <Keys />
            </div>
            <div data-ground="paper">
              <Baseline />
            </div>
            <div data-ground="night">
              <Method />
            </div>
            <div data-ground="paper">
              <Report />
            </div>
            <div data-ground="night">
              <Evidence />
            </div>
            <div data-ground="paper">
              <Team />
            </div>
          </main>
          <div data-ground="night">
            <Closing />
          </div>
        </div>
      </MotionConfig>
      </LazyMotion>
    </ReactLenis>
  )
}

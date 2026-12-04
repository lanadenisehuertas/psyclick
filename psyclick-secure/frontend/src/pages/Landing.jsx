import { useLayoutEffect } from 'react'
import Trailer from '../landing/components/trailer/trailer.tsx'
import '@fontsource/ibm-plex-mono/500.css'
import '../landing/landing.css'

/*
 * The PsyClick landing page, ported from the psyclick-app site (the scrollable
 * trailer). Its components live in src/landing and its styles are scoped under
 * .film, so the clinical app keeps its own look.
 *
 * The app shell locks the window (body overflow hidden, #root at 100% height);
 * the trailer scrolls the window, so the lock is lifted while this page is open.
 */
export default function Landing() {
  useLayoutEffect(() => {
    const html = document.documentElement
    // the hero's load-in animation keys off html.m-enter (set in <head> on the site)
    html.classList.add('landing-on', 'm-enter')
    window.scrollTo(0, 0)
    return () => {
      html.classList.remove('landing-on', 'm-enter', 'is-ready')
      window.scrollTo(0, 0)
    }
  }, [])

  return <Trailer />
}

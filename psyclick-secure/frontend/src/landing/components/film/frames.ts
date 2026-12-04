import { useCallback, useEffect, useRef } from 'react'

/*
 * A Blender frame sequence drawn onto one canvas. Frames load in the order
 * given (the poses that matter first, then the rest), a few at a time, only
 * once `active` turns true. draw(i) paints the nearest decoded frame to i, so a
 * frame that has not arrived never leaves a hole and two frames are never
 * blended over each other.
 */
export function useFrames({
  count,
  src,
  order,
  active,
  paint,
  parallel = 4,
}: {
  count: number
  src: (i: number) => string
  order: number[]
  active: boolean
  paint: (ctx: CanvasRenderingContext2D, img: HTMLImageElement, i: number, w: number, h: number) => void
  parallel?: number
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const frames = useRef<(HTMLImageElement | undefined)[]>([])
  const shown = useRef(-1)
  const want = useRef(0)
  const paintRef = useRef(paint)
  paintRef.current = paint

  const ready = useCallback((i: number) => {
    const img = frames.current[i]
    return !!img && img.complete && img.naturalWidth > 0
  }, [])

  const nearest = useCallback((i: number) => {
    for (let d = 0; d < count; d++) {
      if (i - d >= 0 && ready(i - d)) return i - d
      if (i + d < count && ready(i + d)) return i + d
    }
    return -1
  }, [count, ready])

  const draw = useCallback((i: number, force = false) => {
    want.current = i
    const c = canvas.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return -1
    const k = nearest(Math.max(0, Math.min(count - 1, Math.round(i))))
    if (k < 0 || (k === shown.current && !force)) return k
    shown.current = k
    ctx.clearRect(0, 0, c.width, c.height)
    paintRef.current(ctx, frames.current[k]!, k, c.width, c.height)
    return k
  }, [count, nearest])

  useEffect(() => {
    if (!active) return
    let alive = true
    let next = 0
    const pending: HTMLImageElement[] = []
    const pump = () => {
      if (!alive || next >= order.length) return
      const i = order[next++]
      if (ready(i)) return pump()
      const img = new Image()
      img.decoding = 'async'
      const done = () => {
        if (!alive) return
        frames.current[i] = img
        draw(want.current)
        pump()
      }
      // decode off the main thread before the canvas may draw it
      img.onload = () => img.decode().then(done, done)
      img.onerror = done
      img.src = src(i)
      pending.push(img)
    }
    // frames wait for the page itself (scripts, fonts, poster) to finish loading
    const start = () => {
      for (let k = 0; k < parallel; k++) pump()
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      alive = false
      window.removeEventListener('load', start)
      pending.forEach((img) => {
        if (img) img.onload = img.onerror = null
      })
    }
  }, [active, order, src, parallel, draw, ready])

  return { canvas, draw, ready }
}

/** frame indices with the given ones first, then every other frame in order */
export const loadOrder = (count: number, first: number[]) => [
  ...first,
  ...Array.from({ length: count }, (_, i) => i).filter((i) => !first.includes(i)),
]

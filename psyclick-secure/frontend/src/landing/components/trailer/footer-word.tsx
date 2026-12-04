import { useEffect, useRef } from 'react'

/*
 * "PsyClick" drawn through an ordered (Bayer 4x4) dither of drifting metaball
 * blobs in the logo palette. A blob follows the pointer across the whole
 * footer and swells while it is there. Built when the footer comes near and
 * run only while on screen, so it costs nothing at page load. Only the pixels
 * inside the letters are computed, each written as one 32-bit value.
 * (Restored from the October footer, commit 5750e49.)
 */

const PIXEL = 3
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.5)
const PALETTE = [
  [16, 52, 61],
  [10, 116, 135],
  [18, 165, 189],
  [104, 216, 232],
  [143, 240, 207],
]
const PACKED = PALETTE.map(([r, g, b]) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0)

export default function FooterWord() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const ctx = canvas.getContext('2d')!
    let w = 0
    let h = 0
    let img: ImageData | null = null
    let px32 = new Uint32Array(0)
    let cellIdx = new Int32Array(0)
    let cellX = new Float64Array(0)
    let cellY = new Float64Array(0)
    let cellDither = new Float64Array(0)
    const pointer = { x: -999, y: -999, r: 0, target: 0 }

    let built = ''
    const build = async () => {
      await document.fonts.ready
      const rect = wrap.getBoundingClientRect()
      const nw = Math.max(1, Math.floor(rect.width / PIXEL))
      const nh = Math.max(1, Math.floor(rect.height / PIXEL))
      if (built === `${nw}x${nh}`) return
      built = `${nw}x${nh}`
      w = nw
      h = nh
      canvas.width = w
      canvas.height = h
      const off = document.createElement('canvas')
      off.width = w
      off.height = h
      const o = off.getContext('2d', { willReadFrequently: true })!
      const family = getComputedStyle(wrap).fontFamily
      let size = h * 1.22
      o.font = `600 ${size}px ${family}`
      const measured = o.measureText('PsyClick').width
      if (measured > w * 0.98) size *= (w * 0.98) / measured
      o.font = `600 ${size}px ${family}`
      o.textAlign = 'center'
      o.textBaseline = 'alphabetic'
      o.fillStyle = '#fff'
      const ascent = o.measureText('PsyClick').actualBoundingBoxAscent
      o.fillText('PsyClick', w / 2, Math.min(h * 0.97, ascent + 1))
      const mask = o.getImageData(0, 0, w, h).data
      img = ctx.createImageData(w, h)
      px32 = new Uint32Array(img.data.buffer)
      let n = 0
      for (let i = 3; i < mask.length; i += 4) if (mask[i] >= 110) n++
      cellIdx = new Int32Array(n)
      cellX = new Float64Array(n)
      cellY = new Float64Array(n)
      cellDither = new Float64Array(n)
      let k = 0
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const p = y * w + x
          if (mask[p * 4 + 3] < 110) continue
          cellIdx[k] = p
          cellX[k] = x
          cellY[k] = y
          cellDither[k] = BAYER[(y & 3) * 4 + (x & 3)] * 1.1
          k++
        }
      }
      draw(performance.now())
    }

    const draw = (now: number) => {
      if (!img) return
      const t = now / 1000
      const blobs = [
        [w * (0.25 + 0.2 * Math.sin(t * 0.4)), h * (0.5 + 0.3 * Math.cos(t * 0.55)), h * 0.55],
        [w * (0.6 + 0.25 * Math.cos(t * 0.33)), h * (0.45 + 0.35 * Math.sin(t * 0.47)), h * 0.5],
        [w * (0.85 + 0.1 * Math.sin(t * 0.6)), h * (0.6 + 0.25 * Math.sin(t * 0.29)), h * 0.4],
      ]
      pointer.r += (pointer.target - pointer.r) * 0.12
      const hasPointer = pointer.r > 0.5
      const pr = pointer.r * pointer.r * 1.6
      for (let k = 0; k < cellIdx.length; k++) {
        const x = cellX[k]
        const y = cellY[k]
        let v = 0
        for (let b = 0; b < 3; b++) {
          const dx = x - blobs[b][0]
          const dy = y - blobs[b][1]
          v += (blobs[b][2] * blobs[b][2]) / (dx * dx + dy * dy + 1)
        }
        if (hasPointer) {
          const dx = x - pointer.x
          const dy = y - pointer.y
          v += pr / (dx * dx + dy * dy + 1)
        }
        const level = Math.min(4, Math.max(0, Math.floor(0.6 + Math.min(v, 3.2) * 1.15 + cellDither[k])))
        px32[cellIdx[k]] = PACKED[level]
      }
      ctx.putImageData(img, 0, 0)
    }

    let raf = 0
    let running = false
    const loop = (now: number) => {
      draw(now)
      if (running) raf = requestAnimationFrame(loop)
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) {
        running = true
        raf = requestAnimationFrame(loop)
      } else if (!e.isIntersecting) {
        running = false
        cancelAnimationFrame(raf)
      }
    })
    io.observe(wrap)

    const onMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect()
      pointer.x = (e.clientX - r.left) / PIXEL
      pointer.y = (e.clientY - r.top) / PIXEL
      pointer.target = h * 0.42
    }
    const onLeave = () => {
      pointer.target = 0
    }
    const zone = wrap.closest('footer') ?? wrap
    zone.addEventListener('pointermove', onMove as EventListener)
    zone.addEventListener('pointerleave', onLeave)

    // build once the footer is within a screen and a half, then on resize
    const ro = new ResizeObserver(() => {
      if (built) build()
    })
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        near.disconnect()
        build()
        ro.observe(wrap)
      },
      { rootMargin: '150% 0px' },
    )
    near.observe(wrap)

    return () => {
      running = false
      cancelAnimationFrame(raf)
      io.disconnect()
      near.disconnect()
      ro.disconnect()
      zone.removeEventListener('pointermove', onMove as EventListener)
      zone.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div ref={wrapRef} className="t-word" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  )
}

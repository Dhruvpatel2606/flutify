import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/* ─────────────────────────────────────────────────────────────
   DATA
───────────────────────────────────────────────────────────── */
const CENTS_MAP = {
  'Perfect':        0,
  'Slightly Sharp':  20,
  'Too Sharp':       46,
  'Slightly Flat':  -20,
  'Too Flat':       -46,
  '-':               0,
}

/* Rolling window: 4 seconds of history at ~15 fps */
const MAX_HISTORY  = 60
const TICK_MS      = 66   // ~15 fps accumulation

/* ── Color by deviation (4-band, no harsh red) ────────── */
function trailColor(cents, alpha = 1) {
  const abs = Math.abs(cents)
  if (abs < 4)  return `rgba(30,100,50,${alpha})`    // deep green — very stable
  if (abs < 14) return `rgba(46,125,50,${alpha})`    // soft green — moderately stable
  if (abs < 28) return `rgba(200,169,81,${alpha})`   // warm gold — unstable
  return `rgba(192,114,74,${alpha})`                  // muted terracotta — poor
}

/* ── Stability label ────────────────────────────────────── */
function stabilityLabel(stdDev) {
  if (stdDev < 3)  return { text: 'Excellent',  color: '#1E6432' }
  if (stdDev < 8)  return { text: 'Stable',     color: '#2E7D32' }
  if (stdDev < 18) return { text: 'Drifting',   color: '#C8A951' }
  return                   { text: 'Unstable',   color: '#C0724A' }
}

/* ─────────────────────────────────────────────────────────────
   COMPONENT
───────────────────────────────────────────────────────────── */
export default function PitchStabilityTrail({ pitchLabel = '-' }) {
  const canvasRef  = useRef(null)
  const historyRef = useRef([])     // { cents, t }[]
  const rafRef     = useRef(null)

  const [stability, setStability] = useState({ text: 'Stable', color: '#2E7D32' })

  /* ── Accumulate history ─────────────────────────────── */
  useEffect(() => {
    const targetCents = CENTS_MAP[pitchLabel] ?? 0
    const isWaiting   = pitchLabel === '-'

    const id = setInterval(() => {
      const wobble = isWaiting ? 0 : (Math.random() - 0.5) * (isWaiting ? 0 : 4)
      historyRef.current.push({ cents: targetCents + wobble, t: Date.now() })
      if (historyRef.current.length > MAX_HISTORY) historyRef.current.shift()

      // Compute std dev of last 20 samples for stability (only update state if label changed)
      const recent = historyRef.current.slice(-20).map(p => p.cents)
      if (recent.length > 2) {
        const avg = recent.reduce((a, b) => a + b, 0) / recent.length
        const variance = recent.reduce((s, v) => s + (v - avg) ** 2, 0) / recent.length
        const next = stabilityLabel(Math.sqrt(variance))
        setStability((prev) => (prev.text === next.text ? prev : next))
      }
    }, TICK_MS)

    return () => clearInterval(id)
  }, [pitchLabel])

  /* ── Canvas draw loop (scrolling waveform, left = oldest → right = newest) */
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    /* Smooth Catmull-Rom spline through points */
    function drawSpline(pts) {
      if (pts.length < 2) return
      ctx.beginPath()
      ctx.moveTo(pts[0].x, pts[0].y)
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(i - 1, 0)]
        const p1 = pts[i]
        const p2 = pts[i + 1]
        const p3 = pts[Math.min(i + 2, pts.length - 1)]
        const cp1x = p1.x + (p2.x - p0.x) / 6
        const cp1y = p1.y + (p2.y - p0.y) / 6
        const cp2x = p2.x - (p3.x - p1.x) / 6
        const cp2y = p2.y - (p3.y - p1.y) / 6
        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y)
      }
    }

    function draw() {
      const W = canvas.width
      const H = canvas.height
      ctx.clearRect(0, 0, W, H)

      const history = historyRef.current
      const isWaiting = history.length < 2

      /* ── Center guide line ── */
      const cy = H / 2
      ctx.beginPath()
      ctx.moveTo(0, cy)
      ctx.lineTo(W, cy)
      ctx.strokeStyle = 'rgba(30,77,61,0.07)'
      ctx.lineWidth = 1
      ctx.setLineDash([4, 8])
      ctx.stroke()
      ctx.setLineDash([])

      /* ── ±25¢ zone bands ── */
      const scale = H / 2 / 55   // ±55 cents → half height
      const band25 = 25 * scale
      ctx.fillStyle = 'rgba(46,125,50,0.03)'
      ctx.fillRect(0, cy - band25, W, band25 * 2)

      if (isWaiting) {
        /* Ambient idle sine pulse when no sound */
        const now = Date.now() / 1000
        const pts = Array.from({ length: 60 }, (_, i) => ({
          x: (i / 59) * W,
          y: cy + Math.sin(i * 0.22 + now * 0.9) * 3,
        }))
        drawSpline(pts)
        ctx.strokeStyle = 'rgba(30,77,61,0.08)'
        ctx.lineWidth = 1.5
        ctx.stroke()
        rafRef.current = requestAnimationFrame(draw)
        return
      }

      /* ── Map history → canvas points ── */
      const pts = history.map((p, i) => ({
        x: (i / (MAX_HISTORY - 1)) * W,
        y: cy - p.cents * scale,
        cents: p.cents,
        age: i / (MAX_HISTORY - 1),   // 0=oldest, 1=newest
      }))

      /* ── Draw trail in segments with color and opacity by age ── */
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1]
        const p1 = pts[i]
        const alpha = 0.06 + p1.age * 0.72
        const width = 0.8 + p1.age * 2.2

        ctx.beginPath()
        ctx.moveTo(p0.x, p0.y)
        ctx.lineTo(p1.x, p1.y)
        ctx.strokeStyle = trailColor(p1.cents, alpha)
        ctx.lineWidth = width
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.stroke()
      }

      /* ── Newest point glow ── */
      const latest = pts[pts.length - 1]
      if (latest) {
        const gc = trailColor(latest.cents, 1)
        const grad = ctx.createRadialGradient(latest.x, latest.y, 0, latest.x, latest.y, 9)
        grad.addColorStop(0, trailColor(latest.cents, 0.35))
        grad.addColorStop(1, trailColor(latest.cents, 0))
        ctx.beginPath()
        ctx.arc(latest.x, latest.y, 9, 0, Math.PI * 2)
        ctx.fillStyle = grad
        ctx.fill()
        ctx.beginPath()
        ctx.arc(latest.x, latest.y, 3, 0, Math.PI * 2)
        ctx.fillStyle = gc
        ctx.fill()
        ctx.beginPath()
        ctx.arc(latest.x, latest.y, 1.2, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(255,255,255,0.85)'
        ctx.fill()
      }

      /* ── Right-edge vertical line (now marker) ── */
      if (latest) {
        ctx.beginPath()
        ctx.moveTo(latest.x, 0)
        ctx.lineTo(latest.x, H)
        ctx.strokeStyle = 'rgba(30,77,61,0.06)'
        ctx.lineWidth = 1
        ctx.stroke()
      }

      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [])

  /* ── DPR-aware canvas resize ────────────────────────── */
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ro = new ResizeObserver(entries => {
      for (const e of entries) {
        const dpr = window.devicePixelRatio || 1
        const { width, height } = e.contentRect
        canvas.width  = Math.round(width  * dpr)
        canvas.height = Math.round(height * dpr)
        const ctx = canvas.getContext('2d')
        ctx.scale(dpr, dpr)
      }
    })
    ro.observe(canvas.parentElement)
    return () => ro.disconnect()
  }, [])

  return (
    <div className="flex flex-col h-full">

      {/* ── Header ────────────────────────────── */}
      <div className="flex items-center justify-between mb-1">
        <span className="font-inter text-[10px] uppercase tracking-[0.12em] font-semibold text-forest/35">
          Pitch Trail · 4s
        </span>
        <AnimatePresence mode="wait">
          <motion.div
            key={stability.text}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="flex items-center gap-1.5"
          >
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: stability.color }}
            />
            <span
              className="font-inter text-[11px] font-medium transition-colors duration-500"
              style={{ color: stability.color }}
            >
              {stability.text}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── Canvas ────────────────────────────── */}
      <div
        className="flex-1 relative rounded-xl overflow-hidden"
        style={{ background: 'rgba(30,77,61,0.025)', minHeight: 56 }}
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
          style={{ display: 'block' }}
        />
        {/* Edge labels */}
        <div className="absolute inset-x-0 bottom-1 flex justify-between px-2 pointer-events-none">
          <span className="font-inter text-[8px] text-forest/20 uppercase tracking-widest">Flat</span>
          <span className="font-inter text-[8px] text-bamboo/35 uppercase tracking-widest">Center</span>
          <span className="font-inter text-[8px] text-forest/20 uppercase tracking-widest">Sharp</span>
        </div>
      </div>

    </div>
  )
}

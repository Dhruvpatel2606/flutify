import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useSpring, useTransform } from 'framer-motion'

/* ─────────────────────────────────────────────────────────────
   DATA
───────────────────────────────────────────────────────────── */
const PITCH_STATE = {
  'Perfect':        { bar: '#2E7D32', label: 'Perfect control',  quality: 'perfect' },
  'Slightly Sharp': { bar: '#C8A951', label: 'Hold the note',    quality: 'good'    },
  'Too Sharp':      { bar: '#C0724A', label: 'Note too sharp',   quality: 'warn'    },
  'Slightly Flat':  { bar: '#C8A951', label: 'Slightly flat',    quality: 'good'    },
  'Too Flat':       { bar: '#C0724A', label: 'Note too flat',    quality: 'warn'    },
  '-':              { bar: 'rgba(30,77,61,0.18)', label: 'Waiting…', quality: 'idle' },
}

const MAX_TICKS   = 28    // total hold ticks shown
const TICK_MS     = 210   // grow one tick every 210ms

/* ─────────────────────────────────────────────────────────────
   RADIAL PROGRESS RING  (SVG arc)
───────────────────────────────────────────────────────────── */
function HoldRing({ pct, color, isPerfect }) {
  const R = 24
  const CIRC = 2 * Math.PI * R
  const springPct = useSpring(0, { stiffness: 55, damping: 18, mass: 1 })

  useEffect(() => { springPct.set(pct) }, [pct, springPct])

  const dashOffset = useTransform(springPct, v => CIRC * (1 - v / 100))
  const ringColor  = useTransform(springPct, v => {
    if (v > 98) return '#2E7D32'
    if (v > 60) return '#5A9A46'
    return color
  })

  return (
    <svg width="60" height="60" viewBox="0 0 60 60" className="flex-shrink-0 overflow-visible">
      {/* Track */}
      <circle
        cx="30" cy="30" r={R}
        fill="none"
        stroke="rgba(30,77,61,0.07)"
        strokeWidth="4"
      />
      {/* Fill arc */}
      <motion.circle
        cx="30" cy="30" r={R}
        fill="none"
        stroke={ringColor}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={CIRC}
        strokeDashoffset={dashOffset}
        transform="rotate(-90 30 30)"
      />
      {/* Perfect glow */}
      {isPerfect && (
        <motion.circle
          cx="30" cy="30" r={R}
          fill="none"
          stroke="rgba(46,125,50,0.22)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={0}
          animate={{ opacity: [0.25, 0.6, 0.25] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          transform="rotate(-90 30 30)"
        />
      )}
      {/* Center pct label */}
      <text
        x="30" y="30"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="9"
        fontFamily="Inter, sans-serif"
        fontWeight="600"
        fill={pct < 1 ? 'rgba(30,77,61,0.2)' : color}
      >
        {pct < 1 ? '—' : `${Math.round(pct)}%`}
      </text>
    </svg>
  )
}

/* ─────────────────────────────────────────────────────────────
   TICK GRID — segmented hold bar
───────────────────────────────────────────────────────────── */
function TickGrid({ ticks, total = MAX_TICKS }) {
  return (
    <div className="flex gap-[2.5px] w-full">
      {Array.from({ length: total }, (_, i) => {
        const tick = ticks[i]
        return (
          <motion.div
            key={i}
            className="flex-1 rounded-[2px]"
            style={{ height: 6 }}
            animate={{
              background: tick
                ? tick.color
                : 'rgba(30,77,61,0.06)',
              boxShadow: tick && i === ticks.length - 1
                ? `0 0 5px ${tick.color}70`
                : 'none',
            }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          />
        )
      })}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────────────────────── */
export default function LongNoteBar({ pitchLabel = '-', isPlaying = true }) {
  const [ticks, setTicks] = useState([])
  const stateRef = useRef(PITCH_STATE['-'])

  useEffect(() => {
    stateRef.current = PITCH_STATE[pitchLabel] ?? PITCH_STATE['-']
  }, [pitchLabel])

  /* Grow ticks only while actively receiving a note */
  useEffect(() => {
    if (!isPlaying || pitchLabel === '-') {
      setTicks([])
      return
    }
    const id = setInterval(() => {
      setTicks(prev => {
        const next = [...prev, { color: stateRef.current.bar }].slice(-MAX_TICKS)
        return next
      })
    }, TICK_MS)
    return () => clearInterval(id)
  }, [isPlaying, pitchLabel])

  const state     = PITCH_STATE[pitchLabel] ?? PITCH_STATE['-']
  const isPerfect = pitchLabel === 'Perfect'
  const pct       = Math.min((ticks.length / MAX_TICKS) * 100, 100)

  /* Quality label derived from tick quality */
  const perfectTicks = ticks.filter(t => t.color === '#2E7D32').length
  const holdLabel = ticks.length === 0
    ? 'Awaiting note…'
    : pct >= 100
      ? (perfectTicks / ticks.length > 0.75 ? '✓ Excellent hold' : '✓ Good control')
      : state.label

  return (
    <div className="flex flex-col h-full">

      {/* ── Header ──────────────────────────────── */}
      <div className="flex items-center justify-between mb-2">
        <span className="font-inter text-[10px] uppercase tracking-[0.12em] font-semibold text-forest/35">
          Note Hold
        </span>
        <AnimatePresence mode="wait">
          <motion.span
            key={holdLabel}
            initial={{ opacity: 0, x: 6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -6 }}
            transition={{ duration: 0.25 }}
            className="font-inter text-[11px] font-semibold"
            style={{ color: ticks.length === 0 ? 'rgba(30,77,61,0.3)' : state.bar }}
          >
            {holdLabel}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* ── Main body: ring + tick bar ─────────── */}
      <div className="flex-1 flex items-center gap-4">

        {/* Radial ring */}
        <HoldRing pct={pct} color={state.bar} isPerfect={isPerfect} />

        {/* Tick grid + label */}
        <div className="flex-1 flex flex-col gap-2 min-w-0">
          <TickGrid ticks={ticks} color={state.bar} />
          <div className="flex justify-between">
            <span className="font-inter text-[9px] text-forest/25 tabular-nums">0s</span>
            <span className="font-inter text-[9px] text-forest/25 tabular-nums">
              {((ticks.length * TICK_MS) / 1000).toFixed(1)}s
            </span>
            <span className="font-inter text-[9px] text-forest/25 tabular-nums">
              {((MAX_TICKS * TICK_MS) / 1000).toFixed(0)}s
            </span>
          </div>
        </div>

      </div>

    </div>
  )
}

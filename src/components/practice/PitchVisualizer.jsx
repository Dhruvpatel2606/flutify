import { useEffect } from 'react'
import { motion, useSpring, useTransform, AnimatePresence } from 'framer-motion'

/* ─────────────────────────────────────────────────────────────
   PITCH MAP
   Drives all visual + coaching outputs from a single source.
───────────────────────────────────────────────────────────── */
const PITCH_MAP = {
  'Perfect':        { cents:   0, color: '#2E7D32', coachLine: 'Perfect pitch — hold steady',         centsLabel: '± 0¢' },
  'Slightly Sharp': { cents:  22, color: '#C8A951', coachLine: 'Sharp by 22¢ — ease air pressure',    centsLabel: '+22¢' },
  'Too Sharp':      { cents:  46, color: '#C0724A', coachLine: 'Sharp by 46¢ — reduce pressure now',  centsLabel: '+46¢' },
  'Slightly Flat':  { cents: -22, color: '#C8A951', coachLine: 'Flat by 22¢ — increase air column',   centsLabel: '−22¢' },
  'Too Flat':       { cents: -46, color: '#C0724A', coachLine: 'Flat by 46¢ — push more air through', centsLabel: '−46¢' },
  '-':              { cents:   0, color: 'rgba(30,77,61,0.22)', coachLine: 'Begin playing to see pitch', centsLabel: '—' },
}

/* ── Tuner geometry helpers ─────────────────────────────── */
// We draw a semi-circle arc: left = −60°, center = 0°, right = +60°
// cents range: ±50 → degrees range: ±60
function centsToAngle(cents) {
  return (cents / 50) * 60  // degrees from center (up)
}

// Angle → x,y on SVG arc (cx=50, cy=60, r=42)
function angleToPt(deg, cx = 50, cy = 62, r = 40) {
  const rad = ((deg - 90) * Math.PI) / 180
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  }
}

/* ── Color interpolation by deviation ──────────────────── */
function colorByDeviation(cents) {
  const abs = Math.abs(cents)
  if (abs < 6)  return '#2E7D32'
  if (abs < 26) return '#C8A951'
  return '#C0724A'
}

/* ── Thin tick marks along the arc ─────────────────────── */
const TICK_CENTS = [-50, -25, 0, 25, 50]

/* ─────────────────────────────────────────────────────────────
   TUNER NEEDLE SVG
───────────────────────────────────────────────────────────── */
function TunerDial({ springAngle, isPerfect }) {
  /* needle tip coords driven by spring */
  const needleX = useTransform(springAngle, a => angleToPt(a).x)
  const needleY = useTransform(springAngle, a => angleToPt(a).y)
  const needleColor = useTransform(springAngle, a => colorByDeviation((a / 60) * 50))
  const arcPath = useTransform(springAngle, a => {
    const from = angleToPt(0, 50, 62, 40)
    const to   = angleToPt(a, 50, 62, 40)
    const large = Math.abs(a) > 180 ? 1 : 0
    const sweep = a > 0 ? 1 : 0
    if (Math.abs(a) < 0.5) return ''
    return `M ${from.x} ${from.y} A 40 40 0 ${large} ${sweep} ${to.x} ${to.y}`
  })

  return (
    <svg
      viewBox="0 0 100 68"
      className="w-full"
      style={{ overflow: 'visible' }}
      aria-hidden="true"
    >
      {/* ── Arc track ── */}
      <path
        d={[
          `M ${angleToPt(-60).x} ${angleToPt(-60).y}`,
          `A 40 40 0 0 1 ${angleToPt(60).x} ${angleToPt(60).y}`,
        ].join(' ')}
        fill="none"
        stroke="rgba(30,77,61,0.09)"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* ── Perfect-zone soft glow ── */}
      <AnimatePresence>
        {isPerfect && (
          <motion.circle
            cx={angleToPt(0).x}
            cy={angleToPt(0).y}
            r="6"
            fill="rgba(46,125,50,0.18)"
            filter="url(#glow)"
            initial={{ opacity: 0, r: 4 }}
            animate={{ opacity: [0.4, 0.85, 0.4], r: [6, 9, 6] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
      </AnimatePresence>

      {/* ── Tick marks ── */}
      {TICK_CENTS.map(t => {
        const angle = centsToAngle(t)
        const outerPt = angleToPt(angle, 50, 62, 43)
        const innerPt = angleToPt(angle, 50, 62, t === 0 ? 36 : 39)
        return (
          <line
            key={t}
            x1={outerPt.x} y1={outerPt.y}
            x2={innerPt.x} y2={innerPt.y}
            stroke={t === 0 ? 'rgba(200,169,81,0.45)' : 'rgba(30,77,61,0.14)'}
            strokeWidth={t === 0 ? 1.5 : 0.8}
            strokeLinecap="round"
          />
        )
      })}

      {/* ── Active arc fill from center to needle ── */}
      {/* drawn as a short separate arc segment */}
      <motion.path
        d={arcPath}
        fill="none"
        stroke={needleColor}
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity={0.55}
      />

      {/* ── Needle line ── */}
      <motion.line
        x1={50} y1={62}
        x2={needleX} y2={needleY}
        stroke={needleColor}
        strokeWidth="1.8"
        strokeLinecap="round"
        style={{ filter: isPerfect ? 'drop-shadow(0 0 3px rgba(46,125,50,0.6))' : 'none' }}
      />

      {/* ── Needle pivot dot ── */}
      <circle cx={50} cy={62} r="2.8" fill="rgba(30,77,61,0.18)" />
      <motion.circle cx={50} cy={62} r="1.6" fill={needleColor} />

      {/* ── Needle tip dot ── */}
      <motion.circle cx={needleX} cy={needleY} r="3" fill={needleColor} />
      {isPerfect && (
        <motion.circle
          cx={needleX} cy={needleY} r="5"
          fill="rgba(46,125,50,0)"
          stroke="rgba(46,125,50,0.35)"
          strokeWidth="1"
          animate={{ r: [4, 7, 4], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* ── SVG filter for glow ── */}
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
    </svg>
  )
}

/* ─────────────────────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────────────────────── */
export default function PitchVisualizer({ pitchLabel = '-' }) {
  const state     = PITCH_MAP[pitchLabel] ?? PITCH_MAP['-']
  const isPerfect = pitchLabel === 'Perfect'
  const isWaiting = pitchLabel === '-'

  /* Spring drives the angle with physical momentum */
  const springAngle = useSpring(0, { stiffness: 40, damping: 14, mass: 1.8 })

  useEffect(() => {
    springAngle.set(centsToAngle(state.cents))
  }, [state.cents, springAngle])

  const centsColor = useTransform(springAngle, a => colorByDeviation((a / 60) * 50))

  return (
    <div className="flex flex-col h-full">

      {/* ── Header row ─────────────────────────── */}
      <div className="flex items-center justify-between mb-1">
        <span className="font-inter text-[10px] uppercase tracking-[0.12em] font-semibold text-forest/35">
          Pitch Tuner
        </span>
        <AnimatePresence mode="wait">
          <motion.span
            key={pitchLabel}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.25 }}
            className="font-inter text-[11px] font-bold tabular-nums"
            style={{ color: centsColor }}
          >
            {state.centsLabel}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* ── Dial ──────────────────────────────── */}
      <div className="flex-1 flex items-end justify-center">
        <div className="w-full max-w-[160px]">
          <TunerDial springAngle={springAngle} isPerfect={isPerfect} />
        </div>
      </div>

      {/* ── Edge labels ──────────────────────── */}
      <div className="flex justify-between mt-0.5 px-1">
        <span className="font-inter text-[9px] font-medium text-forest/30 uppercase tracking-widest">Flat</span>
        <span className="font-inter text-[9px] font-medium text-bamboo/50 uppercase tracking-widest">Center</span>
        <span className="font-inter text-[9px] font-medium text-forest/30 uppercase tracking-widest">Sharp</span>
      </div>

      {/* ── Coaching line ─────────────────────── */}
      <AnimatePresence mode="wait">
        <motion.p
          key={pitchLabel}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: 'easeInOut' }}
          className="mt-2 font-inter text-[11px] text-center leading-snug"
          style={{ color: isWaiting ? 'rgba(30,77,61,0.3)' : state.color }}
        >
          {state.coachLine}
        </motion.p>
      </AnimatePresence>

    </div>
  )
}

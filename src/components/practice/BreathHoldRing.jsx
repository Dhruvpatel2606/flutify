import { motion, AnimatePresence } from 'framer-motion'
import { Wind, RotateCcw, CheckCircle2 } from 'lucide-react'

export default function BreathHoldRing({
  note = 'Sa',
  heldSeconds = 0,
  targetSeconds = 10,
  isHolding = false,
  tryAgainAlert = null,
}) {
  const pct = Math.min(100, Math.max(0, (heldSeconds / targetSeconds) * 100))
  const radius = 106
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - pct / 100)

  return (
    <div className="w-full h-full flex flex-col items-center justify-center px-6 relative select-none">
      {/* Non-blocking Try Again Popup */}
      <AnimatePresence>
        {tryAgainAlert && (
          <motion.div
            key={tryAgainAlert.id}
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            className="mb-5 flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-300 shadow-sm"
          >
            <RotateCcw className="w-4 h-4 text-amber-700 flex-shrink-0" />
            <div className="text-left">
              <p className="font-inter text-xs font-bold text-amber-900">
                Try Again — Band nahi karna hai!
              </p>
              <p className="font-inter text-[11px] text-amber-800/85">
                {tryAgainAlert.message}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Circular Breath Timer */}
      <div className="relative w-[244px] h-[244px] flex items-center justify-center">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 240 240">
          {/* Background track */}
          <circle
            cx="120"
            cy="120"
            r={radius}
            fill="none"
            stroke="rgba(30, 77, 61, 0.08)"
            strokeWidth="10"
          />
          {/* Progress arc */}
          <circle
            cx="120"
            cy="120"
            r={radius}
            fill="none"
            stroke={pct >= 100 ? '#2E7D32' : isHolding ? '#C8A951' : 'rgba(30,77,61,0.22)'}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 60ms linear, stroke 150ms ease' }}
          />
        </svg>

        {/* Center Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <div className="flex items-center gap-1.5 mb-1">
            <Wind className={`w-3.5 h-3.5 ${isHolding ? 'text-bamboo' : 'text-forest/40'}`} />
            <span className="font-inter text-[10px] font-semibold uppercase tracking-[0.14em] text-forest/50">
              Hold Steady
            </span>
          </div>

          <span
            className="font-display text-6xl font-bold text-forest leading-none"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            {note}
          </span>

          <div className="mt-2.5 flex items-baseline gap-1">
            <span className="font-inter text-2xl font-bold text-forest tabular-nums">
              {heldSeconds.toFixed(1)}s
            </span>
            <span className="font-inter text-xs font-medium text-forest/45">
              / {targetSeconds}s
            </span>
          </div>

          <span
            className={`mt-1.5 font-inter text-[11px] font-semibold ${
              pct >= 100 ? 'text-bamboo' : isHolding ? 'text-gold' : 'text-forest/40'
            }`}
          >
            {pct >= 100 ? (
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Complete!
              </span>
            ) : isHolding ? (
              'Keep blowing...'
            ) : (
              'Blow continuously'
            )}
          </span>
        </div>
      </div>
    </div>
  )
}

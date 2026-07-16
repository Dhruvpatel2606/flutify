import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, Activity, Gauge, Wind } from 'lucide-react'

/* ── Coaching tone map ────────────────────────────
   Natural language — never robotic.
────────────────────────────────────────────────── */
const COACHING = {
  positive: [
    'Excellent. Keep holding.',
    'Perfect. Move to the next note.',
    'Beautiful. Keep it steady.',
  ],
  warning: [
    'Almost there. Try that note once more.',
    "You're slightly sharp. Relax your airflow.",
    'Blow a little stronger.',
    'Good effort. One more time.',
  ],
  info: [
    "I'm listening...",
    'Play when ready.',
  ],
}

/* Pick a coaching phrase based on type + feedback msg */
function coachingLine(type, seed) {
  const pool = COACHING[type] ?? COACHING.info
  return pool[seed % pool.length]
}

/* ── Status indicator ─────────────────────────── */
function NoteStatus({ isCorrect, isWaiting }) {
  if (isWaiting) return (
    <div className="flex items-center gap-1.5">
      <div className="w-1.5 h-1.5 rounded-full bg-forest/20 animate-pulse" />
      <span className="font-inter text-[10px] text-forest/30">Listening</span>
    </div>
  )
  if (isCorrect) return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex items-center gap-1.5"
    >
      <div className="w-1.5 h-1.5 rounded-full bg-bamboo" />
      <span className="font-inter text-[10px] font-semibold text-bamboo">Correct</span>
    </motion.div>
  )
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex items-center gap-1.5"
    >
      <div className="w-1.5 h-1.5 rounded-full bg-gold" />
      <span className="font-inter text-[10px] font-medium text-gold">Try again</span>
    </motion.div>
  )
}

/* ── Gentle mic animation ─────────────────────── */
function MicPulse() {
  return (
    <div className="relative w-10 h-10 flex items-center justify-center">
      {/* Slow outer ring */}
      <motion.div
        animate={{ scale: [1, 1.5, 1], opacity: [0.12, 0, 0.12] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 rounded-full bg-bamboo"
      />
      {/* Medium ring */}
      <motion.div
        animate={{ scale: [1, 1.28, 1], opacity: [0.15, 0, 0.15] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
        className="absolute inset-0 rounded-full bg-bamboo"
      />
      {/* Core */}
      <div className="relative w-10 h-10 rounded-full bg-bamboo/10 border border-bamboo/20 flex items-center justify-center text-bamboo z-10">
        <Mic className="w-4 h-4" strokeWidth={2} />
      </div>
    </div>
  )
}

/* ── Mini indicator pill ──────────────────────── */
function AnalysisRow({ icon: Icon, label, value, isGood }) {
  const dot = isGood ? 'bg-bamboo' : 'bg-gold'
  return (
    <div className="flex items-center justify-between py-1.5">
      <div className="flex items-center gap-2">
        <Icon className="w-3.5 h-3.5 text-forest/30" strokeWidth={2} />
        <span className="font-inter text-[11px] text-forest/50">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <AnimatePresence mode="wait">
          <motion.span
            key={value}
            initial={{ opacity: 0, x: 5 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -5 }}
            transition={{ duration: 0.18 }}
            className="font-inter text-[11px] font-semibold text-forest/70"
          >
            {value}
          </motion.span>
        </AnimatePresence>
        <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dot}`} />
      </div>
    </div>
  )
}

/* ── Confidence micro-bar ─────────────────────── */
function ConfidenceBar({ value }) {
  return (
    <div className="flex items-center gap-2 py-1.5">
      <Gauge className="w-3.5 h-3.5 text-forest/30 flex-shrink-0" strokeWidth={2} />
      <span className="font-inter text-[11px] text-forest/50">Confidence</span>
      <div className="flex-1 h-1 bg-forest/6 rounded-full overflow-hidden">
        <motion.div
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="h-full rounded-full"
          style={{ background: value > 80 ? '#2E7D32' : '#C8A951' }}
        />
      </div>
      <span className="font-inter text-[10px] font-semibold text-forest/50 tabular-nums w-6 text-right">{value}%</span>
    </div>
  )
}

/* ── Main component ───────────────────────────── */
export default function LiveAIPanel({
  expectedNote,
  detectedNote,
  timing,
  confidence,
  breath,
  feedbackType,
}) {
  const [coachSeed, setCoachSeed] = useState(0)
  const [prevType, setPrevType] = useState(feedbackType)

  /* Increment seed when feedback type changes to cycle coaching lines */
  useEffect(() => {
    if (feedbackType !== prevType) {
      setCoachSeed(s => s + 1)
      setPrevType(feedbackType)
    }
  }, [feedbackType, prevType])

  const isCorrect = detectedNote === expectedNote && detectedNote !== '...'
  const isWaiting = detectedNote === '...'
  const coaching = coachingLine(feedbackType, coachSeed)

  return (
    <div className="w-full lg:w-72 flex-shrink-0 lg:border-l border-t lg:border-t-0 border-forest/7 bg-white/45 backdrop-blur-2xl flex flex-col shadow-[-8px_0_24px_rgba(30,77,61,0.025)] z-40">

      {/* ════════════════════════════════════════
          HEADER — Mic + status
      ════════════════════════════════════════ */}
      <div className="px-6 pt-6 pb-4 border-b border-forest/7 bg-ivory/60 flex items-center gap-3">
        <MicPulse />
        <div className="flex-1 min-w-0">
          <p className="font-inter text-[10px] uppercase tracking-[0.12em] text-forest/35 font-medium mb-0.5">
            AI Coach
          </p>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-bamboo animate-pulse flex-shrink-0" />
            <span className="font-inter text-sm font-semibold text-forest leading-none">
              Listening
            </span>
          </div>
        </div>
        {/* Live waveform — compact */}
        <div className="flex items-end gap-[2px] h-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <motion.div
              key={i}
              animate={{ height: ['20%', '100%', '30%', '80%', '20%'] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut', delay: i * 0.07 }}
              className="w-[3px] rounded-full bg-bamboo/25"
            />
          ))}
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto">

        {/* ════════════════════════════════════════
            LEVEL 1 — CURRENT NOTE
        ════════════════════════════════════════ */}
        <div className="px-6 py-4 border-b border-forest/7">
          <p className="font-inter text-[9px] uppercase tracking-[0.14em] text-forest/30 font-semibold mb-3">
            Current Note
          </p>

          <div className="flex items-stretch gap-3">
            {/* Expected */}
            <div className="flex-1 flex flex-col items-center justify-center py-4 rounded-xl bg-forest/3 border border-forest/7">
              <p className="font-inter text-[9px] uppercase tracking-[0.1em] text-forest/35 font-medium mb-1">Expected</p>
              <p
                className="text-[2rem] font-semibold text-forest leading-none"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                {expectedNote}
              </p>
            </div>

            {/* Status column */}
            <div className="flex flex-col items-center justify-center gap-2">
              <NoteStatus isCorrect={isCorrect} isWaiting={isWaiting} />
            </div>

            {/* Detected */}
            <motion.div
              key={detectedNote}
              initial={{ scale: 0.93, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              className={`flex-1 flex flex-col items-center justify-center py-4 rounded-xl border ${
                isCorrect
                  ? 'bg-bamboo/8 border-bamboo/18'
                  : isWaiting
                    ? 'bg-transparent border-dashed border-forest/12'
                    : 'bg-gold/6 border-gold/18'
              }`}
            >
              <p className={`font-inter text-[9px] uppercase tracking-[0.1em] font-medium mb-1 ${
                isCorrect ? 'text-bamboo/50' : isWaiting ? 'text-forest/25' : 'text-gold/60'
              }`}>Detected</p>
              <p
                className={`text-[2rem] font-semibold leading-none ${
                  isCorrect ? 'text-bamboo' : isWaiting ? 'text-forest/20' : 'text-gold'
                }`}
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                {detectedNote}
              </p>
            </motion.div>
          </div>
        </div>

        {/* ════════════════════════════════════════
            LEVEL 2 — LIVE COACHING
        ════════════════════════════════════════ */}
        <div className="px-6 py-4 border-b border-forest/7">
          <AnimatePresence mode="wait">
            <motion.div
              key={feedbackType + coachSeed}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className={`rounded-xl px-4 py-4 ${
                feedbackType === 'positive'
                  ? 'bg-bamboo/5 border border-bamboo/12'
                  : feedbackType === 'warning'
                    ? 'bg-gold/5 border border-gold/14'
                    : 'bg-forest/3 border border-forest/7'
              }`}
            >
              {/* Coach line — natural language */}
              <p
                className="font-inter text-sm font-medium leading-snug"
                style={{
                  color: feedbackType === 'positive'
                    ? '#1E4D3D'
                    : feedbackType === 'warning'
                      ? '#8B6914'
                      : 'rgba(30,77,61,0.55)',
                }}
              >
                {coaching}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ════════════════════════════════════════
            LEVEL 3 — LIVE ANALYSIS ROWS
        ════════════════════════════════════════ */}
        <div className="px-5 py-3 flex flex-col">
          <p className="font-inter text-[9px] uppercase tracking-[0.14em] text-forest/30 font-semibold mb-2">
            Live Analysis
          </p>
          <div className="flex flex-col divide-y divide-forest/5">
            <AnalysisRow
              icon={Activity}
              label="Timing"
              value={timing}
              isGood={timing === 'Excellent' || timing === 'Perfect'}
            />
            <ConfidenceBar value={confidence} />
            <AnalysisRow
              icon={Wind}
              label="Breath"
              value={breath}
              isGood={breath === 'Excellent' || breath === 'Stable'}
            />
          </div>
        </div>

      </div>
    </div>
  )
}

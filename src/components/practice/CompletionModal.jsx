import { motion, AnimatePresence } from 'framer-motion'
import { X, ArrowRight, RefreshCw, BarChart3, ChevronRight } from 'lucide-react'

const BREAKDOWN = [
  { label: 'Pitch',   value: 95, color: '#2E7D32' },
  { label: 'Timing',  value: 94, color: '#2E7D32' },
  { label: 'Breath',  value: 90, color: '#C8A951' },
  { label: 'Rhythm',  value: 93, color: '#2E7D32' },
]

function MiniRing({ value, color, label }) {
  const r = 22, stroke = 4
  const circ = 2 * Math.PI * r
  const offset = circ - (value / 100) * circ
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-14 h-14">
        <svg width="56" height="56" viewBox="0 0 56 56">
          <circle cx="28" cy="28" r={r} fill="none" stroke="rgba(30,77,61,0.08)" strokeWidth={stroke} />
          <circle
            cx="28" cy="28" r={r}
            fill="none" stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className="ring-progress"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-inter text-[11px] font-semibold text-[#1E4D3D]">{value}%</span>
        </div>
      </div>
      <p className="font-inter text-[10px] text-[#1E4D3D]/40">{label}</p>
    </div>
  )
}

export default function CompletionModal({ open, onClose, onPracticeAgain, onNextSong, onViewReport, title = "Practice Completed!", subtitle = "Session Summary" }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-[#1E4D3D]/40 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[480px] max-w-[calc(100vw-32px)]"
          >
            <div className="bg-[#FAF8F2] rounded-[28px] shadow-[0_32px_80px_rgba(30,77,61,0.22)] border border-[#1E4D3D]/8 overflow-hidden">

              {/* Header */}
              <div className="relative bg-[#1E4D3D] px-8 pt-8 pb-10 text-center overflow-hidden">
                {/* Dot texture */}
                <div className="absolute inset-0 dot-grid opacity-15 pointer-events-none" />
                {/* Glow */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 rounded-full bg-[#C8A951]/10 blur-[50px]" />

                <button
                  onClick={onClose}
                  id="modal-close"
                  className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
                >
                  <X className="w-4 h-4" />
                </button>

                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 14 }}
                  className="text-5xl mb-3"
                >
                  🎉
                </motion.div>

                <h2 className="font-display text-white text-[1.75rem] font-semibold mb-1"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", letterSpacing: '-0.02em' }}>
                  {title}
                </h2>
                <p className="font-inter text-white/50 text-sm">{subtitle}</p>

                {/* Big accuracy */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35, duration: 0.5 }}
                  className="mt-6 flex flex-col items-center"
                >
                  <span className="font-display font-semibold text-[#C8A951]"
                    style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '72px', lineHeight: 1 }}>
                    96%
                  </span>
                  <p className="font-inter text-white/40 text-xs mt-1 uppercase tracking-[0.1em]">Overall Accuracy</p>
                </motion.div>
              </div>

              {/* Body */}
              <div className="px-8 pt-6 pb-4 flex flex-col gap-6">

                {/* Breakdown rings */}
                <div className="flex items-center justify-around">
                  {BREAKDOWN.map(b => (
                    <motion.div
                      key={b.label}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.45 + BREAKDOWN.indexOf(b) * 0.07 }}
                    >
                      <MiniRing value={b.value} color={b.color} label={b.label} />
                    </motion.div>
                  ))}
                </div>

                {/* Highlights */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-[#2E7D32]/6 border border-[#2E7D32]/15">
                    <p className="font-inter text-[10px] text-[#2E7D32]/60 uppercase tracking-[0.08em] mb-1">Best Phrase</p>
                    <p className="font-inter text-sm font-semibold text-[#1E4D3D]">0:48 – 1:12</p>
                    <p className="font-inter text-[11px] text-[#1E4D3D]/40 mt-0.5">100% accuracy</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#C8A951]/8 border border-[#C8A951]/20">
                    <p className="font-inter text-[10px] text-[#C8A951] uppercase tracking-[0.08em] mb-1">Needs Practice</p>
                    <p className="font-inter text-sm font-semibold text-[#1E4D3D]">Ending Phrase</p>
                    <p className="font-inter text-[11px] text-[#1E4D3D]/40 mt-0.5">Dha Ni Sa blend</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2.5 pb-2">
                  <div className="grid grid-cols-2 gap-2.5">
                    <motion.button
                      whileHover={{ scale: 1.01, y: -1 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={onPracticeAgain}
                      id="modal-practice-again"
                      className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#1E4D3D] text-white font-inter text-sm font-medium shadow-[0_4px_16px_rgba(30,77,61,0.2)] hover:shadow-[0_8px_24px_rgba(30,77,61,0.3)] transition-shadow"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Practice Again
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.01, y: -1 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={onNextSong}
                      id="modal-next-song"
                      className="flex items-center justify-center gap-2 py-3 rounded-2xl border border-[#1E4D3D]/15 text-[#1E4D3D] font-inter text-sm font-medium hover:bg-[#1E4D3D]/4 transition-colors"
                    >
                      Next Song
                      <ChevronRight className="w-3.5 h-3.5" />
                    </motion.button>
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.99 }}
                    onClick={onViewReport}
                    id="modal-ai-report"
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#C8A951]/12 border border-[#C8A951]/25 text-[#1E4D3D] font-inter text-sm font-medium hover:bg-[#C8A951]/18 transition-colors"
                  >
                    <BarChart3 className="w-3.5 h-3.5 text-[#C8A951]" />
                    View AI Report
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

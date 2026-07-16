import { motion, AnimatePresence } from 'framer-motion'
import { X, RefreshCw, BarChart3, ChevronRight, Lightbulb } from 'lucide-react'
import { Button } from '../ui/Button'


const SCORES = [
  { label: 'Pitch',   value: 96, color: '#2E7D32' },
  { label: 'Timing',  value: 94, color: '#2E7D32' },
  { label: 'Breath',  value: 88, color: '#C8A951' },
]

export default function CompletionModal({ open, onClose, onPracticeAgain, onNextSong, onViewReport, title = "Session Complete", subtitle = "AI Analysis" }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-[#0C1F18]/50 backdrop-blur-[6px] z-50"
            onClick={onClose}
          />

          {/* Modal wrapper */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="w-full max-w-[480px] pointer-events-auto rounded-2xl bg-ivory shadow-[0_24px_64px_rgba(12,31,24,0.22)] border border-forest/8 overflow-hidden">

              {/* ── Header ─────────────────────── */}
              <div className="relative bg-forest px-7 pt-7 pb-7 overflow-hidden">
                <div className="absolute inset-0 dot-grid opacity-[0.12] pointer-events-none" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-56 h-28 rounded-full bg-gold/8 blur-[48px]" />

                <button
                  onClick={onClose}
                  id="modal-close"
                  className="absolute top-4 right-4 w-7 h-7 flex items-center justify-center rounded-full bg-white/8 hover:bg-white/16 transition-colors text-white/70 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>

                {/* Overall score — composed, not giant */}
                <div className="flex items-start justify-between relative z-10">
                  <div>
                    <p className="font-inter text-2xs uppercase tracking-[0.12em] font-semibold text-white/40 mb-2">
                      {subtitle}
                    </p>
                    <h2 className="font-inter text-xl font-semibold text-white leading-snug mb-1">
                      {title}
                    </h2>
                    <p className="font-inter text-sm text-white/50">Middle Octave · Sargam</p>
                  </div>

                  {/* Score badge — balanced, not dominant */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.25, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="flex-shrink-0 flex flex-col items-center justify-center w-16 h-16 rounded-2xl bg-white/8 border border-white/10"
                  >
                    <span className="font-inter text-xl font-bold text-gold leading-none tabular-nums">96%</span>
                    <span className="font-inter text-3xs text-white/40 uppercase tracking-wide mt-1">Score</span>
                  </motion.div>
                </div>

                {/* Score bars */}
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.45 }}
                  className="mt-5 space-y-2.5 relative z-10"
                >
                  {SCORES.map(s => (
                    <div key={s.label} className="flex items-center gap-3">
                      <span className="font-inter text-xs-plus text-white/40 w-10 flex-shrink-0">{s.label}</span>
                      <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${s.value}%` }}
                          transition={{ delay: 0.45, duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
                          className="h-full rounded-full"
                          style={{ background: s.color }}
                        />
                      </div>
                      <span className="font-inter text-xs-plus font-semibold text-white/70 w-7 text-right tabular-nums">{s.value}</span>
                    </div>
                  ))}
                </motion.div>
              </div>

              {/* ── Body ───────────────────────── */}
              <div className="px-7 py-5 flex flex-col gap-4">

                {/* Session stats — inline row, restrained size */}
                <div className="grid grid-cols-3 divide-x divide-forest/6">
                  {[
                    { label: 'Correct',  value: '42',  sub: 'notes' },
                    { label: 'Incorrect', value: '2',   sub: 'notes' },
                    { label: 'Duration',  value: '4:12', sub: 'min' },
                  ].map(({ label, value, sub }) => (
                    <div key={label} className="flex flex-col items-center py-3 gap-0.5">
                      <span className="font-inter text-2xs text-forest/40 uppercase tracking-widest">{label}</span>
                      <span className="font-inter text-base font-semibold text-forest tabular-nums">{value}</span>
                      <span className="font-inter text-2xs text-forest/30">{sub}</span>
                    </div>
                  ))}
                </div>

                {/* Highlights */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 rounded-xl bg-bamboo/5 border border-bamboo/10">
                    <p className="font-inter text-3xs text-bamboo/60 uppercase tracking-[0.1em] font-semibold mb-1">Best note</p>
                    <p className="font-inter text-sm font-semibold text-forest">Pa</p>
                    <p className="font-inter text-2xs text-forest/40 mt-0.5">100% accuracy</p>
                  </div>
                  <div className="p-3 rounded-xl bg-orange-500/4 border border-orange-500/10">
                    <p className="font-inter text-3xs text-orange-500/60 uppercase tracking-[0.1em] font-semibold mb-1">Needs work</p>
                    <p className="font-inter text-sm font-semibold text-forest">Ni</p>
                    <p className="font-inter text-2xs text-forest/40 mt-0.5">Slightly flat</p>
                  </div>
                </div>

                {/* AI insight */}
                <div className="flex gap-3 p-3 rounded-xl bg-forest/3 border border-forest/6">
                  <Lightbulb className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-inter text-3xs text-forest/40 uppercase tracking-[0.1em] font-semibold mb-1">AI Suggestion</p>
                    <p className="font-inter text-xs text-forest/75 leading-relaxed">
                      Focus on <span className="font-semibold text-forest">Ga–Ma transitions</span>. Keep fingers flat on the holes for cleaner pitch.
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 pt-1">
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      onClick={onPracticeAgain}
                      id="modal-practice-again"
                      variant="primary"
                    >
                      <RefreshCw className="w-3.5 h-3.5 mr-1" />
                      Practice Again
                    </Button>
                    <Button
                      onClick={onNextSong}
                      id="modal-next-song"
                      variant="outline"
                    >
                      Next Exercise
                      <ChevronRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </div>
                  <Button
                    onClick={onViewReport}
                    id="modal-ai-report"
                    variant="ghost"
                    className="w-full"
                  >
                    <BarChart3 className="w-3.5 h-3.5 mr-1" />
                    Return to Studio
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

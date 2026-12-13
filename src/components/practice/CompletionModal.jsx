import { motion, AnimatePresence } from 'framer-motion'
import { X, RefreshCw, BarChart3, ChevronRight, Sparkles, CheckCircle2, AlertCircle, Wind } from 'lucide-react'
import { Button } from '../ui/Button'

function barColor(value) {
  if (value >= 85) return '#2E7D32'
  if (value >= 65) return '#C8A951'
  return '#C0724A'
}

export default function CompletionModal({
  open,
  onClose,
  onPracticeAgain,
  onNextSong,
  onViewReport,
  title = 'Session Complete',
  subtitle = 'AI Performance Report',
  category = 'Bansuri Practice',
  report = null,
}) {
  const overallScore = report?.overallScore ?? 96
  const scores = [
    { label: 'Pitch', value: report?.pitchScore ?? 96 },
    { label: 'Timing', value: report?.timingScore ?? 94 },
    { label: 'Breath', value: report?.breathScore ?? 88 },
  ]

  const breakdown = report?.breakdown ?? []
  const perfectNotes = report?.perfectNotes ?? []
  const needsWorkNotes = report?.needsWorkNotes ?? []
  const suggestions = report?.suggestions ?? [
    'Keep fingers flat on the holes for cleaner swara transitions.',
  ]

  const breath = report?.breathSummary
  const totalBreathSec = breath
    ? Math.max(0.1, breath.inTuneSec + breath.offPitchSec + breath.wrongNoteSec)
    : 1
  const inTunePct = breath ? Math.round((breath.inTuneSec / totalBreathSec) * 100) : 0
  const offPitchPct = breath ? Math.round((breath.offPitchSec / totalBreathSec) * 100) : 0
  const wrongNotePct = breath ? Math.max(0, 100 - inTunePct - offPitchPct) : 0

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 bg-[#0C1F18]/55 z-50"
            onClick={onClose}
          />

          {/* Modal wrapper */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 6 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 pointer-events-none"
          >
            <div className="w-full max-w-[920px] max-h-[92vh] overflow-y-auto pointer-events-auto rounded-2xl bg-ivory shadow-[0_24px_64px_rgba(12,31,24,0.28)] border border-forest/10">

              {/* ── Compact Header ─────────────────────── */}
              <div className="relative bg-forest px-6 py-5 overflow-hidden">
                <div className="absolute inset-0 dot-grid opacity-[0.1] pointer-events-none" />

                <button
                  onClick={onClose}
                  id="modal-close"
                  aria-label="Close report"
                  className="absolute top-4 right-4 w-7 h-7 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white/75 hover:text-white z-20"
                >
                  <X className="w-3.5 h-3.5" />
                </button>

                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pr-8">
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 flex flex-col items-center justify-center w-16 h-16 rounded-2xl bg-white/10 border border-white/15">
                      <span className="font-inter text-xl font-bold text-gold leading-none tabular-nums">
                        {overallScore}%
                      </span>
                      <span className="font-inter text-[10px] text-white/55 uppercase tracking-wide mt-1">
                        Overall
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <Sparkles className="w-3.5 h-3.5 text-gold" />
                        <p className="font-inter text-2xs uppercase tracking-[0.12em] font-semibold text-gold">
                          {subtitle}
                        </p>
                      </div>
                      <h2 className="font-inter text-lg sm:text-xl font-semibold text-white leading-snug">
                        {title}
                      </h2>
                      <p className="font-inter text-xs text-white/55 mt-0.5">
                        {String(category).replace(/_/g, ' ')} · {breakdown.length} Note(s) Analyzed
                      </p>
                    </div>
                  </div>

                  {/* Horizontal Score Bars */}
                  <div className="grid grid-cols-3 gap-4 lg:w-[380px]">
                    {scores.map((s) => (
                      <div key={s.label} className="bg-white/6 rounded-xl px-3 py-2 border border-white/10">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-inter text-[11px] text-white/65">{s.label}</span>
                          <span className="font-inter text-xs font-bold text-white tabular-nums">{s.value}%</span>
                        </div>
                        <div className="h-1.5 bg-white/12 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${s.value}%`, background: barColor(s.value) }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* ── Two-Column Side-by-Side Body ───────────────────────── */}
              <div className="px-6 py-5 flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">

                  {/* ── LEFT COLUMN: Stats, Note Breakdown, Perfect vs Needs Work ── */}
                  <div className="flex flex-col gap-3.5">
                    {/* Session stats */}
                    <div className="grid grid-cols-3 divide-x divide-forest/8 rounded-xl bg-white border border-forest/8">
                      {[
                        { label: 'In Tune', value: report?.correctCount ?? 0, sub: 'notes' },
                        { label: 'Corrections', value: report?.incorrectCount ?? 0, sub: 'off-pitch' },
                        { label: 'Duration', value: report?.duration ?? '0:00', sub: 'min' },
                      ].map(({ label, value, sub }) => (
                        <div key={label} className="flex flex-col items-center py-2.5 gap-0.5">
                          <span className="font-inter text-[10px] text-forest/45 uppercase tracking-widest">
                            {label}
                          </span>
                          <span className="font-inter text-base font-bold text-forest tabular-nums">
                            {value}
                          </span>
                          <span className="font-inter text-[10px] text-forest/35">{sub}</span>
                        </div>
                      ))}
                    </div>

                    {/* Note-by-Note Breakdown */}
                    {breakdown.length > 0 && (
                      <div className="p-3.5 rounded-xl bg-white border border-forest/8">
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-inter text-2xs font-semibold uppercase tracking-[0.1em] text-forest/55">
                            Note-by-Note Breakdown
                          </p>
                          <span className="font-inter text-2xs font-medium text-forest/50">
                            {perfectNotes.length}/{breakdown.length} Clean
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {breakdown.map((item) => {
                            const isPerfect = item.status === 'perfect'
                            return (
                              <div
                                key={`${item.index}-${item.note}`}
                                title={`${item.note}: ${item.detail}`}
                                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium ${
                                  isPerfect
                                    ? 'bg-bamboo/8 border-bamboo/20 text-forest'
                                    : 'bg-amber-50 border-amber-200 text-amber-900'
                                }`}
                              >
                                {isPerfect ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-bamboo flex-shrink-0" />
                                ) : (
                                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                                )}
                                <span className="font-semibold">{item.note}</span>
                                {!isPerfect && (
                                  <span className="text-[10px] text-amber-700/85">
                                    · {item.detail}
                                  </span>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    {/* Perfect vs Needs Work Highlights */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="p-3 rounded-xl bg-bamboo/6 border border-bamboo/15">
                        <p className="font-inter text-[10px] text-bamboo uppercase tracking-[0.1em] font-semibold mb-1">
                          Perfect Swaras ({perfectNotes.length})
                        </p>
                        <p className="font-inter text-sm font-semibold text-forest">
                          {perfectNotes.length > 0
                            ? [...new Set(perfectNotes.map((n) => n.note))].join(', ')
                            : 'Keep practicing!'}
                        </p>
                        <p className="font-inter text-[11px] text-forest/55 mt-0.5">
                          {report?.bestNote ? `Best: ${report.bestNote.note}` : 'Clean pitch & hold'}
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-amber-50/85 border border-amber-200/80">
                        <p className="font-inter text-[10px] text-amber-700 uppercase tracking-[0.1em] font-semibold mb-1">
                          Needs Work ({needsWorkNotes.length})
                        </p>
                        <p className="font-inter text-sm font-semibold text-forest">
                          {needsWorkNotes.length > 0
                            ? [...new Set(needsWorkNotes.map((n) => n.note))].join(', ')
                            : 'All In Tune!'}
                        </p>
                        <p className="font-inter text-[11px] text-forest/60 mt-0.5">
                          {report?.weakestNote
                            ? `${report.weakestNote.note}: ${report.weakestNote.detail}`
                            : 'Great tone consistency'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* ── RIGHT COLUMN: Creative Breath Control Breakdown + AI Guru ── */}
                  <div className="flex flex-col gap-3.5">
                    {breath && (
                      <div className="p-4 rounded-xl bg-white border border-forest/10 shadow-sm space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-lg bg-bamboo/10 flex items-center justify-center">
                              <Wind className="w-3.5 h-3.5 text-bamboo" />
                            </div>
                            <p className="font-inter text-2xs font-bold uppercase tracking-[0.1em] text-forest">
                              Breath Control Breakdown
                            </p>
                          </div>
                          <span className="font-inter text-[11px] font-semibold px-2 py-0.5 rounded-full bg-forest/6 text-forest/70">
                            {breath.attempts.length} Attempt(s)
                          </span>
                        </div>

                        {/* Visual Proportional Bar */}
                        <div>
                          <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-forest/6">
                            {inTunePct > 0 && (
                              <div className="bg-bamboo h-full" style={{ width: `${inTunePct}%` }} title={`Pitch Sahi: ${breath.inTuneSec}s`} />
                            )}
                            {offPitchPct > 0 && (
                              <div className="bg-gold h-full" style={{ width: `${offPitchPct}%` }} title={`Pitch Kharab: ${breath.offPitchSec}s`} />
                            )}
                            {wrongNotePct > 0 && (
                              <div className="bg-[#C0724A] h-full" style={{ width: `${wrongNotePct}%` }} title={`Dusra Surr: ${breath.wrongNoteSec}s`} />
                            )}
                          </div>
                        </div>

                        {/* 3 Clear Time Cards */}
                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div className="rounded-xl bg-bamboo/8 border border-bamboo/20 py-2 px-2">
                            <p className="font-inter text-[10px] text-bamboo uppercase font-bold">Pitch Sahi</p>
                            <p className="font-inter text-base font-bold text-forest tabular-nums">{breath.inTuneSec}s</p>
                            <p className="font-inter text-[10px] text-forest/45">{inTunePct}%</p>
                          </div>
                          <div className="rounded-xl bg-amber-50 border border-amber-200 py-2 px-2">
                            <p className="font-inter text-[10px] text-amber-700 uppercase font-bold">Pitch Kharab</p>
                            <p className="font-inter text-base font-bold text-forest tabular-nums">{breath.offPitchSec}s</p>
                            <p className="font-inter text-[10px] text-forest/45">{offPitchPct}%</p>
                          </div>
                          <div className="rounded-xl bg-red-50 border border-red-200 py-2 px-2">
                            <p className="font-inter text-[10px] text-red-700 uppercase font-bold">Dusra Surr</p>
                            <p className="font-inter text-base font-bold text-forest tabular-nums">{breath.wrongNoteSec}s</p>
                            <p className="font-inter text-[10px] text-forest/45">{wrongNotePct}%</p>
                          </div>
                        </div>

                        {/* Attempt Timeline */}
                        {breath.attempts.length > 0 && (
                          <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
                            {breath.attempts.map((a) => (
                              <div
                                key={a.attempt}
                                className={`flex items-center justify-between text-xs px-3 py-1.5 rounded-lg border ${
                                  a.completed
                                    ? 'bg-bamboo/8 border-bamboo/25 text-forest'
                                    : 'bg-amber-50/80 border-amber-200 text-amber-950'
                                }`}
                              >
                                <span className="font-medium flex items-center gap-1.5">
                                  {a.completed ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-bamboo flex-shrink-0" />
                                  ) : (
                                    <AlertCircle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                                  )}
                                  Try {a.attempt} ({a.note}): {a.reason}
                                </span>
                                <span className="font-bold tabular-nums">{a.stoppedAtSec}s</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* AI Guru Coaching Suggestions */}
                    <div className="p-4 rounded-xl bg-forest/4 border border-forest/10">
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="w-4 h-4 text-gold flex-shrink-0" />
                        <p className="font-inter text-2xs text-forest/70 uppercase tracking-[0.1em] font-bold">
                          AI Guru — What To Improve Next
                        </p>
                      </div>
                      <ul className="space-y-1.5">
                        {suggestions.map((tip, idx) => (
                          <li key={idx} className="font-inter text-xs text-forest/85 leading-relaxed flex gap-2">
                            <span className="text-gold font-bold">•</span>
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                </div>

                {/* ── Bottom Actions (Same clean layout as Image 3) ── */}
                <div className="flex flex-col gap-2 pt-1 border-t border-forest/8">
                  <div className="grid grid-cols-2 gap-2.5 pt-2">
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

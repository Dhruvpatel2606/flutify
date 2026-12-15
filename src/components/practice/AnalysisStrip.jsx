import { memo } from 'react'
import { Check, X, AlertTriangle, Clock } from 'lucide-react'
import PitchVisualizer from './PitchVisualizer'
import PitchStabilityTrail from './PitchStabilityTrail'
import LongNoteBar from './LongNoteBar'

function GroupBreakdownView({
  group = [],
  subNoteIdx = 0,
  subNoteDetails = [],
  activeSubWrong = false,
  lastGroupFeedback = null,
}) {
  return (
    <div className="flex h-full min-w-[700px] xl:min-w-0">
      {/* Left/Center: Live Per-Swara Breakdown */}
      <div className="flex-[2] px-6 py-3 flex flex-col justify-between min-w-0">
        <div className="flex items-center justify-between">
          <span className="font-inter text-[10px] font-bold uppercase tracking-[0.14em] text-forest/45">
            Word Accuracy Breakdown ({group.length} Swaras)
          </span>
          <div className="flex items-center gap-3 font-inter text-[10px] text-forest/55">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#2E7D32]" /> Sahi
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#DC2626]" /> Galat / Off-Pitch
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#B58E2B]" /> Active
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1">
          {group.map((swara, idx) => {
            const detail = subNoteDetails[idx]
            const isCurrent = idx === subNoteIdx
            const isWrong = detail?.status === 'wrong' || (isCurrent && activeSubWrong)
            const isCorrect = !isWrong && detail?.status === 'correct'

            const cardClass = isWrong
              ? 'bg-red-50/90 border-red-300 text-red-700'
              : isCorrect
                ? 'bg-emerald-50/80 border-emerald-300 text-emerald-800'
                : isCurrent
                  ? 'bg-amber-50/90 border-gold/60 text-forest shadow-sm'
                  : 'bg-white/70 border-forest/10 text-forest/50'

            const statusText = isWrong
              ? detail?.reason || 'Off pitch / Wrong'
              : isCorrect
                ? detail?.reason || 'In Tune'
                : isCurrent
                  ? 'Play now...'
                  : 'Waiting'

            return (
              <div
                key={`${swara}-${idx}`}
                className={`flex-1 min-w-[96px] max-w-[160px] rounded-2xl border px-3 py-2.5 flex flex-col justify-between transition-colors duration-150 ${cardClass}`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="font-display text-2xl font-bold leading-none"
                    style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                  >
                    {swara}
                  </span>
                  {isWrong ? (
                    <X className="w-3.5 h-3.5 text-red-600 flex-shrink-0" />
                  ) : isCorrect ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
                  ) : isCurrent ? (
                    <span className="w-2 h-2 rounded-full bg-gold animate-pulse flex-shrink-0" />
                  ) : (
                    <Clock className="w-3 h-3 text-forest/30 flex-shrink-0" />
                  )}
                </div>
                <span className="font-inter text-[10px] font-semibold mt-1.5 truncate">
                  {statusText}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Hairline divider */}
      <div className="w-px self-stretch my-3 bg-forest/7 flex-shrink-0" />

      {/* Right: Last Missed / Pitch Issue Summary */}
      <div className="flex-1 px-6 py-3 flex flex-col justify-between min-w-[230px]">
        <span className="font-inter text-[10px] font-bold uppercase tracking-[0.14em] text-forest/45">
          Last Attempt Feedback
        </span>

        {lastGroupFeedback && lastGroupFeedback.issues?.length > 0 ? (
          <div className="rounded-2xl bg-red-50/70 border border-red-200/80 px-3.5 py-2.5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-red-700">
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="font-inter text-[11px] font-semibold truncate">
                {lastGroupFeedback.groupLabel}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {lastGroupFeedback.issues.map((item, i) => (
                <span
                  key={`${item.swara}-${i}`}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-red-200 font-inter text-[10px] font-semibold text-red-700"
                >
                  <span>{item.swara}:</span>
                  <span className="font-medium text-red-600">{item.reason}</span>
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-white/70 border border-forest/8 px-3.5 py-3">
            <p className="font-inter text-xs font-medium text-forest/70">
              {lastGroupFeedback?.clean
                ? `✅ "${lastGroupFeedback.groupLabel}" clean!`
                : 'Play each swara in order to see accuracy.'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * AnalysisStrip
 *
 * Adapts to the active practice mode:
 * - Multi-note (Fast Sargams / Alankars): Per-swara accuracy breakdown + missed/off-pitch summary
 * - Breath hold mode: Pitch Tuner + Pitch Trail (no duplicate Note Hold bar)
 * - Standard single-note mode: Pitch Tuner → Trail → Note Hold
 */
function AnalysisStrip({
  pitch = '-',
  isPlaying = true,
  isCombined = false,
  isBreathMode = false,
  currentGroup = [],
  subNoteIdx = 0,
  subNoteDetails = [],
  activeSubWrong = false,
  lastGroupFeedback = null,
}) {
  return (
    <div
      className="flex-shrink-0 border-t border-forest/8 bg-ivory/95 overflow-x-auto no-scrollbar"
      style={{ height: 168 }}
    >
      {isCombined ? (
        <GroupBreakdownView
          group={currentGroup}
          subNoteIdx={subNoteIdx}
          subNoteDetails={subNoteDetails}
          activeSubWrong={activeSubWrong}
          lastGroupFeedback={lastGroupFeedback}
        />
      ) : (
        <div className="flex h-full min-w-[700px] xl:min-w-0">
          {/* ── Col 1: Pitch Tuner ─────────────────────────────── */}
          <div className="flex-1 px-6 py-3 flex flex-col min-w-0">
            <PitchVisualizer pitchLabel={pitch} />
          </div>

          {/* Hairline divider */}
          <div className="w-px self-stretch my-3 bg-forest/7 flex-shrink-0" />

          {/* ── Col 2: Pitch Stability Trail ───────────────────── */}
          <div className="flex-1 px-6 py-3 flex flex-col min-w-0">
            <PitchStabilityTrail pitchLabel={pitch} />
          </div>

          {!isBreathMode && (
            <>
              {/* Hairline divider */}
              <div className="w-px self-stretch my-3 bg-forest/7 flex-shrink-0" />

              {/* ── Col 3: Note Hold ───────────────────────────────── */}
              <div className="flex-1 px-6 py-3 flex flex-col min-w-0">
                <LongNoteBar pitchLabel={pitch} isPlaying={isPlaying} />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default memo(AnalysisStrip)

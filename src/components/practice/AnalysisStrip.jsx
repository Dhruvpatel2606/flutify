import { memo } from 'react'
import PitchVisualizer from './PitchVisualizer'
import PitchStabilityTrail from './PitchStabilityTrail'
import LongNoteBar from './LongNoteBar'

/**
 * AnalysisStrip
 *
 * One continuous premium dashboard surface beneath the notation area.
 * Three balanced columns separated by hairline dividers — no boxes,
 * no disconnected widgets. Everything reads as a single system.
 *
 * Visual hierarchy: Pitch Tuner → Trail → Note Hold (left to right)
 */
function AnalysisStrip({ pitch = '-', isPlaying = true }) {
  return (
    <div
      className="flex-shrink-0 border-t border-forest/8 bg-ivory/95 overflow-x-auto no-scrollbar"
      style={{ height: 168 }}
    >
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

        {/* Hairline divider */}
        <div className="w-px self-stretch my-3 bg-forest/7 flex-shrink-0" />

        {/* ── Col 3: Note Hold ───────────────────────────────── */}
        <div className="flex-1 px-6 py-3 flex flex-col min-w-0">
          <LongNoteBar pitchLabel={pitch} isPlaying={isPlaying} />
        </div>

      </div>
    </div>
  )
}

export default memo(AnalysisStrip)

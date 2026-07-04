import { motion } from 'framer-motion'
import { Play, Activity, Clock, Target, Repeat, ArrowRight, Info, History } from 'lucide-react'

const HISTORY = [
  { label: 'Last session accuracy', value: '98%', color: '#2E7D32' },
  { label: 'Last practiced',        value: 'Today' },
  { label: 'Current streak',        value: '5 Days', color: '#C8A951' },
]

export default function AlankarInfoPanel({ onStartPractice, onComplete }) {
  return (
    <aside className="w-[300px] flex-shrink-0 flex flex-col h-full overflow-y-auto border-r border-[#1E4D3D]/8 bg-[#FAF8F2]"
      style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(200,169,81,0.2) transparent' }}>
      <div className="p-5 flex flex-col gap-6">

        {/* Header Block */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="px-2.5 py-1 rounded-full bg-[#1E4D3D]/6 font-inter text-[10px] font-semibold text-[#1E4D3D]/60 uppercase tracking-[0.1em]">
              Alankar Mastery
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#C8A951]/10 font-inter text-[10px] font-semibold text-[#C8A951] uppercase tracking-[0.1em]">
              Level 1
            </span>
          </div>
          
          <h2 className="font-display text-[#1E4D3D] text-[1.75rem] font-semibold leading-tight mb-2"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", letterSpacing: '-0.02em' }}>
            Basic 3-Note Ascending
          </h2>
          <p className="font-inter text-[#1E4D3D]/60 text-xs leading-relaxed">
            Practice transitioning smoothly between three consecutive notes. Focus on breath stability and clean fingering.
          </p>
        </div>

        {/* Pattern Display */}
        <div className="p-4 rounded-[18px] bg-[#F5F2EA]/80 border border-[#1E4D3D]/8">
          <div className="flex items-center justify-between mb-2">
            <span className="font-inter text-[10px] font-semibold text-[#1E4D3D]/40 uppercase tracking-[0.08em]">
              Pattern
            </span>
            <Info className="w-3.5 h-3.5 text-[#1E4D3D]/30" />
          </div>
          <div className="font-inter text-sm font-medium text-[#1E4D3D] leading-relaxed tracking-wide">
            Sa Re Ga <br />
            Re Ga Ma <br />
            Ga Ma Pa <br />
            Ma Pa Dha <br />
            Pa Dha Ni <br />
            Dha Ni Sa'
          </div>
        </div>

        {/* Meta Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-2xl bg-white border border-[#1E4D3D]/5 flex flex-col gap-1 shadow-sm">
            <div className="flex items-center gap-1.5 text-[#1E4D3D]/40 mb-0.5">
              <Clock className="w-3.5 h-3.5" />
              <span className="font-inter text-[10px] uppercase tracking-[0.05em]">Target</span>
            </div>
            <span className="font-inter font-semibold text-[#1E4D3D]">5 Min</span>
          </div>
          <div className="p-3 rounded-2xl bg-white border border-[#1E4D3D]/5 flex flex-col gap-1 shadow-sm">
            <div className="flex items-center gap-1.5 text-[#1E4D3D]/40 mb-0.5">
              <Target className="w-3.5 h-3.5" />
              <span className="font-inter text-[10px] uppercase tracking-[0.05em]">Goal BPM</span>
            </div>
            <span className="font-inter font-semibold text-[#1E4D3D]">60-80</span>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col gap-2.5">
          <motion.button
            whileHover={{ scale: 1.01, y: -1 }}
            whileTap={{ scale: 0.99 }}
            onClick={onStartPractice}
            id="alankar-panel-start"
            className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-[18px] bg-[#1E4D3D] text-white font-inter text-sm font-medium shadow-[0_4px_16px_rgba(30,77,61,0.25)] hover:shadow-[0_8px_24px_rgba(30,77,61,0.35)] transition-all duration-200"
          >
            <Play className="w-4 h-4" fill="white" />
            Start Practice
          </motion.button>
        </div>

        <div className="divider" />

        {/* Practice History */}
        <div>
          <div className="flex items-center gap-1.5 mb-4">
            <History className="w-3.5 h-3.5 text-[#1E4D3D]/40" />
            <span className="font-inter text-[11px] font-semibold text-[#1E4D3D]/50 uppercase tracking-[0.1em]">
              Your Progress
            </span>
          </div>
          <div className="flex flex-col gap-3">
            {HISTORY.map(h => (
              <div key={h.label} className="flex items-center justify-between">
                <span className="font-inter text-xs text-[#1E4D3D]/50">{h.label}</span>
                <span className="font-inter text-xs font-semibold" style={{ color: h.color || '#1E4D3D' }}>
                  {h.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="divider" />

        {/* Next Level Preview */}
        <button className="flex items-center justify-between w-full p-4 rounded-[18px] bg-[#1E4D3D]/4 hover:bg-[#1E4D3D]/8 transition-colors group text-left">
          <div>
            <span className="font-inter text-[10px] font-semibold text-[#1E4D3D]/40 uppercase tracking-[0.1em] block mb-1">
              Up Next
            </span>
            <span className="font-inter text-xs font-medium text-[#1E4D3D]">
              Level 2: 4-Note Leaps
            </span>
          </div>
          <ArrowRight className="w-4 h-4 text-[#1E4D3D]/30 group-hover:text-[#1E4D3D]/70 transition-colors transform group-hover:translate-x-0.5" />
        </button>

        {/* Demo trigger */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={onComplete}
          className="mt-2 w-full py-2 rounded-xl border border-dashed border-[#C8A951]/40 text-[#C8A951] font-inter text-[11px] hover:bg-[#C8A951]/5 transition-colors"
        >
          Demo: Show Completion
        </motion.button>

      </div>
    </aside>
  )
}

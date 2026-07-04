import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic2, Info, Check, AlertCircle } from 'lucide-react'

/* Circular gauge for accuracy */
function AccuracyGauge({ value = 98 }) {
  const r = 32, stroke = 5
  const circ = 2 * Math.PI * r
  const offset = circ - (value / 100) * circ
  return (
    <div className="relative flex items-center justify-center w-20 h-20">
      <svg width="80" height="80" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(30,77,61,0.08)" strokeWidth={stroke} />
        <circle
          cx="40" cy="40" r={r}
          fill="none"
          stroke="url(#accuracyGrad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className="ring-progress"
          style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)' }}
        />
        <defs>
          <linearGradient id="accuracyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2E7D32" />
            <stop offset="100%" stopColor="#C8A951" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display font-semibold text-[#1E4D3D]" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '22px', lineHeight: 1 }}>{value}%</span>
        <span className="font-inter text-[9px] text-[#1E4D3D]/35 mt-0.5">accuracy</span>
      </div>
    </div>
  )
}

/* Animated microphone */
function MicAnimation({ listening }) {
  return (
    <div className="relative flex items-center justify-center w-16 h-16">
      {/* Pulsing rings */}
      {listening && [1, 2, 3].map(i => (
        <div
          key={i}
          className="absolute rounded-full border border-[#2E7D32]/30"
          style={{
            width: `${32 + i * 14}px`,
            height: `${32 + i * 14}px`,
            animation: `mic-pulse ${1 + i * 0.3}s ease-out ${i * 0.2}s infinite`,
          }}
        />
      ))}
      <div className={`relative w-12 h-12 rounded-full flex items-center justify-center z-10 transition-all duration-300
        ${listening ? 'bg-[#1E4D3D] shadow-[0_0_16px_rgba(30,77,61,0.4)]' : 'bg-[#1E4D3D]/10'}`}>
        <Mic2 className={`w-5 h-5 transition-colors duration-300 ${listening ? 'text-white' : 'text-[#1E4D3D]/40'}`} />
      </div>
    </div>
  )
}

/* Metric row */
function Metric({ label, value, color }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-[#1E4D3D]/5 last:border-0">
      <span className="font-inter text-[11px] text-[#1E4D3D]/40">{label}</span>
      <span className="font-inter text-[11px] font-semibold" style={{ color: color || '#1E4D3D' }}>{value}</span>
    </div>
  )
}

/* Listening progress bar */
function ListeningBar({ pct = 78 }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-[3px] bg-[#1E4D3D]/8 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-[#2E7D32]"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.5, ease: [0.4, 0, 0.2, 1] }}
        />
      </div>
      <span className="font-inter text-[10px] text-[#1E4D3D]/35 w-6 text-right">{pct}%</span>
    </div>
  )
}

const SUGGESTIONS = [
  { type: 'good', text: 'Excellent breath support' },
  { type: 'good', text: 'Finger placement stable' },
  { type: 'tip',  text: 'Blow slightly softer during Ma' },
  { type: 'tip',  text: 'Sustain Ga a fraction longer' },
]

const SESSION = [
  { label: 'Correct Notes', value: '24', color: '#2E7D32' },
  { label: 'Wrong Notes',   value: '3',  color: '#ef4444' },
  { label: 'Accuracy',      value: '92%', color: '#1E4D3D' },
  { label: 'Session Time',  value: '05:32' },
]

export default function AIPanel() {
  const [listening, setListening] = useState(true)
  const [detectedNote, setDetectedNote] = useState('Ga')
  const [tick, setTick] = useState(0)

  // Simulate live detection
  useEffect(() => {
    const t = setInterval(() => setTick(v => v + 1), 2500)
    return () => clearInterval(t)
  }, [])

  return (
    <aside className="w-[300px] flex-shrink-0 flex flex-col h-full overflow-y-auto border-l border-[#1E4D3D]/8 bg-[#FAF8F2]"
      style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(200,169,81,0.2) transparent' }}>
      <div className="p-5 flex flex-col gap-4">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-inter text-[0.8125rem] font-semibold text-[#1E4D3D]">Real-time Feedback</h3>
            <p className="font-inter text-[10px] text-[#1E4D3D]/35 mt-0.5">AI is analyzing your playing</p>
          </div>
          <button id="ai-panel-info" className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-[#1E4D3D]/6 transition-colors">
            <Info className="w-3.5 h-3.5 text-[#1E4D3D]/30" />
          </button>
        </div>

        {/* Mic card */}
        <div className="glass rounded-[20px] p-5 flex flex-col items-center gap-4"
          style={{ background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(12px)', border: '1px solid rgba(30,77,61,0.1)' }}>
          <MicAnimation listening={listening} />

          <div className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${listening ? 'bg-[#2E7D32] animate-pulse' : 'bg-[#1E4D3D]/20'}`} />
            <span className="font-inter text-xs font-medium text-[#1E4D3D]/60">
              {listening ? 'Listening...' : 'Paused'}
            </span>
          </div>

          {/* Detected note — big display */}
          <div className="text-center">
            <AnimatePresence mode="wait">
              <motion.span
                key={detectedNote + tick}
                initial={{ opacity: 0, y: 8, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3 }}
                className="block font-display font-semibold text-[#2E7D32]"
                style={{
                  fontFamily: "'Cormorant Garamond', Georgia, serif",
                  fontSize: '64px',
                  lineHeight: 1,
                  filter: 'drop-shadow(0 0 16px rgba(46,125,50,0.45))',
                }}
              >
                {detectedNote}
              </motion.span>
            </AnimatePresence>
            <p className="font-inter text-[10px] text-[#1E4D3D]/35 mt-1">Expected: <span className="text-[#2E7D32] font-medium">Ga</span></p>
          </div>

          {/* Accuracy ring */}
          <AccuracyGauge value={98} />

          {/* Listening bar */}
          <div className="w-full">
            <p className="font-inter text-[10px] text-[#1E4D3D]/35 mb-1.5">Signal strength</p>
            <ListeningBar pct={85} />
          </div>
        </div>

        {/* Metrics */}
        <div className="p-4 rounded-[18px] bg-[#F5F2EA]/80 border border-[#1E4D3D]/8">
          <p className="font-inter text-[10px] font-semibold text-[#1E4D3D]/35 uppercase tracking-[0.1em] mb-2">Performance</p>
          <Metric label="Pitch"            value="Perfect"    color="#2E7D32" />
          <Metric label="Timing"           value="Excellent"  color="#2E7D32" />
          <Metric label="Breath Stability" value="91%"        color="#C8A951" />
          <Metric label="Confidence"       value="99%"        color="#2E7D32" />
        </div>

        {/* AI Suggestions */}
        <div className="p-4 rounded-[18px] border border-[#1E4D3D]/8 bg-[#FAF8F2]">
          <p className="font-inter text-[10px] font-semibold text-[#1E4D3D]/35 uppercase tracking-[0.1em] mb-3">AI Suggestions</p>
          <div className="flex flex-col gap-2.5">
            {SUGGESTIONS.map((s, i) => (
              <div key={i} className="flex items-start gap-2">
                {s.type === 'good' ? (
                  <div className="w-4 h-4 rounded-full bg-[#2E7D32]/12 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-2.5 h-2.5 text-[#2E7D32]" />
                  </div>
                ) : (
                  <div className="w-4 h-4 rounded-full bg-[#C8A951]/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#C8A951]" />
                  </div>
                )}
                <p className="font-inter text-[11px] leading-relaxed" style={{ color: s.type === 'good' ? '#1E4D3D' : '#1E4D3D', opacity: s.type === 'good' ? 0.7 : 0.9 }}>
                  {s.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="divider" />

        {/* This session */}
        <div>
          <p className="font-inter text-[10px] font-semibold text-[#1E4D3D]/35 uppercase tracking-[0.1em] mb-3">This Session</p>
          <div className="grid grid-cols-2 gap-2">
            {SESSION.map(s => (
              <div key={s.label} className="p-3 rounded-xl bg-[#F5F2EA]/80 border border-[#1E4D3D]/8 flex flex-col gap-1">
                <span className="font-inter text-[9px] text-[#1E4D3D]/35 uppercase tracking-[0.06em]">{s.label}</span>
                <span className="font-display font-semibold text-xl" style={{
                  fontFamily: "'Cormorant Garamond', Georgia, serif",
                  color: s.color || '#1E4D3D',
                }}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Mic toggle */}
        <button
          id="ai-panel-mic-toggle"
          onClick={() => setListening(!listening)}
          className={`w-full py-3 rounded-2xl font-inter text-sm font-medium transition-all duration-200
            ${listening
              ? 'bg-[#1E4D3D]/8 border border-[#1E4D3D]/12 text-[#1E4D3D]/60 hover:bg-[#1E4D3D]/12'
              : 'bg-[#1E4D3D] text-white shadow-[0_4px_16px_rgba(30,77,61,0.25)] hover:shadow-[0_8px_24px_rgba(30,77,61,0.35)]'}`}
        >
          {listening ? 'Pause Listening' : 'Resume Listening'}
        </button>
      </div>
    </aside>
  )
}

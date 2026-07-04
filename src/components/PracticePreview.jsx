/* PracticePreview.jsx — A code-built UI preview of the practice interface */
import { useRef, useState, useEffect } from 'react'
import { motion, useInView } from 'framer-motion'
import { Play, Pause, SkipBack, SkipForward, ArrowRight, CheckCircle, XCircle } from 'lucide-react'

const NOTES = ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', "Sa'"]
const NOTE_RESULTS = ['good', 'good', 'sharp', null, null, null, null, null]

const WAVE_HEIGHTS = [4, 8, 14, 10, 20, 14, 24, 18, 28, 22, 32, 24, 20, 28, 18, 24, 12, 18, 8, 14, 6, 10, 16, 10]

function NoteDisplay({ activeIndex }) {
  return (
    <div className="flex items-end gap-1.5 sm:gap-2.5 overflow-x-auto pb-1">
      {NOTES.map((note, i) => {
        const isActive = i === activeIndex
        const result = NOTE_RESULTS[i]
        return (
          <div
            key={note}
            className={`flex-shrink-0 flex flex-col items-center gap-1.5 px-2 py-2.5 rounded-xl transition-all duration-300 cursor-default
              ${isActive ? 'bg-[#1E4D3D] scale-110 shadow-[0_4px_16px_rgba(30,77,61,0.4)]' : 'bg-transparent'}`}
          >
            <span className={`font-display text-lg font-semibold transition-colors
              ${isActive ? 'text-white' : result ? (result === 'good' ? 'text-emerald-300' : 'text-red-400') : 'text-white/40'}`}
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              {note}
            </span>
            <div className={`w-1.5 h-1.5 rounded-full transition-colors
              ${isActive ? 'bg-[#C8A951]' : result === 'good' ? 'bg-emerald-400' : result === 'sharp' ? 'bg-red-400' : 'bg-white/15'}`}
            />
          </div>
        )
      })}
    </div>
  )
}

function Waveform() {
  return (
    <div className="flex items-center gap-[3px] h-10">
      {WAVE_HEIGHTS.map((h, i) => (
        <div
          key={i}
          className="flex-shrink-0 rounded-full"
          style={{
            width: '3px',
            height: `${h}px`,
            background: i > 14 ? 'rgba(255,255,255,0.12)' : (i === 14 ? '#C8A951' : 'rgba(200,169,81,0.55)'),
          }}
        />
      ))}
    </div>
  )
}

function ProgressNotes() {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {NOTES.map((note, i) => {
        const result = NOTE_RESULTS[i]
        return (
          <div
            key={note}
            className={`flex flex-col items-center gap-1 px-2.5 py-2 rounded-xl
              ${result === 'good' ? 'bg-emerald-500/15 border border-emerald-500/25' :
                result === 'sharp' ? 'bg-red-500/15 border border-red-500/25' :
                'bg-white/5 border border-white/10'}`}
          >
            <span className="font-display text-sm font-semibold text-white"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
              {note}
            </span>
            {result === 'good' && <CheckCircle className="w-3 h-3 text-emerald-400" />}
            {result === 'sharp' && <XCircle className="w-3 h-3 text-red-400" />}
            {!result && <div className="w-3 h-3 rounded-full border border-white/20" />}
            <span className={`text-[9px] font-inter font-medium
              ${result === 'good' ? 'text-emerald-400' : result === 'sharp' ? 'text-red-400' : 'text-white/25'}`}>
              {result === 'good' ? 'Good' : result === 'sharp' ? 'Sharp' : '—'}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export default function PracticePreview() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const [playing, setPlaying] = useState(true)
  const [activeNote, setActiveNote] = useState(0)

  // Auto-play notes animation
  useEffect(() => {
    if (!playing) return
    const interval = setInterval(() => {
      setActiveNote(prev => (prev + 1) % NOTES.length)
    }, 1500)
    return () => clearInterval(interval)
  }, [playing])

  return (
    <section className="section-pad bg-[#1E4D3D] relative overflow-hidden" id="preview">
      {/* Background texture */}
      <div className="absolute inset-0 dot-grid opacity-20 pointer-events-none" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-[#C8A951]/6 blur-[120px] pointer-events-none" />

      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 relative">
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-12 lg:gap-20 items-center">

          {/* ── LEFT: Text ── */}
          <div ref={ref}>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.45 }}
              className="section-eyebrow !text-[#C8A951]/70 mb-4"
            >
              Practice Mode
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.1, duration: 0.65 }}
              className="font-display text-white mb-5"
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontWeight: 600,
                fontSize: 'clamp(32px, 3.5vw, 50px)',
                lineHeight: '1.1',
                letterSpacing: '-0.025em',
              }}
            >
              AI listens while<br />you play
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ delay: 0.22, duration: 0.55 }}
              className="text-white/50 font-inter text-[0.9375rem] leading-relaxed mb-8 max-w-[360px]"
            >
              Play any note. BansuriAI detects your pitch in milliseconds and tells you exactly 
              what to fix — sharp, flat, or perfect. Your personal guru, always listening.
            </motion.p>

            {/* Feature list */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.34, duration: 0.55 }}
              className="flex flex-col gap-3 mb-10"
            >
              {[
                'Sub-cent pitch accuracy detection',
                'Sa Re Ga Ma notation display',
                'Adjustable BPM with tanpura drone',
                'Session stats: accuracy, time, notes',
              ].map((f) => (
                <div key={f} className="flex items-center gap-2.5">
                  <div className="w-4 h-4 rounded-full bg-[#C8A951]/20 flex items-center justify-center flex-shrink-0">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#C8A951]" />
                  </div>
                  <p className="font-inter text-sm text-white/60">{f}</p>
                </div>
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.45, duration: 0.5 }}
            >
              <a href="#practice" id="preview-cta" className="btn-gold">
                Try it free
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </motion.div>
          </div>

          {/* ── RIGHT: Practice UI Mock ── */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
            transition={{ delay: 0.28, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="rounded-[1.75rem] overflow-hidden border border-white/10 shadow-[0_32px_80px_rgba(0,0,0,0.4)]"
              style={{ background: 'rgba(15,38,30,0.85)', backdropFilter: 'blur(20px)' }}>

              {/* Title bar */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/8">
                <div>
                  <p className="text-white font-inter text-sm font-semibold">Practice Mode</p>
                  <p className="text-white/35 font-inter text-xs mt-0.5">Alankar 4 · Sa Re Ga Ma</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[#C8A951] font-inter text-xs font-medium">05:32</span>
                  <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
                </div>
              </div>

              <div className="p-6 flex flex-col gap-5">
                {/* Now playing label */}
                <p className="text-[#C8A951]/70 font-inter text-[10px] font-semibold uppercase tracking-[0.1em]">Now Playing</p>

                {/* Note display */}
                <NoteDisplay activeIndex={activeNote} />

                {/* Waveform */}
                <div className="flex flex-col gap-2">
                  <div className={`transition-opacity duration-300 ${playing ? 'opacity-100' : 'opacity-40'}`}>
                    <Waveform />
                  </div>
                  {/* Timeline */}
                  <div className="w-full h-[2px] bg-white/8 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-[1500ms] ease-linear" 
                         style={{ 
                           width: `${((activeNote + 1) / NOTES.length) * 100}%`,
                           background: 'linear-gradient(90deg, #2E7D32, #C8A951)' 
                         }} 
                    />
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-4">
                  <button className="w-8 h-8 flex items-center justify-center text-white/40 hover:text-white/70 transition-colors">
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setPlaying(!playing)}
                    className="w-10 h-10 rounded-full bg-[#1E4D3D] flex items-center justify-center hover:bg-[#2D6A57] transition-colors shadow-lg"
                    id="preview-play-toggle"
                  >
                    {playing
                      ? <Pause className="w-4 h-4 text-white" />
                      : <Play className="w-4 h-4 text-white ml-0.5" fill="white" />
                    }
                  </button>
                  <button className="w-8 h-8 flex items-center justify-center text-white/40 hover:text-white/70 transition-colors">
                    <SkipForward className="w-4 h-4" />
                  </button>
                  <div className="ml-auto flex items-center gap-4 text-white/40 font-inter text-xs">
                    <span>Tempo: 80 BPM</span>
                    <span>Tanpura: On</span>
                  </div>
                </div>

                {/* Instruction */}
                <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#C8A951]/8 border border-[#C8A951]/15">
                  <div className="w-4 h-4 rounded-full bg-[#C8A951]/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#C8A951]" />
                  </div>
                  <p className="text-white/50 font-inter text-[11px] leading-relaxed">
                    Play the notes in order. AI will listen and give you real-time feedback.
                  </p>
                </div>

                {/* Progress notes */}
                <div>
                  <p className="text-white/30 font-inter text-[10px] uppercase tracking-[0.1em] mb-3">Your Progress</p>
                  <ProgressNotes />
                </div>
              </div>

              {/* Feedback panel */}
              <div className="mx-6 mb-6 p-4 rounded-2xl border border-white/8 bg-white/4">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-white/60 font-inter text-xs font-medium">Real-time Feedback</p>
                  <span className="text-emerald-400 font-inter text-xs font-semibold">Listening...</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-red-400 font-display text-2xl font-semibold" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>Ga</p>
                    <p className="text-white/35 font-inter text-[10px]">Slightly Sharp</p>
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <span className="text-[10px] text-white/30 font-inter">Accuracy</span>
                      <span className="text-[10px] text-emerald-400 font-inter font-semibold">92%</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill h-full" style={{ width: '92%' }} />
                    </div>
                  </div>
                </div>
                <p className="text-white/35 font-inter text-[11px] mt-3 leading-relaxed">
                  💡 Your Ga is slightly sharp. Try blowing a little softer and check your finger position.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, X, ChevronLeft, ChevronRight } from 'lucide-react'

/* ── Note data ──────────────────────────────── */
const NOTES_ROW1 = [
  { id: 'ni-lower', sym: 'Ni', sub: 'नि', oct: 'lower', status: 'completed' },
  { id: 'sa',       sym: 'Sa', sub: 'स',  oct: '',      status: 'completed' },
  { id: 're',       sym: 'Re', sub: 'रे', oct: '',      status: 'completed' },
  { id: 'ga',       sym: 'Ga', sub: 'ग',  oct: '',      status: 'current'   },
  { id: 'ma',       sym: 'Ma', sub: 'म',  oct: '',      status: 'upcoming'  },
  { id: 'pa',       sym: 'Pa', sub: 'प',  oct: '',      status: 'upcoming'  },
  { id: 'dha',      sym: 'Dha',sub: 'ध',  oct: '',      status: 'upcoming'  },
  { id: 'ni',       sym: 'Ni', sub: 'नि', oct: '',      status: 'upcoming'  },
  { id: "sa'",      sym: "Sa'",sub: 'सा', oct: 'upper', status: 'upcoming'  },
]

/* ── Waveform data ──────────────────────────── */
const BAR_COUNT = 48
const WAVE_HEIGHTS = Array.from({ length: BAR_COUNT }, (_, i) => {
  const t = i / BAR_COUNT
  const env = Math.sin(t * Math.PI)
  const detail = Math.sin(i * 2.8) * 0.35 + Math.cos(i * 1.6) * 0.2 + Math.sin(i * 5.1) * 0.1
  return Math.max(3, Math.round((env * 0.65 + detail * 0.35) * 56 + 6))
})

/* ── Sub-components ─────────────────────────── */
function NoteCell({ note, onClick }) {
  const isCurrent  = note.status === 'current'
  const isCompleted = note.status === 'completed'

  return (
    <motion.button
      onClick={() => onClick(note.id)}
      whileHover={!isCurrent ? { y: -2 } : {}}
      className={`flex-shrink-0 flex flex-col items-center gap-2 px-5 py-4 rounded-[18px] transition-all duration-300 cursor-pointer relative select-none
        ${isCurrent
          ? 'bg-[#1E4D3D]/8 border border-[#2E7D32]/30 shadow-[0_0_24px_rgba(46,125,50,0.2)]'
          : isCompleted
          ? 'bg-transparent border border-transparent hover:bg-[#2E7D32]/5'
          : 'bg-transparent border border-transparent hover:bg-[#1E4D3D]/3'
        }`}
      id={`note-${note.id}`}
    >
      {/* Oct marker */}
      {note.oct && (
        <span className="absolute top-1 right-2 font-inter text-[8px] text-[#1E4D3D]/25">{note.oct}</span>
      )}

      {/* Main note symbol */}
      <span
        className="font-display leading-none transition-all duration-300"
        style={{
          fontFamily: "'Cormorant Garamond', Georgia, serif",
          fontWeight: isCurrent ? 600 : isCompleted ? 500 : 400,
          fontSize: isCurrent ? '52px' : '44px',
          color: isCurrent ? '#1E4D3D' : isCompleted ? '#2E7D32' : 'rgba(30,77,61,0.22)',
          filter: isCurrent ? 'drop-shadow(0 0 14px rgba(46,125,50,0.55))' : 'none',
        }}
      >
        {note.sym}
      </span>

      {/* Hindi subscript */}
      <span className="font-inter text-[10px]" style={{
        color: isCurrent ? 'rgba(30,77,61,0.5)' : isCompleted ? 'rgba(46,125,50,0.5)' : 'rgba(30,77,61,0.18)',
      }}>
        {note.sub}
      </span>

      {/* Status dot */}
      <div className={`w-1.5 h-1.5 rounded-full transition-all duration-300
        ${isCurrent ? 'bg-[#2E7D32] note-pulse' : isCompleted ? 'bg-[#2E7D32]/60' : 'bg-[#1E4D3D]/12'}`}
      />
    </motion.button>
  )
}

function Waveform({ progress = 37 }) {
  const playedCount = Math.round((progress / 100) * BAR_COUNT)
  return (
    <div className="flex items-end gap-[2.5px] h-[56px] px-2">
      {WAVE_HEIGHTS.map((h, i) => {
        const played = i < playedCount
        const isHead = i === playedCount
        return (
          <div
            key={i}
            className="flex-shrink-0 rounded-full transition-all duration-200"
            style={{
              width: '4px',
              height: `${h}px`,
              background: isHead
                ? '#C8A951'
                : played
                ? `rgba(46,125,50,${0.55 + (h / 64) * 0.45})`
                : `rgba(30,77,61,${0.08 + (h / 64) * 0.06})`,
              animationName: played ? 'wave-anim' : 'none',
              animationDuration: `${0.5 + Math.random() * 0.6}s`,
              animationTimingFunction: 'ease-in-out',
              animationIterationCount: 'infinite',
              animationDirection: 'alternate',
            }}
          />
        )
      })}
    </div>
  )
}

export default function NotationDisplay({ isPlaying, currentNoteIdx = 3, onNoteClick, progress = 37 }) {
  const [localNote, setLocalNote] = useState(currentNoteIdx)
  const scrollRef = useRef(null)

  // Auto-advance note animation when playing
  useEffect(() => {
    if (!isPlaying) return
    const timer = setInterval(() => {
      setLocalNote(prev => (prev + 1) % NOTES_ROW1.length)
    }, 2400)
    return () => clearInterval(timer)
  }, [isPlaying])

  const current = NOTES_ROW1[localNote]
  const notes = NOTES_ROW1.map((n, i) => ({
    ...n,
    status: i < localNote ? 'completed' : i === localNote ? 'current' : 'upcoming',
  }))

  const handleNoteClick = (id) => {
    const idx = NOTES_ROW1.findIndex(n => n.id === id)
    if (idx >= 0) setLocalNote(idx)
    onNoteClick?.(id)
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#FAF8F2]">

      {/* Top bar */}
      <div className="flex items-center justify-between px-8 py-3.5 border-b border-[#1E4D3D]/6 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-[#2E7D32] animate-pulse" />
            <span className="font-inter text-xs font-medium text-[#1E4D3D]/50">Now Playing</span>
          </div>
          <span className="font-inter text-xs text-[#1E4D3D]/25">·</span>
          <span className="font-inter text-xs text-[#1E4D3D]/40">Aroha Pattern</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-inter text-xs text-[#1E4D3D]/35">Note {localNote + 1} of {NOTES_ROW1.length}</span>
          <div className="flex gap-1">
            <button onClick={() => setLocalNote(Math.max(0, localNote - 1))} id="notation-prev-note"
              className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-[#1E4D3D]/6 transition-colors">
              <ChevronLeft className="w-3.5 h-3.5 text-[#1E4D3D]/40" />
            </button>
            <button onClick={() => setLocalNote(Math.min(NOTES_ROW1.length - 1, localNote + 1))} id="notation-next-note"
              className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-[#1E4D3D]/6 transition-colors">
              <ChevronRight className="w-3.5 h-3.5 text-[#1E4D3D]/40" />
            </button>
          </div>
        </div>
      </div>

      {/* Notation scroll area */}
      <div className="flex-1 flex flex-col justify-center overflow-hidden px-4 py-6 gap-6">

        {/* Notes row */}
        <div
          ref={scrollRef}
          className="flex items-center gap-1 overflow-x-auto pb-2 px-4"
          style={{ scrollbarWidth: 'none', scrollSnapType: 'x mandatory' }}
        >
          {notes.map(n => (
            <NoteCell key={n.id} note={n} onClick={handleNoteClick} />
          ))}
        </div>

        {/* Timeline */}
        <div className="px-8 flex flex-col gap-2">
          <div className="relative h-[3px] bg-[#1E4D3D]/8 rounded-full overflow-visible cursor-pointer group">
            <div
              className="h-full rounded-full"
              style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #2E7D32, #C8A951)' }}
            />
            {/* Playhead */}
            <div
              className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#1E4D3D] shadow-[0_0_8px_rgba(30,77,61,0.5)] border-2 border-white transition-all duration-100 cursor-grab active:cursor-grabbing"
              style={{ left: `calc(${progress}% - 8px)` }}
            />
          </div>
          <div className="flex justify-between">
            <span className="font-inter text-[11px] font-medium text-[#1E4D3D]/40">1:42</span>
            <span className="font-inter text-[11px] font-medium text-[#1E4D3D]/25">4:35</span>
          </div>
        </div>

        {/* Waveform */}
        <div className="px-8">
          <div className="p-4 rounded-2xl bg-[#F5F2EA]/80 border border-[#1E4D3D]/6">
            <Waveform progress={progress} />
          </div>
        </div>

        {/* Detected note card */}
        <div className="px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Current Note', value: current.sym, large: true, color: '#1E4D3D' },
              { label: 'Expected',     value: current.sym, large: true, color: '#2E7D32' },
              { label: 'Pitch',        value: 'Perfect',   large: false, accent: true },
              { label: 'Timing',       value: 'Excellent', large: false, accent: true },
            ].map(c => (
              <div
                key={c.label}
                className="flex flex-col items-center justify-center p-4 rounded-[18px] bg-[#FAF8F2] border border-[#1E4D3D]/8 gap-1.5"
              >
                <span className="font-inter text-[10px] text-[#1E4D3D]/35 uppercase tracking-[0.08em]">{c.label}</span>
                {c.large ? (
                  <span className="font-display font-semibold" style={{
                    fontFamily: "'Cormorant Garamond', Georgia, serif",
                    fontSize: '36px',
                    lineHeight: 1,
                    color: c.color,
                    filter: c.color === '#1E4D3D' ? 'drop-shadow(0 0 8px rgba(46,125,50,0.35))' : 'none',
                  }}>{c.value}</span>
                ) : (
                  <span className={`font-inter text-sm font-semibold ${c.accent ? 'text-[#2E7D32]' : 'text-[#1E4D3D]'}`}>
                    {c.value}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Play, Pause, SkipBack, SkipForward,
  Repeat, Volume2, VolumeX, Settings, Music2,
  ChevronUp, ChevronDown,
} from 'lucide-react'

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5]

function Toggle({ label, active, onToggle, id }) {
  return (
    <button
      id={id}
      onClick={onToggle}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-inter text-[11px] font-medium transition-all duration-200
        ${active
          ? 'bg-[#1E4D3D] text-white shadow-[0_2px_8px_rgba(30,77,61,0.25)]'
          : 'bg-[#1E4D3D]/6 text-[#1E4D3D]/50 hover:bg-[#1E4D3D]/10 hover:text-[#1E4D3D]/70'}`}
    >
      {label}
    </button>
  )
}

function VolumeSlider({ value, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <button onClick={() => onChange(value === 0 ? 75 : 0)} id="player-mute" className="text-[#1E4D3D]/40 hover:text-[#1E4D3D]/70 transition-colors">
        {value === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
      </button>
      <div className="relative w-20 h-[3px] bg-[#1E4D3D]/10 rounded-full cursor-pointer group">
        <div
          className="h-full rounded-full transition-all duration-100"
          style={{ width: `${value}%`, background: 'linear-gradient(90deg, #2E7D32, #C8A951)' }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#1E4D3D] opacity-0 group-hover:opacity-100 transition-opacity shadow"
          style={{ left: `calc(${value}% - 6px)` }}
        />
        <input
          type="range" min="0" max="100" value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer"
          aria-label="Volume"
          id="player-volume"
        />
      </div>
    </div>
  )
}

export default function BottomPlayer({ isPlaying, onPlayPause, onComplete }) {
  const [volume, setVolume] = useState(80)
  const [speed, setSpeed] = useState(1)
  const [loop, setLoop] = useState(false)
  const [metro, setMetro] = useState(false)
  const [tanpura, setTanpura] = useState(false)
  const [progress, setProgress] = useState(37)
  const [showSpeed, setShowSpeed] = useState(false)
  const [tempo, setTempo] = useState(78)

  // Fake progress advance
  useEffect(() => {
    if (!isPlaying) return
    const t = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { onComplete?.(); return 0 }
        return p + 0.15
      })
    }, 120)
    return () => clearInterval(t)
  }, [isPlaying, onComplete])

  const elapsed = Math.round((progress / 100) * 275) // 4:35 = 275s
  const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  return (
    <div className="flex-shrink-0 h-[88px] border-t border-[#1E4D3D]/8 bg-[#FAF8F2]/94 backdrop-blur-xl flex items-center px-6 gap-4 relative z-30">

      {/* Left — Song info */}
      <div className="flex items-center gap-3 w-[200px] flex-shrink-0">
        <div className="w-10 h-10 rounded-xl bg-[#1E4D3D] flex items-center justify-center flex-shrink-0">
          <Music2 className="w-4 h-4 text-[#C8A951]" />
        </div>
        <div className="min-w-0">
          <p className="font-inter text-xs font-semibold text-[#1E4D3D] truncate">Alankar Practice</p>
          <p className="font-inter text-[10px] text-[#1E4D3D]/40 truncate">Level 1 · C Scale</p>
        </div>
      </div>

      {/* Center — Main controls + timeline */}
      <div className="flex-1 flex flex-col items-center gap-2.5 min-w-0">
        {/* Controls row */}
        <div className="flex items-center gap-4">
          <motion.button whileTap={{ scale: 0.88 }} onClick={() => {}} id="player-prev"
            className="text-[#1E4D3D]/40 hover:text-[#1E4D3D]/70 transition-colors">
            <SkipBack className="w-4 h-4" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.93 }}
            onClick={onPlayPause}
            id="player-play-pause"
            className="w-10 h-10 rounded-full bg-[#1E4D3D] flex items-center justify-center text-white shadow-[0_4px_16px_rgba(30,77,61,0.3)] hover:shadow-[0_6px_20px_rgba(30,77,61,0.4)] transition-shadow"
          >
            {isPlaying
              ? <Pause className="w-4 h-4" fill="white" />
              : <Play className="w-4 h-4 ml-0.5" fill="white" />}
          </motion.button>

          <motion.button whileTap={{ scale: 0.88 }} onClick={() => {}} id="player-next"
            className="text-[#1E4D3D]/40 hover:text-[#1E4D3D]/70 transition-colors">
            <SkipForward className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Timeline */}
        <div className="w-full flex items-center gap-2.5 max-w-[520px]">
          <span className="font-inter text-[10px] text-[#1E4D3D]/35 w-8 text-right flex-shrink-0">{fmt(elapsed)}</span>
          <div className="relative flex-1 h-[3px] bg-[#1E4D3D]/10 rounded-full cursor-pointer group">
            <div
              className="h-full rounded-full transition-all duration-100"
              style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #2E7D32, #C8A951)' }}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#1E4D3D] opacity-0 group-hover:opacity-100 shadow transition-opacity"
              style={{ left: `calc(${progress}% - 6px)` }}
            />
            <input
              type="range" min="0" max="100" value={progress}
              onChange={e => setProgress(Number(e.target.value))}
              className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
              aria-label="Progress"
              id="player-progress"
            />
          </div>
          <span className="font-inter text-[10px] text-[#1E4D3D]/25 w-8 flex-shrink-0">4:35</span>
        </div>
      </div>

      {/* Right — Extra controls */}
      <div className="flex items-center gap-2.5 w-[260px] flex-shrink-0 justify-end">
        {/* Tempo */}
        <div className="flex items-center gap-1.5">
          <button onClick={() => setTempo(t => Math.max(40, t - 5))} id="player-tempo-down"
            className="text-[#1E4D3D]/30 hover:text-[#1E4D3D]/60 transition-colors">
            <ChevronDown className="w-3 h-3" />
          </button>
          <div className="text-center">
            <p className="font-inter text-[10px] font-semibold text-[#1E4D3D]">{tempo}</p>
            <p className="font-inter text-[9px] text-[#1E4D3D]/30">BPM</p>
          </div>
          <button onClick={() => setTempo(t => Math.min(200, t + 5))} id="player-tempo-up"
            className="text-[#1E4D3D]/30 hover:text-[#1E4D3D]/60 transition-colors">
            <ChevronUp className="w-3 h-3" />
          </button>
        </div>

        <div className="w-px h-5 bg-[#1E4D3D]/10" />

        <Toggle label="Loop"    active={loop}    onToggle={() => setLoop(!loop)}       id="player-loop" />
        <Toggle label="Metro"   active={metro}   onToggle={() => setMetro(!metro)}     id="player-metro" />
        <Toggle label="Tanpura" active={tanpura} onToggle={() => setTanpura(!tanpura)} id="player-tanpura" />

        <div className="w-px h-5 bg-[#1E4D3D]/10" />

        {/* Playback speed */}
        <div className="relative">
          <button
            id="player-speed"
            onClick={() => setShowSpeed(!showSpeed)}
            className="px-2.5 py-1.5 rounded-full bg-[#1E4D3D]/6 hover:bg-[#1E4D3D]/10 transition-colors font-inter text-[11px] font-semibold text-[#1E4D3D]/60"
          >
            {speed}x
          </button>
          {showSpeed && (
            <div className="absolute bottom-8 right-0 bg-[#FAF8F2] border border-[#1E4D3D]/10 rounded-xl shadow-[0_8px_24px_rgba(30,77,61,0.12)] overflow-hidden z-50">
              {SPEEDS.map(s => (
                <button
                  key={s}
                  id={`player-speed-${s}`}
                  onClick={() => { setSpeed(s); setShowSpeed(false) }}
                  className={`block w-full px-4 py-2 text-left font-inter text-xs transition-colors
                    ${speed === s ? 'bg-[#1E4D3D] text-white' : 'text-[#1E4D3D]/60 hover:bg-[#1E4D3D]/4'}`}
                >
                  {s}×
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="w-px h-5 bg-[#1E4D3D]/10" />

        {/* Volume */}
        <VolumeSlider value={volume} onChange={setVolume} />

        {/* Settings */}
        <button id="player-settings" className="text-[#1E4D3D]/30 hover:text-[#1E4D3D]/60 transition-colors">
          <Settings className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}

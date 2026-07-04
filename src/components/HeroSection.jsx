import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Play, Flame, Target, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useRef } from 'react'
import heroImage from '../assets/hero-flute.png'

/* Circular progress ring */
function RingProgress({ pct = 65, size = 64, stroke = 5 }) {
  const r = (size - stroke * 2) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (pct / 100) * circ
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(30,77,61,0.08)" strokeWidth={stroke} />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none"
        stroke="#C8A951"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        className="ring-progress"
        style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(0.4,0,0.2,1)' }}
      />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" fill="#1E4D3D" fontSize="13" fontWeight="600" fontFamily="Inter">
        {pct}%
      </text>
    </svg>
  )
}

/* Mini waveform */
function Waveform() {
  const heights = [14, 20, 32, 24, 40, 28, 36, 20, 28, 16]
  return (
    <div className="flex items-end gap-[3px] h-10">
      {heights.map((h, i) => (
        <div
          key={i}
          className="wave-bar"
          style={{ height: `${h}px`, '--dur': `${0.6 + i * 0.1}s`, animationDelay: `${i * 0.07}s` }}
        />
      ))}
    </div>
  )
}

const words = [
  { text: 'Practice.', italic: false },
  { text: 'Play.', italic: true },
  { text: 'Perfect.', italic: false },
]

export default function HeroSection() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '12%'])

  return (
    <section id="home" ref={ref} className="relative pt-[100px] pb-10 lg:pt-[120px] lg:pb-16 overflow-hidden bg-[#FAF8F2]">

      {/* Dot grid bg */}
      <div className="absolute inset-0 dot-grid opacity-100 pointer-events-none" />

      {/* Warm glow top-right */}
      <div className="absolute -top-32 -right-32 w-[640px] h-[640px] rounded-full bg-[#C8A951]/6 blur-[120px] pointer-events-none animate-pulse-glow" />
      {/* Cool glow bottom-left */}
      <div className="absolute -bottom-32 -left-32 w-[480px] h-[480px] rounded-full bg-[#2E7D32]/5 blur-[100px] pointer-events-none animate-pulse-glow" style={{ animationDelay: '4s' }} />

      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 w-full relative z-10">
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-16 items-center">

          {/* ── LEFT ────────────────────── */}
          <div className="flex flex-col gap-7 max-w-[540px]">
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex items-center gap-2"
            >
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#1E4D3D]/12 bg-[#1E4D3D]/4 w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D32] animate-pulse" />
                <span className="section-eyebrow !text-[#1E4D3D]/60 !tracking-[0.08em]">AI-Powered · Indian Classical</span>
              </div>
            </motion.div>

            {/* Heading */}
            <div>
              {words.map((w, i) => (
                <motion.div
                  key={w.text}
                  initial={{ opacity: 0, y: 32 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.13, duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
                >
                  <span
                    className="block font-display"
                    style={{
                      fontFamily: "'Cormorant Garamond', Georgia, serif",
                      fontWeight: w.italic ? 400 : 600,
                      fontStyle: w.italic ? 'italic' : 'normal',
                      fontSize: 'clamp(54px, 7vw, 96px)',
                      lineHeight: '1.0',
                      color: w.italic ? '#A8892F' : '#1E4D3D',
                      letterSpacing: '-0.025em',
                    }}
                  >
                    {w.text}
                  </span>
                </motion.div>
              ))}
            </div>

            {/* Sub */}
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.52, duration: 0.6 }}
              className="text-[#1E4D3D]/55 font-inter text-[1rem] leading-[1.7] max-w-[400px]"
            >
              AI listens to every note. Analyzes your breath, pitch, and timing in real time.
              Your personal Guru — available at 3 AM.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.64, duration: 0.55 }}
              className="flex flex-wrap items-center gap-3"
            >
              <Link to="/practice" id="hero-cta-primary" className="btn-primary">
                Start practicing free
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>

            {/* Trust */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.78 }}
              className="flex items-center gap-5"
            >
              {/* Avatars */}
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {['🎵', '🎶', '🎼', '🎵'].map((e, i) => (
                    <div key={i} className="w-[28px] h-[28px] rounded-full bg-[#F3F0E8] border-2 border-[#FAF8F2] flex items-center justify-center text-[10px]">{e}</div>
                  ))}
                </div>
                <span className="text-[11px] text-[#1E4D3D]/45 font-inter">10K+ students</span>
              </div>
              <div className="w-px h-4 bg-[#1E4D3D]/12" />
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => <span key={i} className="text-[#C8A951] text-xs">★</span>)}
                <span className="text-[11px] text-[#1E4D3D]/45 font-inter ml-1">4.9 rating</span>
              </div>
              <div className="w-px h-4 bg-[#1E4D3D]/12" />
              <span className="text-[11px] text-[#1E4D3D]/45 font-inter">Free forever</span>
            </motion.div>
          </div>

          {/* ── RIGHT ────────────────────── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.22, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            {/* Image wrapper */}
            <div className="relative z-10">
              <motion.div
                style={{ y: imageY }}
                className="relative overflow-hidden rounded-[2rem] shadow-[0_32px_80px_rgba(30,77,61,0.18)]"
              >
                <img
                  src={heroImage}
                  alt="Premium bamboo bansuri flute on ivory silk with peacock feather"
                  className="w-full object-cover"
                  style={{ aspectRatio: '1.05', minHeight: '320px' }}
                />
                {/* Subtle corner vignette */}
                <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-[#1E4D3D]/10 rounded-[2rem]" />
              </motion.div>

              {/* ── Floating Card: Today's Goal ── */}
              <motion.div
                initial={{ opacity: 0, x: 20, y: -10 }}
                animate={{ opacity: 1, x: 0, y: [0, -8, 0] }}
                transition={{ 
                  opacity: { delay: 0.9, duration: 0.65 },
                  x: { delay: 0.9, duration: 0.65 },
                  y: { delay: 0.9, duration: 4, repeat: Infinity, ease: "easeInOut" }
                }}
                className="animate-float absolute top-6 -right-4 sm:-right-8 glass rounded-2xl p-4 shadow-[0_12px_36px_rgba(30,77,61,0.12)] min-w-[172px]"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-[10px] text-[#1E4D3D]/45 font-inter uppercase tracking-[0.08em] mb-0.5">Today's Goal</p>
                    <p className="text-[#1E4D3D] font-inter text-xs font-medium">Sa Re Ga Ma</p>
                  </div>
                  <Target className="w-4 h-4 text-[#C8A951] flex-shrink-0" />
                </div>
                <div className="flex items-center gap-3">
                  <RingProgress pct={65} size={54} stroke={5} />
                  <div>
                    <p className="text-[10px] text-[#1E4D3D]/45 font-inter">36 / 60 min</p>
                    <p className="text-[10px] text-[#2E7D32] font-inter font-semibold mt-0.5">On track ✓</p>
                  </div>
                </div>
              </motion.div>

              {/* ── Floating Card: Streak ── */}
              <motion.div
                initial={{ opacity: 0, x: -14, y: 0 }}
                animate={{ opacity: 1, x: 0, y: [0, -6, 0] }}
                transition={{ 
                  opacity: { delay: 1.18, duration: 0.6 },
                  x: { delay: 1.18, duration: 0.6 },
                  y: { delay: 1.18, duration: 4.5, repeat: Infinity, ease: "easeInOut" }
                }}
                className="absolute -bottom-6 left-6 sm:left-10 glass rounded-xl px-4 py-3 shadow-[0_8px_24px_rgba(30,77,61,0.1)] flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-xl bg-[#C8A951]/15 flex items-center justify-center flex-shrink-0">
                  <Flame className="w-4 h-4 text-[#C8A951]" />
                </div>
                <div>
                  <p className="font-display text-[#1E4D3D] text-xl font-semibold leading-none" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>12 <span className="text-sm font-medium" style={{ fontFamily: 'Inter, sans-serif' }}>days</span></p>
                  <p className="text-[10px] text-[#1E4D3D]/40 font-inter mt-0.5">Best: 21 days</p>
                </div>
              </motion.div>

              {/* ── Floating Card: Accuracy ── */}
              <motion.div
                initial={{ opacity: 0, x: -20, y: 10 }}
                animate={{ opacity: 1, x: 0, y: [0, -10, 0] }}
                transition={{ 
                  opacity: { delay: 1.05, duration: 0.65 },
                  x: { delay: 1.05, duration: 0.65 },
                  y: { delay: 1.05, duration: 5, repeat: Infinity, ease: "easeInOut" }
                }}
                className="animate-float absolute bottom-12 -right-4 sm:-right-8 glass rounded-2xl p-4 shadow-[0_12px_36px_rgba(30,77,61,0.12)]"
                style={{ animationDelay: '1.5s' }}
              >
                <div className="flex items-center gap-2 mb-2.5">
                  <div className="w-6 h-6 rounded-lg bg-[#2E7D32]/12 flex items-center justify-center">
                    <TrendingUp className="w-3 h-3 text-[#2E7D32]" />
                  </div>
                  <span className="text-[10px] text-[#1E4D3D]/45 font-inter uppercase tracking-[0.08em]">Accuracy</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-[#1E4D3D] text-2xl font-semibold" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>94.2%</span>
                </div>
                <p className="text-[10px] text-[#2E7D32] font-inter font-medium mt-1">↑ +3% this week</p>
                <div className="mt-2">
                  <Waveform />
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-[#FAF8F2] to-transparent pointer-events-none" />
    </section>
  )
}

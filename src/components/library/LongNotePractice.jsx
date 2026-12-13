import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Wind } from 'lucide-react'

const DURATIONS = [
  { seconds: 10,  label: 'Beginner',     color: '#1E4D3D' },
  { seconds: 20,  label: 'Intermediate', color: '#2E7D32' },
  { seconds: 30,  label: 'Advanced',     color: '#C8A951' },
  { seconds: 60,  label: 'Master',       color: '#1E4D3D' },
]

const SURR_LIST = ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', "Sa'"]

export default function LongNotePractice() {
  const navigate = useNavigate()
  const [breathMode, setBreathMode] = useState('sargam') // 'sargam' | 'single'
  const [selectedSurr, setSelectedSurr] = useState('Sa')

  const handleStartBreath = (seconds) => {
    const isFullSargam = breathMode === 'sargam'
    const exercise = {
      id: `breath-${breathMode}-${selectedSurr}-${seconds}`,
      title: isFullSargam
        ? `Breath Control: Full Sargam (${seconds}s)`
        : `Breath Control: ${selectedSurr} (${seconds}s)`,
      category: 'BREATH_CONTROL',
      notes: isFullSargam ? SURR_LIST : [selectedSurr],
      holdTargetSeconds: seconds,
    }
    navigate('/practice/session', { state: { exercise } })
  }

  return (
    <section>
      <div className="mb-8 text-center max-w-2xl mx-auto flex flex-col items-center">
        <div className="w-12 h-12 rounded-full bg-bamboo/10 flex items-center justify-center mb-4">
          <Wind className="w-6 h-6 text-bamboo" />
        </div>
        <h2 className="font-inter text-[32px] sm:text-[36px] font-bold text-forest mb-3 tracking-tight">
          Breathing & Long Notes
        </h2>
        <p className="font-inter text-sm text-forest/70 mb-6">
          Choose either a full Sargam breath workout or focus on holding one specific swara steady.
        </p>

        {/* 2 Breath Control Options */}
        <div className="inline-flex p-1 rounded-2xl bg-forest/6 border border-forest/10 mb-4">
          <button
            type="button"
            onClick={() => setBreathMode('sargam')}
            className={`px-4 py-2 rounded-xl font-inter text-xs font-semibold transition-all ${
              breathMode === 'sargam'
                ? 'bg-forest text-ivory shadow-sm'
                : 'text-forest/65 hover:text-forest'
            }`}
          >
            Puri Sargam (Full Scale)
          </button>
          <button
            type="button"
            onClick={() => setBreathMode('single')}
            className={`px-4 py-2 rounded-xl font-inter text-xs font-semibold transition-all ${
              breathMode === 'single'
                ? 'bg-forest text-ivory shadow-sm'
                : 'text-forest/65 hover:text-forest'
            }`}
          >
            Particular Surr (Single Note)
          </button>
        </div>

        {/* Single Surr Picker */}
        {breathMode === 'single' && (
          <div className="flex flex-wrap justify-center gap-2 mt-1">
            {SURR_LIST.map((surr) => (
              <button
                key={surr}
                type="button"
                onClick={() => setSelectedSurr(surr)}
                className={`px-3.5 py-1.5 rounded-xl font-display text-lg font-semibold border transition-all ${
                  selectedSurr === surr
                    ? 'bg-gold/15 border-gold text-forest shadow-sm'
                    : 'bg-white border-forest/10 text-forest/60 hover:text-forest'
                }`}
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                {surr}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {DURATIONS.map((d, i) => (
          <button
            type="button"
            key={d.seconds}
            onClick={() => handleStartBreath(d.seconds)}
            className="text-left"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="relative overflow-hidden group p-6 rounded-[24px] bg-white border border-forest/5 shadow-[0_8px_24px_rgba(30,77,61,0.03)] hover:shadow-[0_16px_40px_rgba(30,77,61,0.08)] hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center"
            >
              <div
                className="absolute bottom-0 left-0 w-full bg-gradient-to-t opacity-0 group-hover:opacity-10 transition-all duration-700 ease-out transform translate-y-full group-hover:translate-y-0"
                style={{ height: '50%', backgroundImage: `linear-gradient(to top, ${d.color}, transparent)` }}
              />

              <span className="font-inter text-2xs uppercase tracking-[0.15em] font-semibold mb-3" style={{ color: d.color }}>
                {d.label}
              </span>

              <div className="flex items-baseline gap-1 mb-2 relative z-10">
                <span className="font-inter font-bold text-5xl text-forest tracking-tight">
                  {d.seconds}
                </span>
                <span className="font-inter text-sm font-medium text-forest/50">
                  sec
                </span>
              </div>

              <span className="font-inter text-xs text-forest/50 mt-2">
                {breathMode === 'sargam' ? 'Hold each Surr' : `Hold ${selectedSurr}`}
              </span>
            </motion.div>
          </button>
        ))}
      </div>
    </section>
  )
}

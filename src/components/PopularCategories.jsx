import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { Music2, Moon, HeartHandshake, Music4, Dumbbell, Heart, ArrowRight } from 'lucide-react'

const CATS = [
  { id: 'songs',     icon: Music2,        label: 'Songs',     count: '1,240', suffix: 'tracks',   color: '#2E7D32', bg: 'rgba(46,125,50,0.08)',   example: ['Kesariya', 'Teri Mitti', 'Vande Mataram'] },
  { id: 'raags',     icon: Moon,          label: 'Raags',     count: '200',   suffix: 'raags',    color: '#1E4D3D', bg: 'rgba(30,77,61,0.08)',    example: ['Raag Yaman', 'Raag Bhairavi', 'Raag Bhoopali'] },
  { id: 'bhajans',   icon: HeartHandshake,label: 'Bhajans',   count: '380',   suffix: 'bhajans',  color: '#C8A951', bg: 'rgba(200,169,81,0.08)',  example: ['Shree Ram', 'Om Namah', 'Achyutam'] },
  { id: 'alankars',  icon: Music4,        label: 'Alankars',  count: '95',    suffix: 'exercises', color: '#2E7D32', bg: 'rgba(46,125,50,0.08)',  example: ['Sa Re Ga Ma', 'Paltas', 'Gamaks'] },
  { id: 'exercises', icon: Dumbbell,      label: 'Exercises', count: '150',   suffix: 'drills',   color: '#1E4D3D', bg: 'rgba(30,77,61,0.08)',    example: ['Breath Control', 'Long Notes', 'Octave Training'] },
  { id: 'favorites', icon: Heart,         label: 'Favorites', count: '56',    suffix: 'saved',    color: '#C8A951', bg: 'rgba(200,169,81,0.08)',  example: ['Your saved items', 'Quick access', 'Custom lists'] },
]

export default function PopularCategories() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const [active, setActive] = useState('songs')
  const cat = CATS.find(c => c.id === active)

  return (
    <section id="categories" className="section-pad bg-[#FAF8F2]">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        {/* Header */}
        <div ref={ref} className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.45 }}
              className="section-eyebrow mb-3"
            >
              Browse Library
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 14 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.1, duration: 0.55 }}
              className="font-display text-[#1E4D3D]"
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontWeight: 600,
                fontSize: 'clamp(26px, 3vw, 42px)',
                letterSpacing: '-0.025em',
                lineHeight: '1.1',
              }}
            >
              Explore by category
            </motion.h2>
          </div>
        </div>

        {/* Tab row */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.2, duration: 0.55 }}
          className="flex gap-2 overflow-x-auto pb-1 mb-8 flex-wrap"
        >
          {CATS.map((c) => {
            const Icon = c.icon
            const isActive = active === c.id
            return (
              <button
                key={c.id}
                id={`cat-tab-${c.id}`}
                onClick={() => setActive(c.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-full font-inter text-sm font-medium transition-all duration-220 flex-shrink-0 border
                  ${isActive
                    ? 'bg-[#1E4D3D] text-white border-[#1E4D3D]'
                    : 'bg-transparent text-[#1E4D3D]/60 border-[#1E4D3D]/12 hover:border-[#1E4D3D]/25 hover:text-[#1E4D3D]'}`}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={isActive ? 2 : 1.7} />
                {c.label}
                <span className={`text-[11px] font-medium ${isActive ? 'text-white/60' : 'text-[#1E4D3D]/35'}`}>
                  {c.count}+
                </span>
              </button>
            )
          })}
        </motion.div>

        {/* Active category preview */}
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-center justify-between p-6 rounded-2xl border border-[#1E4D3D]/10 bg-[#F5F2EA]/60"
          id={`cat-preview-${active}`}
        >
          <div className="flex items-center gap-5">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ background: cat.bg }}
            >
              {(() => { const Icon = cat.icon; return <Icon className="w-5 h-5" style={{ color: cat.color }} strokeWidth={1.75} /> })()}
            </div>
            <div>
              <p className="font-inter text-[#1E4D3D] text-sm font-semibold">{cat.label}</p>
              <p className="font-inter text-[#1E4D3D]/40 text-xs mt-0.5">{cat.count}+ {cat.suffix}</p>
              <div className="flex gap-2 mt-2 flex-wrap">
                {cat.example.map((ex) => (
                  <span key={ex} className="px-2.5 py-1 rounded-full bg-[#1E4D3D]/5 text-[#1E4D3D]/50 font-inter text-[11px]">
                    {ex}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <a
            href={`#${active}`}
            id={`cat-browse-${active}`}
            className="hidden sm:flex items-center gap-1.5 btn-ghost !px-5 !py-2.5 !text-xs flex-shrink-0"
          >
            Browse {cat.label}
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </motion.div>
      </div>
    </section>
  )
}

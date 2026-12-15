import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { Music4, Wind, Sparkles, Sliders, Layers, Activity, Disc, ArrowRight } from 'lucide-react'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Chip } from '../ui/Chip'

const MotionChip = motion.create(Chip)
const MotionCard = motion.create(Card)

const CATS = [
  {
    id: 'basic-notes',
    icon: Activity,
    label: 'Basic Notes',
    count: '3',
    suffix: 'octaves · 22 swaras',
    color: '#1E4D3D',
    bg: 'rgba(30,77,61,0.08)',
    example: ['Mandra Saptak', 'Madhya Saptak', 'Taar Saptak'],
    to: '/practice/category/basic-notes',
  },
  {
    id: 'sargams',
    icon: Layers,
    label: 'Sargam Practice',
    count: '8',
    suffix: 'exercises · Aroha, Avaroha & Laya',
    color: '#2E7D32',
    bg: 'rgba(46,125,50,0.08)',
    example: ['Aroha & Avaroha', 'Double / Triple / Quadruple', 'Mandra & Taar Bridges'],
    to: '/practice/category/sargams',
  },
  {
    id: 'alankars',
    icon: Music4,
    label: 'Alankars',
    count: '5',
    suffix: 'progressive levels · 3–6 note patterns',
    color: '#2E7D32',
    bg: 'rgba(46,125,50,0.08)',
    example: ['Step Palta', 'Zig-Zag Leaps', 'Merukhand Speed Drills'],
    to: '/practice/category/alankars',
  },
  {
    id: 'breath',
    icon: Wind,
    label: 'Breath Control',
    count: '10–60s',
    suffix: '4 hold durations · Full & Single Surr',
    color: '#C8A951',
    bg: 'rgba(200,169,81,0.1)',
    example: ['Puri Sargam (Full Scale)', 'Particular Surr (Single Note)', 'Live Hold Ring'],
    to: '/practice/category/long-notes',
  },
  {
    id: 'octaves',
    icon: Disc,
    label: 'Octaves',
    count: '6',
    suffix: 'saptak & overblow drills',
    color: '#1E4D3D',
    bg: 'rgba(30,77,61,0.08)',
    example: ['Madhya ↔ Taar Switch', 'Mandra ↔ Madhya Leaps', 'Full Range Sweep'],
    to: '/practice/category/octaves',
  },
  {
    id: 'raags',
    icon: Sparkles,
    label: 'Raag Practice',
    count: '7',
    suffix: 'classical raags · Scale & Pakad',
    color: '#C8A951',
    bg: 'rgba(200,169,81,0.1)',
    example: ['Raag Yaman & Bhupali', 'Raag Bhairavi & Desh', 'Raag Bageshri, Kafi & Pahadi'],
    to: '/practice/category/raags',
  },
  {
    id: 'custom',
    icon: Sliders,
    label: 'Custom Riyaz',
    count: '∞',
    suffix: 'your own sequences',
    color: '#1E4D3D',
    bg: 'rgba(30,77,61,0.08)',
    example: ['Tap Any Swara', '1 / 2 / 3-Note Groups', 'Tanpura & Tabla Sync'],
    to: '/practice',
    state: { scrollTo: 'section-custom-riyaz' },
  },
]

export default function PopularCategories() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const [active, setActive] = useState('basic-notes')
  const cat = CATS.find((c) => c.id === active) || CATS[0]

  return (
    <section id="categories" className="section-pad bg-ivory">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Header */}
        <div ref={ref} className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.35 }}
              className="section-eyebrow mb-3"
            >
              Browse Library
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 12 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.05, duration: 0.4 }}
              className="font-inter font-bold text-forest text-[26px] sm:text-[34px] lg:text-[42px] leading-[1.1] tracking-tight"
            >
              Explore by category
            </motion.h2>
          </div>
        </div>

        {/* Tab row */}
        <div className="flex gap-2 overflow-x-auto pb-1 mb-6 flex-wrap">
          {CATS.map((c) => {
            const Icon = c.icon
            const isActive = active === c.id
            return (
              <MotionChip
                key={c.id}
                id={`cat-tab-${c.id}`}
                onClick={() => setActive(c.id)}
                active={isActive}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={isActive ? 2 : 1.7} />
                {c.label}
                <span className={`text-xs-plus font-medium ${isActive ? 'text-white/70' : 'text-forest/40'}`}>
                  {c.count}
                </span>
              </MotionChip>
            )
          })}
        </div>

        {/* Active category preview */}
        <MotionCard
          key={active}
          variant="glass"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.14 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between p-6 gap-6"
          id={`cat-preview-${active}`}
        >
          <div className="flex items-center gap-5">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ background: cat.bg }}
            >
              {(() => {
                const Icon = cat.icon
                return <Icon className="w-5 h-5" style={{ color: cat.color }} strokeWidth={1.75} />
              })()}
            </div>
            <div>
              <p className="font-inter text-forest text-sm font-semibold">{cat.label}</p>
              <p className="font-inter text-forest/50 text-xs mt-0.5">
                {cat.count} {cat.suffix}
              </p>
              <div className="flex gap-2 mt-2 flex-wrap">
                {cat.example.map((ex) => (
                  <span key={ex} className="px-3 py-1 rounded-full bg-forest/5 text-forest/65 font-inter text-xs-plus">
                    {ex}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <Button
            to={cat.to}
            state={cat.state}
            id={`cat-browse-${active}`}
            variant="ghost"
            size="md"
            className="flex-shrink-0"
          >
            Explore {cat.label}
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </MotionCard>
      </div>
    </section>
  )
}

import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { Music4, Heart, ArrowRight } from 'lucide-react'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Chip } from '../ui/Chip'

const MotionChip = motion.create(Chip)
const MotionCard = motion.create(Card)

const CATS = [
  { id: 'alankars',  icon: Music4,        label: 'Alankars',  count: '95',    suffix: 'exercises', color: '#2E7D32', bg: 'rgba(46,125,50,0.08)',  example: ['Sa Re Ga Ma', 'Paltas', 'Gamaks'] },
  { id: 'favorites', icon: Heart,         label: 'Favorites', count: '56',    suffix: 'saved',    color: '#C8A951', bg: 'rgba(200,169,81,0.08)',  example: ['Your saved items', 'Quick access', 'Custom lists'] },
]

export default function PopularCategories() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const [active, setActive] = useState('alankars')
  const cat = CATS.find(c => c.id === active)

  return (
    <section id="categories" className="section-pad bg-ivory">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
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
              className="font-inter font-bold text-forest text-[26px] sm:text-[34px] lg:text-[42px] leading-[1.1] tracking-tight"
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
          {CATS.map((c, i) => {
            const Icon = c.icon
            const isActive = active === c.id
            return (
              <MotionChip
                key={c.id}
                initial={{ opacity: 0, x: 20 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 0.3 + i * 0.08, duration: 0.4 }}
                id={`cat-tab-${c.id}`}
                onClick={() => setActive(c.id)}
                active={isActive}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={isActive ? 2 : 1.7} />
                {c.label}
                <span className={`text-xs-plus font-medium ${isActive ? 'text-white/60' : 'text-forest/35'}`}>
                  {c.count}+
                </span>
              </MotionChip>
            )
          })}
        </motion.div>

        {/* Active category preview */}
        <MotionCard
          key={active}
          variant="glass"
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between p-6 gap-6"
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
              <p className="font-inter text-forest text-sm font-semibold">{cat.label}</p>
              <p className="font-inter text-forest/40 text-xs mt-0.5">{cat.count}+ {cat.suffix}</p>
              <div className="flex gap-2 mt-2 flex-wrap">
                {cat.example.map((ex) => (
                  <span key={ex} className="px-3 py-1 rounded-full bg-forest/5 text-forest/50 font-inter text-xs-plus">
                    {ex}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <Button
            href={`#${active}`}
            id={`cat-browse-${active}`}
            variant="ghost"
            size="md"
            className="hidden sm:flex flex-shrink-0"
          >
            Browse {cat.label}
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </MotionCard>
      </div>
    </section>
  )
}

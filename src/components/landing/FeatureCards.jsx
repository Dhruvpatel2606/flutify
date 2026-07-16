import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Mic2, Zap, CalendarDays, BarChart3 } from 'lucide-react'
import { Card } from '../ui/Card'

const MotionCard = motion.create(Card)

const features = [
  {
    icon: Mic2,
    label: 'Never Practice Alone',
    title: 'AI that hears every nuance',
    desc: "Flutify listens while you play, analyzing your pitch, breath, and timing to guide you through every session like a real teacher.",
    accent: 'var(--color-bamboo, #2E7D32)',
    bg: 'rgba(46,125,50,0.07)',
  },
  {
    icon: Zap,
    label: 'Correct Every Note',
    title: 'Corrections as you play',
    desc: 'No waiting. Receive instant, supportive guidance on your tone, breath, and fingering — every note, every session.',
    accent: 'var(--color-gold, #C8A951)',
    bg: 'rgba(200,169,81,0.07)',
  },
  {
    icon: CalendarDays,
    label: 'Personalized',
    title: 'Your guru, your pace',
    desc: 'Practice plans that adapt to your schedule, skill level, and musical ambitions. Built fresh every morning.',
    accent: 'var(--color-forest, #1E4D3D)',
    bg: 'rgba(30,77,61,0.07)',
  },
  {
    icon: BarChart3,
    label: 'See Yourself Improve',
    title: 'Celebrate every milestone',
    desc: 'Visual dashboards show pitch accuracy, note clarity, rhythm, and breath control over time. Watch your mastery grow.',
    accent: 'var(--color-forest, #1E4D3D)',
    bg: 'rgba(30,77,61,0.07)',
  },
]

export default function FeatureCards() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section id="features" className="section-pad bg-ivory">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">

        {/* Header */}
        <div ref={ref} className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-16">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.45 }}
              className="section-eyebrow mb-3"
            >
              Platform Features
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.1, duration: 0.6 }}
              className="font-inter font-bold text-forest max-w-[520px] text-[34px] sm:text-[42px] lg:text-[50px] leading-[1.08] tracking-tight"
            >
              Your ancient art, powered by modern AI
            </motion.h2>
          </div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ delay: 0.24, duration: 0.5 }}
            className="text-forest/50 font-inter text-sm leading-relaxed max-w-[280px] lg:text-right"
          >
            Every feature is crafted to deepen your connection with Indian classical music.
          </motion.p>
        </div>

        {/* Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-2 gap-4">
          {features.map((f, i) => {
            const Icon = f.icon
            return (
              <MotionCard
                key={f.label}
                variant="ivory"
                interactive
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-48px' }}
                transition={{ delay: i * 0.07, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="group relative p-8 cursor-default"
              >
                {/* Hover accent strip */}
                <div
                  className="absolute top-0 left-0 w-full h-[2px] scale-x-0 group-hover:scale-x-100 transition-transform duration-400 origin-left"
                  style={{ background: f.accent }}
                />

                {/* Icon */}
                <div
                  className="w-11 h-11 rounded-[14px] flex items-center justify-center mb-6 transition-all duration-300 group-hover:scale-110"
                  style={{ background: f.bg }}
                >
                  <Icon className="w-5 h-5" style={{ color: f.accent }} strokeWidth={1.75} />
                </div>

                {/* Label */}
                <p className="section-eyebrow !text-forest/35 mb-2 text-2xs">{f.label}</p>

                {/* Title */}
                <h3 className="font-inter text-forest text-[1rem] font-semibold leading-snug tracking-tight mb-3">
                  {f.title}
                </h3>

                {/* Desc */}
                <p className="font-inter text-forest/50 text-[0.8125rem] leading-relaxed">
                  {f.desc}
                </p>

                {/* Bottom gold rule — animates on hover */}
                <div
                  className="mt-6 h-[1.5px] w-8 rounded-full opacity-25 group-hover:opacity-100 group-hover:w-12 transition-all duration-400"
                  style={{ background: f.accent }}
                />
              </MotionCard>
            )
          })}
        </div>
      </div>
    </section>
  )
}

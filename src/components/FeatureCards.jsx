// BansuriAI Feature Cards — Premium redesign
import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Mic2, Zap, CalendarDays, Music2, Moon, BarChart3 } from 'lucide-react'

const features = [
  {
    icon: Mic2,
    label: 'AI Listening',
    title: 'AI that hears every nuance',
    desc: "Real-time pitch analysis detects komal, shuddha, and tivra swaras with sub-cent accuracy. Like a maestro's trained ear.",
    accent: '#2E7D32',
    bg: 'rgba(46,125,50,0.07)',
  },
  {
    icon: Zap,
    label: 'Real-time Feedback',
    title: 'Corrections as you play',
    desc: 'No waiting. Instant guidance on your tone, breath, and fingering — every note, every session.',
    accent: '#C8A951',
    bg: 'rgba(200,169,81,0.07)',
  },
  {
    icon: CalendarDays,
    label: 'Personalized',
    title: 'Your guru, your pace',
    desc: 'Practice plans that adapt to your schedule, skill level, and musical ambitions. Built fresh every morning.',
    accent: '#1E4D3D',
    bg: 'rgba(30,77,61,0.07)',
  },
  {
    icon: Music2,
    label: '1,000+ Songs',
    title: 'From bhajan to bandish',
    desc: 'Beginner folk tunes to Vilambit Khayals — all transcribed in Indian notation for Bansuri.',
    accent: '#2E7D32',
    bg: 'rgba(46,125,50,0.07)',
  },
  {
    icon: Moon,
    label: 'Raag Explorer',
    title: '200+ raags, explained',
    desc: 'Aroha, avaroha, pakad, vadi, samvadi — dive deep into theory, history, and guided exercises.',
    accent: '#C8A951',
    bg: 'rgba(200,169,81,0.07)',
  },
  {
    icon: BarChart3,
    label: 'Progress Tracking',
    title: 'Celebrate every milestone',
    desc: 'Visual dashboards show pitch accuracy, note clarity, rhythm, and breath control over time.',
    accent: '#1E4D3D',
    bg: 'rgba(30,77,61,0.07)',
  },
]

export default function FeatureCards() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section id="features" className="section-pad bg-[#FAF8F2]">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">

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
              className="font-display text-[#1E4D3D] max-w-[480px]"
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontWeight: 600,
                fontSize: 'clamp(34px, 3.5vw, 50px)',
                lineHeight: '1.08',
                letterSpacing: '-0.025em',
              }}
            >
              Your ancient art,<br />powered by modern AI
            </motion.h2>
          </div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ delay: 0.24, duration: 0.5 }}
            className="text-[#1E4D3D]/50 font-inter text-sm leading-relaxed max-w-[280px] lg:text-right"
          >
            Every feature is crafted to deepen your connection with Indian classical music.
          </motion.p>
        </div>

        {/* Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => {
            const Icon = f.icon
            return (
              <motion.div
                key={f.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-48px' }}
                transition={{ delay: i * 0.07, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="group relative p-7 rounded-[1.5rem] bg-[#FAF8F2] border border-[#1E4D3D]/10 cursor-default card-lift overflow-hidden"
              >
                {/* Hover accent strip */}
                <div
                  className="absolute top-0 left-0 w-full h-[2px] scale-x-0 group-hover:scale-x-100 transition-transform duration-400 origin-left rounded-t-[1.5rem]"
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
                <p className="section-eyebrow !text-[#1E4D3D]/35 mb-2 text-[10px]">{f.label}</p>

                {/* Title */}
                <h3 className="font-inter text-[#1E4D3D] text-[1rem] font-semibold leading-snug tracking-tight mb-3">
                  {f.title}
                </h3>

                {/* Desc */}
                <p className="font-inter text-[#1E4D3D]/50 text-[0.8125rem] leading-relaxed">
                  {f.desc}
                </p>

                {/* Bottom gold rule — animates on hover */}
                <div
                  className="mt-6 h-[1.5px] w-8 rounded-full opacity-25 group-hover:opacity-100 group-hover:w-12 transition-all duration-400"
                  style={{ background: f.accent }}
                />
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

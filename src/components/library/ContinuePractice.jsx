import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import { ChevronRight, Play, ArrowRight } from 'lucide-react'
import alankar from '../../assets/card-alankar.png'

const DIFF_CONFIG = {
  Beginner:     { color: '#2E7D32', bg: 'rgba(46,125,50,0.1)' },
  Intermediate: { color: '#C8A951', bg: 'rgba(200,169,81,0.1)' },
  Advanced:     { color: '#1E4D3D', bg: 'rgba(30,77,61,0.1)' },
}

const DEFAULT_ITEMS = [
  { id: 'sa-re-ga-ma', img: alankar, title: 'Sa Re Ga Ma', sub: 'Alankar Exercise', diff: 'Beginner', progress: 35, time: 'Today', to: '/practice/session' },
]

function formatCategory(cat) {
  if (!cat) return 'Practice'
  return cat.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
}

function formatDifficulty(diff) {
  if (!diff) return 'Beginner'
  const d = diff.toLowerCase()
  return d.charAt(0).toUpperCase() + d.slice(1)
}

function PracticeCard({ item, i }) {
  const cfg = DIFF_CONFIG[item.diff]
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, y: -4 }}
      viewport={{ once: true, margin: '-32px' }}
      transition={{ delay: i * 0.08, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      id={`practice-${item.id}`}
      className="group flex-shrink-0 w-64 sm:w-72 rounded-[1.5rem] bg-ivory border border-forest/9 overflow-hidden card-lift"
    >
      {/* Image */}
      <div className="relative overflow-hidden" style={{ aspectRatio: '4/3' }}>
        <img
          src={item.img}
          alt={item.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
        />
        {/* Dark overlay on hover */}
        <div className="absolute inset-0 bg-forest/0 group-hover:bg-forest/20 transition-all duration-300" />
        {/* Play button */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-11 h-11 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg scale-75 opacity-0 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300">
            <Play className="w-4 h-4 text-forest ml-0.5" fill="currentColor" />
          </div>
        </div>
        {/* Diff pill */}
        <div className="absolute top-3 left-3">
          <span
            className="px-3 py-1 rounded-full font-inter text-2xs font-semibold backdrop-blur-sm"
            style={{ color: cfg.color, background: 'rgba(250,248,242,0.88)' }}
          >
            {item.diff}
          </span>
        </div>
        {/* Last practiced */}
        <div className="absolute top-3 right-3">
          <span className="px-2 py-1 rounded-full bg-black/30 text-white font-inter text-3xs backdrop-blur-sm">
            {item.time}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-5">
        <p className="font-inter text-2xs text-forest/35 uppercase tracking-[0.08em] mb-1">{item.sub}</p>
        <h3 className="font-inter text-forest text-sm font-semibold leading-tight mb-4">{item.title}</h3>

        {/* Progress */}
        <div className="mb-4">
          <div className="flex justify-between mb-1.5">
            <span className="font-inter text-2xs text-forest/35">Progress</span>
            <span className="font-inter text-2xs text-forest font-semibold">{item.progress}%</span>
          </div>
          <div className="progress-track">
            <motion.div
              className="progress-fill"
              initial={{ width: 0 }}
              whileInView={{ width: `${item.progress}%` }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 + i * 0.1, duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
            />
          </div>
        </div>

        {/* Continue CTA */}
        <Link
          to={item.to || '/practice/session'}
          id={`continue-${item.id}`}
          className="w-full flex items-center justify-between px-4 py-2 rounded-xl bg-forest/5 hover:bg-forest/10 transition-colors duration-200 group/btn"
        >
          <span className="font-inter text-xs font-medium text-forest">Continue practice</span>
          <ChevronRight className="w-3.5 h-3.5 text-forest/50 group-hover/btn:translate-x-0.5 transition-transform duration-200" />
        </Link>
      </div>
    </motion.div>
  )
}

export default function ContinuePractice({ history = [] }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  const items = history.length > 0
    ? history.map((session) => ({
        id: session.id,
        img: alankar,
        title: session.exercise?.title || 'Practice Session',
        sub: formatCategory(session.exercise?.category),
        diff: formatDifficulty(session.exercise?.difficulty),
        progress: Math.round(session.result?.accuracy ?? (session.status === 'COMPLETED' ? 100 : 25)),
        time: new Date(session.startedAt).toLocaleDateString(),
        to: session.exerciseId ? `/practice/session?exerciseId=${session.exerciseId}` : '/practice/session',
      }))
    : DEFAULT_ITEMS

  return (
    <section id="practice" className="section-pad bg-[#F5F2EA]/50">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Header */}
        <div ref={ref} className="flex items-end justify-between mb-10">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.45 }}
              className="section-eyebrow mb-3"
            >
              Resume Learning
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 14 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.1, duration: 0.55 }}
              className="font-display text-forest"
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontWeight: 600,
                fontSize: 'clamp(26px, 3vw, 42px)',
                letterSpacing: '-0.025em',
                lineHeight: '1.1',
              }}
            >
              Continue where you left off
            </motion.h2>
          </div>
          <motion.a
            href="#practice"
            id="practice-view-all"
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ delay: 0.22 }}
            className="hidden sm:flex items-center gap-2 text-forest/50 font-inter text-sm hover:text-forest transition-colors group"
          >
            View all
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </motion.a>
        </div>

        {/* Scroll row */}
        <div className="flex gap-4 overflow-x-auto pb-3 -mx-6 px-6 lg:-mx-10 lg:px-10"
          style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(200,169,81,0.3) transparent' }}>
          {items.map((item, i) => (
            <PracticeCard key={item.id} item={item} i={i} />
          ))}
        </div>
      </div>
    </section>
  )
}

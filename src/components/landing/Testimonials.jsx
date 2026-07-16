/* Testimonials.jsx — Infinite marquee testimonials */
import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

const TESTIMONIALS = [
  {
    quote: 'The AI Guru corrected my komal nishad instantly — something my teacher took months to point out.',
    name: 'Ananya Krishnan',
    role: 'Classical Music Student',
    location: 'Bangalore',
    initials: 'AK',
    rating: 5,
  },
  {
    quote: 'Practicing my morning Alankars at 5 AM with real-time feedback transformed my mornings completely.',
    name: 'Rohan Mehta',
    role: 'Amateur Flautist',
    location: 'Mumbai',
    initials: 'RM',
    rating: 5,
  },
  {
    quote: "I've tried every music app. Nothing comes close. The music theory is presented beautifully.",
    name: 'Priya Sharma',
    role: 'Music Teacher',
    location: 'Delhi',
    initials: 'PS',
    rating: 5,
  },
  {
    quote: 'Went from zero to perfecting my pitch in 3 months. The personalized practice plan actually works.',
    name: 'Karan Verma',
    role: 'Software Engineer',
    location: 'Pune',
    initials: 'KV',
    rating: 5,
  },
  {
    quote: 'The waveform visualizer helped me understand my breath control in a way no teacher could.',
    name: 'Divya Nair',
    role: 'Yoga Instructor',
    location: 'Kochi',
    initials: 'DN',
    rating: 5,
  },
  {
    quote: 'My daughter learned the basics in one week. She practices every single day now. We are amazed.',
    name: 'Suresh Pillai',
    role: 'Parent',
    location: 'Chennai',
    initials: 'SP',
    rating: 5,
  },
]

// Duplicate for seamless loop
const ALL = [...TESTIMONIALS, ...TESTIMONIALS]

function TestimonialCard({ t }) {
  return (
    <div className="flex-shrink-0 w-80 sm:w-96 p-6 rounded-2xl border border-forest/8 bg-white/70 backdrop-blur-sm mx-3 flex flex-col gap-4 cursor-default"
      style={{ boxShadow: '0 2px 12px rgba(30,77,61,0.06)' }}>
      {/* Stars */}
      <div className="flex gap-0.5">
        {[...Array(t.rating)].map((_, i) => (
          <span key={i} className="text-gold text-sm">★</span>
        ))}
      </div>
      {/* Quote */}
      <p className="font-inter text-forest/80 text-sm leading-relaxed flex-1">
        "{t.quote}"
      </p>
      {/* Author */}
      <div className="flex items-center gap-3 pt-1 border-t border-forest/6">
        <div className="w-9 h-9 rounded-full bg-forest flex items-center justify-center flex-shrink-0">
          <span className="font-inter text-white text-xs font-semibold">{t.initials}</span>
        </div>
        <div>
          <p className="font-inter text-forest text-xs font-semibold">{t.name}</p>
          <p className="font-inter text-forest/40 text-xs-plus">{t.role} · {t.location}</p>
        </div>
      </div>
    </div>
  )
}

export default function Testimonials() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <section id="testimonials" className="section-pad bg-[#F5F2EA]/50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 mb-12">
        <div ref={ref} className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.45 }}
              className="section-eyebrow mb-3"
            >
              Student Stories
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 14 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.1, duration: 0.55 }}
              className="font-inter font-bold text-forest text-[28px] sm:text-[36px] lg:text-[44px] leading-[1.1] tracking-tight"
            >
              Loved by learners<br />across India
            </motion.h2>
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ delay: 0.22 }}
            className="flex flex-col items-start sm:items-end gap-1"
          >
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => <span key={i} className="text-gold text-lg">★</span>)}
            </div>
            <p className="font-inter text-forest/50 text-sm">4.9 / 5 · 2,300+ reviews</p>
          </motion.div>
        </div>
      </div>

      {/* Marquee */}
      <div className="relative fade-mask-x group">
        <div className="marquee-track group-hover:[animation-play-state:paused]">
          {ALL.map((t, i) => (
            <TestimonialCard key={i} t={t} />
          ))}
        </div>
      </div>
    </section>
  )
}

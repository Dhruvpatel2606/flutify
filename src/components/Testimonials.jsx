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
    <div className="flex-shrink-0 w-[320px] sm:w-[360px] p-6 rounded-2xl border border-[#1E4D3D]/8 bg-white/70 backdrop-blur-sm mx-2.5 flex flex-col gap-4 cursor-default"
      style={{ boxShadow: '0 2px 12px rgba(30,77,61,0.06)' }}>
      {/* Stars */}
      <div className="flex gap-0.5">
        {[...Array(t.rating)].map((_, i) => (
          <span key={i} className="text-[#C8A951] text-sm">★</span>
        ))}
      </div>
      {/* Quote */}
      <p className="font-inter text-[#1E4D3D]/80 text-sm leading-relaxed flex-1">
        "{t.quote}"
      </p>
      {/* Author */}
      <div className="flex items-center gap-3 pt-1 border-t border-[#1E4D3D]/6">
        <div className="w-9 h-9 rounded-full bg-[#1E4D3D] flex items-center justify-center flex-shrink-0">
          <span className="font-inter text-white text-xs font-semibold">{t.initials}</span>
        </div>
        <div>
          <p className="font-inter text-[#1E4D3D] text-xs font-semibold">{t.name}</p>
          <p className="font-inter text-[#1E4D3D]/40 text-[11px]">{t.role} · {t.location}</p>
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
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 mb-12">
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
              className="font-display text-[#1E4D3D]"
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontWeight: 600,
                fontSize: 'clamp(28px, 3vw, 44px)',
                letterSpacing: '-0.025em',
                lineHeight: '1.1',
              }}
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
              {[...Array(5)].map((_, i) => <span key={i} className="text-[#C8A951] text-lg">★</span>)}
            </div>
            <p className="font-inter text-[#1E4D3D]/50 text-sm">4.9 / 5 · 2,300+ reviews</p>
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

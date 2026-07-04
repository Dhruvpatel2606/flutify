/* CTASection.jsx — Final call to action before footer */
import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { ArrowRight, Music2 } from 'lucide-react'

export default function CTASection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section className="section-pad bg-[#FAF8F2]" ref={ref}>
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-[2rem] bg-[#1E4D3D] px-8 py-16 sm:px-12 sm:py-20 text-center"
        >
          {/* Dot texture */}
          <div className="absolute inset-0 dot-grid opacity-15 pointer-events-none" />
          {/* Glow */}
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-[400px] h-[300px] rounded-full bg-[#C8A951]/8 blur-[80px] pointer-events-none" />

          {/* Icon */}
          <div className="relative flex justify-center mb-6">
            <div className="w-14 h-14 rounded-[1rem] bg-[#C8A951]/15 border border-[#C8A951]/20 flex items-center justify-center">
              <Music2 className="w-6 h-6 text-[#C8A951]" />
            </div>
          </div>

          {/* Heading */}
          <h2
            className="relative font-display text-white mb-5 mx-auto max-w-[600px]"
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontWeight: 600,
              fontSize: 'clamp(32px, 4vw, 58px)',
              lineHeight: '1.07',
              letterSpacing: '-0.025em',
            }}
          >
            Begin your journey with<br />
            <span style={{ color: '#C8A951', fontStyle: 'italic' }}>Indian classical music</span>
          </h2>

          <p className="relative text-white/45 font-inter text-[0.9375rem] leading-relaxed max-w-[400px] mx-auto mb-10">
            Free forever for beginners. No credit card required.
            Join 10,000+ students who practice daily.
          </p>

          {/* CTAs */}
          <div className="relative flex flex-wrap items-center justify-center gap-3">
            <a href="#practice" id="cta-start" className="btn-gold !px-8 !py-4 !text-base">
              Start practicing free
              <ArrowRight className="w-4 h-4" />
            </a>
            <a href="#songs" id="cta-songs"
              className="flex items-center gap-2 px-8 py-4 rounded-full border border-white/15 text-white/70 font-inter text-base hover:text-white hover:border-white/30 transition-all duration-200"
            >
              Browse songs
            </a>
          </div>

          {/* Sub note */}
          <p className="relative text-white/25 font-inter text-xs mt-6">
            Free 14-day trial of Premium · Cancel anytime
          </p>
        </motion.div>
      </div>
    </section>
  )
}

/* CTASection.jsx — Final call to action before footer */
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import { ArrowRight, Music2 } from 'lucide-react'

export default function CTASection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section className="section-pad bg-ivory" ref={ref}>
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-[2rem] bg-forest px-8 py-16 sm:px-12 sm:py-20 text-center"
        >
          {/* Dot texture */}
          <div className="absolute inset-0 dot-grid opacity-15 pointer-events-none" />
          {/* Glow */}
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-[400px] h-[300px] rounded-full bg-gold/8 blur-[80px] pointer-events-none" />

          {/* Icon */}
          <div className="relative flex justify-center mb-6">
            <div className="w-14 h-14 rounded-[1rem] bg-gold/15 border border-gold/20 flex items-center justify-center">
              <Music2 className="w-6 h-6 text-gold" />
            </div>
          </div>

          {/* Heading */}
          <h2
            className="relative font-inter font-bold text-white mb-6 mx-auto max-w-[600px] text-[32px] sm:text-[45px] lg:text-[58px] leading-[1.07] tracking-tight"
          >
            Begin your journey with<br />
            <span className="text-gold">Indian classical music</span>
          </h2>

          <p className="relative text-white/55 font-inter text-[0.9375rem] leading-relaxed max-w-[440px] mx-auto mb-10">
            Practice Sargam, Alankars, Breath Control, and Raags with real-time pitch feedback.
          </p>

          {/* CTAs */}
          <div className="relative flex flex-wrap items-center justify-center gap-3">
            <Link to="/practice" id="cta-start" className="btn-gold !px-8 !py-4 !text-base group">
              Start practicing free
              <motion.div
                animate={{ x: [0, 4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              >
                <ArrowRight className="w-4 h-4" />
              </motion.div>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

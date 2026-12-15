import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Button } from '../ui/Button'
import heroImage from '../../assets/hero-flute.png'

const words = [
  { text: 'Practice.', italic: false },
  { text: 'Play.', italic: true },
  { text: 'Perfect.', italic: false },
]

export default function HeroSection() {
  return (
    <section
      id="home"
      className="relative pt-[100px] pb-10 lg:pt-[120px] lg:pb-20 overflow-hidden bg-ivory"
      style={{
        backgroundImage:
          'radial-gradient(circle at 85% 15%, rgba(200,169,81,0.09) 0%, transparent 45%), radial-gradient(circle at 12% 85%, rgba(46,125,50,0.06) 0%, transparent 42%)',
      }}
    >

      {/* Dot grid bg */}
      <div className="absolute inset-0 dot-grid opacity-100 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-10 w-full relative z-10">
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-16 items-center">

          {/* ── LEFT ────────────────────── */}
          <div className="flex flex-col gap-8 max-w-xl">

            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex items-center gap-2"
            >
              <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-forest/12 bg-forest/4 w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-bamboo animate-pulse" />
                <span className="section-eyebrow !text-forest/60 !tracking-[0.08em]">AI-Powered · Indian Classical</span>
              </div>
            </motion.div>

            {/* Heading */}
            <div>
              {words.map((w, i) => (
                <motion.div
                  key={w.text}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.14, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                >
                  <span
                    className="block font-display"
                    style={{
                      fontFamily: "'Cormorant Garamond', Georgia, serif",
                      fontWeight: w.italic ? 400 : 600,
                      fontStyle: w.italic ? 'italic' : 'normal',
                      fontSize: 'clamp(54px, 7vw, 96px)',
                      lineHeight: '1.0',
                      color: w.italic ? '#A8892F' : '#1E4D3D',
                      letterSpacing: '-0.025em',
                    }}
                  >
                    {w.text}
                  </span>
                </motion.div>
              ))}
            </div>

            {/* Sub */}
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55, duration: 0.6 }}
              className="text-forest/55 font-inter text-[1rem] leading-[1.7] max-w-[400px]"
            >
              Practice with confidence. Flutify listens while you play, analyzes your pitch, breath and timing, and helps you improve note by note.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.68, duration: 0.55 }}
              className="flex flex-wrap items-center gap-3"
            >
              <Button to="/practice" id="hero-cta-primary" variant="primary" size="lg">
                Start practicing free
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </motion.div>

            {/* Trust */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.82 }}
              className="flex items-center gap-4 flex-wrap"
            >
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {['🎵', '🎶', '🎼', '🎵'].map((e, i) => (
                    <div key={i} className="w-[26px] h-[26px] rounded-full bg-[#F3F0E8] border-2 border-ivory flex items-center justify-center text-2xs">{e}</div>
                  ))}
                </div>
                <span className="text-xs-plus text-forest/45 font-inter whitespace-nowrap">Real-time Pitch AI</span>
              </div>
              <div className="w-px h-4 bg-forest/12" />
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-bamboo" />
                <span className="text-xs-plus text-forest/45 font-inter whitespace-nowrap">Tanpura &amp; Tabla Sync</span>
              </div>
              <div className="w-px h-4 bg-forest/12" />
              <span className="text-xs-plus text-forest/45 font-inter whitespace-nowrap">Free forever</span>
            </motion.div>
          </div>

          {/* ── RIGHT — Clean hero image ── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.2, 0, 0, 1] }}
            className="relative"
          >
            <div className="relative overflow-hidden rounded-[2.5rem] shadow-[0_32px_80px_rgba(30,77,61,0.18)]">
              <img
                src={heroImage}
                alt="Premium bamboo bansuri flute on ivory silk with peacock feather"
                className="w-full object-cover"
                style={{ aspectRatio: '1.05', minHeight: '320px' }}
              />
              {/* Subtle vignette */}
              <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-forest/12 rounded-[2.5rem]" />
            </div>
          </motion.div>

        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-ivory to-transparent pointer-events-none" />
    </section>
  )
}

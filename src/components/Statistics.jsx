import { useRef, useEffect, useState } from 'react'
import { motion, useInView } from 'framer-motion'

const STATS = [
  { id: 'songs',    end: 1000, suffix: '+', label: 'Songs in Library',       sub: 'Classical · Folk · Devotional' },
  { id: 'raags',    end: 200,  suffix: '+', label: 'Raags Covered',           sub: 'With theory & exercises' },
  { id: 'accuracy', end: 95,   suffix: '%', label: 'Accuracy Improvement',    sub: 'Avg. within 60 days' },
  { id: 'students', end: 10,   suffix: 'K+',label: 'Active Students',          sub: 'Across 30+ countries' },
]

function CountUp({ end, suffix, run }) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!run) return
    let frame = 0
    const total = 72
    const timer = setInterval(() => {
      frame++
      const progress = frame / total
      const eased = 1 - Math.pow(1 - progress, 3)
      setVal(Math.floor(eased * end))
      if (frame >= total) { setVal(end); clearInterval(timer) }
    }, 16)
    return () => clearInterval(timer)
  }, [run, end])

  return <>{val}{suffix}</>
}

export default function Statistics() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section id="stats" className="relative overflow-hidden bg-[#1E4D3D] py-20 lg:py-28">
      {/* Dot grid overlay */}
      <div className="absolute inset-0 dot-grid opacity-15 pointer-events-none" />
      {/* Glow accents */}
      <div className="absolute top-0 left-1/3 w-[400px] h-[400px] rounded-full bg-[#C8A951]/6 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[320px] h-[320px] rounded-full bg-[#2E7D32]/10 blur-[100px] pointer-events-none" />

      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 relative" ref={ref}>

        {/* Heading */}
        <div className="text-center mb-16">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.45 }}
            className="section-eyebrow !text-[#C8A951]/60 mb-4"
          >
            By The Numbers
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="font-display text-white"
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontWeight: 600,
              fontSize: 'clamp(30px, 3.5vw, 48px)',
              letterSpacing: '-0.025em',
              lineHeight: '1.1',
            }}
          >
            The platform speaks for itself
          </motion.h2>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/6 rounded-3xl overflow-hidden">
          {STATS.map((s, i) => (
            <motion.div
              key={s.id}
              id={`stat-${s.id}`}
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ delay: 0.2 + i * 0.1, duration: 0.6 }}
              className="flex flex-col items-center text-center gap-2.5 bg-[#1E4D3D] px-8 py-12 hover:bg-[#1A4334] transition-colors duration-300"
            >
              <div
                className="font-display text-[#C8A951]"
                style={{
                  fontFamily: "'Cormorant Garamond', Georgia, serif",
                  fontWeight: 600,
                  fontSize: 'clamp(44px, 5vw, 70px)',
                  lineHeight: 1,
                  letterSpacing: '-0.02em',
                }}
              >
                <CountUp end={s.end} suffix={s.suffix} run={inView} />
              </div>
              <p className="text-white font-inter text-[0.8125rem] font-semibold">{s.label}</p>
              <p className="text-white/30 font-inter text-[11px]">{s.sub}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

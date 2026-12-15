import { useRef, useEffect, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { api } from '../../lib/api'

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
  const [overview, setOverview] = useState({
    averageAccuracy: 0,
    completedSessions: 0,
    totalUsers: 0,
  })

  useEffect(() => {
    api.getOverview()
      .then((res) => {
        if (res?.data) {
          setOverview({
            averageAccuracy: Math.round(res.data.averageAccuracy ?? 0),
            completedSessions: res.data.completedSessions ?? 0,
            totalUsers: res.data.totalUsers ?? 0,
          })
        }
      })
      .catch(() => {})
  }, [])

  const stats = [
    {
      id: 'accuracy',
      end: overview.averageAccuracy,
      suffix: '%',
      label: 'Average Pitch Accuracy',
      sub: 'Live average across all completed sessions',
    },
    {
      id: 'sessions',
      end: overview.completedSessions,
      suffix: '',
      label: 'Completed Riyaz Sessions',
      sub: `${overview.totalUsers} active flautists on Flutify`,
    },
  ]

  return (
    <section
      id="stats"
      className="relative overflow-hidden bg-forest py-20 lg:py-28"
      style={{
        backgroundImage:
          'radial-gradient(circle at 35% 0%, rgba(200,169,81,0.1) 0%, transparent 45%), radial-gradient(circle at 75% 100%, rgba(46,125,50,0.14) 0%, transparent 45%)',
      }}
    >
      {/* Dot grid overlay */}
      <div className="absolute inset-0 dot-grid opacity-15 pointer-events-none" />

      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 relative" ref={ref}>

        {/* Heading */}
        <div className="text-center mb-16">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.45 }}
            className="section-eyebrow !text-gold/60 mb-4"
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-white/6 rounded-3xl overflow-hidden max-w-3xl mx-auto">
          {stats.map((s) => (
            <div
              key={s.id}
              id={`stat-${s.id}`}
              className="flex flex-col items-start text-left gap-2 bg-forest px-8 py-10 hover:bg-[#1A4334] transition-[background-color,transform] duration-150 hover:scale-[1.01] relative"
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="font-inter font-bold text-4xl text-gold tracking-tight leading-none">
                  <CountUp end={s.end} suffix={s.suffix} run={inView} />
                </span>
              </div>
              <p className="text-white font-inter text-[13px] font-semibold tracking-wide uppercase">{s.label}</p>
              <p className="text-white/40 font-inter text-xs mt-1 leading-relaxed max-w-[200px]">{s.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

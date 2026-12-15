import { useRef, useState, useEffect } from 'react'
import { motion, useInView } from 'framer-motion'
import { Flame, Target, TrendingUp } from 'lucide-react'
import { useAnimatedNumber } from '../../hooks/useAnimatedNumber'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../lib/api'
import { DAILY_ROUTINE_ITEMS, getDailyRoutineCompletedIds } from '../../lib/dailyRoutine'

/* ── Mini waveform ─────────────────────────────── */
function Waveform() {
  const bars = [10, 16, 26, 18, 32, 22, 28, 16, 22, 12]
  return (
    <div className="flex items-end gap-[3px] h-7">
      {bars.map((h, i) => (
        <div
          key={i}
          className="wave-bar rounded-full"
          style={{
            width: '3px',
            height: `${h}px`,
            background: 'linear-gradient(to top, #2E7D32, rgba(200,169,81,0.8))',
            '--dur': `${0.5 + i * 0.08}s`,
            animationDelay: `${i * 0.06}s`,
          }}
        />
      ))}
    </div>
  )
}

/* ── Ring ────────────────────────────────────── */
function Ring({ pct = 65, size = 44, stroke = 3, inView }) {
  const r = (size - stroke * 2) / 2
  const circ = 2 * Math.PI * r
  const offset = inView ? circ - (pct / 100) * circ : circ
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="flex-shrink-0">
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(30,77,61,0.08)" strokeWidth={stroke} />
      <circle
        cx={size/2} cy={size/2} r={r}
        fill="none" stroke="#C8A951"
        strokeWidth={stroke} strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={offset}
        className="ring-progress"
        style={{ transition: inView ? 'stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1) 0.3s' : 'none' }}
      />
    </svg>
  )
}

export default function MetricsBar() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const { isAuthenticated, streak } = useAuth()
  const [overview, setOverview] = useState(null)
  const [userStats, setUserStats] = useState(null)
  const [completedIds, setCompletedIds] = useState(() => getDailyRoutineCompletedIds())

  useEffect(() => {
    const sync = () => setCompletedIds(getDailyRoutineCompletedIds())
    window.addEventListener('flutify-daily-routine-updated', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('flutify-daily-routine-updated', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  useEffect(() => {
    api.getOverview()
      .then((res) => { if (res?.data) setOverview(res.data) })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!isAuthenticated) {
      setUserStats(null)
      return
    }
    api.getProgressStats()
      .then((res) => { if (res?.data) setUserStats(res.data) })
      .catch(() => {})
  }, [isAuthenticated])

  const totalRoutine = DAILY_ROUTINE_ITEMS.length
  const completedRoutine = completedIds.length
  const routinePct = Math.round((completedRoutine / totalRoutine) * 100)
  const doneMinutes = Math.round((completedRoutine / totalRoutine) * 25)
  const remainingMinutes = Math.max(0, 25 - doneMinutes)

  const targetAccuracy = isAuthenticated && userStats
    ? Number(userStats.averageAccuracy ?? 0)
    : Number(overview?.averageAccuracy ?? 0)
  const targetStreak = isAuthenticated ? Number(streak ?? 0) : Number(overview?.completedSessions ?? 0)

  const animatedAccuracy = useAnimatedNumber(inView ? targetAccuracy : 0, { decimals: 1, delay: 0.18 })
  const animatedStreak = useAnimatedNumber(inView ? targetStreak : 0, { decimals: 0, delay: 0.26 })

  return (
    <section ref={ref} className="bg-ivory">
      <div className="divider" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-7xl mx-auto px-6 lg:px-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-forest/6">

          {/* ── Card 1: Today's Goal ── */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.1, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-6 px-6 lg:px-8 py-8 group hover:bg-forest/[0.015] transition-colors duration-300"
          >
            {/* Icon */}
            <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gold/10 border border-gold/15 flex items-center justify-center group-hover:bg-gold/15 transition-colors duration-300">
              <Target className="w-[18px] h-[18px] text-gold" strokeWidth={2} />
            </div>

            {/* Ring + label */}
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <div className="relative flex-shrink-0">
                <Ring pct={routinePct} inView={inView} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-inter text-2xs font-bold text-forest tabular-nums">{routinePct}%</span>
                </div>
              </div>
              <div className="min-w-0">
                <p className="font-inter text-2xs text-forest/40 uppercase tracking-[0.1em] font-medium mb-1">Daily Routine</p>
                <p className="font-inter text-sm font-semibold text-forest">25 minutes planned</p>
                <div className="flex items-center gap-2 mt-2">
                  <div className="h-1 w-20 bg-forest/8 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={inView ? { width: `${routinePct}%` } : {}}
                      transition={{ delay: 0.5, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-bamboo to-gold"
                    />
                  </div>
                  <span className="font-inter text-2xs text-forest/35 tabular-nums">{doneMinutes} min completed</span>
                </div>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-bamboo animate-pulse flex-shrink-0" />
                  <span className="font-inter text-2xs font-medium text-bamboo tabular-nums">
                    {remainingMinutes === 0 ? 'All done today!' : `Remaining ${remainingMinutes} minutes`}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ── Card 2: Accuracy ── */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.18, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-6 px-6 lg:px-8 py-8 group hover:bg-forest/[0.015] transition-colors duration-300"
          >
            {/* Icon */}
            <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-bamboo/8 border border-bamboo/12 flex items-center justify-center group-hover:bg-bamboo/14 transition-colors duration-300">
              <TrendingUp className="w-4 h-4 text-bamboo" strokeWidth={2} />
            </div>

            {/* Data */}
            <div className="flex-1 min-w-0">
              <p className="font-inter text-2xs text-forest/40 uppercase tracking-[0.1em] font-medium mb-1">
                {isAuthenticated ? 'Your Accuracy' : 'Avg Accuracy'}
              </p>

              {/* Composed stat — label + value + trend, not a giant number */}
              <div className="flex items-baseline gap-1.5">
                <span className="font-inter text-2xl font-bold text-forest leading-none tabular-nums">{animatedAccuracy}</span>
                <span className="font-inter text-sm font-medium text-forest/50">%</span>
              </div>
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="font-inter text-xs-plus font-semibold text-bamboo">
                  {animatedAccuracy >= 85 ? 'Excellent consistency this week' : animatedAccuracy >= 70 ? 'Good progress this week' : animatedAccuracy > 0 ? 'Keep it up this week' : 'Start practicing today'}
                </span>
              </div>
              <div className="mt-2.5">
                <Waveform />
              </div>
            </div>
          </motion.div>

          {/* ── Card 3: Streak ── */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.26, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-6 px-6 lg:px-8 py-8 group hover:bg-forest/[0.015] transition-colors duration-300"
          >
            {/* Icon */}
            <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center group-hover:bg-orange-100/60 transition-colors duration-300">
              <Flame className="w-4 h-4 text-orange-500" strokeWidth={2} />
            </div>

            {/* Data */}
            <div className="flex-1 min-w-0">
              <p className="font-inter text-2xs text-forest/40 uppercase tracking-[0.1em] font-medium mb-1">
                {isAuthenticated ? 'Current Streak' : 'Sessions Completed'}
              </p>

              {/* Composed — value + unit, not dominant display type */}
              <div className="flex items-baseline gap-1.5">
                <span className="font-inter text-2xl font-bold text-forest leading-none tabular-nums">{animatedStreak}</span>
                <span className="font-inter text-sm font-medium text-forest/50">
                  {isAuthenticated ? 'Days' : 'Total'}
                </span>
              </div>
              <p className="font-inter text-2xs font-medium text-forest/55 mt-1">
                {isAuthenticated
                  ? `${userStats?.completedSessions ?? 0} sessions completed`
                  : `${overview?.totalUsers ?? 0} registered flautists`}
              </p>

              {/* Compact streak chart */}
              <div className="flex items-end gap-1 mt-2.5">
                {[6, 7, 5, 7, 7, 6, 7].map((v, i) => (
                  <motion.div
                    key={i}
                    initial={{ scaleY: 0 }}
                    animate={inView ? { scaleY: 1 } : {}}
                    transition={{ delay: 0.35 + i * 0.05, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformOrigin: 'bottom', height: `${v * 3}px` }}
                    className={`flex-1 rounded-sm transition-colors ${i === 6 ? 'bg-orange-400' : 'bg-orange-100'}`}
                  />
                ))}
              </div>
              <p className="font-inter text-3xs text-forest/25 mt-1 uppercase tracking-widest">Last 7 days</p>
            </div>
          </motion.div>

        </div>
      </motion.div>

      <div className="divider" />
    </section>
  )
}

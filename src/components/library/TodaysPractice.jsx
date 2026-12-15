import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Circle, Clock, Sparkles, Play } from 'lucide-react'
import { getPracticeSessionUrl } from '../../data'
import { api } from '../../lib/api'
import { useAuth } from '../../context/AuthContext'
import {
  DAILY_ROUTINE_ITEMS,
  getDailyRoutineCompletedIds,
  getTodayDateKey,
  mergeDailyRoutineCompletedIds,
} from '../../lib/dailyRoutine'

export default function TodaysPractice({ exercises = [] }) {
  const { isAuthenticated } = useAuth()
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
    if (!isAuthenticated) return
    let active = true
    api.getDailyRoutine(getTodayDateKey())
      .then((res) => {
        if (!active) return
        const remoteIds = res?.data?.completedIds || []
        const merged = mergeDailyRoutineCompletedIds(remoteIds)
        setCompletedIds(merged)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [isAuthenticated])

  const items = DAILY_ROUTINE_ITEMS.map((item) => ({
    ...item,
    completed: completedIds.includes(item.id),
    url: item.matchTitle ? getPracticeSessionUrl(exercises, item.matchTitle) : '/practice/session',
  }))

  const completedCount = items.filter((i) => i.completed).length
  const totalCount = items.length
  const completionPct = Math.round((completedCount / totalCount) * 100)
  const nextItem = items.find((i) => !i.completed) || items[0]
  const allDone = completedCount === totalCount

  return (
    <section>
      <div className="flex flex-col lg:flex-row gap-8 items-stretch">

        {/* Main Daily Routine Card */}
        <div
          className="flex-1 relative overflow-hidden rounded-[24px] sm:rounded-[32px] bg-forest text-white p-6 sm:p-8 md:p-10 shadow-[0_20px_50px_rgba(30,77,61,0.18)]"
          style={{ backgroundImage: 'radial-gradient(circle at 95% 5%, rgba(200,169,81,0.18) 0%, transparent 45%)' }}
        >
          {/* Subtle noise/texture */}
          <div className="absolute inset-0 dot-grid opacity-10 pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row gap-10 md:items-center justify-between">
            <div className="max-w-md">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-gold" />
                <span className="font-inter text-xs font-semibold text-gold uppercase tracking-[0.1em]">
                  Daily Riyaz Plan
                </span>
              </div>
              <h2 className="font-inter text-[36px] sm:text-[40px] font-bold leading-tight mb-4 tracking-tight text-white">
                Daily Routine
              </h2>
              <p className="font-inter text-sm text-white/70 leading-relaxed mb-6">
                Complete each step in your daily Bansuri routine — every exercise automatically ticks off as soon as you finish it.
              </p>

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-white/50" />
                  <span className="font-inter text-sm font-medium">25 Minutes</span>
                </div>
                <div className="w-1 h-1 rounded-full bg-white/20" />
                <div className="flex items-center gap-2">
                  <span className="font-inter text-sm font-medium text-gold">
                    {completionPct}% Complete ({completedCount}/{totalCount})
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Auto-Ticking Checklist */}
            <div className="flex-1 max-w-sm w-full bg-white/5 rounded-[24px] p-6 border border-white/10">
              <div className="flex flex-col gap-3">
                {items.map((item) => (
                  <Link
                    key={item.id}
                    to={item.url}
                    state={{ exercise: item.exercise, dailyRoutineId: item.id }}
                    className={`group flex items-center gap-3 px-2.5 py-2 -mx-2.5 rounded-xl hover:bg-white/10 transition-[opacity,background-color] duration-150 ${
                      item.completed ? 'opacity-65' : 'opacity-100'
                    }`}
                  >
                    {item.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-gold flex-shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-white/35 group-hover:text-gold flex-shrink-0 transition-colors" />
                    )}
                    <span
                      className={`font-inter text-sm flex-1 ${
                        item.completed ? 'line-through text-white/70' : 'text-white font-medium'
                      }`}
                    >
                      {item.title}
                    </span>
                    <span className="font-inter text-xs text-white/45 flex items-center gap-1.5">
                      {item.time}
                      {!item.completed && (
                        <Play className="w-3 h-3 text-gold opacity-0 group-hover:opacity-100 transition-opacity" fill="currentColor" />
                      )}
                    </span>
                  </Link>
                ))}
              </div>

              <Link
                to={nextItem.url}
                state={{ exercise: nextItem.exercise, dailyRoutineId: nextItem.id }}
                className="mt-6 w-full py-4 rounded-[16px] bg-gold text-forest font-inter text-sm font-semibold flex items-center justify-center hover:bg-[#D4B86A] transition-colors shadow-lg"
              >
                {allDone
                  ? 'All Done Today ✓ · Practice Again'
                  : completedCount === 0
                    ? 'Start Daily Routine'
                    : 'Continue Routine'}
              </Link>
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}

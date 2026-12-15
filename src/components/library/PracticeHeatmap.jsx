import { Calendar, TrendingUp } from 'lucide-react'

function toDateKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export default function PracticeHeatmap({ history = [] }) {
  // Build 28-day map from real practice history
  const dayStats = {}
  for (const session of history) {
    const dt = new Date(session.startedAt || session.completedAt || Date.now())
    const key = toDateKey(dt)
    if (!dayStats[key]) {
      dayStats[key] = { sessions: 0, seconds: 0 }
    }
    dayStats[key].sessions += 1
    dayStats[key].seconds += session.durationSeconds || 0
  }

  const days = []
  const today = new Date()
  for (let i = 27; i >= 0; i -= 1) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const key = toDateKey(d)
    const entry = dayStats[key] || { sessions: 0, seconds: 0 }
    const mins = Math.round(entry.seconds / 60)
    days.push({
      key,
      label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      sessions: entry.sessions,
      mins,
    })
  }

  const activeDaysCount = days.filter((d) => d.sessions > 0).length
  const recentSessions = [...history]
    .filter((s) => s.status === 'COMPLETED' || s.result?.accuracy !== undefined)
    .sort((a, b) => new Date(a.startedAt || 0).getTime() - new Date(b.startedAt || 0).getTime())
    .slice(-7)

  return (
    <section>
      <div className="mb-8">
        <h2 className="font-inter text-[32px] sm:text-[36px] font-bold text-forest tracking-tight mb-2">
          Riyaz Consistency
        </h2>
        <p className="font-inter text-sm text-forest/60">
          Your 28-day practice calendar and recent accuracy trend from saved sessions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 28-Day Heatmap */}
        <div className="p-6 sm:p-7 rounded-[24px] bg-white border border-forest/8 shadow-[0_8px_24px_rgba(30,77,61,0.03)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-bamboo" />
              <h3 className="font-inter text-sm font-semibold text-forest">Last 28 Days</h3>
            </div>
            <span className="font-inter text-xs font-semibold text-bamboo tabular-nums">
              {activeDaysCount} active {activeDaysCount === 1 ? 'day' : 'days'}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {days.map((day) => {
              const levelClass =
                day.sessions === 0
                  ? 'bg-forest/6 border-forest/6'
                  : day.mins >= 15 || day.sessions >= 3
                    ? 'bg-forest border-forest text-white'
                    : day.mins >= 5 || day.sessions >= 2
                      ? 'bg-bamboo/75 border-bamboo/80 text-white'
                      : 'bg-bamboo/30 border-bamboo/40 text-forest'

              return (
                <div
                  key={day.key}
                  title={`${day.label}: ${day.sessions} session${day.sessions === 1 ? '' : 's'} (${day.mins}m)`}
                  className={`h-10 rounded-xl border flex flex-col items-center justify-center transition-transform duration-150 hover:scale-105 ${levelClass}`}
                >
                  <span className="font-inter text-[10px] font-semibold leading-none tabular-nums">
                    {day.key.slice(-2)}
                  </span>
                  {day.sessions > 0 && (
                    <span className="font-inter text-[9px] opacity-80 mt-0.5 tabular-nums">
                      {day.mins > 0 ? `${day.mins}m` : `${day.sessions}x`}
                    </span>
                  )}
                </div>
              )
            })}
          </div>

          <div className="flex items-center justify-end gap-2 mt-4 font-inter text-[10px] text-forest/45">
            <span>Less</span>
            <span className="w-3 h-3 rounded bg-forest/6 border border-forest/10" />
            <span className="w-3 h-3 rounded bg-bamboo/30" />
            <span className="w-3 h-3 rounded bg-bamboo/75" />
            <span className="w-3 h-3 rounded bg-forest" />
            <span>More</span>
          </div>
        </div>

        {/* Last 7 Sessions Accuracy Trend */}
        <div className="p-6 sm:p-7 rounded-[24px] bg-white border border-forest/8 shadow-[0_8px_24px_rgba(30,77,61,0.03)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-gold" />
              <h3 className="font-inter text-sm font-semibold text-forest">Accuracy Trend</h3>
            </div>
            <span className="font-inter text-xs text-forest/50">Last 7 sessions</span>
          </div>

          {recentSessions.length === 0 ? (
            <div className="flex-1 flex items-center justify-center rounded-2xl bg-ivory border border-forest/6 p-6 text-center">
              <p className="font-inter text-xs text-forest/55">
                Sign in and complete a session to see your accuracy trend here.
              </p>
            </div>
          ) : (
            <div className="flex items-end gap-3 h-40 pt-4">
              {recentSessions.map((s, idx) => {
                const acc = Math.max(8, Math.min(100, Math.round(s.result?.accuracy ?? 0)))
                const label = (s.exercise?.title || `S${idx + 1}`).split(' ')[0]
                return (
                  <div key={s.id || idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <span className="font-inter text-[10px] font-bold text-forest tabular-nums">
                      {Math.round(s.result?.accuracy ?? 0)}%
                    </span>
                    <div className="w-full max-w-[36px] flex-1 bg-forest/6 rounded-xl flex items-end overflow-hidden">
                      <div
                        className="w-full rounded-xl bg-gradient-to-t from-forest to-bamboo transition-[height] duration-300"
                        style={{ height: `${acc}%` }}
                      />
                    </div>
                    <span className="font-inter text-[10px] text-forest/55 truncate max-w-full">
                      {label}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

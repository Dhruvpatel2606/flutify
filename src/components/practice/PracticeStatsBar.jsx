import { memo } from 'react'
import { Target, AlertCircle, TrendingUp, Flame, Clock } from 'lucide-react'

const STAT_ITEMS = [
  { key: 'correct',  label: 'Correct',   icon: Target,       color: 'text-bamboo' },
  { key: 'incorrect',label: 'Incorrect', icon: AlertCircle,  color: 'text-orange-500' },
  { key: 'accuracy', label: 'Accuracy',  icon: TrendingUp,   color: 'text-gold',  suffix: '%' },
  { key: 'streak',   label: 'Streak',    icon: Flame,        color: 'text-orange-500',  suffix: 'x' },
  { key: 'time',     label: 'Time',      icon: Clock,        color: 'text-forest/60' },
]

function PracticeStatsBar({ stats }) {
  const { correct = 0, incorrect = 0, accuracy = 100, streak = 0, time = '0:00' } = stats
  const values = { correct, incorrect, accuracy, streak, time }

  return (
    <div className="flex-shrink-0 h-11 border-t border-forest/8 bg-ivory/95 flex items-center justify-center px-6 relative z-30">
      <div className="flex items-center gap-0 divide-x divide-forest/8">
        {STAT_ITEMS.map(({ key, label, icon: Icon, color, suffix = '' }) => (
          <div key={key} className="flex items-center gap-2 px-4">
            <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${color}`} strokeWidth={2} />
            <div className="flex items-baseline gap-1">
              <span className="font-inter text-sm font-semibold text-forest tabular-nums leading-none">
                {values[key]}{suffix}
              </span>
              <span className="font-inter text-2xs text-forest/35 hidden sm:inline">{label}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default memo(PracticeStatsBar)

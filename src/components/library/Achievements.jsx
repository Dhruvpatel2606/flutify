import { motion } from 'framer-motion'
import { Award, Flame, Star, CheckCircle, Trophy } from 'lucide-react'
import { Card } from '../ui/Card'

const MotionCard = motion.create(Card)

const ACHIEVEMENTS = [
  { id: 1, title: '7 Day Streak',   icon: Flame,       color: 'var(--color-gold, #C8A951)', date: 'Today' },
  { id: 2, title: 'First Practice', icon: Star,        color: 'var(--color-bamboo, #2E7D32)', date: 'May 12' },
  { id: 3, title: 'Perfect Sa',     icon: CheckCircle, color: 'var(--color-bamboo, #2E7D32)', date: 'May 14' },
  { id: 4, title: 'Level 1 Done',   icon: Award,       color: 'var(--color-gold, #C8A951)', date: 'May 15' },
  { id: 5, title: 'Rhythm Master',  icon: Trophy,      color: 'var(--color-forest, #1E4D3D)', locked: true }
]

export default function Achievements({ stats = null }) {
  const items = stats
    ? [
        { id: 1, title: 'First Practice', icon: Star, color: 'var(--color-bamboo, #2E7D32)', date: 'Unlocked', locked: (stats.completedSessions ?? 0) < 1 },
        { id: 2, title: '5 Sessions Done', icon: Flame, color: 'var(--color-gold, #C8A951)', date: 'Unlocked', locked: (stats.completedSessions ?? 0) < 5 },
        { id: 3, title: 'Perfect Sa (85%+)', icon: CheckCircle, color: 'var(--color-bamboo, #2E7D32)', date: 'Unlocked', locked: (stats.averageAccuracy ?? 0) < 85 },
        { id: 4, title: '10 Min Riyaz', icon: Award, color: 'var(--color-gold, #C8A951)', date: 'Unlocked', locked: (stats.totalPracticeTimeSeconds ?? 0) < 600 },
        { id: 5, title: 'Rhythm Master', icon: Trophy, color: 'var(--color-forest, #1E4D3D)', date: 'Unlocked', locked: (stats.completedSessions ?? 0) < 15 },
      ]
    : ACHIEVEMENTS

  return (
    <section>
      <div className="mb-10 flex items-center justify-between">
        <div>
          <h2 className="font-inter text-[32px] sm:text-[36px] font-bold text-forest tracking-tight mb-2">
            Achievements
          </h2>
          <p className="font-inter text-sm text-forest/60 max-w-2xl">
            Milestones and badges earned on your Bansuri journey.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {items.map((ach, i) => {
          const Icon = ach.icon
          return (
            <MotionCard
              key={ach.id}
              variant={ach.locked ? 'forest' : 'solid'}
              interactive={!ach.locked}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className={`p-4 sm:p-6 flex flex-col items-start text-left
                ${ach.locked ? 'opacity-60 grayscale-[0.8]' : ''}`}
            >
              <div className="relative w-12 h-12 rounded-[14px] flex items-center justify-center mb-4"
                   style={{ backgroundColor: ach.locked ? 'rgba(30,77,61,0.05)' : `${ach.color}15` }}>
                <Icon className="w-5 h-5" style={{ color: ach.locked ? 'rgba(30,77,61,0.4)' : ach.color }} />
                
                {/* Decorative dots for unlocked */}
                {!ach.locked && (
                  <>
                    <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full border border-white" style={{ backgroundColor: ach.color }} />
                  </>
                )}
              </div>
              
              <h3 className="font-inter text-sm font-semibold text-forest mb-1">
                {ach.title}
              </h3>
              <p className="font-inter text-2xs text-forest/40 uppercase tracking-[0.08em] font-medium">
                {ach.locked ? 'Locked' : `Earned ${ach.date}`}
              </p>
            </MotionCard>
          )
        })}
      </div>
    </section>
  )
}

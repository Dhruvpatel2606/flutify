import { motion } from 'framer-motion'
import { Award, Flame, Star, CheckCircle, Trophy } from 'lucide-react'

const ACHIEVEMENTS = [
  { id: 1, title: '7 Day Streak',   icon: Flame,       color: '#C8A951', date: 'Today' },
  { id: 2, title: 'First Practice', icon: Star,        color: '#2E7D32', date: 'May 12' },
  { id: 3, title: 'Perfect Sa',     icon: CheckCircle, color: '#2E7D32', date: 'May 14' },
  { id: 4, title: 'Level 1 Done',   icon: Award,       color: '#C8A951', date: 'May 15' },
  { id: 5, title: 'Rhythm Master',  icon: Trophy,      color: '#1E4D3D', locked: true }
]

export default function Achievements() {
  return (
    <section>
      <div className="mb-10 flex items-center justify-between">
        <div>
          <h2 className="font-display text-[2.25rem] font-semibold text-[#1E4D3D] mb-2"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
            Achievements
          </h2>
          <p className="font-inter text-sm text-[#1E4D3D]/60 max-w-2xl">
            Milestones and badges earned on your Bansuri journey.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {ACHIEVEMENTS.map((ach, i) => {
          const Icon = ach.icon
          return (
            <motion.div
              key={ach.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className={`p-4 sm:p-6 rounded-[24px] border flex flex-col items-center text-center transition-all duration-300
                ${ach.locked 
                  ? 'bg-[#FAF8F2] border-[#1E4D3D]/5 opacity-60 grayscale-[0.8]' 
                  : 'bg-white border-[#1E4D3D]/10 shadow-[0_8px_24px_rgba(30,77,61,0.03)] hover:shadow-[0_16px_40px_rgba(30,77,61,0.06)] hover:-translate-y-1'
                }`}
            >
              <div className="relative w-16 h-16 rounded-full flex items-center justify-center mb-4"
                   style={{ backgroundColor: ach.locked ? 'rgba(30,77,61,0.05)' : `${ach.color}15` }}>
                <Icon className="w-7 h-7" style={{ color: ach.locked ? 'rgba(30,77,61,0.4)' : ach.color }} />
                
                {/* Decorative dots for unlocked */}
                {!ach.locked && (
                  <>
                    <div className="absolute top-0 right-0 w-2 h-2 rounded-full" style={{ backgroundColor: ach.color }} />
                    <div className="absolute bottom-1 left-0 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: ach.color, opacity: 0.6 }} />
                  </>
                )}
              </div>
              
              <h3 className="font-inter text-sm font-semibold text-[#1E4D3D] mb-1">
                {ach.title}
              </h3>
              <p className="font-inter text-[10px] text-[#1E4D3D]/40 uppercase tracking-[0.1em]">
                {ach.locked ? 'Locked' : `Earned ${ach.date}`}
              </p>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}

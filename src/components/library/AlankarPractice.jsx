import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Lock, Play, GraduationCap } from 'lucide-react'
import { getPracticeSessionUrl } from '../../data'

const LEVELS = [
  { level: 1, title: 'Beginner Alankars', desc: 'Simple 3-4 note patterns.', locked: false, progress: 100 },
  { level: 2, title: 'Intermediate Patterns', desc: 'Complex leaps and jumps.', locked: false, progress: 65 },
  { level: 3, title: 'Advanced Sequences', desc: 'Fast-paced running notes.', locked: false, progress: 30 },
  { level: 4, title: 'Expert Configurations', desc: 'Intricate finger dexterity.', locked: false, progress: 15 },
  { level: 5, title: 'Mastery', desc: 'Virtuoso speed drills.', locked: false, progress: 10 }
]

export default function AlankarPractice({ exercises = [] }) {
  return (
    <section>
      <div className="mb-10 flex items-center justify-between">
        <div>
          <h2 className="font-inter text-[32px] sm:text-[36px] font-bold text-forest tracking-tight mb-2">
            Alankar Mastery
          </h2>
          <p className="font-inter text-sm text-forest/60 max-w-2xl">
            Ornamentations and complex note patterns to build finger dexterity and breath control.
          </p>
        </div>
        <div className="w-12 h-12 rounded-full bg-forest/5 flex items-center justify-center">
          <GraduationCap className="w-6 h-6 text-forest" />
        </div>
      </div>

      <div className="relative">
        {/* Progression Line Background */}
        <div className="absolute top-1/2 left-0 w-full h-1 bg-forest/5 -translate-y-1/2 rounded-full hidden lg:block" />
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {LEVELS.map((item, i) => (
            <motion.div
              key={item.level}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className={`relative z-10 p-6 rounded-[24px] border flex flex-col justify-between transition-all duration-300 h-64
                ${item.locked 
                  ? 'bg-ivory border-forest/5 opacity-60 grayscale-[0.5]' 
                  : 'bg-white border-forest/10 shadow-[0_12px_40px_rgba(30,77,61,0.04)] hover:-translate-y-2 hover:shadow-[0_20px_60px_rgba(30,77,61,0.08)]'
                }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-inter text-xs font-semibold text-gold uppercase tracking-[0.1em]">
                    Level {item.level}
                  </span>
                  {item.locked ? (
                    <Lock className="w-4 h-4 text-forest/30" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-bamboo/10 flex items-center justify-center">
                      <Play className="w-2.5 h-2.5 text-bamboo ml-0.5" fill="currentColor" />
                    </div>
                  )}
                </div>
                
                <h3 className="font-inter text-[1.1rem] font-semibold text-forest mb-2 leading-tight">
                  {item.title}
                </h3>
                <p className="font-inter text-xs text-forest/60 line-clamp-2">
                  {item.desc}
                </p>
              </div>

              {!item.locked && (
                <div className="mt-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-inter text-2xs text-forest/50">Progress</span>
                    <span className="font-inter text-2xs font-medium text-forest">{item.progress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-forest/10 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-bamboo to-gold"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
              )}
              
              {item.locked && (
                <div className="mt-4">
                  <p className="font-inter text-2xs text-forest/40 text-center">
                    Complete Level {item.level - 1} to unlock
                  </p>
                </div>
              )}
              
              {/* Optional: Add full card link overlay if not locked */}
              {!item.locked && (
                <Link
                  to={getPracticeSessionUrl(exercises, item.title)}
                  className="absolute inset-0 z-20"
                  aria-label={`Practice Level ${item.level}`}
                />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

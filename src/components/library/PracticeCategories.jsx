import { motion } from 'framer-motion'
import { Music, Activity, Wind, Waves, Disc } from 'lucide-react'
import { Link } from 'react-router-dom'

const CATEGORIES = [
  {
    title: 'Basic Notes',
    icon: Music,
    difficulty: 'Beginner',
    lessons: 3,
    time: '15 Min',
    color: '#2E7D32',
    bg: 'rgba(46,125,50,0.06)'
  },
  {
    title: 'Sargams',
    icon: Activity,
    difficulty: 'Beginner',
    lessons: 12,
    time: '45 Min',
    color: '#C8A951',
    bg: 'rgba(200,169,81,0.06)'
  },
  {
    title: 'Alankars',
    icon: Waves,
    difficulty: 'Intermediate',
    lessons: 25,
    time: '2 Hrs',
    color: '#1E4D3D',
    bg: 'rgba(30,77,61,0.06)'
  },
  {
    title: 'Long Notes',
    icon: Wind,
    difficulty: 'All Levels',
    lessons: 4,
    time: '20 Min',
    color: '#2E7D32',
    bg: 'rgba(46,125,50,0.06)'
  },
  {
    title: 'Octaves',
    icon: Disc,
    difficulty: 'Advanced',
    lessons: 8,
    time: '40 Min',
    color: '#C8A951',
    bg: 'rgba(200,169,81,0.06)'
  }
]

export default function PracticeCategories() {
  return (
    <section>
      <div className="flex items-center justify-between mb-8">
        <h2 className="font-inter text-[32px] sm:text-[36px] font-bold text-forest tracking-tight">
          Practice Categories
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {CATEGORIES.map((cat, i) => {
          const Icon = cat.icon
          return (
            <motion.div
              key={cat.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              whileHover={{ y: -4, scale: 1.01 }}
              className="group p-6 rounded-[24px] bg-white border border-forest/5 shadow-[0_12px_40px_rgba(30,77,61,0.03)] hover:shadow-[0_20px_60px_rgba(30,77,61,0.08)] transition-all duration-300 flex flex-col cursor-pointer"
            >
              <div className="w-14 h-14 rounded-[20px] flex items-center justify-center mb-6 transition-colors duration-300"
                   style={{ backgroundColor: cat.bg }}>
                <Icon className="w-6 h-6" style={{ color: cat.color }} />
              </div>
              
              <h3 className="font-inter text-lg font-semibold text-forest mb-4">
                {cat.title}
              </h3>

              <div className="flex flex-col gap-2 mb-8 flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-inter text-xs text-forest/50">Difficulty</span>
                  <span className="font-inter text-xs font-medium text-forest">{cat.difficulty}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-inter text-xs text-forest/50">Lessons</span>
                  <span className="font-inter text-xs font-medium text-forest">{cat.lessons}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-inter text-xs text-forest/50">Time</span>
                  <span className="font-inter text-xs font-medium text-forest">{cat.time}</span>
                </div>
              </div>

              <Link
                to="/practice/session"
                className="w-full py-3 rounded-[16px] flex items-center justify-center font-inter text-sm font-semibold transition-all duration-200 hover:opacity-90"
                style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
              >
                Practice Now
              </Link>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}

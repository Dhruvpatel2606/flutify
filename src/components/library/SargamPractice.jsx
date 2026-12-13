import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Play, Activity } from 'lucide-react'
import { getPracticeSessionUrl } from '../../data'

const SARGAMS = [
  {
    title: 'Ascending',
    subtitle: 'Aroha Practice',
    notes: 'Sa Re Ga Ma Pa Dha Ni Sa\'',
    difficulty: '★☆☆☆☆',
    duration: '5 Min'
  },
  {
    title: 'Descending',
    subtitle: 'Avaroha Practice',
    notes: 'Sa\' Ni Dha Pa Ma Ga Re Sa',
    difficulty: '★☆☆☆☆',
    duration: '5 Min'
  },
  {
    title: 'Double Notes',
    subtitle: 'Jod Swar',
    notes: 'SaSa ReRe GaGa MaMa PaPa...',
    difficulty: '★★☆☆☆',
    duration: '10 Min'
  },
  {
    title: 'Triple Notes',
    subtitle: 'Tigun Swar',
    notes: 'SaReGa ReGaMa GaMaPa...',
    difficulty: '★★★☆☆',
    duration: '12 Min'
  }
]

export default function SargamPractice({ exercises = [] }) {
  return (
    <section>
      <div className="mb-10 flex items-center justify-between">
        <div>
          <h2 className="font-inter text-[32px] sm:text-[36px] font-bold text-forest tracking-tight mb-2">
            Sargam Practice
          </h2>
          <p className="font-inter text-sm text-forest/60 max-w-2xl">
            Develop fluency, rhythm and note transitions through classic sequential exercises.
          </p>
        </div>
        <Link to={getPracticeSessionUrl(exercises, 'Ascending')} className="hidden sm:flex items-center gap-2 btn-ghost py-2 px-4 rounded-xl border border-forest/10">
          <Activity className="w-4 h-4" />
          View All Sargams
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {SARGAMS.map((item, i) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, scale: 0.98, y: 15 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="flex items-center justify-between p-6 rounded-[24px] bg-white border border-forest/5 shadow-[0_12px_40px_rgba(30,77,61,0.03)] hover:shadow-[0_20px_60px_rgba(30,77,61,0.08)] group transition-all duration-300"
          >
            <div className="flex-1 pr-6 border-r border-forest/5">
              <p className="font-inter text-2xs uppercase tracking-[0.1em] text-gold font-semibold mb-1.5">
                {item.subtitle}
              </p>
              <h3 className="font-display text-2xl font-semibold text-forest mb-3"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                {item.title}
              </h3>
              <p className="font-inter text-sm text-forest/70 font-medium tracking-wide">
                {item.notes}
              </p>
              
              <div className="flex items-center gap-4 mt-6">
                <div className="flex items-center gap-1.5">
                  <span className="font-inter text-2xs text-forest/40">Difficulty</span>
                  <span className="font-inter text-xs-plus text-gold">{item.difficulty}</span>
                </div>
                <div className="w-1 h-1 rounded-full bg-forest/10" />
                <div className="flex items-center gap-1.5">
                  <span className="font-inter text-2xs text-forest/40">Time</span>
                  <span className="font-inter text-xs-plus font-medium text-forest">{item.duration}</span>
                </div>
              </div>
            </div>

            <div className="pl-6 flex-shrink-0">
              <Link
                to={getPracticeSessionUrl(exercises, item.title)}
                className="w-14 h-14 rounded-full bg-forest/4 group-hover:bg-forest flex items-center justify-center transition-colors duration-300 shadow-sm"
              >
                <Play className="w-5 h-5 ml-1 text-forest group-hover:text-white transition-colors duration-300" fill="currentColor" />
              </Link>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Wind } from 'lucide-react'

const DURATIONS = [
  { seconds: 10,  label: 'Beginner',     color: '#1E4D3D' },
  { seconds: 20,  label: 'Intermediate', color: '#2E7D32' },
  { seconds: 30,  label: 'Advanced',     color: '#C8A951' },
  { seconds: 60,  label: 'Master',       color: '#1E4D3D' }
]

export default function LongNotePractice() {
  return (
    <section>
      <div className="mb-10 text-center max-w-2xl mx-auto flex flex-col items-center">
        <div className="w-12 h-12 rounded-full bg-bamboo/10 flex items-center justify-center mb-4">
          <Wind className="w-6 h-6 text-bamboo" />
        </div>
        <h2 className="font-inter text-[32px] sm:text-[36px] font-bold text-forest mb-3 tracking-tight">
          Breathing & Long Notes
        </h2>
        <p className="font-inter text-sm text-forest/70">
          The secret to a beautiful Bansuri tone is breath control. Practice holding a single, steady note (like Sa) without wavering in pitch or volume.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {DURATIONS.map((d, i) => (
          <Link
            to="/practice/session"
            key={d.seconds}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="relative overflow-hidden group p-6 rounded-[24px] bg-white border border-forest/5 shadow-[0_8px_24px_rgba(30,77,61,0.03)] hover:shadow-[0_16px_40px_rgba(30,77,61,0.08)] hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center"
            >
              {/* Animated wave background on hover */}
              <div 
                className="absolute bottom-0 left-0 w-full bg-gradient-to-t opacity-0 group-hover:opacity-10 transition-all duration-700 ease-out transform translate-y-full group-hover:translate-y-0"
                style={{ height: '50%', backgroundImage: `linear-gradient(to top, ${d.color}, transparent)` }}
              />

              <span className="font-inter text-2xs uppercase tracking-[0.15em] font-semibold mb-3" style={{ color: d.color }}>
                {d.label}
              </span>
              
              <div className="flex items-baseline gap-1 mb-2 relative z-10">
                <span className="font-inter font-bold text-5xl text-forest tracking-tight">
                  {d.seconds}
                </span>
                <span className="font-inter text-sm font-medium text-forest/50">
                  sec
                </span>
              </div>
              
              <span className="font-inter text-xs text-forest/40 mt-2">
                Hold duration
              </span>
            </motion.div>
          </Link>
        ))}
      </div>
    </section>
  )
}

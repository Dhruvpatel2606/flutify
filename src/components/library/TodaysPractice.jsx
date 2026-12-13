import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { CheckCircle2, Circle, Clock, Sparkles } from 'lucide-react'
import { getPracticeSessionUrl } from '../../data'

const PLAN = [
  { id: 1, title: 'Basic Notes: Middle Octave', time: '5m', completed: true },
  { id: 2, title: 'Long Notes: 20s Hold',       time: '10m', completed: true },
  { id: 3, title: 'Sargam Practice: Level 1',   time: '10m', completed: false },
]

export default function TodaysPractice({ exercises = [] }) {
  const continueUrl = getPracticeSessionUrl(exercises, 'Middle Octave')
  return (
    <section>
      <div className="flex flex-col lg:flex-row gap-8 items-stretch">
        
        {/* Main AI Plan Card */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex-1 relative overflow-hidden rounded-[24px] sm:rounded-[32px] bg-forest text-white p-6 sm:p-8 md:p-10 shadow-[0_24px_64px_rgba(30,77,61,0.2)]"
        >
          {/* Subtle noise/texture */}
          <div className="absolute inset-0 dot-grid opacity-10 pointer-events-none" />
          {/* Soft glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gold/20 blur-[80px] rounded-full pointer-events-none transform translate-x-1/3 -translate-y-1/3" />

          <div className="relative z-10 flex flex-col md:flex-row gap-10 md:items-center justify-between">
            <div className="max-w-md">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-gold" />
                <span className="font-inter text-xs font-semibold text-gold uppercase tracking-[0.1em]">AI Personalized Plan</span>
              </div>
              <h2 className="font-inter text-[36px] sm:text-[40px] font-bold leading-tight mb-4 tracking-tight text-white">
                Today's Practice
              </h2>
              <p className="font-inter text-sm text-white/70 leading-relaxed mb-6">
                Based on your recent performance, your AI Guru has structured this 25-minute routine to improve your breath stability and transition smoothness.
              </p>
              
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-white/50" />
                  <span className="font-inter text-sm font-medium">25 Minutes</span>
                </div>
                <div className="w-1 h-1 rounded-full bg-white/20" />
                <div className="flex items-center gap-2">
                  <span className="font-inter text-sm font-medium text-gold">60% Complete</span>
                </div>
              </div>
            </div>

            {/* Checklist */}
            <div className="flex-1 max-w-sm w-full bg-white/5 backdrop-blur-md rounded-[24px] p-6 border border-white/10">
              <div className="flex flex-col gap-4">
                {PLAN.map((item) => (
                  <div key={item.id} className={`flex items-center gap-3 transition-opacity duration-300 ${item.completed ? 'opacity-50' : 'opacity-100'}`}>
                    {item.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-gold flex-shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-white/30 flex-shrink-0" />
                    )}
                    <span className={`font-inter text-sm flex-1 ${item.completed ? 'line-through text-white/70' : 'text-white font-medium'}`}>
                      {item.title}
                    </span>
                    <span className="font-inter text-xs text-white/40">{item.time}</span>
                  </div>
                ))}
              </div>
              
              <Link to={continueUrl} className="mt-6 w-full py-4 rounded-[16px] bg-gold text-forest font-inter text-sm font-semibold flex items-center justify-center hover:bg-[#D4B86A] transition-colors shadow-lg">
                Continue Routine
              </Link>
            </div>
          </div>
        </motion.div>

      </div>
    </section>
  )
}

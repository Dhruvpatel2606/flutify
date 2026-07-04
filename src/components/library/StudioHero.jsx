import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Flame, Target, TrendingUp, Play, ArrowRight, Clock } from 'lucide-react'

function StatCard({ icon: Icon, title, value, subtitle, accent }) {
  return (
    <div className="flex-1 min-w-[140px] p-4 sm:p-5 rounded-[24px] bg-white border border-[#1E4D3D]/5 shadow-[0_8px_32px_rgba(30,77,61,0.03)] hover:shadow-[0_16px_48px_rgba(30,77,61,0.06)] hover:-translate-y-1 transition-all duration-300 group">
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-2xl flex items-center justify-center transition-colors duration-300"
             style={{ backgroundColor: `${accent}15` }}>
          <Icon className="w-5 h-5" style={{ color: accent }} />
        </div>
      </div>
      <div>
        <p className="font-inter text-[10px] sm:text-xs text-[#1E4D3D]/50 uppercase tracking-[0.08em] font-medium mb-1 line-clamp-1">
          {title}
        </p>
        <div className="flex flex-col sm:flex-row sm:items-baseline gap-0 sm:gap-2">
          <span className="font-display font-semibold text-2xl sm:text-3xl text-[#1E4D3D]"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
            {value}
          </span>
          <span className="font-inter text-[10px] sm:text-xs text-[#1E4D3D]/50 font-medium whitespace-nowrap">
            {subtitle}
          </span>
        </div>
      </div>
    </div>
  )
}

export default function StudioHero() {
  return (
    <section className="relative w-full pt-4 md:pt-8">
      <div className="flex flex-col lg:flex-row gap-10 lg:gap-8 items-start justify-between">
        
        {/* Left text / CTAs */}
        <div className="flex-1 max-w-2xl w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <h1 className="font-display text-[#1E4D3D] text-[3rem] sm:text-[3.5rem] leading-[1.1] font-semibold mb-4 sm:mb-6"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", letterSpacing: '-0.02em' }}>
              Practice <span className="italic text-[#C8A951]">Studio</span>
            </h1>
            <p className="font-inter text-base sm:text-lg text-[#1E4D3D]/70 leading-relaxed max-w-xl mb-8 sm:mb-10">
              Master the fundamentals of Indian Bansuri through structured daily practice.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4"
          >
            <Link to="/practice/alankar" className="btn-primary py-3.5 px-6 rounded-[18px] flex justify-center shadow-[0_8px_24px_rgba(30,77,61,0.2)] hover:shadow-[0_12px_32px_rgba(30,77,61,0.3)]">
              <Play className="w-4 h-4 mr-2" fill="currentColor" />
              Start Today's Practice
            </Link>
            <button className="btn-ghost py-3.5 px-6 rounded-[18px] justify-center bg-white border border-[#1E4D3D]/10 hover:bg-[#1E4D3D]/5">
              Continue Practice
              <ArrowRight className="w-4 h-4 ml-2" />
            </button>
          </motion.div>
        </div>

        {/* Right Stats (2x2 Grid) */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="w-full lg:w-auto grid grid-cols-2 gap-3 sm:gap-4 lg:min-w-[420px]"
        >
          <StatCard
            icon={Target}
            title="Today's Goal"
            value="45"
            subtitle="Minutes"
            accent="#2E7D32"
          />
          <StatCard
            icon={Flame}
            title="Daily Streak"
            value="12"
            subtitle="Days"
            accent="#C8A951"
          />
          <StatCard
            icon={TrendingUp}
            title="Weekly Progress"
            value="84%"
            subtitle="Accuracy"
            accent="#1E4D3D"
          />
          <StatCard
            icon={Clock}
            title="Practice Time"
            value="18"
            subtitle="Hours total"
            accent="#2E7D32"
          />
        </motion.div>
      </div>
    </section>
  )
}

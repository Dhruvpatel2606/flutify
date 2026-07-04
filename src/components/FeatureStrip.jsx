import { motion } from 'framer-motion'
import { Mic2, Zap, Music2, BarChart3, BookOpen } from 'lucide-react'

const items = [
  { icon: Mic2,      label: 'AI Listening',      detail: 'Real-time pitch detection' },
  { icon: Zap,       label: 'Instant Feedback',  detail: 'Note-by-note corrections' },
  { icon: Music2,    label: '1,000+ Songs',       detail: 'Bhajans to classical raags' },
  { icon: BookOpen,  label: '200+ Raags',         detail: 'With theory & exercises' },
  { icon: BarChart3, label: 'Progress Analytics', detail: 'Track every improvement' },
]

export default function FeatureStrip() {
  return (
    <section className="border-y border-[#1E4D3D]/8 bg-[#F5F2EA]/60">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="flex overflow-x-auto gap-0 divide-x divide-[#1E4D3D]/8 py-0">
          {items.map((item, i) => {
            const Icon = item.icon
            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07, duration: 0.45 }}
                className="flex items-center gap-3.5 px-8 py-5 flex-shrink-0 flex-1 min-w-[180px] group cursor-default hover:bg-[#1E4D3D]/3 transition-colors duration-200"
              >
                <div className="w-9 h-9 rounded-xl bg-[#1E4D3D]/8 flex items-center justify-center flex-shrink-0 group-hover:bg-[#1E4D3D]/12 transition-colors">
                  <Icon className="w-[17px] h-[17px] text-[#1E4D3D]/70" strokeWidth={1.7} />
                </div>
                <div>
                  <p className="font-inter text-[0.8125rem] font-semibold text-[#1E4D3D] leading-tight">{item.label}</p>
                  <p className="font-inter text-[11px] text-[#1E4D3D]/45 mt-0.5 leading-tight">{item.detail}</p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

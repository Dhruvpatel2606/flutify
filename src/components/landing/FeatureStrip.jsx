import { Mic2, Zap, BarChart3 } from 'lucide-react'

const items = [
  { icon: Mic2,      label: 'AI Listening',      detail: 'Real-time pitch detection' },
  { icon: Zap,       label: 'Instant Feedback',  detail: 'Note-by-note corrections' },
  { icon: BarChart3, label: 'Progress Analytics', detail: 'Track every improvement' },
]

export default function FeatureStrip() {
  const duplicatedItems = [...items, ...items] // duplicate for seamless infinite loop

  return (
    <section className="border-y border-forest/8 bg-[#F5F2EA]/60 overflow-hidden relative fade-mask-x">
      <div className="max-w-[1280px] mx-auto">
        <div className="flex w-max animate-marquee-fast">
          {duplicatedItems.map((item, i) => {
            const Icon = item.icon
            return (
              <div
                key={i}
                className="flex items-center gap-3.5 px-8 py-5 flex-shrink-0 min-w-[240px] group cursor-default hover:bg-forest/3 transition-colors duration-200 border-r border-forest/8"
              >
                <div className="w-9 h-9 rounded-xl bg-forest/8 flex items-center justify-center flex-shrink-0 group-hover:bg-forest/12 group-hover:scale-110 transition-all duration-300">
                  <Icon className="w-[17px] h-[17px] text-forest/70 group-hover:text-bamboo transition-colors" strokeWidth={1.7} />
                </div>
                <div>
                  <p className="font-inter text-[0.8125rem] font-semibold text-forest leading-tight">{item.label}</p>
                  <p className="font-inter text-xs-plus text-forest/45 mt-0.5 leading-tight">{item.detail}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

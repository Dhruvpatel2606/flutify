import { Music, Activity, Wind, Waves, Disc, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

const CATEGORIES = [
  {
    id: 'basic-notes',
    title: 'Basic Notes',
    icon: Music,
    difficulty: 'Beginner',
    lessons: 3,
    time: '15 Min',
    color: '#1E4D3D',
    bg: 'rgba(30,77,61,0.06)'
  },
  {
    id: 'sargams',
    title: 'Sargams',
    icon: Activity,
    difficulty: 'Beginner',
    lessons: 12,
    time: '45 Min',
    color: '#1E4D3D',
    bg: 'rgba(30,77,61,0.06)'
  },
  {
    id: 'alankars',
    title: 'Alankars',
    icon: Waves,
    difficulty: 'Intermediate',
    lessons: 25,
    time: '2 Hrs',
    color: '#1E4D3D',
    bg: 'rgba(30,77,61,0.06)'
  },
  {
    id: 'long-notes',
    title: 'Long Notes',
    icon: Wind,
    difficulty: 'All Levels',
    lessons: 4,
    time: '20 Min',
    color: '#1E4D3D',
    bg: 'rgba(30,77,61,0.06)'
  },
  {
    id: 'octaves',
    title: 'Octaves',
    icon: Disc,
    difficulty: 'Advanced',
    lessons: 6,
    time: '50 Min',
    color: '#1E4D3D',
    bg: 'rgba(30,77,61,0.06)'
  },
  {
    id: 'raags',
    title: 'Raag Practice',
    icon: Sparkles,
    difficulty: 'All Levels',
    lessons: 7,
    time: '45 Min',
    color: '#1E4D3D',
    bg: 'rgba(30,77,61,0.06)'
  }
]

export default function PracticeCategories() {
  const navigate = useNavigate()

  return (
    <section>
      <div className="flex items-center justify-between mb-8">
        <h2 className="font-inter text-[32px] sm:text-[36px] font-bold text-forest tracking-tight">
          Practice Categories
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon
          return (
            <div
              key={cat.id}
              onClick={() => navigate(`/practice/category/${cat.id}`)}
              className="group p-6 rounded-[24px] bg-white border border-forest/6 shadow-[0_8px_24px_rgba(30,77,61,0.03)] hover:shadow-[0_16px_36px_rgba(30,77,61,0.09)] hover:-translate-y-1 hover:border-forest/15 transition-[transform,box-shadow,border-color] duration-150 ease-out flex flex-col cursor-pointer will-change-transform"
            >
              <div className="w-14 h-14 rounded-[20px] flex items-center justify-center mb-6"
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
                to={`/practice/category/${cat.id}`}
                onClick={(e) => e.stopPropagation()}
                className="w-full py-3 rounded-[16px] flex items-center justify-center font-inter text-sm font-semibold transition-all duration-200 hover:opacity-90"
                style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
              >
                Practice Now
              </Link>
            </div>
          )
        })}
      </div>
    </section>
  )
}

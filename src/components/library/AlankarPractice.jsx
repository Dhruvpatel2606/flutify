import { Link } from 'react-router-dom'
import { Lock, Play, GraduationCap } from 'lucide-react'
import { getPracticeSessionUrl } from '../../data'

const LEVELS = [
  {
    level: 1,
    title: 'Beginner Alankars',
    desc: 'Simple 3-note step patterns.',
    locked: false,
    progress: 100,
    exercise: {
      id: 'al-level-1',
      title: 'Level 1 · Beginner Alankars',
      category: 'ALANKARS',
      groupSize: 3,
      notes: [
        ['Sa', 'Re', 'Ga'], ['Re', 'Ga', 'Ma'], ['Ga', 'Ma', 'Pa'],
        ['Ma', 'Pa', 'Dha'], ['Pa', 'Dha', 'Ni'], ['Dha', 'Ni', "Sa'"],
        ["Sa'", 'Ni', 'Dha'], ['Ni', 'Dha', 'Pa'], ['Dha', 'Pa', 'Ma'],
        ['Pa', 'Ma', 'Ga'], ['Ma', 'Ga', 'Re'], ['Ga', 'Re', 'Sa'],
      ],
    },
  },
  {
    level: 2,
    title: 'Intermediate Patterns',
    desc: 'Complex leaps and zig-zag jumps.',
    locked: false,
    progress: 65,
    exercise: {
      id: 'al-level-2',
      title: 'Level 2 · Intermediate Patterns',
      category: 'ALANKARS',
      groupSize: 4,
      notes: [
        ['Sa', 'Ga', 'Re', 'Ma'], ['Re', 'Ma', 'Ga', 'Pa'],
        ['Ga', 'Pa', 'Ma', 'Dha'], ['Ma', 'Dha', 'Pa', 'Ni'],
        ['Pa', 'Ni', 'Dha', "Sa'"],
        ["Sa'", 'Dha', 'Ni', 'Pa'], ['Ni', 'Pa', 'Dha', 'Ma'],
        ['Dha', 'Ma', 'Pa', 'Ga'], ['Pa', 'Ga', 'Ma', 'Re'],
        ['Ma', 'Re', 'Ga', 'Sa'],
      ],
    },
  },
  {
    level: 3,
    title: 'Advanced Sequences',
    desc: 'Fast 1-2-3-1 melodic turn waves.',
    locked: false,
    progress: 30,
    exercise: {
      id: 'al-level-3',
      title: 'Level 3 · Advanced Sequences',
      category: 'ALANKARS',
      groupSize: 4,
      isFast: true,
      notes: [
        ['Sa', 'Re', 'Ga', 'Sa'], ['Re', 'Ga', 'Ma', 'Re'],
        ['Ga', 'Ma', 'Pa', 'Ga'], ['Ma', 'Pa', 'Dha', 'Ma'],
        ['Pa', 'Dha', 'Ni', 'Pa'], ['Dha', 'Ni', "Sa'", 'Dha'],
        ["Sa'", 'Ni', 'Dha', "Sa'"], ['Ni', 'Dha', 'Pa', 'Ni'],
        ['Dha', 'Pa', 'Ma', 'Dha'], ['Pa', 'Ma', 'Ga', 'Pa'],
      ],
    },
  },
  {
    level: 4,
    title: 'Expert Configurations',
    desc: 'Intricate 5-note finger dexterity.',
    locked: false,
    progress: 15,
    exercise: {
      id: 'al-level-4',
      title: 'Level 4 · Expert Configurations',
      category: 'ALANKARS',
      groupSize: 5,
      isFast: true,
      notes: [
        ['Sa', 'Re', 'Ga', 'Ma', 'Pa'],
        ['Re', 'Ga', 'Ma', 'Pa', 'Dha'],
        ['Ga', 'Ma', 'Pa', 'Dha', 'Ni'],
        ['Ma', 'Pa', 'Dha', 'Ni', "Sa'"],
        ["Sa'", 'Ni', 'Dha', 'Pa', 'Ma'],
        ['Ni', 'Dha', 'Pa', 'Ma', 'Ga'],
        ['Dha', 'Pa', 'Ma', 'Ga', 'Re'],
        ['Pa', 'Ma', 'Ga', 'Re', 'Sa'],
      ],
    },
  },
  {
    level: 5,
    title: 'Mastery',
    desc: 'Virtuoso 6-note speed drills.',
    locked: false,
    progress: 10,
    exercise: {
      id: 'al-level-5',
      title: 'Level 5 · Alankar Mastery',
      category: 'ALANKARS',
      groupSize: 6,
      isFast: true,
      notes: [
        ['Sa', 'Re', 'Ga', 'Re', 'Sa', 'Ga'],
        ['Re', 'Ga', 'Ma', 'Ga', 'Re', 'Ma'],
        ['Ga', 'Ma', 'Pa', 'Ma', 'Ga', 'Pa'],
        ['Ma', 'Pa', 'Dha', 'Pa', 'Ma', 'Dha'],
        ['Pa', 'Dha', 'Ni', 'Dha', 'Pa', 'Ni'],
        ['Dha', 'Ni', "Sa'", 'Ni', 'Dha', "Sa'"],
      ],
    },
  },
]

export default function AlankarPractice({ exercises = [], history = [] }) {
  const levelsWithProgress = LEVELS.map((lvl) => {
    const matching = history.filter((s) => {
      const title = (s.exercise?.title || '').toLowerCase()
      return title.includes(`level ${lvl.level}`) || title.includes(lvl.title.toLowerCase())
    })
    const best = matching.reduce(
      (max, s) => Math.max(max, Math.round(s.result?.accuracy ?? (s.status === 'COMPLETED' ? 100 : 0))),
      0,
    )
    return { ...lvl, progress: best }
  })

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
          {levelsWithProgress.map((item) => (
            <div
              key={item.level}
              className={`relative z-10 p-6 rounded-[24px] border flex flex-col justify-between transition-[transform,box-shadow,border-color] duration-150 ease-out h-64 will-change-transform
                ${item.locked 
                  ? 'bg-ivory border-forest/5 opacity-60 grayscale-[0.5]' 
                  : 'bg-white border-forest/10 shadow-[0_8px_24px_rgba(30,77,61,0.04)] hover:-translate-y-1.5 hover:border-forest/20 hover:shadow-[0_16px_36px_rgba(30,77,61,0.1)]'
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
                  state={{ exercise: item.exercise }}
                  className="absolute inset-0 z-20"
                  aria-label={`Practice Level ${item.level}`}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

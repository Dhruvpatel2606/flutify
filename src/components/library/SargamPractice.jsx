import { Link } from 'react-router-dom'
import { Play, Activity } from 'lucide-react'
import { getPracticeSessionUrl } from '../../data'

const SARGAMS = [
  {
    title: 'Ascending',
    subtitle: 'Aroha Practice',
    notes: "Sa Re Ga Ma Pa Dha Ni Sa'",
    difficulty: '★☆☆☆☆',
    duration: '5 Min',
    exercise: {
      id: 'sg-aroha',
      title: 'Ascending (Aroha)',
      category: 'SARGAMS',
      notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', "Sa'"],
    },
  },
  {
    title: 'Descending',
    subtitle: 'Avaroha Practice',
    notes: "Sa' Ni Dha Pa Ma Ga Re Sa",
    difficulty: '★☆☆☆☆',
    duration: '5 Min',
    exercise: {
      id: 'sg-avaroha',
      title: 'Descending (Avaroha)',
      category: 'SARGAMS',
      notes: ["Sa'", 'Ni', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'],
    },
  },
  {
    title: 'Full Aroha & Avaroha',
    subtitle: 'Complete Octave',
    notes: "Sa Re Ga Ma Pa Dha Ni Sa' · Sa' Ni Dha Pa Ma Ga Re Sa",
    difficulty: '★☆☆☆☆',
    duration: '8 Min',
    exercise: {
      id: 'sg-full-octave',
      title: 'Full Aroha & Avaroha',
      category: 'SARGAMS',
      notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', "Sa'", "Sa'", 'Ni', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'],
    },
  },
  {
    title: 'Double Notes',
    subtitle: 'Jod Swar (Dugun Laya)',
    notes: 'SaSa ReRe GaGa MaMa PaPa...',
    difficulty: '★★☆☆☆',
    duration: '10 Min',
    exercise: {
      id: 'sg-double',
      title: 'Double Notes (Jod Swar)',
      category: 'SARGAMS',
      groupSize: 2,
      isFast: true,
      notes: [
        ['Sa', 'Sa'], ['Re', 'Re'], ['Ga', 'Ga'], ['Ma', 'Ma'],
        ['Pa', 'Pa'], ['Dha', 'Dha'], ['Ni', 'Ni'], ["Sa'", "Sa'"],
        ["Sa'", "Sa'"], ['Ni', 'Ni'], ['Dha', 'Dha'], ['Pa', 'Pa'],
        ['Ma', 'Ma'], ['Ga', 'Ga'], ['Re', 'Re'], ['Sa', 'Sa'],
      ],
    },
  },
  {
    title: 'Triple Beat',
    subtitle: 'Teengun Swar Laya',
    notes: 'SaSaSa ReReRe GaGaGa MaMaMa...',
    difficulty: '★★★☆☆',
    duration: '10 Min',
    exercise: {
      id: 'sg-teengun',
      title: 'Triple Beat (Teengun Swar)',
      category: 'SARGAMS',
      groupSize: 3,
      isFast: true,
      notes: [
        ['Sa', 'Sa', 'Sa'], ['Re', 'Re', 'Re'], ['Ga', 'Ga', 'Ga'],
        ['Ma', 'Ma', 'Ma'], ['Pa', 'Pa', 'Pa'], ['Dha', 'Dha', 'Dha'],
        ['Ni', 'Ni', 'Ni'], ["Sa'", "Sa'", "Sa'"],
        ["Sa'", "Sa'", "Sa'"], ['Ni', 'Ni', 'Ni'], ['Dha', 'Dha', 'Dha'],
        ['Pa', 'Pa', 'Pa'], ['Ma', 'Ma', 'Ma'], ['Ga', 'Ga', 'Ga'],
        ['Re', 'Re', 'Re'], ['Sa', 'Sa', 'Sa'],
      ],
    },
  },
  {
    title: 'Quadruple Beat',
    subtitle: 'Chaugun Swar Laya',
    notes: 'SaSaSaSa ReReReRe GaGaGaGa...',
    difficulty: '★★★★☆',
    duration: '12 Min',
    exercise: {
      id: 'sg-chaugun-laya',
      title: 'Quadruple Beat (Chaugun Swar)',
      category: 'SARGAMS',
      groupSize: 4,
      isFast: true,
      notes: [
        ['Sa', 'Sa', 'Sa', 'Sa'], ['Re', 'Re', 'Re', 'Re'],
        ['Ga', 'Ga', 'Ga', 'Ga'], ['Ma', 'Ma', 'Ma', 'Ma'],
        ['Pa', 'Pa', 'Pa', 'Pa'], ['Dha', 'Dha', 'Dha', 'Dha'],
        ['Ni', 'Ni', 'Ni', 'Ni'], ["Sa'", "Sa'", "Sa'", "Sa'"],
      ],
    },
  },
  {
    title: 'Mandra to Madhya Bridge',
    subtitle: 'Lower Octave Scale',
    notes: '.Pa .Dha .Ni Sa Re Ga Ma Pa',
    difficulty: '★★★☆☆',
    duration: '8 Min',
    exercise: {
      id: 'sg-mandra-bridge',
      title: 'Mandra to Madhya Bridge',
      category: 'SARGAMS',
      notes: ['.Pa', '.Dha', '.Ni', 'Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Ma', 'Ga', 'Re', 'Sa', '.Ni', '.Dha', '.Pa'],
    },
  },
  {
    title: 'Madhya to Taar Bridge',
    subtitle: 'Upper Octave Scale',
    notes: "Pa Dha Ni Sa' Re' Ga' Ma' Pa'",
    difficulty: '★★★★☆',
    duration: '10 Min',
    exercise: {
      id: 'sg-taar-bridge',
      title: 'Madhya to Taar Bridge',
      category: 'SARGAMS',
      notes: ['Pa', 'Dha', 'Ni', "Sa'", "Re'", "Ga'", "Ma'", "Pa'", "Ma'", "Ga'", "Re'", "Sa'", 'Ni', 'Dha', 'Pa'],
    },
  },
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
        {SARGAMS.map((item) => (
          <div
            key={item.title}
            className="flex items-center justify-between p-6 rounded-[24px] bg-white border border-forest/6 shadow-[0_8px_24px_rgba(30,77,61,0.03)] hover:shadow-[0_16px_36px_rgba(30,77,61,0.09)] hover:-translate-y-0.5 hover:border-forest/15 group transition-[transform,box-shadow,border-color] duration-150 ease-out will-change-transform"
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
                state={{ exercise: item.exercise }}
                className="w-14 h-14 rounded-full bg-forest/5 group-hover:bg-forest flex items-center justify-center transition-colors duration-150 shadow-sm"
              >
                <Play className="w-5 h-5 ml-1 text-forest group-hover:text-white transition-colors duration-150" fill="currentColor" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

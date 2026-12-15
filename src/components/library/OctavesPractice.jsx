import { Link } from 'react-router-dom'
import { Play, Disc } from 'lucide-react'

const OCTAVE_EXERCISES = [
  {
    id: 'oct-madhya-taar',
    title: 'Overblow Switch (Madhya ↔ Taar)',
    subtitle: 'Saptak Jump · Blow Control',
    notes: "Sa Sa' · Re Re' · Ga Ga' · Ma Ma' · Pa Pa'...",
    difficulty: '★★★☆☆',
    duration: '8 Min',
    exercise: {
      id: 'oct-madhya-taar',
      title: 'Overblow Switch (Madhya ↔ Taar)',
      category: 'OCTAVES',
      groupSize: 2,
      notes: [
        ['Sa', "Sa'"], ['Re', "Re'"], ['Ga', "Ga'"],
        ['Ma', "Ma'"], ['Pa', "Pa'"], ['Dha', "Dha'"], ['Ni', "Ni'"],
      ],
    },
  },
  {
    id: 'oct-mandra-madhya',
    title: 'Mandra ↔ Madhya Leaps',
    subtitle: 'Lower to Middle Saptak',
    notes: '.Pa Pa · .Dha Dha · .Ni Ni · .Pa Sa',
    difficulty: '★★★☆☆',
    duration: '8 Min',
    exercise: {
      id: 'oct-mandra-madhya',
      title: 'Mandra ↔ Madhya Leaps',
      category: 'OCTAVES',
      groupSize: 2,
      notes: [
        ['.Pa', 'Pa'], ['.Dha', 'Dha'], ['.Ni', 'Ni'], ['.Pa', 'Sa'],
        ['Pa', '.Pa'], ['Dha', '.Dha'], ['Ni', '.Ni'], ['Sa', '.Pa'],
      ],
    },
  },
  {
    id: 'oct-full-sweep',
    title: 'Full Bansuri Range Sweep',
    subtitle: 'Mandra · Madhya · Taar',
    notes: ".Pa .Dha .Ni Sa Re Ga Ma Pa Dha Ni Sa' Re' Ga' Ma' Pa'",
    difficulty: '★★★★☆',
    duration: '10 Min',
    exercise: {
      id: 'oct-full-sweep',
      title: 'Full Bansuri Range Sweep',
      category: 'OCTAVES',
      notes: ['.Pa', '.Dha', '.Ni', 'Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', "Sa'", "Re'", "Ga'", "Ma'", "Pa'"],
    },
  },
  {
    id: 'oct-pillars',
    title: "Triple Octave Pillars (Sa · Sa' · Sa'')",
    subtitle: 'Advanced Air Pressure',
    notes: "Sa Sa' Sa'' · Sa'' Sa' Sa · Pa Pa' Sa''",
    difficulty: '★★★★★',
    duration: '10 Min',
    exercise: {
      id: 'oct-pillars',
      title: "Triple Octave Pillars (Sa · Sa' · Sa'')",
      category: 'OCTAVES',
      groupSize: 3,
      notes: [
        ['Sa', "Sa'", "Sa''"],
        ["Sa''", "Sa'", 'Sa'],
        ['Re', "Re'", 'Re'],
        ['Pa', "Pa'", 'Pa'],
        ['Sa', "Sa'", "Sa''"],
      ],
    },
  },
  {
    id: 'oct-taar-clarity',
    title: 'Taar Saptak High Notes',
    subtitle: 'Upper Octave Stability',
    notes: "Sa' Re' Ga' Ma' Pa' Dha' Ni' Sa''",
    difficulty: '★★★★☆',
    duration: '8 Min',
    exercise: {
      id: 'oct-taar-clarity',
      title: 'Taar Saptak High Notes',
      category: 'OCTAVES',
      notes: ["Sa'", "Re'", "Ga'", "Ma'", "Pa'", "Dha'", "Ni'", "Sa''", "Ni'", "Dha'", "Pa'", "Ma'", "Ga'", "Re'", "Sa'"],
    },
  },
  {
    id: 'oct-mandra-depth',
    title: 'Mandra Saptak Depth',
    subtitle: 'Low Soft Breath Control',
    notes: '.Pa .Dha .Ni Sa · Sa .Ni .Dha .Pa',
    difficulty: '★★★☆☆',
    duration: '6 Min',
    exercise: {
      id: 'oct-mandra-depth',
      title: 'Mandra Saptak Depth',
      category: 'OCTAVES',
      notes: ['.Pa', '.Dha', '.Ni', 'Sa', 'Sa', '.Ni', '.Dha', '.Pa'],
    },
  },
]

export default function OctavesPractice() {
  return (
    <section>
      <div className="mb-10 flex items-center justify-between">
        <div>
          <h2 className="font-inter text-[32px] sm:text-[36px] font-bold text-forest tracking-tight mb-2">
            Octave Mastery
          </h2>
          <p className="font-inter text-sm text-forest/60 max-w-2xl">
            Train smooth saptak transitions, overblow control, and full-range Bansuri tone across Mandra, Madhya, and Taar octaves.
          </p>
        </div>
        <div className="hidden sm:flex w-12 h-12 rounded-full bg-forest/5 items-center justify-center">
          <Disc className="w-6 h-6 text-forest" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {OCTAVE_EXERCISES.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between p-6 rounded-[24px] bg-white border border-forest/6 shadow-[0_8px_24px_rgba(30,77,61,0.03)] hover:shadow-[0_16px_36px_rgba(30,77,61,0.09)] hover:-translate-y-0.5 hover:border-forest/15 group transition-[transform,box-shadow,border-color] duration-150 ease-out will-change-transform"
          >
            <div className="flex-1 pr-6 border-r border-forest/5">
              <p className="font-inter text-2xs uppercase tracking-[0.1em] text-gold font-semibold mb-1.5">
                {item.subtitle}
              </p>
              <h3
                className="font-display text-2xl font-semibold text-forest mb-3"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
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
                to="/practice/session"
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

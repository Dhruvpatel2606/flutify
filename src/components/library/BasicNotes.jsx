import { Link } from 'react-router-dom'
import { getPracticeSessionUrl } from '../../data'

const NOTES = {
  lower: [
    { name: 'Sạ', sub: 'स' }, { name: 'Rẹ', sub: 'रे' }, { name: 'Gạ', sub: 'ग' }, { name: 'Mạ', sub: 'म' },
    { name: 'Pạ', sub: 'प' }, { name: 'Dhạ', sub: 'ध' }, { name: 'Nị', sub: 'नि' }
  ],
  middle: [
    { name: 'Sa', sub: 'स' }, { name: 'Re', sub: 'रे' }, { name: 'Ga', sub: 'ग' }, { name: 'Ma', sub: 'म' },
    { name: 'Pa', sub: 'प' }, { name: 'Dha', sub: 'ध' }, { name: 'Ni', sub: 'नि' }
  ],
  upper: [
    { name: "Sa'", sub: 'सा' }, { name: "Re'", sub: 'रे' }, { name: "Ga'", sub: 'ग' }, { name: "Ma'", sub: 'म' },
    { name: "Pa'", sub: 'प' }, { name: "Dha'", sub: 'ध' }, { name: "Ni'", sub: 'नि' }, { name: "Sa''", sub: 'सा' }
  ]
}

function OctaveGroup({ title, notes, sessionUrl }) {
  return (
    <div className="p-6 sm:p-8 rounded-[28px] bg-white border border-forest/6 shadow-[0_8px_24px_rgba(30,77,61,0.03)]">
      <div className="flex items-center justify-between mb-8">
        <h3 className="font-inter text-sm font-semibold text-forest/60 uppercase tracking-[0.1em]">
          {title}
        </h3>
        <Link to={sessionUrl} className="font-inter text-xs font-medium text-gold hover:text-bamboo transition-colors duration-150">
          Practice Octave &rarr;
        </Link>
      </div>

      <div className="flex flex-wrap gap-4">
        {notes.map((note, i) => (
          <Link
            to={sessionUrl}
            key={i}
            className="flex flex-col items-center justify-center w-20 h-24 rounded-[20px] bg-ivory border border-forest/8 hover:border-bamboo/40 hover:bg-bamboo/6 hover:-translate-y-1 hover:shadow-[0_10px_22px_rgba(46,125,50,0.12)] transition-[transform,background-color,border-color,box-shadow] duration-150 ease-out group will-change-transform"
          >
            <span className="font-display text-3xl font-semibold text-forest group-hover:text-bamboo transition-colors duration-150"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
              {note.name}
            </span>
            <span className="font-inter text-xs-plus text-forest/40 mt-1">
              {note.sub}
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default function BasicNotes({ exercises = [] }) {
  return (
    <section>
      <div className="mb-10">
        <h2 className="font-inter text-[32px] sm:text-[36px] font-bold text-forest mb-2 tracking-tight">
          Basic Notes
        </h2>
        <p className="font-inter text-sm text-forest/60 max-w-2xl">
          Master individual notes across all three octaves. Focus on pure tone and breath stability.
        </p>
      </div>

      <div className="flex flex-col gap-6">
        <OctaveGroup
          title="Middle Octave (Madhya Saptak)"
          notes={NOTES.middle}
          sessionUrl={getPracticeSessionUrl(exercises, 'Middle Octave')}
        />
        <OctaveGroup
          title="Lower Octave (Mandra Saptak)"
          notes={NOTES.lower}
          sessionUrl={getPracticeSessionUrl(exercises, 'Lower Octave')}
        />
        <OctaveGroup
          title="Upper Octave (Taar Saptak)"
          notes={NOTES.upper}
          sessionUrl={getPracticeSessionUrl(exercises, 'Upper Octave')}
        />
      </div>
    </section>
  )
}

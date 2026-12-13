import { motion } from 'framer-motion'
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

function OctaveGroup({ title, notes, delay, sessionUrl }) {
  return (
      <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay }}
      className="p-6 sm:p-8 rounded-[28px] bg-white border border-forest/5 shadow-[0_12px_40px_rgba(30,77,61,0.03)]"
    >
      <div className="flex items-center justify-between mb-8">
        <h3 className="font-inter text-sm font-semibold text-forest/60 uppercase tracking-[0.1em]">
          {title}
        </h3>
        <Link to={sessionUrl} className="font-inter text-xs font-medium text-gold hover:text-bamboo transition-colors">
          Practice Octave &rarr;
        </Link>
      </div>

      <div className="flex flex-wrap gap-4">
        {notes.map((note, i) => (
          <Link
            to={sessionUrl}
            key={i}
            className="flex flex-col items-center justify-center w-20 h-24 rounded-[20px] bg-ivory border border-forest/8 hover:border-bamboo/30 hover:bg-bamboo/5 hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(46,125,50,0.12)] transition-all duration-300 group"
          >
            <span className="font-display text-3xl font-semibold text-forest group-hover:text-bamboo transition-colors"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
              {note.name}
            </span>
            <span className="font-inter text-xs-plus text-forest/40 mt-1">
              {note.sub}
            </span>
          </Link>
        ))}
      </div>
    </motion.div>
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
          delay={0}
          sessionUrl={getPracticeSessionUrl(exercises, 'Middle Octave')}
        />
        <OctaveGroup
          title="Lower Octave (Mandra Saptak)"
          notes={NOTES.lower}
          delay={0.1}
          sessionUrl={getPracticeSessionUrl(exercises, 'Lower Octave')}
        />
        <OctaveGroup
          title="Upper Octave (Taar Saptak)"
          notes={NOTES.upper}
          delay={0.2}
          sessionUrl={getPracticeSessionUrl(exercises, 'Upper Octave')}
        />
      </div>
    </section>
  )
}

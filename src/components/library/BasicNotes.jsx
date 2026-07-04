import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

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

function OctaveGroup({ title, notes, delay }) {
  return (
      <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay }}
      className="p-5 sm:p-8 rounded-[28px] bg-white border border-[#1E4D3D]/5 shadow-[0_12px_40px_rgba(30,77,61,0.03)]"
    >
      <div className="flex items-center justify-between mb-8">
        <h3 className="font-inter text-sm font-semibold text-[#1E4D3D]/60 uppercase tracking-[0.1em]">
          {title}
        </h3>
        <Link to="/practice/alankar" className="font-inter text-xs font-medium text-[#C8A951] hover:text-[#2E7D32] transition-colors">
          Practice Octave &rarr;
        </Link>
      </div>

      <div className="flex flex-wrap gap-4">
        {notes.map((note, i) => (
          <Link
            to="/practice/alankar"
            key={i}
            className="flex flex-col items-center justify-center w-20 h-24 rounded-[20px] bg-[#FAF8F2] border border-[#1E4D3D]/8 hover:border-[#2E7D32]/30 hover:bg-[#2E7D32]/5 hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(46,125,50,0.12)] transition-all duration-300 group"
          >
            <span className="font-display text-3xl font-semibold text-[#1E4D3D] group-hover:text-[#2E7D32] transition-colors"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
              {note.name}
            </span>
            <span className="font-inter text-[11px] text-[#1E4D3D]/40 mt-1">
              {note.sub}
            </span>
          </Link>
        ))}
      </div>
    </motion.div>
  )
}

export default function BasicNotes() {
  return (
    <section>
      <div className="mb-10">
        <h2 className="font-display text-[2.25rem] font-semibold text-[#1E4D3D] mb-2"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
          Basic Notes
        </h2>
        <p className="font-inter text-sm text-[#1E4D3D]/60 max-w-2xl">
          Master individual notes across all three octaves. Focus on pure tone and breath stability.
        </p>
      </div>

      <div className="flex flex-col gap-6">
        <OctaveGroup title="Middle Octave (Madhya Saptak)" notes={NOTES.middle} delay={0} />
        <OctaveGroup title="Lower Octave (Mandra Saptak)" notes={NOTES.lower} delay={0.1} />
        <OctaveGroup title="Upper Octave (Taar Saptak)" notes={NOTES.upper} delay={0.2} />
      </div>
    </section>
  )
}

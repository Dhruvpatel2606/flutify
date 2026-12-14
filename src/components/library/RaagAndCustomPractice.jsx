import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Play, Sparkles, Plus, Trash2, Music } from 'lucide-react'
import yamanImg from '../../assets/card-raag-yaman.png'
import bhairaviImg from '../../assets/card-bhairavi.png'
import pahadiImg from '../../assets/card-pahadi.png'

const RAAGS = [
  {
    id: 'raag-yaman',
    title: 'Raag Yaman',
    thaat: 'Kalyan Thaat · Evening',
    swaras: 'Uses Tivra Ma (Ma#)',
    img: yamanImg,
    notes: ['.Ni', 'Re', 'Ga', 'Ma#', 'Pa', 'Dha', 'Ni', "Sa'", "Sa'", 'Ni', 'Dha', 'Pa', 'Ma#', 'Ga', 'Re', 'Sa'],
    allowedSwaras: ['Ma#'],
  },
  {
    id: 'raag-bhairavi',
    title: 'Raag Bhairavi',
    thaat: 'Bhairavi Thaat · Morning',
    swaras: 'Uses Komal re, ga, dha, ni',
    img: bhairaviImg,
    notes: ['Sa', 're', 'ga', 'Ma', 'Pa', 'dha', 'ni', "Sa'", "Sa'", 'ni', 'dha', 'Pa', 'Ma', 'ga', 're', 'Sa'],
    allowedSwaras: ['re', 'ga', 'dha', 'ni'],
  },
  {
    id: 'raag-pahadi',
    title: 'Raag Pahadi',
    thaat: 'Bilawal Thaat · Folk & Light',
    swaras: '5-Note Pentatonic (Audav)',
    img: pahadiImg,
    notes: ['Sa', 'Re', 'Ga', 'Pa', 'Dha', "Sa'", "Sa'", 'Dha', 'Pa', 'Ga', 'Re', 'Sa'],
    allowedSwaras: [],
  },
]

const ALL_SWARAS = ['Sa', 're', 'Re', 'ga', 'Ga', 'Ma', 'Ma#', 'Pa', 'dha', 'Dha', 'ni', 'Ni', "Sa'"]

export default function RaagAndCustomPractice() {
  const navigate = useNavigate()
  const [customNotes, setCustomNotes] = useState(['Sa', 'Re', 'Ga', 'Ma#', 'Pa'])
  const [groupSize, setGroupSize] = useState(1)

  const handleStartRaag = (raag) => {
    navigate('/practice/session', {
      state: {
        exercise: {
          id: raag.id,
          title: raag.title,
          category: 'RAAG_PRACTICE',
          notes: raag.notes,
          allowedSwaras: raag.allowedSwaras,
        },
      },
    })
  }

  const handleStartCustom = () => {
    if (customNotes.length === 0) return
    const allowedSwaras = customNotes.filter((n) => ['re', 'ga', 'Ma#', 'dha', 'ni'].includes(n))
    const grouped = []
    if (groupSize > 1) {
      for (let i = 0; i < customNotes.length; i += groupSize) {
        grouped.push(customNotes.slice(i, i + groupSize))
      }
    }

    navigate('/practice/session', {
      state: {
        exercise: {
          id: `custom-${Date.now()}`,
          title: `Custom Riyaz (${customNotes.length} Notes)`,
          category: 'CUSTOM_RIYAZ',
          notes: groupSize > 1 ? grouped : customNotes,
          groupSize,
          allowedSwaras,
        },
      },
    })
  }

  return (
    <section className="flex flex-col gap-12">
      {/* ── Raag Mode ── */}
      <div>
        <div className="mb-8 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Sparkles className="w-4 h-4 text-gold" />
              <span className="font-inter text-2xs uppercase tracking-[0.14em] font-semibold text-gold">
                Komal & Tivra Swaras
              </span>
            </div>
            <h2 className="font-inter text-[32px] sm:text-[36px] font-bold text-forest tracking-tight mb-2">
              Raag Practice
            </h2>
            <p className="font-inter text-sm text-forest/60 max-w-2xl">
              Step into classical Raags with real-time Komal & Tivra swara detection.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {RAAGS.map((raag) => (
            <button
              type="button"
              key={raag.id}
              onClick={() => handleStartRaag(raag)}
              className="group text-left rounded-[24px] bg-white border border-forest/8 overflow-hidden shadow-sm hover:-translate-y-1 hover:shadow-lg transition-all duration-150"
            >
              <div className="relative h-40 overflow-hidden">
                <img
                  src={raag.img}
                  alt={raag.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                  <div>
                    <p className="font-inter text-[10px] uppercase tracking-wider text-gold font-semibold">
                      {raag.thaat}
                    </p>
                    <h3
                      className="font-display text-2xl font-semibold text-white leading-tight"
                      style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                    >
                      {raag.title}
                    </h3>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-gold text-forest flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                    <Play className="w-4 h-4 ml-0.5" fill="currentColor" />
                  </div>
                </div>
              </div>
              <div className="p-4 flex items-center justify-between">
                <span className="font-inter text-xs font-medium text-forest/70">{raag.swaras}</span>
                <span className="font-inter text-2xs font-semibold text-bamboo">{raag.notes.length} notes</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ── Custom Riyaz Builder ── */}
      <div className="rounded-[28px] bg-white border border-forest/10 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Music className="w-4 h-4 text-bamboo" />
              <span className="font-inter text-2xs uppercase tracking-[0.14em] font-semibold text-bamboo">
                Create Your Own
              </span>
            </div>
            <h3 className="font-inter text-2xl font-bold text-forest tracking-tight">
              Custom Riyaz Builder
            </h3>
            <p className="font-inter text-xs text-forest/60 mt-1">
              Tap swaras below to build your own sequence (lowercase = Komal, Ma# = Tivra Ma).
            </p>
          </div>

          <div className="flex items-center gap-2">
            {[1, 2, 3].map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setGroupSize(size)}
                className={`px-3 py-1.5 rounded-lg font-inter text-xs font-semibold border transition-colors ${
                  groupSize === size
                    ? 'bg-forest text-ivory border-forest'
                    : 'bg-ivory text-forest/70 border-forest/15 hover:text-forest'
                }`}
              >
                {size === 1 ? 'Single' : `${size}-Note`}
              </button>
            ))}
          </div>
        </div>

        {/* Swara Palette */}
        <div className="flex flex-wrap gap-2 mb-5">
          {ALL_SWARAS.map((swara) => {
            const isAltered = ['re', 'ga', 'Ma#', 'dha', 'ni'].includes(swara)
            return (
              <button
                key={swara}
                type="button"
                onClick={() => setCustomNotes((prev) => [...prev, swara])}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border font-inter text-xs font-semibold transition-transform active:scale-95 ${
                  isAltered
                    ? 'bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100'
                    : 'bg-ivory border-forest/12 text-forest hover:bg-forest/5'
                }`}
              >
                <Plus className="w-3 h-3 opacity-50" />
                <span>{swara}</span>
              </button>
            )
          })}
        </div>

        {/* Sequence Preview & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-ivory border border-forest/8">
          <div className="flex flex-wrap items-center gap-1.5 flex-1">
            {customNotes.length === 0 ? (
              <span className="font-inter text-xs text-forest/40">Tap swaras above to add notes...</span>
            ) : (
              customNotes.map((n, idx) => (
                <button
                  key={`${n}-${idx}`}
                  type="button"
                  onClick={() => setCustomNotes((prev) => prev.filter((_, i) => i !== idx))}
                  title="Click to remove"
                  className="px-2.5 py-1 rounded-lg bg-white border border-forest/12 font-display text-base font-semibold text-forest hover:border-red-300 hover:text-red-600 transition-colors"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                  {n}
                </button>
              ))
            )}
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => setCustomNotes([])}
              disabled={customNotes.length === 0}
              className="p-2 rounded-xl border border-forest/12 text-forest/50 hover:text-red-600 hover:border-red-200 disabled:opacity-40 transition-colors"
              title="Clear sequence"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleStartCustom}
              disabled={customNotes.length === 0}
              className="btn-primary !py-2.5 !px-5 !text-xs disabled:opacity-40"
            >
              <Play className="w-3.5 h-3.5" fill="currentColor" />
              Start Custom Riyaz
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Play, Sparkles, Plus, Trash2, Music, Bookmark } from 'lucide-react'
import { api } from '../../lib/api'
import { useAuth } from '../../context/AuthContext'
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
    pakad: ['.Ni', 'Re', 'Ga', 'Re', 'Sa', 'Pa', 'Ma#', 'Ga', 'Re', 'Sa'],
    allowedSwaras: ['Ma#'],
  },
  {
    id: 'raag-bhairavi',
    title: 'Raag Bhairavi',
    thaat: 'Bhairavi Thaat · Morning',
    swaras: 'Uses Komal re, ga, dha, ni',
    img: bhairaviImg,
    notes: ['Sa', 're', 'ga', 'Ma', 'Pa', 'dha', 'ni', "Sa'", "Sa'", 'ni', 'dha', 'Pa', 'Ma', 'ga', 're', 'Sa'],
    pakad: ['ga', 'Ma', 'dha', 'Pa', 'ga', 'Ma', 're', 'Sa'],
    allowedSwaras: ['re', 'ga', 'dha', 'ni'],
  },
  {
    id: 'raag-pahadi',
    title: 'Raag Pahadi',
    thaat: 'Bilawal Thaat · Folk & Light',
    swaras: '5-Note Pentatonic (Audav)',
    img: pahadiImg,
    notes: ['Sa', 'Re', 'Ga', 'Pa', 'Dha', "Sa'", "Sa'", 'Dha', 'Pa', 'Ga', 'Re', 'Sa'],
    pakad: ['Sa', '.Dha', '.Pa', '.Dha', 'Sa', 'Re', 'Ga', 'Pa', 'Ga', 'Re', 'Sa'],
    allowedSwaras: [],
  },
  {
    id: 'raag-bhupali',
    title: 'Raag Bhupali',
    thaat: 'Kalyan Thaat · Evening',
    swaras: '5-Note Audav (No Ma, Ni)',
    img: yamanImg,
    notes: ['Sa', 'Re', 'Ga', 'Pa', 'Dha', "Sa'", "Sa'", 'Dha', 'Pa', 'Ga', 'Re', 'Sa'],
    pakad: ['Ga', 'Re', 'Sa', '.Dha', 'Sa', 'Re', 'Ga', 'Pa', 'Ga', 'Dha', 'Pa', 'Ga', 'Re', 'Sa'],
    allowedSwaras: [],
  },
  {
    id: 'raag-desh',
    title: 'Raag Desh',
    thaat: 'Khamaj Thaat · Night',
    swaras: 'Ni in Aroha · Komal ni in Avaroha',
    img: pahadiImg,
    notes: ['Sa', 'Re', 'Ma', 'Pa', 'Ni', "Sa'", "Sa'", 'ni', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'],
    pakad: ['Re', 'Ma', 'Pa', 'Ni', "Sa'", "Re'", 'ni', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'],
    allowedSwaras: ['ni'],
  },
  {
    id: 'raag-bageshri',
    title: 'Raag Bageshri',
    thaat: 'Kafi Thaat · Midnight',
    swaras: 'Uses Komal ga & Komal ni',
    img: bhairaviImg,
    notes: ['Sa', 'ga', 'Ma', 'Dha', 'ni', "Sa'", "Sa'", 'ni', 'Dha', 'Ma', 'Pa', 'Dha', 'ga', 'Ma', 'ga', 'Re', 'Sa'],
    pakad: ['.Dha', '.ni', 'Sa', 'Ma', 'ga', 'Ma', 'Dha', 'ni', 'Dha', 'Ma', 'ga', 'Re', 'Sa'],
    allowedSwaras: ['ga', 'ni'],
  },
  {
    id: 'raag-kafi',
    title: 'Raag Kafi',
    thaat: 'Kafi Thaat · Late Evening',
    swaras: 'Uses Komal ga & Komal ni',
    img: yamanImg,
    notes: ['Sa', 'Re', 'ga', 'Ma', 'Pa', 'Dha', 'ni', "Sa'", "Sa'", 'ni', 'Dha', 'Pa', 'Ma', 'ga', 'Re', 'Sa'],
    pakad: ['Sa', 'Sa', 'Re', 'Re', 'ga', 'ga', 'Ma', 'Ma', 'Pa'],
    allowedSwaras: ['ga', 'ni'],
  },
]

const ALL_SWARAS = ['Sa', 're', 'Re', 'ga', 'Ga', 'Ma', 'Ma#', 'Pa', 'dha', 'Dha', 'ni', 'Ni', "Sa'"]
const LOCAL_CUSTOM_KEY = 'flutify_saved_custom_riyaz'

function getLocalSavedRiyaz() {
  try {
    const raw = localStorage.getItem(LOCAL_CUSTOM_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function RaagPractice() {
  const navigate = useNavigate()

  const handleStartRaag = (raag, mode = 'scale') => {
    const isPakad = mode === 'pakad'
    navigate('/practice/session', {
      state: {
        exercise: {
          id: `${raag.id}-${mode}`,
          title: isPakad ? `${raag.title} · Pakad` : raag.title,
          category: 'RAAG_PRACTICE',
          notes: isPakad ? raag.pakad : raag.notes,
          allowedSwaras: raag.allowedSwaras,
        },
      },
    })
  }

  return (
    <section>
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
            Step into 7 classical Raags with Aroha–Avaroha scales and signature Pakad phrases.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {RAAGS.map((raag) => (
          <div
            key={raag.id}
            className="group rounded-[24px] bg-white border border-forest/8 overflow-hidden shadow-sm hover:-translate-y-1 hover:shadow-lg transition-[transform,box-shadow] duration-150 flex flex-col"
          >
            <div className="relative h-40 overflow-hidden">
              <img
                src={raag.img}
                alt={raag.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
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
              </div>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="font-inter text-xs font-medium text-forest/70">{raag.swaras}</span>
                <span className="font-inter text-2xs font-semibold text-bamboo">{raag.notes.length} notes</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleStartRaag(raag, 'scale')}
                  className="py-2.5 px-3 rounded-xl bg-forest text-ivory font-inter text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-forest/90 transition-colors"
                >
                  <Play className="w-3 h-3" fill="currentColor" />
                  Scale
                </button>
                <button
                  type="button"
                  onClick={() => handleStartRaag(raag, 'pakad')}
                  className="py-2.5 px-3 rounded-xl bg-gold/18 text-forest border border-gold/30 font-inter text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-gold/30 transition-colors"
                >
                  <Sparkles className="w-3 h-3 text-gold" />
                  Pakad ({raag.pakad.length})
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function CustomRiyazBuilder() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [title, setTitle] = useState('')
  const [customNotes, setCustomNotes] = useState(['Sa', 'Re', 'Ga', 'Ma#', 'Pa'])
  const [groupSize, setGroupSize] = useState(1)
  const [savedList, setSavedList] = useState(() => getLocalSavedRiyaz())
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) {
      setSavedList(getLocalSavedRiyaz())
      return
    }
    let active = true
    api.getCustomRiyaz()
      .then((res) => {
        if (active && Array.isArray(res?.data)) {
          setSavedList(res.data)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [isAuthenticated])

  const launchSequence = (seqNotes, seqGroupSize, seqTitle) => {
    if (!seqNotes || seqNotes.length === 0) return
    const allowedSwaras = seqNotes.filter((n) => ['re', 'ga', 'Ma#', 'dha', 'ni'].includes(n))
    const grouped = []
    if (seqGroupSize > 1) {
      for (let i = 0; i < seqNotes.length; i += seqGroupSize) {
        grouped.push(seqNotes.slice(i, i + seqGroupSize))
      }
    }

    navigate('/practice/session', {
      state: {
        exercise: {
          id: `custom-${Date.now()}`,
          title: seqTitle || `Custom Riyaz (${seqNotes.length} Notes)`,
          category: 'CUSTOM_RIYAZ',
          notes: seqGroupSize > 1 ? grouped : seqNotes,
          groupSize: seqGroupSize,
          allowedSwaras,
        },
      },
    })
  }

  const handleSave = async () => {
    if (customNotes.length === 0 || isSaving) return
    const cleanTitle = title.trim() || `Custom Riyaz (${customNotes.slice(0, 4).join(' ')})`
    setIsSaving(true)
    try {
      if (isAuthenticated) {
        const res = await api.createCustomRiyaz({
          title: cleanTitle,
          notes: customNotes,
          groupSize,
        })
        if (res?.data) {
          setSavedList((prev) => [res.data, ...prev])
          setTitle('')
          return
        }
      }
      const localItem = {
        id: `local-${Date.now()}`,
        title: cleanTitle,
        notes: customNotes,
        groupSize,
      }
      const next = [localItem, ...savedList]
      setSavedList(next)
      localStorage.setItem(LOCAL_CUSTOM_KEY, JSON.stringify(next))
      setTitle('')
    } catch {
      const localItem = {
        id: `local-${Date.now()}`,
        title: cleanTitle,
        notes: customNotes,
        groupSize,
      }
      const next = [localItem, ...savedList]
      setSavedList(next)
      localStorage.setItem(LOCAL_CUSTOM_KEY, JSON.stringify(next))
      setTitle('')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id) => {
    const next = savedList.filter((item) => item.id !== id)
    setSavedList(next)
    if (isAuthenticated && !String(id).startsWith('local-')) {
      api.deleteCustomRiyaz(id).catch(() => {})
    } else {
      localStorage.setItem(LOCAL_CUSTOM_KEY, JSON.stringify(next))
    }
  }

  return (
    <section className="rounded-[28px] bg-white border border-forest/10 p-6 sm:p-8 shadow-sm">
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
            Tap swaras below to build &amp; save your own sequences (lowercase = Komal, Ma# = Tivra Ma).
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
      <div className="flex flex-col gap-3 p-4 rounded-2xl bg-ivory border border-forest/8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
              onClick={() => launchSequence(customNotes, groupSize, title.trim())}
              disabled={customNotes.length === 0}
              className="btn-primary !py-2.5 !px-5 !text-xs disabled:opacity-40"
            >
              <Play className="w-3.5 h-3.5" fill="currentColor" />
              Start Custom Riyaz
            </button>
          </div>
        </div>

        {/* Save bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-3 border-t border-forest/8">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Name your sequence (e.g. Evening Yaman Warmup)"
            className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-forest/12 font-inter text-xs text-forest placeholder:text-forest/35 outline-none focus:border-forest/35"
          />
          <button
            type="button"
            onClick={handleSave}
            disabled={customNotes.length === 0 || isSaving}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-forest/8 text-forest hover:bg-forest/15 font-inter text-xs font-semibold disabled:opacity-40 transition-colors"
          >
            <Bookmark className="w-3.5 h-3.5" />
            {isSaving ? 'Saving...' : 'Save Sequence'}
          </button>
        </div>
      </div>

      {/* Saved Custom Riyaz List */}
      {savedList.length > 0 && (
        <div className="mt-6">
          <p className="font-inter text-[11px] font-bold uppercase tracking-[0.12em] text-forest/45 mb-3">
            Saved Sequences ({savedList.length})
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {savedList.map((item) => {
              const notesArr = Array.isArray(item.notes) ? item.notes : []
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-ivory/70 border border-forest/10"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-inter text-xs font-semibold text-forest truncate">{item.title}</p>
                    <p className="font-inter text-[11px] text-forest/55 truncate mt-0.5">
                      {notesArr.join(' · ')} ({item.groupSize > 1 ? `${item.groupSize}-Note` : 'Single'})
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-xl text-forest/40 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete sequence"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => launchSequence(notesArr, item.groupSize || 1, item.title)}
                      className="px-3 py-1.5 rounded-xl bg-forest text-ivory font-inter text-xs font-semibold inline-flex items-center gap-1 hover:bg-forest/90 transition-colors"
                    >
                      <Play className="w-3 h-3" fill="currentColor" />
                      Play
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}

export default function RaagAndCustomPractice() {
  return (
    <div className="flex flex-col gap-12">
      <RaagPractice />
      <CustomRiyazBuilder />
    </div>
  )
}

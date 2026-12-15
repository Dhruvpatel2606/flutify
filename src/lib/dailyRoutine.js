const STORAGE_PREFIX = 'flutify_daily_routine_'

export const DAILY_ROUTINE_ITEMS = [
  {
    id: 'daily-breath',
    title: 'Long Notes: 10s Breath Hold',
    time: '5m',
    exercise: {
      id: 'daily-breath',
      dailyRoutineId: 'daily-breath',
      title: 'Daily Breath Hold (10s)',
      category: 'BREATH_CONTROL',
      notes: ['Sa', 'Re', 'Ga', 'Pa'],
      holdTargetSeconds: 10,
      breathMode: 'full',
    },
  },
  {
    id: 'daily-basic',
    title: 'Basic Notes: Middle Octave',
    time: '5m',
    matchTitle: 'Middle Octave',
    exercise: {
      id: 'daily-basic',
      dailyRoutineId: 'daily-basic',
      title: 'Middle Octave (Madhya Saptak)',
      category: 'BASIC_NOTES',
      notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', "Sa'"],
    },
  },
  {
    id: 'daily-sargam',
    title: 'Sargam: Double Notes (Jod)',
    time: '7m',
    matchTitle: 'Double Notes',
    exercise: {
      id: 'daily-sargam',
      dailyRoutineId: 'daily-sargam',
      title: 'Double Notes (Jod Swar)',
      category: 'SARGAMS',
      groupSize: 2,
      isFast: true,
      notes: [
        ['Sa', 'Sa'], ['Re', 'Re'], ['Ga', 'Ga'], ['Ma', 'Ma'],
        ['Pa', 'Pa'], ['Dha', 'Dha'], ['Ni', 'Ni'], ["Sa'", "Sa'"],
      ],
    },
  },
  {
    id: 'daily-alankar',
    title: 'Alankar: 3-Note Step Palta',
    time: '8m',
    exercise: {
      id: 'daily-alankar',
      dailyRoutineId: 'daily-alankar',
      title: 'Daily Alankar · 3-Note Palta',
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
]

export function getTodayDateKey() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getTodayKey() {
  return `${STORAGE_PREFIX}${getTodayDateKey()}`
}

export function getDailyRoutineCompletedIds() {
  try {
    const raw = localStorage.getItem(getTodayKey())
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function mergeDailyRoutineCompletedIds(remoteIds = []) {
  try {
    const localIds = getDailyRoutineCompletedIds()
    const merged = Array.from(new Set([...localIds, ...(Array.isArray(remoteIds) ? remoteIds : [])]))
    localStorage.setItem(getTodayKey(), JSON.stringify(merged))
    return merged
  } catch {
    return getDailyRoutineCompletedIds()
  }
}

export function markDailyRoutineComplete(routineId) {
  if (!routineId) return
  try {
    const current = getDailyRoutineCompletedIds()
    if (!current.includes(routineId)) {
      const next = [...current, routineId]
      localStorage.setItem(getTodayKey(), JSON.stringify(next))
      window.dispatchEvent(new Event('flutify-daily-routine-updated'))
    }
  } catch {
    // Ignore storage errors
  }
}

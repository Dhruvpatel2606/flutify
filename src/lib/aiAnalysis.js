/**
 * Builds a structured AI performance report from per-note session logs.
 */
export function buildAIReport({ notes = [], noteLogs = {}, stats, formattedTime = '0:00', exercise }) {
  const breakdown = notes.map((note, index) => {
    const log = noteLogs[index]
    if (!log) {
      return {
        note,
        index,
        status: 'perfect',
        detail: 'In Tune',
        avgCents: 0,
        attempts: 1,
      }
    }

    const avgCents = log.centsSamples.length
      ? Math.round(log.centsSamples.reduce((a, b) => a + b, 0) / log.centsSamples.length)
      : 0

    const hasIssues = log.issues.length > 0
    const primaryIssue = hasIssues ? mostFrequent(log.issues) : 'In Tune'

    return {
      note,
      index,
      status: hasIssues ? 'needs_work' : 'perfect',
      detail: hasIssues ? primaryIssue : 'In Tune',
      avgCents,
      attempts: Math.max(1, log.attempts),
      breath: log.breathSamples.length ? mostFrequent(log.breathSamples) : 'Stable',
    }
  })

  const perfectNotes = breakdown.filter((n) => n.status === 'perfect')
  const needsWorkNotes = breakdown.filter((n) => n.status === 'needs_work')

  const pitchScore = Math.max(0, Math.min(100, stats?.accuracy ?? 100))
  const totalCount = Math.max(1, breakdown.length)
  const firstTryRate = Math.round((perfectNotes.length / totalCount) * 100)
  const timingScore = Math.max(40, Math.min(100, Math.round(pitchScore * 0.4 + firstTryRate * 0.6)))

  const allBreath = Object.values(noteLogs).flatMap((l) => l.breathSamples || [])
  const unstableCount = allBreath.filter((b) => b === 'Unstable').length
  const breathScore = allBreath.length
    ? Math.max(45, Math.min(100, Math.round(100 - (unstableCount / allBreath.length) * 45)))
    : Math.max(70, Math.min(100, pitchScore))

  const overallScore = Math.round((pitchScore + timingScore + breathScore) / 3)

  const bestNote = perfectNotes[0]
    ? { note: perfectNotes[0].note, detail: 'Clean first-try tone' }
    : { note: breakdown[0]?.note || 'Sa', detail: `${pitchScore}% accuracy` }

  const weakestNote = needsWorkNotes[0]
    ? {
        note: needsWorkNotes[0].note,
        detail: formatIssueDetail(needsWorkNotes[0]),
      }
    : null

  const suggestions = generateSuggestions({
    needsWorkNotes,
    breathScore,
    pitchScore,
    exerciseTitle: exercise?.title,
  })

  return {
    overallScore,
    pitchScore,
    timingScore,
    breathScore,
    correctCount: stats?.correct ?? perfectNotes.length,
    incorrectCount: stats?.incorrect ?? needsWorkNotes.length,
    duration: formattedTime,
    perfectNotes,
    needsWorkNotes,
    breakdown,
    bestNote,
    weakestNote,
    suggestions,
  }
}

function mostFrequent(arr) {
  const counts = {}
  let best = arr[0]
  let max = 0
  for (const item of arr) {
    counts[item] = (counts[item] || 0) + 1
    if (counts[item] > max) {
      max = counts[item]
      best = item
    }
  }
  return best
}

function formatIssueDetail(item) {
  if (item.detail.includes('Sharp')) return 'Too High (Blow softer)'
  if (item.detail.includes('Flat')) return 'Too Low (Blow stronger)'
  return item.detail
}

function generateSuggestions({ needsWorkNotes, breathScore, pitchScore, exerciseTitle }) {
  const tips = []

  const sharpNotes = needsWorkNotes.filter((n) => n.detail.includes('Sharp') || n.avgCents > 15)
  const flatNotes = needsWorkNotes.filter((n) => n.detail.includes('Flat') || n.avgCents < -15)
  const wrongNotes = needsWorkNotes.filter((n) => n.detail.includes('Wrong Note'))

  if (sharpNotes.length > 0) {
    const names = [...new Set(sharpNotes.map((n) => n.note))].slice(0, 3).join(', ')
    tips.push(
      `You blew slightly sharp on ${names}. Relax your embouchure and soften airflow pressure when transitioning to these notes.`,
    )
  }

  if (flatNotes.length > 0) {
    const names = [...new Set(flatNotes.map((n) => n.note))].slice(0, 3).join(', ')
    tips.push(
      `${names} sounded flat. Support the air column from your diaphragm and check that upper holes are cleanly uncovered.`,
    )
  }

  if (wrongNotes.length > 0) {
    const names = [...new Set(wrongNotes.map((n) => n.note))].slice(0, 3).join(', ')
    tips.push(
      `Finger placement slipped near ${names}. Practice slow transitions between adjacent swaras before increasing tempo.`,
    )
  }

  if (breathScore < 80) {
    tips.push(
      'Breath stability dipped mid-phrase. Try holding Madhya Sa for 15–20 seconds before restarting this exercise.',
    )
  }

  if (tips.length === 0) {
    tips.push(
      `Outstanding control on ${exerciseTitle || 'this exercise'} (${pitchScore}% accuracy)! You are ready to increase tempo or try the next Alankar.`,
    )
  }

  return tips.slice(0, 3)
}

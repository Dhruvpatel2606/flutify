// Common Bansuri tonic (Madhya Sa) frequencies in Hz
export const BANSURI_SCALES = [
  { id: 'C', label: 'C (Madhya)', saHz: 523.25 },
  { id: 'D', label: 'D (Madhya)', saHz: 587.33 },
  { id: 'E', label: 'E (Bass)', saHz: 329.63 },
  { id: 'G', label: 'G (Bass)', saHz: 392.0 },
  { id: 'A', label: 'A (Medium)', saHz: 440.0 },
]

// Swara semitone offsets relative to Madhya Sa (0)
const SWARA_TABLE = [
  { name: '.Pa', semitones: -5 },
  { name: '.Dha', semitones: -3 },
  { name: '.Ni', semitones: -1 },
  { name: 'Sa', semitones: 0 },
  { name: 'Re', semitones: 2 },
  { name: 'Ga', semitones: 4 },
  { name: 'Ma', semitones: 5 },
  { name: 'Pa', semitones: 7 },
  { name: 'Dha', semitones: 9 },
  { name: 'Ni', semitones: 11 },
  { name: "Sa'", semitones: 12 },
  { name: "Re'", semitones: 14 },
  { name: "Ga'", semitones: 16 },
  { name: "Ma'", semitones: 17 },
  { name: "Pa'", semitones: 19 },
  { name: "Dha'", semitones: 21 },
  { name: "Ni'", semitones: 23 },
  { name: "Sa''", semitones: 24 },
]

/**
 * Detect fundamental frequency from a time-domain Float32Array buffer
 * using normalized autocorrelation with parabolic interpolation.
 */
export function detectPitch(buffer, sampleRate) {
  const size = buffer.length
  let rms = 0
  for (let i = 0; i < size; i += 1) {
    const val = buffer[i]
    rms += val * val
  }
  rms = Math.sqrt(rms / size)

  // Gate out background silence
  if (rms < 0.012) {
    return { frequency: null, clarity: 0, rms }
  }

  // Flute pitch range (~160 Hz to ~1900 Hz)
  const minLag = Math.max(2, Math.floor(sampleRate / 1900))
  const maxLag = Math.min(Math.floor(size / 2), Math.floor(sampleRate / 160))

  const correlations = new Float32Array(maxLag + 1)
  let bestLag = -1
  let bestCorr = 0

  for (let lag = minLag; lag <= maxLag; lag += 1) {
    let cross = 0
    let energyA = 0
    let energyB = 0
    for (let i = 0; i < size - lag; i += 1) {
      const a = buffer[i]
      const b = buffer[i + lag]
      cross += a * b
      energyA += a * a
      energyB += b * b
    }
    const denom = Math.sqrt(energyA * energyB)
    const corr = denom > 0 ? cross / denom : 0
    correlations[lag] = corr
  }

  // Find the first strong local peak above threshold to avoid octave errors
  const threshold = 0.82
  let inPeak = false
  for (let lag = minLag + 1; lag < maxLag; lag += 1) {
    const c = correlations[lag]
    if (c > threshold) {
      inPeak = true
      if (c > bestCorr) {
        bestCorr = c
        bestLag = lag
      }
    } else if (inPeak) {
      break
    }
  }

  // Fallback to global best if nothing crossed 0.82
  if (bestLag === -1) {
    for (let lag = minLag; lag <= maxLag; lag += 1) {
      if (correlations[lag] > bestCorr) {
        bestCorr = correlations[lag]
        bestLag = lag
      }
    }
  }

  if (bestLag <= 0 || bestCorr < 0.65) {
    return { frequency: null, clarity: bestCorr, rms }
  }

  // Parabolic interpolation around bestLag for sub-sample accuracy
  const prev = correlations[bestLag - 1] ?? correlations[bestLag]
  const curr = correlations[bestLag]
  const next = correlations[bestLag + 1] ?? correlations[bestLag]
  const denom = 2 * (prev - 2 * curr + next)
  const shift = denom !== 0 ? (prev - next) / denom : 0
  const refinedLag = bestLag + Math.max(-0.5, Math.min(0.5, shift))

  return {
    frequency: sampleRate / refinedLag,
    clarity: Math.min(1, bestCorr),
    rms,
  }
}

/**
 * Map a detected frequency (Hz) to the closest Indian classical Swara
 * relative to the chosen tonic (saHz).
 */
export function mapFrequencyToSwara(frequency, saHz = 523.25) {
  if (!frequency || !saHz) return null

  // Fold extreme octaves gently into the playable 3-octave range
  let semitonesFromSa = 12 * Math.log2(frequency / saHz)
  while (semitonesFromSa < -7) semitonesFromSa += 12
  while (semitonesFromSa > 26) semitonesFromSa -= 12

  let closest = SWARA_TABLE[0]
  let minDiff = Infinity

  for (const swara of SWARA_TABLE) {
    const diff = semitonesFromSa - swara.semitones
    if (Math.abs(diff) < Math.abs(minDiff)) {
      minDiff = diff
      closest = swara
    }
  }

  const cents = Math.round(minDiff * 100)
  let pitchLabel = 'Perfect'
  if (cents > 35) pitchLabel = 'Too Sharp'
  else if (cents > 18) pitchLabel = 'Slightly Sharp'
  else if (cents < -35) pitchLabel = 'Too Flat'
  else if (cents < -18) pitchLabel = 'Slightly Flat'

  return {
    swara: closest.name,
    cents,
    pitchLabel,
  }
}

// All 12 Bansuri tonic (Madhya Sa) frequencies in Hz (4th/5th octave standard flutes)
export const BANSURI_SCALES = [
  { id: 'C', label: 'C (Madhya)', saHz: 523.25 },
  { id: 'C#', label: 'C# (Madhya)', saHz: 554.37 },
  { id: 'D', label: 'D (Madhya)', saHz: 587.33 },
  { id: 'D#', label: 'D# (Madhya)', saHz: 622.25 },
  { id: 'E', label: 'E (Bass)', saHz: 329.63 },
  { id: 'F', label: 'F (Bass)', saHz: 349.23 },
  { id: 'F#', label: 'F# (Bass)', saHz: 369.99 },
  { id: 'G', label: 'G (Bass)', saHz: 392.0 },
  { id: 'G#', label: 'G# (Bass)', saHz: 415.3 },
  { id: 'A', label: 'A (Medium)', saHz: 440.0 },
  { id: 'A#', label: 'A# (Medium)', saHz: 466.16 },
  { id: 'B', label: 'B (Medium)', saHz: 493.88 },
]

// Swara semitone offsets relative to Madhya Sa (0)
const SWARA_TABLE = [
  { name: '.Pa', semitones: -5, shuddha: true },
  { name: '.Dha', semitones: -3, shuddha: true },
  { name: '.Ni', semitones: -1, shuddha: true },
  { name: 'Sa', semitones: 0, shuddha: true },
  { name: 're', semitones: 1, shuddha: false },
  { name: 'Re', semitones: 2, shuddha: true },
  { name: 'ga', semitones: 3, shuddha: false },
  { name: 'Ga', semitones: 4, shuddha: true },
  { name: 'Ma', semitones: 5, shuddha: true },
  { name: 'Ma#', semitones: 6, shuddha: false },
  { name: 'Pa', semitones: 7, shuddha: true },
  { name: 'dha', semitones: 8, shuddha: false },
  { name: 'Dha', semitones: 9, shuddha: true },
  { name: 'ni', semitones: 10, shuddha: false },
  { name: 'Ni', semitones: 11, shuddha: true },
  { name: "Sa'", semitones: 12, shuddha: true },
  { name: "Re'", semitones: 14, shuddha: true },
  { name: "Ga'", semitones: 16, shuddha: true },
  { name: "Ma'", semitones: 17, shuddha: true },
  { name: "Pa'", semitones: 19, shuddha: true },
  { name: "Dha'", semitones: 21, shuddha: true },
  { name: "Ni'", semitones: 23, shuddha: true },
  { name: "Sa''", semitones: 24, shuddha: true },
]

/**
 * YIN pitch detection (CMNDF + parabolic interpolation).
 * Far more resistant to flute breath noise and 2nd-harmonic octave jumps
 * than plain autocorrelation.
 */
export function detectPitch(buffer, sampleRate) {
  const size = buffer.length
  let rms = 0
  for (let i = 0; i < size; i += 1) {
    const val = buffer[i]
    rms += val * val
  }
  rms = Math.sqrt(rms / size)

  // Gate out quiet room noise and faint speaker bleed
  if (rms < 0.014) {
    return { frequency: null, clarity: 0, rms }
  }

  // Bansuri frequency range: ~150 Hz (Mandra Pa on Bass E) to ~2100 Hz (Taar Sa'')
  const minTau = Math.max(2, Math.floor(sampleRate / 2100))
  const halfSize = Math.floor(size / 2)
  const maxTau = Math.min(halfSize - 1, Math.floor(sampleRate / 150))

  if (maxTau <= minTau) {
    return { frequency: null, clarity: 0, rms }
  }

  const yinBuffer = new Float32Array(maxTau + 1)

  // Step 1: Squared difference function
  for (let tau = 1; tau <= maxTau; tau += 1) {
    let sum = 0
    for (let i = 0; i < halfSize; i += 1) {
      const diff = buffer[i] - buffer[i + tau]
      sum += diff * diff
    }
    yinBuffer[tau] = sum
  }

  // Step 2: Cumulative mean normalized difference function (CMNDF)
  yinBuffer[0] = 1
  let runningSum = 0
  for (let tau = 1; tau <= maxTau; tau += 1) {
    runningSum += yinBuffer[tau]
    yinBuffer[tau] = runningSum > 0 ? (yinBuffer[tau] * tau) / runningSum : 1
  }

  // Step 3: Absolute threshold — pick first dip below 0.14 (or fallback 0.21)
  const primaryThreshold = 0.14
  let tauEstimate = -1

  for (let tau = minTau; tau < maxTau; tau += 1) {
    if (yinBuffer[tau] < primaryThreshold) {
      while (tau + 1 < maxTau && yinBuffer[tau + 1] < yinBuffer[tau]) {
        tau += 1
      }
      tauEstimate = tau
      break
    }
  }

  // Fallback to global minimum in range if breathy note didn't cross 0.14
  if (tauEstimate === -1) {
    let minVal = 0.21
    for (let tau = minTau; tau < maxTau; tau += 1) {
      if (yinBuffer[tau] < minVal) {
        minVal = yinBuffer[tau]
        tauEstimate = tau
      }
    }
  }

  if (tauEstimate === -1) {
    return { frequency: null, clarity: 0, rms }
  }

  // Step 4: Parabolic interpolation for sub-sample precision
  const s0 = yinBuffer[tauEstimate - 1] ?? yinBuffer[tauEstimate]
  const s1 = yinBuffer[tauEstimate]
  const s2 = yinBuffer[tauEstimate + 1] ?? yinBuffer[tauEstimate]
  const denom = 2 * (s0 - 2 * s1 + s2)
  const shift = denom !== 0 ? (s0 - s2) / denom : 0
  const betterTau = tauEstimate + Math.max(-0.5, Math.min(0.5, shift))

  const clarity = Math.max(0, Math.min(1, 1 - s1))

  return {
    frequency: sampleRate / betterTau,
    clarity,
    rms,
  }
}

/**
 * Map a detected frequency (Hz) to the closest Indian classical Swara
 * relative to the chosen tonic (saHz).
 */
export function mapFrequencyToSwara(frequency, saHz = 523.25) {
  if (!frequency || !saHz) return null

  const semitonesFromSa = 12 * Math.log2(frequency / saHz)
  if (semitonesFromSa < -6.5 || semitonesFromSa > 25.5) {
    return {
      swara: semitonesFromSa < -6.5 ? 'Too Low' : 'Too High',
      cents: 0,
      pitchLabel: semitonesFromSa < -6.5 ? 'Too Flat' : 'Too Sharp',
    }
  }

  // Always match against ALL 12 chromatic swaras so playing komal/tivra instead of shuddha
  // is accurately flagged as a wrong note rather than snapping to the nearest shuddha swara.
  const candidates = SWARA_TABLE

  let closest = candidates[0] || SWARA_TABLE[0]
  let minDiff = Infinity

  for (const swara of candidates) {
    const diff = semitonesFromSa - swara.semitones
    if (Math.abs(diff) < Math.abs(minDiff)) {
      minDiff = diff
      closest = swara
    }
  }

  const cents = Math.round(minDiff * 100)
  let pitchLabel = 'Perfect'
  if (cents > 38) pitchLabel = 'Too Sharp'
  else if (cents > 20) pitchLabel = 'Slightly Sharp'
  else if (cents < -38) pitchLabel = 'Too Flat'
  else if (cents < -20) pitchLabel = 'Slightly Flat'

  return {
    swara: closest.name,
    cents,
    pitchLabel,
  }
}

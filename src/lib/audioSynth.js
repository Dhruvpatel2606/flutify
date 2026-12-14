// Acoustic Web Audio synthesizer for realistic Jawari Tanpura & Tabla Taal Thekas.

let sharedCtx = null
let sharedReverb = null

function getAudioContext() {
  if (!sharedCtx || sharedCtx.state === 'closed') {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    sharedCtx = new AudioCtx()
    sharedReverb = null
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {})
  }
  return sharedCtx
}

/**
 * Create a lightweight in-memory acoustic room reverb impulse so Tanpura & Tabla
 * sound warm and natural instead of dry/electronic.
 */
function getRoomReverb(ctx) {
  if (sharedReverb) return sharedReverb
  const length = Math.floor(ctx.sampleRate * 1.1)
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch += 1) {
    const data = impulse.getChannelData(ch)
    for (let i = 0; i < length; i += 1) {
      const decay = Math.pow(1 - i / length, 2.8)
      data[i] = (Math.random() * 2 - 1) * decay * 0.35
    }
  }
  const convolver = ctx.createConvolver()
  convolver.buffer = impulse
  sharedReverb = convolver
  return sharedReverb
}

function getNoiseBuffer(ctx, durationSec = 0.12) {
  const length = Math.floor(ctx.sampleRate * durationSec)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1
  }
  return buffer
}

const SWARA_SEMITONES = {
  '.Pa': -5, '.Dha': -3, '.Ni': -1,
  Sa: 0, re: 1, Re: 2, ga: 3, Ga: 4, Ma: 5, 'Ma#': 6,
  Pa: 7, dha: 8, Dha: 9, ni: 10, Ni: 11,
  "Sa'": 12, "Re'": 14, "Ga'": 16, "Ma'": 17, "Pa'": 19, "Dha'": 21, "Ni'": 23, "Sa''": 24,
}

export function swaraToHz(swara, saHz = 523.25) {
  const semi = SWARA_SEMITONES[swara] ?? 0
  return saHz * Math.pow(2, semi / 12)
}

/**
 * Play a warm, airy flute-like reference tone for the target swara.
 */
export function playReferenceSwara(swara, saHz = 523.25) {
  try {
    const ctx = getAudioContext()
    const freq = swaraToHz(swara, saHz)
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    const overtone = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now)

    overtone.type = 'triangle'
    overtone.frequency.setValueAtTime(freq * 2, now)

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(Math.min(3200, freq * 3.5), now)

    const overGain = ctx.createGain()
    overGain.gain.setValueAtTime(0.08, now)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.08)
    gain.gain.setValueAtTime(0.16, now + 0.55)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95)

    osc.connect(filter)
    overtone.connect(overGain)
    overGain.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    overtone.start(now)
    osc.stop(now + 1.0)
    overtone.stop(now + 1.0)
  } catch {
    // Ignore audio context blocks
  }
}

export const TANPURA_PRESETS = [
  { id: 'pa-sa', label: "Pa – Sa' – Sa", ratios: [0.75, 1.0, 1.0, 0.5] },
  { id: 'ma-sa', label: "Ma – Sa' – Sa", ratios: [0.667, 1.0, 1.0, 0.5] },
  { id: 'ni-sa', label: "Ni – Sa' – Sa", ratios: [0.944, 1.0, 1.0, 0.5] },
  { id: 'sa-sa', label: "Sa' – Sa (Pure)", ratios: [1.0, 1.0, 0.5, 0.5] },
]

// Authentic Tabla Theka bols for each famous Taal
export const TAAL_PRESETS = [
  {
    id: 'teentaal',
    label: 'Teentaal (16)',
    beats: 16,
    bols: ['Dha', 'Dhin', 'Dhin', 'Dha', 'Dha', 'Dhin', 'Dhin', 'Dha', 'Dha', 'Tin', 'Tin', 'Ta', 'Ta', 'Dhin', 'Dhin', 'Dha'],
  },
  {
    id: 'keherwa',
    label: 'Keherwa (8)',
    beats: 8,
    bols: ['Dha', 'Ge', 'Na', 'Ti', 'Na', 'Ka', 'Dhi', 'Na'],
  },
  {
    id: 'dadra',
    label: 'Dadra (6)',
    beats: 6,
    bols: ['Dha', 'Dhi', 'Na', 'Dha', 'Tu', 'Na'],
  },
  {
    id: 'rupak',
    label: 'Rupak (7)',
    beats: 7,
    bols: ['Tin', 'Tin', 'Na', 'Dhi', 'Na', 'Dhi', 'Na'],
  },
  {
    id: 'jhaptaal',
    label: 'Jhaptaal (10)',
    beats: 10,
    bols: ['Dhi', 'Na', 'Dhi', 'Dhi', 'Na', 'Ti', 'Na', 'Dhi', 'Dhi', 'Na'],
  },
  {
    id: 'ektaal',
    label: 'Ektaal (12)',
    beats: 12,
    bols: ['Dhin', 'Dhin', 'Dha', 'Ge', 'Tu', 'Na', 'Ka', 'Ta', 'Dha', 'Ge', 'Dhi', 'Na'],
  },
]

/**
 * Acoustic-modeled Jawari Tanpura Drone.
 * Uses staggered harmonic partials + Jawari bloom envelope + wooden gourd EQ + room reverb.
 */
export class TanpuraDrone {
  constructor() {
    this.isPlaying = false
    this.saHz = 523.25
    this.presetId = 'pa-sa'
    this.timerId = null
    this.step = 0
    this.masterGain = null
    this.dryGain = null
    this.wetGain = null
  }

  start(saHz = 523.25, presetId = 'pa-sa') {
    this.saHz = saHz
    this.presetId = presetId
    if (this.isPlaying) return

    const ctx = getAudioContext()
    this.masterGain = ctx.createGain()
    this.masterGain.gain.setValueAtTime(0.001, ctx.currentTime)
    this.masterGain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.5)

    // Warm wooden tumbi/gourd body resonance
    const bodyEQ = ctx.createBiquadFilter()
    bodyEQ.type = 'peaking'
    bodyEQ.frequency.setValueAtTime(210, ctx.currentTime)
    bodyEQ.Q.setValueAtTime(1.2, ctx.currentTime)
    bodyEQ.gain.setValueAtTime(4.5, ctx.currentTime)

    this.dryGain = ctx.createGain()
    this.dryGain.gain.setValueAtTime(0.75, ctx.currentTime)

    this.wetGain = ctx.createGain()
    this.wetGain.gain.setValueAtTime(0.32, ctx.currentTime)

    const reverb = getRoomReverb(ctx)

    this.masterGain.connect(bodyEQ)
    bodyEQ.connect(this.dryGain)
    bodyEQ.connect(reverb)
    reverb.connect(this.wetGain)

    this.dryGain.connect(ctx.destination)
    this.wetGain.connect(ctx.destination)

    this.isPlaying = true
    this.step = 0
    this.pluckNext()
    this.timerId = setInterval(() => this.pluckNext(), 1150)
  }

  updateConfig(saHz, presetId) {
    if (saHz) this.saHz = saHz
    if (presetId) this.presetId = presetId
  }

  pluckNext() {
    if (!this.isPlaying || !this.masterGain) return
    const ctx = getAudioContext()
    const now = ctx.currentTime

    const preset = TANPURA_PRESETS.find((p) => p.id === this.presetId) || TANPURA_PRESETS[0]
    const ratio = preset.ratios[this.step % preset.ratios.length]
    this.step += 1

    // Keep Tanpura in warm acoustic register (~130 Hz – 350 Hz)
    let baseFreq = this.saHz * ratio
    while (baseFreq > 370) baseFreq /= 2
    while (baseFreq < 120) baseFreq *= 2

    // Soft finger-pluck transient
    const pluckNoise = ctx.createBufferSource()
    pluckNoise.buffer = getNoiseBuffer(ctx, 0.03)
    const pluckFilter = ctx.createBiquadFilter()
    pluckFilter.type = 'bandpass'
    pluckFilter.frequency.setValueAtTime(950, now)
    const pluckGain = ctx.createGain()
    pluckGain.gain.setValueAtTime(0.06, now)
    pluckGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035)
    pluckNoise.connect(pluckFilter)
    pluckFilter.connect(pluckGain)
    pluckGain.connect(this.masterGain)
    pluckNoise.start(now)

    // Jawari harmonic series: lower partials attack gently, upper harmonics bloom ~0.35s after pluck!
    const partials = [
      { mult: 1, amp: 0.42, peakAt: 0.08, dur: 3.8, detune: 0 },
      { mult: 2, amp: 0.30, peakAt: 0.18, dur: 3.5, detune: 1.8 },
      { mult: 3, amp: 0.22, peakAt: 0.34, dur: 3.2, detune: -1.5 },
      { mult: 4, amp: 0.16, peakAt: 0.48, dur: 2.9, detune: 2.4 },
      { mult: 5, amp: 0.11, peakAt: 0.58, dur: 2.5, detune: -2.0 },
      { mult: 6, amp: 0.06, peakAt: 0.65, dur: 2.1, detune: 1.2 },
    ]

    for (const p of partials) {
      const osc = ctx.createOscillator()
      const pGain = ctx.createGain()

      osc.type = p.mult <= 2 ? 'triangle' : 'sine'
      osc.frequency.setValueAtTime(baseFreq * p.mult, now)
      osc.detune.setValueAtTime(p.detune, now)

      pGain.gain.setValueAtTime(0.0005, now)
      pGain.gain.linearRampToValueAtTime(p.amp, now + p.peakAt)
      pGain.gain.exponentialRampToValueAtTime(0.0005, now + p.dur)

      osc.connect(pGain)
      pGain.connect(this.masterGain)

      osc.start(now)
      osc.stop(now + p.dur + 0.05)
    }
  }

  stop() {
    this.isPlaying = false
    if (this.timerId) {
      clearInterval(this.timerId)
      this.timerId = null
    }
    if (this.masterGain) {
      try {
        const ctx = getAudioContext()
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.2)
      } catch {}
      this.masterGain = null
    }
  }
}

const TABLA_SAMPLE_URLS = {
  Dha: '/audio/tabla/tabla-dha.wav',
  Dhin: '/audio/tabla/tabla-dhin.wav',
  Dhi: '/audio/tabla/tabla-dhin.wav',
  Na: '/audio/tabla/tabla-na.wav',
  Ta: '/audio/tabla/tabla-na.wav',
  Tin: '/audio/tabla/tabla-tin.wav',
  Tu: '/audio/tabla/tabla-tun.wav',
  Ge: '/audio/tabla/tabla-ga.wav',
  Ka: '/audio/tabla/tabla-ka.wav',
  Kat: '/audio/tabla/tabla-kat.wav',
  Ti: '/audio/tabla/tabla-te.wav',
}

const decodedTablaCache = new Map()
let preloadStarted = false

async function preloadTablaSamples(ctx) {
  if (preloadStarted) return
  preloadStarted = true
  const uniqueUrls = [...new Set(Object.values(TABLA_SAMPLE_URLS))]
  await Promise.all(
    uniqueUrls.map(async (url) => {
      try {
        const res = await fetch(url)
        if (!res.ok) return
        const arr = await res.arrayBuffer()
        const decoded = await ctx.decodeAudioData(arr)
        decodedTablaCache.set(url, decoded)
      } catch {
        // Fallback synthesis remains active if fetch fails
      }
    }),
  )
}

/**
 * Real Recorded Tabla Player (with Web Audio fallback while loading).
 */
export class TaalMetronome {
  constructor() {
    this.isPlaying = false
    this.bpm = 80
    this.taalId = 'teentaal'
    this.beat = 0
    this.timerId = null
  }

  async start(bpm = 80, taalId = 'teentaal', onBeat) {
    this.stop()
    this.bpm = bpm
    this.taalId = taalId
    this.beat = 0
    this.isPlaying = true

    const ctx = getAudioContext()
    await preloadTablaSamples(ctx)
    if (!this.isPlaying) return

    const taal = TAAL_PRESETS.find((t) => t.id === this.taalId) || TAAL_PRESETS[0]
    const intervalMs = Math.round((60 / this.bpm) * 1000)

    const tick = () => {
      if (!this.isPlaying) return
      const idx = this.beat % taal.beats
      const currentBeat = idx + 1
      const bol = taal.bols[idx] || 'Dha'
      const isSam = currentBeat === 1
      this.playTablaBol(bol, isSam)
      if (onBeat) onBeat(currentBeat, { bol, isSam, total: taal.beats })
      this.beat += 1
    }

    tick()
    this.timerId = setInterval(tick, intervalMs)
  }

  playTablaBol(bol, isSam) {
    try {
      const ctx = getAudioContext()
      const url = TABLA_SAMPLE_URLS[bol] || TABLA_SAMPLE_URLS.Dha
      const buffer = decodedTablaCache.get(url)

      if (buffer) {
        const src = ctx.createBufferSource()
        src.buffer = buffer
        const gain = ctx.createGain()
        gain.gain.setValueAtTime(isSam ? 0.95 : 0.72, ctx.currentTime)
        src.connect(gain)
        gain.connect(ctx.destination)
        src.start(ctx.currentTime)
        return
      }
    } catch {
      // Fallback below
    }
    this.playTablaFallback(bol, isSam)
  }

  /**
   * Fallback synthesis only if a sample isn't decoded yet.
   */
  playTablaFallback(bol, isSam) {
    try {
      const ctx = getAudioContext()
      const now = ctx.currentTime
      const reverb = getRoomReverb(ctx)

      const outGain = ctx.createGain()
      outGain.gain.setValueAtTime(isSam ? 0.5 : 0.36, now)
      outGain.connect(ctx.destination)
      outGain.connect(reverb)
      reverb.connect(ctx.destination)

      const hasOpenBayan = ['Dha', 'Dhin', 'Dhi', 'Ge', 'Ghe'].includes(bol)
      const hasClosedBayan = ['Ka', 'Kat', 'Ke'].includes(bol)
      const hasKinarRing = ['Dha', 'Na', 'Ta'].includes(bol)
      const hasSurRing = ['Dhin', 'Dhi', 'Tin', 'Tu'].includes(bol)
      const hasDrySyahi = ['Ti', 'Te', 'Ka', 'Kat'].includes(bol)

      // 1. BAYAN (Left bass drum with classic pitched membrane glide)
      if (hasOpenBayan) {
        const bayanOsc = ctx.createOscillator()
        const bayanGain = ctx.createGain()
        const bayanLP = ctx.createBiquadFilter()

        bayanOsc.type = 'sine'
        bayanOsc.frequency.setValueAtTime(92, now)
        bayanOsc.frequency.exponentialRampToValueAtTime(132, now + 0.055)
        bayanOsc.frequency.exponentialRampToValueAtTime(72, now + 0.28)

        bayanLP.type = 'lowpass'
        bayanLP.frequency.setValueAtTime(280, now)

        bayanGain.gain.setValueAtTime(0.001, now)
        bayanGain.gain.linearRampToValueAtTime(0.65, now + 0.012)
        bayanGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32)

        bayanOsc.connect(bayanLP)
        bayanLP.connect(bayanGain)
        bayanGain.connect(outGain)
        bayanOsc.start(now)
        bayanOsc.stop(now + 0.35)
      } else if (hasClosedBayan) {
        const noise = ctx.createBufferSource()
        noise.buffer = getNoiseBuffer(ctx, 0.05)
        const bp = ctx.createBiquadFilter()
        bp.type = 'bandpass'
        bp.frequency.setValueAtTime(360, now)
        const g = ctx.createGain()
        g.gain.setValueAtTime(0.28, now)
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.045)
        noise.connect(bp)
        bp.connect(g)
        g.connect(outGain)
        noise.start(now)
      }

      // 2. DAYAN (Right treble drum — tuned syahi partials + finger slap)
      if (hasKinarRing || hasSurRing) {
        const dayanBase = hasKinarRing ? 295 : 265
        const ringDur = hasKinarRing ? 0.28 : 0.34
        // Authentic tabla syahi overtone ratios (fundamental + harmonic 1.5x & 2.02x)
        const modes = [
          { mult: 1.0, amp: 0.42 },
          { mult: 1.51, amp: 0.26 },
          { mult: 2.02, amp: 0.14 },
        ]
        for (const m of modes) {
          const osc = ctx.createOscillator()
          const g = ctx.createGain()
          osc.type = 'sine'
          osc.frequency.setValueAtTime(dayanBase * m.mult, now)
          g.gain.setValueAtTime(0.001, now)
          g.gain.linearRampToValueAtTime(m.amp, now + 0.004)
          g.gain.exponentialRampToValueAtTime(0.001, now + ringDur)
          osc.connect(g)
          g.connect(outGain)
          osc.start(now)
          osc.stop(now + ringDur + 0.03)
        }

        // Crisp finger-on-skin attack transient
        const slap = ctx.createBufferSource()
        slap.buffer = getNoiseBuffer(ctx, 0.025)
        const slapFilter = ctx.createBiquadFilter()
        slapFilter.type = 'bandpass'
        slapFilter.frequency.setValueAtTime(2200, now)
        slapFilter.Q.setValueAtTime(1.5, now)
        const slapGain = ctx.createGain()
        slapGain.gain.setValueAtTime(0.24, now)
        slapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022)
        slap.connect(slapFilter)
        slapFilter.connect(slapGain)
        slapGain.connect(outGain)
        slap.start(now)
      } else if (hasDrySyahi) {
        const osc = ctx.createOscillator()
        const g = ctx.createGain()
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(340, now)
        osc.frequency.exponentialRampToValueAtTime(210, now + 0.04)
        g.gain.setValueAtTime(0.22, now)
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.06)
        osc.connect(g)
        g.connect(outGain)
        osc.start(now)
        osc.stop(now + 0.07)
      }
    } catch {
      // Ignore audio context blocks
    }
  }

  stop() {
    this.isPlaying = false
    if (this.timerId) {
      clearInterval(this.timerId)
      this.timerId = null
    }
  }
}

import { useState, useRef, useCallback, useEffect } from 'react'
import { detectPitch, mapFrequencyToSwara } from '../lib/pitchDetection'

function median3(a, b, c) {
  if ((a <= b && b <= c) || (c <= b && b <= a)) return b
  if ((b <= a && a <= c) || (c <= a && a <= b)) return a
  return c
}

export function usePitchDetector({ saHz = 523.25, fastMode = false, allowedSwaras = null, onSample = null } = {}) {
  const [isListening, setIsListening] = useState(false)
  const [micError, setMicError] = useState('')
  const [reading, setReading] = useState({
    frequency: null,
    swara: '...',
    cents: 0,
    pitchLabel: '-',
    confidence: 0,
    breath: '-',
    rms: 0,
  })

  const audioCtxRef = useRef(null)
  const streamRef = useRef(null)
  const analyserRef = useRef(null)
  const bufferRef = useRef(null)
  const rafRef = useRef(null)
  const lastUpdateRef = useRef(0)
  const freqHistoryRef = useRef([])
  const smoothFreqRef = useRef(null)
  const saHzRef = useRef(saHz)
  const fastModeRef = useRef(fastMode)
  const allowedSwarasRef = useRef(allowedSwaras)
  const onSampleRef = useRef(onSample)

  useEffect(() => {
    saHzRef.current = saHz
  }, [saHz])

  useEffect(() => {
    fastModeRef.current = fastMode
    if (analyserRef.current) {
      const nextSize = fastMode ? 2048 : 4096
      if (analyserRef.current.fftSize !== nextSize) {
        analyserRef.current.fftSize = nextSize
        bufferRef.current = new Float32Array(nextSize)
      }
    }
  }, [fastMode])

  useEffect(() => {
    allowedSwarasRef.current = allowedSwaras
  }, [allowedSwaras])

  useEffect(() => {
    onSampleRef.current = onSample
  }, [onSample])

  const stopMic = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {})
      audioCtxRef.current = null
    }
    analyserRef.current = null
    bufferRef.current = null
    freqHistoryRef.current = []
    smoothFreqRef.current = null
    setIsListening(false)
  }, [])

  const startMic = useCallback(async () => {
    setMicError('')
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Microphone API is not supported in this browser.')
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: false,
          autoGainControl: false,
        },
      })

      const AudioCtx = window.AudioContext || window.webkitAudioContext
      const audioCtx = new AudioCtx()
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume()
      }

      const source = audioCtx.createMediaStreamSource(stream)
      const analyser = audioCtx.createAnalyser()
      analyser.fftSize = fastModeRef.current ? 2048 : 4096
      source.connect(analyser)

      streamRef.current = stream
      audioCtxRef.current = audioCtx
      analyserRef.current = analyser
      bufferRef.current = new Float32Array(analyser.fftSize)
      lastUpdateRef.current = 0
      setIsListening(true)

      const loop = (now) => {
        if (!analyserRef.current || !audioCtxRef.current || !bufferRef.current) return

        const intervalMs = fastModeRef.current ? 20 : 50
        if (now - lastUpdateRef.current >= intervalMs) {
          const dt = lastUpdateRef.current ? Math.min(100, now - lastUpdateRef.current) : intervalMs
          lastUpdateRef.current = now

          const buffer = bufferRef.current
          analyserRef.current.getFloatTimeDomainData(buffer)
          const { frequency, clarity, rms } = detectPitch(buffer, audioCtxRef.current.sampleRate)

          const minClarity = fastModeRef.current ? 0.77 : 0.8
          let samplePayload

          if (frequency && clarity >= minClarity) {
            let finalFreq = frequency
            if (!fastModeRef.current) {
              // 3-sample median filter rejects single-frame octave jumps in normal mode
              const hist = freqHistoryRef.current
              hist.push(frequency)
              if (hist.length > 3) hist.shift()

              const med = hist.length === 3 ? median3(hist[0], hist[1], hist[2]) : frequency
              const prev = smoothFreqRef.current
              finalFreq =
                prev && Math.abs(med - prev) / prev < 0.12
                  ? prev * 0.5 + med * 0.5
                  : med
            }
            smoothFreqRef.current = finalFreq

            const mapped = mapFrequencyToSwara(finalFreq, saHzRef.current, allowedSwarasRef.current)
            const breath =
              clarity >= 0.9 && rms >= 0.025
                ? 'Excellent'
                : clarity >= 0.78
                  ? 'Stable'
                  : 'Unstable'

            samplePayload = {
              frequency: Math.round(finalFreq),
              swara: mapped?.swara ?? '...',
              cents: mapped?.cents ?? 0,
              pitchLabel: mapped?.pitchLabel ?? '-',
              confidence: Math.round(clarity * 100),
              breath,
              rms,
              dt,
            }

            setReading(samplePayload)
          } else {
            freqHistoryRef.current = []
            smoothFreqRef.current = null
            samplePayload = {
              frequency: null,
              swara: '...',
              cents: 0,
              pitchLabel: '-',
              confidence: 0,
              breath: rms > 0.007 ? 'Soft' : '-',
              rms,
              dt,
            }

            setReading((prev) =>
              prev.frequency === null && prev.pitchLabel === '-' && prev.breath === samplePayload.breath
                ? prev
                : samplePayload,
            )
          }

          onSampleRef.current?.(samplePayload)
        }

        rafRef.current = requestAnimationFrame(loop)
      }

      rafRef.current = requestAnimationFrame(loop)
      return true
    } catch (err) {
      setMicError(err.message || 'Microphone permission denied')
      stopMic()
      return false
    }
  }, [stopMic])

  useEffect(() => stopMic, [stopMic])

  return {
    isListening,
    micError,
    startMic,
    stopMic,
    ...reading,
  }
}

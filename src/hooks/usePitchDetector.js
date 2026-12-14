import { useState, useRef, useCallback, useEffect } from 'react'
import { detectPitch, mapFrequencyToSwara } from '../lib/pitchDetection'

function median3(a, b, c) {
  if ((a <= b && b <= c) || (c <= b && b <= a)) return b
  if ((b <= a && a <= c) || (c <= a && a <= b)) return a
  return c
}

export function usePitchDetector({ saHz = 523.25, fastMode = false, allowedSwaras = null } = {}) {
  const [isListening, setIsListening] = useState(false)
  const [micError, setMicError] = useState('')
  const [reading, setReading] = useState({
    frequency: null,
    swara: '...',
    cents: 0,
    pitchLabel: '-',
    confidence: 0,
    breath: '-',
  })

  const audioCtxRef = useRef(null)
  const streamRef = useRef(null)
  const analyserRef = useRef(null)
  const rafRef = useRef(null)
  const lastUpdateRef = useRef(0)
  const freqHistoryRef = useRef([])
  const smoothFreqRef = useRef(null)
  const saHzRef = useRef(saHz)
  const fastModeRef = useRef(fastMode)
  const allowedSwarasRef = useRef(allowedSwaras)

  useEffect(() => {
    saHzRef.current = saHz
  }, [saHz])

  useEffect(() => {
    fastModeRef.current = fastMode
  }, [fastMode])

  useEffect(() => {
    allowedSwarasRef.current = allowedSwaras
  }, [allowedSwaras])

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
      analyser.fftSize = 4096
      source.connect(analyser)

      streamRef.current = stream
      audioCtxRef.current = audioCtx
      analyserRef.current = analyser
      setIsListening(true)

      const buffer = new Float32Array(analyser.fftSize)

      const loop = (now) => {
        if (!analyserRef.current || !audioCtxRef.current) return

        const intervalMs = fastModeRef.current ? 25 : 55
        if (now - lastUpdateRef.current >= intervalMs) {
          lastUpdateRef.current = now
          analyserRef.current.getFloatTimeDomainData(buffer)
          const { frequency, clarity, rms } = detectPitch(buffer, audioCtxRef.current.sampleRate)

          if (frequency) {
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

            setReading({
              frequency: Math.round(finalFreq),
              swara: mapped?.swara ?? '...',
              cents: mapped?.cents ?? 0,
              pitchLabel: mapped?.pitchLabel ?? '-',
              confidence: Math.round(clarity * 100),
              breath,
            })
          } else {
            freqHistoryRef.current = []
            smoothFreqRef.current = null
            setReading((prev) =>
              prev.frequency === null && prev.pitchLabel === '-'
                ? prev
                : {
                    ...prev,
                    frequency: null,
                    pitchLabel: '-',
                    confidence: 0,
                    breath: rms > 0.007 ? 'Soft' : '-',
                  },
            )
          }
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

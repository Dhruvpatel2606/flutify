import { useState, useRef, useCallback, useEffect } from 'react'
import { detectPitch, mapFrequencyToSwara } from '../lib/pitchDetection'

export function usePitchDetector({ saHz = 523.25 } = {}) {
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
  const smoothFreqRef = useRef(null)
  const saHzRef = useRef(saHz)

  useEffect(() => {
    saHzRef.current = saHz
  }, [saHz])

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
          echoCancellation: false,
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
      analyser.fftSize = 2048
      source.connect(analyser)

      streamRef.current = stream
      audioCtxRef.current = audioCtx
      analyserRef.current = analyser
      setIsListening(true)

      const buffer = new Float32Array(analyser.fftSize)

      const loop = (now) => {
        if (!analyserRef.current || !audioCtxRef.current) return

        analyserRef.current.getFloatTimeDomainData(buffer)
        const { frequency, clarity, rms } = detectPitch(buffer, audioCtxRef.current.sampleRate)

        if (now - lastUpdateRef.current >= 75) {
          lastUpdateRef.current = now

          if (frequency) {
            // Smooth frequency slightly to avoid jitter
            const prev = smoothFreqRef.current
            const smoothed = prev && Math.abs(frequency - prev) / prev < 0.15
              ? prev * 0.55 + frequency * 0.45
              : frequency
            smoothFreqRef.current = smoothed

            const mapped = mapFrequencyToSwara(smoothed, saHzRef.current)
            const breath =
              clarity >= 0.9 && rms >= 0.03
                ? 'Excellent'
                : clarity >= 0.78
                  ? 'Stable'
                  : 'Unstable'

            setReading({
              frequency: Math.round(smoothed),
              swara: mapped?.swara ?? '...',
              cents: mapped?.cents ?? 0,
              pitchLabel: mapped?.pitchLabel ?? '-',
              confidence: Math.round(clarity * 100),
              breath,
            })
          } else {
            smoothFreqRef.current = null
            setReading((prev) => ({
              ...prev,
              frequency: null,
              pitchLabel: '-',
              confidence: 0,
              breath: rms > 0.008 ? 'Soft' : '-',
            }))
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

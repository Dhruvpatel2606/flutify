import { useState, useEffect, useRef, useMemo } from 'react'

import PracticeTopBar from '../components/practice/PracticeTopBar'
import LiveAIPanel from '../components/practice/LiveAIPanel'
import PracticeStatsBar from '../components/practice/PracticeStatsBar'
import NotationEngine from '../components/practice/NotationEngine'
import BreathHoldRing from '../components/practice/BreathHoldRing'
import AnalysisStrip from '../components/practice/AnalysisStrip'
import CompletionModal from '../components/practice/CompletionModal'
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { usePracticeEngine } from '../hooks/usePracticeEngine'
import { usePitchDetector } from '../hooks/usePitchDetector'
import { BANSURI_SCALES } from '../lib/pitchDetection'
import { TanpuraDrone, TaalMetronome } from '../lib/audioSynth'
import { buildAIReport } from '../lib/aiAnalysis'
import { EXERCISES } from '../data'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function chunkNotes(notes, size) {
  if (size <= 1) return notes
  const groups = []
  for (let i = 0; i < notes.length; i += size) {
    groups.push(notes.slice(i, i + size))
  }
  return groups
}

function normalizeBackendExercise(ex) {
  if (!ex) return null
  const rawNotes = Array.isArray(ex.notes)
    ? ex.notes
    : Array.isArray(ex.notesSequence)
      ? ex.notesSequence
      : EXERCISES.basicNotes[0].notes

  const title = (ex.title || '').toLowerCase()
  let groupSize = 1
  if (title.includes('double') || title.includes('jod')) groupSize = 2
  else if (title.includes('triple') || title.includes('tigun') || title.includes('alankar')) groupSize = 3

  const alreadyGrouped = rawNotes.some((n) => Array.isArray(n))
  const notes = alreadyGrouped ? rawNotes : chunkNotes(rawNotes, groupSize)
  return { ...ex, notes, groupSize }
}

export default function PracticeSession() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const { isAuthenticated } = useAuth()
  const sessionIdRef = useRef(null)
  const completedSentRef = useRef(false)

  const initialExercise = normalizeBackendExercise(location.state?.exercise) || EXERCISES.basicNotes[0]
  const engine = usePracticeEngine(initialExercise)
  const [subNoteIdx, setSubNoteIdx] = useState(0)
  const [scaleId, setScaleId] = useState(() => localStorage.getItem('flutify_scale_id') || 'C')
  const [customSaHz, setCustomSaHz] = useState(() => {
    const saved = localStorage.getItem('flutify_custom_sa_hz')
    const num = saved ? Number(saved) : null
    return Number.isFinite(num) && num > 0 ? num : null
  })
  const selectedScale = BANSURI_SCALES.find((s) => s.id === scaleId) || BANSURI_SCALES[0]
  const activeSaHz = customSaHz || selectedScale.saHz
  const isCombinedExercise = (engine.currentExercise?.groupSize ?? 1) > 1
  const allowedSwaras = engine.currentExercise?.allowedSwaras ?? null
  const mic = usePitchDetector({ saHz: activeSaHz, fastMode: isCombinedExercise, allowedSwaras })
  const [isTanpuraOn, setIsTanpuraOn] = useState(false)
  const [tanpuraPreset, setTanpuraPreset] = useState(() => localStorage.getItem('flutify_tanpura_preset') || 'pa-sa')
  const [isTaalOn, setIsTaalOn] = useState(false)
  const [taalId, setTaalId] = useState(() => localStorage.getItem('flutify_taal_id') || 'teentaal')
  const [taalBpm, setTaalBpm] = useState(() => Number(localStorage.getItem('flutify_taal_bpm')) || 80)
  const tanpuraRef = useRef(null)
  const taalRef = useRef(null)
  const holdMsRef = useRef(0)
  const wrongMsRef = useRef(0)
  const silenceMsRef = useRef(0)
  const attemptsOnNoteRef = useRef(0)
  const transitionUntilRef = useRef(0)
  const lastFrameAtRef = useRef(0)
  const lastFeedbackAtRef = useRef(0)
  const noteLogsRef = useRef({})
  const breathStatsRef = useRef({
    inTuneMs: 0,
    offPitchMs: 0,
    wrongNoteMs: 0,
    attempts: [],
  })
  const [breathUi, setBreathUi] = useState({ heldSec: 0, isHolding: false })
  const [tryAgainAlert, setTryAgainAlert] = useState(null)

  const recordNoteEvent = (idx, note, { issue = null, cents = 0, breath = 'Stable', attempt = false }) => {
    if (idx === undefined || idx === null) return
    if (!noteLogsRef.current[idx]) {
      noteLogsRef.current[idx] = {
        note,
        attempts: 0,
        issues: [],
        centsSamples: [],
        breathSamples: [],
      }
    }
    const entry = noteLogsRef.current[idx]
    if (attempt) entry.attempts += 1
    if (issue) entry.issues.push(issue)
    if (Number.isFinite(cents)) entry.centsSamples.push(cents)
    if (breath && breath !== '-') entry.breathSamples.push(breath)
  }

  const { setExercise } = engine

  // Load exercise from backend if ?exerciseId=<uuid> is present
  useEffect(() => {
    const exerciseId = searchParams.get('exerciseId')
    if (!exerciseId || !UUID_REGEX.test(exerciseId)) return

    let active = true
    api.getExercise(exerciseId)
      .then((res) => {
        if (active && res.data) {
          setExercise(normalizeBackendExercise(res.data))
        }
      })
      .catch(() => { })

    return () => {
      active = false
    }
  }, [searchParams, setExercise])

  // Start backend practice session when authenticated & using a backend exercise UUID
  useEffect(() => {
    const exerciseId = engine.currentExercise?.id
    if (!isAuthenticated || !exerciseId || !UUID_REGEX.test(exerciseId)) return

    sessionIdRef.current = null
    completedSentRef.current = false

    api.startSession(exerciseId)
      .then((res) => {
        sessionIdRef.current = res.data?.id ?? null
      })
      .catch(() => { })
  }, [isAuthenticated, engine.currentExercise?.id])

  // AI State
  const [liveData, setLiveData] = useState({
    detected: '...', pitch: '-', timing: '-', breath: '-', msg: 'Click "Use Mic" to begin...', type: 'info', confidence: 0
  })

  // Stats State
  const [stats, setStats] = useState({
    correct: 0, incorrect: 0, accuracy: 100, streak: 0, time: "0:00"
  })

  // Update stats time from engine
  useEffect(() => {
    setStats(prev => ({ ...prev, time: engine.formattedTime }))
  }, [engine.formattedTime])

  const aiReport = useMemo(() => {
    if (!engine.isFinished) return null
    const displayNotes = engine.notes.map((n) => (Array.isArray(n) ? n.join(' ') : n))
    const base = buildAIReport({
      notes: displayNotes,
      noteLogs: noteLogsRef.current,
      stats,
      formattedTime: engine.formattedTime,
      exercise: engine.currentExercise,
    })

    if (engine.currentExercise?.holdTargetSeconds) {
      const bs = breathStatsRef.current
      base.breathSummary = {
        targetSeconds: engine.currentExercise.holdTargetSeconds,
        inTuneSec: Number((bs.inTuneMs / 1000).toFixed(1)),
        offPitchSec: Number((bs.offPitchMs / 1000).toFixed(1)),
        wrongNoteSec: Number((bs.wrongNoteMs / 1000).toFixed(1)),
        attempts: bs.attempts,
      }
    }

    return base
  }, [engine.isFinished, engine.notes, engine.formattedTime, engine.currentExercise, stats])

  // Submit completed session to backend when finished
  useEffect(() => {
    if (!engine.isFinished || completedSentRef.current || !sessionIdRef.current) return
    completedSentRef.current = true

    api.completeSession(sessionIdRef.current, {
      durationSeconds: engine.elapsedSeconds,
      accuracy: stats.accuracy,
      score: Math.round((aiReport?.overallScore ?? stats.accuracy) * 10),
      feedback: aiReport ?? undefined,
    }).catch(() => { })
  }, [engine.isFinished, engine.elapsedSeconds, stats.accuracy, aiReport])

  // Live Mic Pitch Detection Loop
  useEffect(() => {
    if (!mic.isListening || engine.isPaused || engine.isFinished || !engine.currentExercise) return

    const currentItem = engine.currentNote
    if (!currentItem) {
      engine.finish()
      return
    }

    const group = Array.isArray(currentItem) ? currentItem : [currentItem]
    const expected = group[Math.min(subNoteIdx, group.length - 1)]
    const groupLabel = group.join(' ')
    const isBreathMode = Boolean(engine.currentExercise.holdTargetSeconds)
    const holdTargetMs = isBreathMode
      ? engine.currentExercise.holdTargetSeconds * 1000
      : group.length > 1
        ? 75
        : 240

    const now = Date.now()
    const dt = lastFrameAtRef.current ? Math.min(120, now - lastFrameAtRef.current) : 55
    lastFrameAtRef.current = now

    // Transition gap after completing or skipping a note so lingering breath isn't penalized
    if (now < transitionUntilRef.current) {
      holdMsRef.current = 0
      wrongMsRef.current = 0
      silenceMsRef.current = 0
      if (isBreathMode) {
        setBreathUi((prev) => (prev.heldSec === 0 && !prev.isHolding ? prev : { heldSec: 0, isHolding: false }))
      }
      const gapMsg = `Get ready for ${expected}...`
      setLiveData((prev) =>
        prev.msg === gapMsg && prev.type === 'info'
          ? prev
          : {
            ...prev,
            detected: '...',
            pitch: '-',
            timing: 'Get Ready',
            breath: mic.breath,
            confidence: 0,
            msg: gapMsg,
            type: 'info',
          },
      )
      return
    }

    if (!mic.frequency) {
      if (isBreathMode) {
        silenceMsRef.current += dt
        if (holdMsRef.current >= 800 && silenceMsRef.current >= 350) {
          const stoppedAt = Number((holdMsRef.current / 1000).toFixed(1))
          attemptsOnNoteRef.current += 1
          breathStatsRef.current.attempts.push({
            attempt: breathStatsRef.current.attempts.length + 1,
            note: expected,
            stoppedAtSec: stoppedAt,
            reason: 'Breath stopped',
            completed: false,
          })
          recordNoteEvent(engine.currentNoteIndex, groupLabel, {
            issue: `Stopped at ${stoppedAt}s`,
            breath: 'Unstable',
            attempt: true,
          })
          setTryAgainAlert({
            id: now,
            message: `Stopped at ${stoppedAt}s on ${expected} — keep blowing without stopping!`,
          })
          holdMsRef.current = 0
          silenceMsRef.current = 0
          setBreathUi({ heldSec: 0, isHolding: false })
        } else if (holdMsRef.current < 800 && silenceMsRef.current >= 350) {
          holdMsRef.current = 0
          setBreathUi((prev) => (prev.heldSec === 0 && !prev.isHolding ? prev : { heldSec: 0, isHolding: false }))
        }
      } else {
        holdMsRef.current = Math.max(0, holdMsRef.current - 35)
      }
      wrongMsRef.current = 0
      const trialText = attemptsOnNoteRef.current > 0 ? ` (Try ${attemptsOnNoteRef.current + 1}${isBreathMode ? '' : '/3'})` : ''
      const idleMsg = isBreathMode
        ? `Hold ${expected} for ${engine.currentExercise.holdTargetSeconds}s${trialText}...`
        : `Play ${expected} into your mic${trialText}...`
      setLiveData((prev) =>
        prev.detected === '...' && prev.pitch === '-' && prev.msg === idleMsg && prev.breath === mic.breath
          ? prev
          : {
            ...prev,
            detected: '...',
            pitch: '-',
            timing: isBreathMode ? '0.0s' : `Try ${attemptsOnNoteRef.current + 1}/3`,
            breath: mic.breath,
            confidence: 0,
            msg: idleMsg,
            type: 'info',
          },
      )
      return
    }

    silenceMsRef.current = 0

    // Start the session timer as soon as the player plays their first note
    if (!engine.hasStarted) {
      engine.startTimer()
    }

    const isExpectedNote = mic.swara === expected
    const isInTune = mic.pitchLabel === 'Perfect' || Math.abs(mic.cents) <= 35

    if (isExpectedNote && isInTune) {
      wrongMsRef.current = 0
      holdMsRef.current += dt
      if (isBreathMode) {
        breathStatsRef.current.inTuneMs += dt
        const nextSec = Number((holdMsRef.current / 1000).toFixed(1))
        setBreathUi((prev) =>
          prev.heldSec === nextSec && prev.isHolding ? prev : { heldSec: nextSec, isHolding: true },
        )
        if (holdMsRef.current >= 400) {
          setTryAgainAlert((prev) => (prev ? null : prev))
        }
      }

      const heldMs = holdMsRef.current
      const heldSec = (heldMs / 1000).toFixed(1)
      const targetSec = (holdTargetMs / 1000).toFixed(0)
      const msg = isBreathMode
        ? `Holding ${expected}: ${heldSec}s / ${targetSec}s`
        : heldMs >= holdTargetMs
          ? `✅ Perfect ${expected}!`
          : `Hold ${expected} steady...`

      setLiveData((prev) =>
        prev.detected === mic.swara && prev.pitch === mic.pitchLabel && prev.msg === msg && prev.confidence === mic.confidence
          ? prev
          : {
            detected: mic.swara,
            pitch: mic.pitchLabel,
            timing: isBreathMode
              ? `${heldSec}s / ${targetSec}s`
              : `Try ${attemptsOnNoteRef.current + 1}/3`,
            breath: mic.breath,
            msg,
            type: 'positive',
            confidence: mic.confidence,
          },
      )

      if (heldMs >= holdTargetMs) {
        holdMsRef.current = 0
        wrongMsRef.current = 0

        if (isBreathMode) {
          breathStatsRef.current.attempts.push({
            attempt: breathStatsRef.current.attempts.length + 1,
            note: expected,
            stoppedAtSec: Number(targetSec),
            reason: 'Completed full hold',
            completed: true,
          })
          setBreathUi({ heldSec: Number(targetSec), isHolding: false })
        }

        if (subNoteIdx + 1 < group.length) {
          // Instant transition for different notes (Sa->Re->Ga), tiny 110ms gap for repeated notes (Sa->Sa)
          const nextSubNote = group[subNoteIdx + 1]
          transitionUntilRef.current = nextSubNote === expected ? now + 110 : 0
          setSubNoteIdx((s) => s + 1)
        } else {
          // Completed the full group (or single note)
          attemptsOnNoteRef.current = 0
          transitionUntilRef.current = now + (group.length > 1 ? 450 : 1100)
          setSubNoteIdx(0)
          recordNoteEvent(engine.currentNoteIndex, groupLabel, {
            cents: mic.cents,
            breath: mic.breath,
            attempt: true,
          })
          setStats((prev) => {
            const correct = prev.correct + 1
            const total = correct + prev.incorrect
            return {
              ...prev,
              correct,
              accuracy: total === 0 ? 100 : Math.round((correct / total) * 100),
              streak: prev.streak + 1,
            }
          })
          engine.nextNote()
        }
      }
    } else {
      wrongMsRef.current += dt

      if (isBreathMode) {
        if (!isExpectedNote) breathStatsRef.current.wrongNoteMs += dt
        else breathStatsRef.current.offPitchMs += dt

        if (holdMsRef.current >= 800 && wrongMsRef.current >= 350) {
          const stoppedAt = Number((holdMsRef.current / 1000).toFixed(1))
          const reason = !isExpectedNote
            ? `Switched to ${mic.swara}`
            : mic.cents > 0
              ? 'Pitch went too high'
              : 'Pitch went too low'
          attemptsOnNoteRef.current += 1
          breathStatsRef.current.attempts.push({
            attempt: breathStatsRef.current.attempts.length + 1,
            note: expected,
            stoppedAtSec: stoppedAt,
            reason,
            completed: false,
          })
          recordNoteEvent(engine.currentNoteIndex, groupLabel, {
            issue: `${reason} at ${stoppedAt}s`,
            cents: mic.cents,
            breath: mic.breath,
            attempt: true,
          })
          setTryAgainAlert({
            id: now,
            message: `${reason} at ${stoppedAt}s — keep ${expected} steady!`,
          })
          holdMsRef.current = 0
          wrongMsRef.current = 0
          setBreathUi({ heldSec: 0, isHolding: false })
        } else if (holdMsRef.current < 800 && wrongMsRef.current >= 350) {
          holdMsRef.current = 0
          setBreathUi((prev) => (prev.heldSec === 0 && !prev.isHolding ? prev : { heldSec: 0, isHolding: false }))
        }
      } else {
        holdMsRef.current = Math.max(0, holdMsRef.current - dt * 0.5)
      }

      const currentTry = isBreathMode ? attemptsOnNoteRef.current + 1 : Math.min(3, attemptsOnNoteRef.current + 1)
      let msg = `Hearing ${mic.swara} — play ${expected} (Try ${currentTry}${isBreathMode ? '' : '/3'})`
      let issueLabel = `Wrong Note (${mic.swara})`
      if (isExpectedNote) {
        msg = mic.cents > 0
          ? `${expected} is slightly high — blow softer (Try ${currentTry}${isBreathMode ? '' : '/3'})`
          : `${expected} is slightly low — blow stronger (Try ${currentTry}${isBreathMode ? '' : '/3'})`
        issueLabel = mic.pitchLabel === 'Perfect' ? (mic.cents > 0 ? 'Slightly Sharp' : 'Slightly Flat') : mic.pitchLabel
      }

      setLiveData((prev) =>
        prev.detected === mic.swara && prev.pitch === mic.pitchLabel && prev.msg === msg
          ? prev
          : {
            detected: mic.swara,
            pitch: mic.pitchLabel,
            timing: isBreathMode ? 'Off Pitch' : `Try ${currentTry}/3`,
            breath: mic.breath,
            msg,
            type: 'warning',
            confidence: mic.confidence,
          },
      )

      // Count 1 trial only after sustained off-pitch (>= 350ms) and cooldown (>= 1500ms)
      if (!isBreathMode && wrongMsRef.current >= 350 && now - lastFeedbackAtRef.current > 1500) {
        lastFeedbackAtRef.current = now
        wrongMsRef.current = 0
        attemptsOnNoteRef.current += 1

        recordNoteEvent(engine.currentNoteIndex, groupLabel, {
          issue: issueLabel,
          cents: mic.cents,
          breath: mic.breath,
          attempt: true,
        })
        setStats((prev) => {
          const incorrect = prev.incorrect + 1
          const total = prev.correct + incorrect
          return {
            ...prev,
            incorrect,
            accuracy: total === 0 ? 100 : Math.round((prev.correct / total) * 100),
            streak: 0,
          }
        })

        // After 3 failed trials on this note/group, advance to the next one
        if (attemptsOnNoteRef.current >= 3) {
          attemptsOnNoteRef.current = 0
          holdMsRef.current = 0
          setSubNoteIdx(0)
          transitionUntilRef.current = now + 1300
          engine.nextNote()
        }
      } else if (isBreathMode && wrongMsRef.current >= 350 && now - lastFeedbackAtRef.current > 1500) {
        lastFeedbackAtRef.current = now
        setStats((prev) => {
          const incorrect = prev.incorrect + 1
          const total = prev.correct + incorrect
          return {
            ...prev,
            incorrect,
            accuracy: total === 0 ? 100 : Math.round((prev.correct / total) * 100),
            streak: 0,
          }
        })
      }
    }
  }, [
    mic.isListening,
    mic.frequency,
    mic.swara,
    mic.cents,
    mic.pitchLabel,
    mic.confidence,
    mic.breath,
    engine.isPaused,
    engine.isFinished,
    engine.currentExercise,
    engine.currentNote,
    subNoteIdx,
    engine,
  ])

  // Idle prompt when Live Mic is off (no fake auto-play)
  useEffect(() => {
    if (mic.isListening || engine.isFinished) return
    setLiveData((prev) =>
      prev.msg === 'Click "Use Mic" to begin...' && prev.type === 'info'
        ? prev
        : {
          detected: '...',
          pitch: '-',
          timing: '-',
          breath: '-',
          msg: 'Click "Use Mic" to begin...',
          type: 'info',
          confidence: 0,
        },
    )
  }, [mic.isListening, engine.isFinished])

  const handleToggleMic = async () => {
    if (mic.isListening) {
      mic.stopMic()
      holdMsRef.current = 0
    } else {
      await mic.startMic()
    }
  }

  useEffect(() => {
    if (!tanpuraRef.current) tanpuraRef.current = new TanpuraDrone()
    if (!taalRef.current) taalRef.current = new TaalMetronome()
    return () => {
      tanpuraRef.current?.stop()
      taalRef.current?.stop()
    }
  }, [])

  // Auto-stop Tanpura and Taal when summary modal opens
  useEffect(() => {
    if (!engine.isFinished) return
    tanpuraRef.current?.stop()
    taalRef.current?.stop()
    setIsTanpuraOn(false)
    setIsTaalOn(false)
  }, [engine.isFinished])

  // Hands-free keyboard shortcuts (Space: Pause/Resume, M: Mic, T: Tanpura, R: Restart)
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return
      if (e.code === 'Space') {
        e.preventDefault()
        engine.togglePause()
      } else if (e.key === 'm' || e.key === 'M') {
        handleToggleMic()
      } else if (e.key === 't' || e.key === 'T') {
        handleToggleTanpura()
      } else if (e.key === 'r' || e.key === 'R') {
        handlePracticeAgain()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  useEffect(() => {
    if (isTanpuraOn) {
      tanpuraRef.current?.updateConfig(activeSaHz, tanpuraPreset)
    }
  }, [activeSaHz, tanpuraPreset, isTanpuraOn])

  useEffect(() => {
    if (isTaalOn) {
      taalRef.current?.start(taalBpm, taalId)
    }
  }, [taalBpm, taalId, isTaalOn])

  const handleToggleTanpura = () => {
    if (isTanpuraOn) {
      tanpuraRef.current?.stop()
      setIsTanpuraOn(false)
    } else {
      tanpuraRef.current?.start(activeSaHz, tanpuraPreset)
      setIsTanpuraOn(true)
    }
  }

  const handleChangeTanpuraPreset = (nextPreset) => {
    setTanpuraPreset(nextPreset)
    localStorage.setItem('flutify_tanpura_preset', nextPreset)
  }

  const handleToggleTaal = () => {
    if (isTaalOn) {
      taalRef.current?.stop()
      setIsTaalOn(false)
    } else {
      taalRef.current?.start(taalBpm, taalId)
      setIsTaalOn(true)
    }
  }

  const handleChangeTaal = (nextTaal) => {
    setTaalId(nextTaal)
    localStorage.setItem('flutify_taal_id', nextTaal)
  }

  const handleChangeTaalBpm = (nextBpm) => {
    setTaalBpm(nextBpm)
    localStorage.setItem('flutify_taal_bpm', String(nextBpm))
  }

  const handleChangeScale = (nextId) => {
    if (nextId === 'CUSTOM') return
    setCustomSaHz(null)
    localStorage.removeItem('flutify_custom_sa_hz')
    setScaleId(nextId)
    localStorage.setItem('flutify_scale_id', nextId)
  }

  const handleCalibrateSa = () => {
    if (mic.frequency) {
      setCustomSaHz(mic.frequency)
      localStorage.setItem('flutify_custom_sa_hz', String(mic.frequency))
      holdMsRef.current = 0
    }
  }

  const handlePracticeAgain = () => {
    noteLogsRef.current = {}
    breathStatsRef.current = { inTuneMs: 0, offPitchMs: 0, wrongNoteMs: 0, attempts: [] }
    holdMsRef.current = 0
    wrongMsRef.current = 0
    silenceMsRef.current = 0
    attemptsOnNoteRef.current = 0
    transitionUntilRef.current = 0
    setBreathUi({ heldSec: 0, isHolding: false })
    setTryAgainAlert(null)
    setSubNoteIdx(0)
    engine.restart()
    setStats({ correct: 0, incorrect: 0, accuracy: 100, streak: 0, time: "0:00" })
    setLiveData({ detected: '...', pitch: '-', timing: '-', breath: '-', msg: mic.isListening ? 'Play to begin...' : 'Click "Use Mic" to begin...', type: 'info', confidence: 0 })
  }

  if (!engine.currentExercise) return null

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-ivory relative">

      <PracticeTopBar
        title={engine.currentExercise.title}
        currentNoteIndex={Math.min(engine.currentNoteIndex, engine.totalNotes)}
        totalNotes={engine.totalNotes}
        isPaused={engine.isPaused}
        onPauseToggle={engine.togglePause}
        time={stats.time}
        accuracy={stats.accuracy}
        isMicActive={mic.isListening}
        onToggleMic={handleToggleMic}
        scaleId={scaleId}
        onChangeScale={handleChangeScale}
        customSaHz={customSaHz}
        onCalibrateSa={handleCalibrateSa}
        canCalibrateSa={Boolean(mic.frequency)}
        isTanpuraOn={isTanpuraOn}
        onToggleTanpura={handleToggleTanpura}
        tanpuraPreset={tanpuraPreset}
        onChangeTanpuraPreset={handleChangeTanpuraPreset}
        isTaalOn={isTaalOn}
        onToggleTaal={handleToggleTaal}
        taalId={taalId}
        onChangeTaal={handleChangeTaal}
        taalBpm={taalBpm}
        onChangeTaalBpm={handleChangeTaalBpm}
      />

      {mic.micError && (
        <div className="bg-red-50 border-b border-red-200 px-6 py-2 text-xs text-red-700 font-inter text-center">
          {mic.micError}
        </div>
      )}

      {/* Main Layout */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">

        {/* Left Side: Notation + Analysis Strip */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          {/* Notation area — takes all remaining vertical space */}
          <div className="flex-1 relative flex items-center justify-start overflow-hidden">
            {engine.currentExercise.holdTargetSeconds ? (
              <BreathHoldRing
                note={
                  Array.isArray(engine.currentNote)
                    ? engine.currentNote[0]
                    : (engine.currentNote || 'Sa')
                }
                heldSeconds={breathUi.heldSec}
                targetSeconds={engine.currentExercise.holdTargetSeconds}
                isHolding={breathUi.isHolding}
                tryAgainAlert={tryAgainAlert}
              />
            ) : (
              <NotationEngine
                notes={engine.notes}
                currentNoteIdx={engine.currentNoteIndex}
                subNoteIdx={subNoteIdx}
              />
            )}
          </div>
          {/* Horizontal analysis widgets below notation */}
          <AnalysisStrip
            pitch={liveData.pitch}
            isPlaying={!engine.isPaused && !engine.isFinished}
          />
        </div>

        {/* Right Side: Live AI Panel */}
        <LiveAIPanel
          expectedNote={
            Array.isArray(engine.currentNote)
              ? engine.currentNote[Math.min(subNoteIdx, engine.currentNote.length - 1)]
              : (engine.currentNote || '-')
          }
          detectedNote={liveData.detected}
          pitch={liveData.pitch}
          timing={liveData.timing}
          confidence={liveData.confidence}
          breath={liveData.breath}
          feedbackMsg={liveData.msg}
          feedbackType={liveData.type}
          isPlaying={!engine.isPaused && !engine.isFinished}
        />
      </div>

      <PracticeStatsBar stats={stats} />

      <CompletionModal
        open={engine.isFinished}
        onClose={handlePracticeAgain}
        onPracticeAgain={handlePracticeAgain}
        onNextSong={() => navigate('/practice')}
        onViewReport={() => navigate('/practice')}
        title={`${engine.currentExercise.title} Completed!`}
        subtitle="AI Performance Report"
        category={engine.currentExercise.category}
        report={aiReport}
      />
    </div>
  )
}

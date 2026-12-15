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
import { markDailyRoutineComplete, getTodayDateKey } from '../lib/dailyRoutine'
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
  const firstGroupLen = alreadyGrouped && Array.isArray(rawNotes[0]) ? rawNotes[0].length : null
  const resolvedGroupSize = firstGroupLen || ex.groupSize || groupSize
  const notes = alreadyGrouped ? rawNotes : chunkNotes(rawNotes, resolvedGroupSize)
  return { ...ex, notes, groupSize: resolvedGroupSize }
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
  const [isTanpuraOn, setIsTanpuraOn] = useState(false)
  const [tanpuraPreset, setTanpuraPreset] = useState(() => localStorage.getItem('flutify_tanpura_preset') || 'pa-sa')
  const [isTaalOn, setIsTaalOn] = useState(false)
  const [taalId, setTaalId] = useState(() => localStorage.getItem('flutify_taal_id') || 'teentaal')
  const [taalBpm, setTaalBpm] = useState(() => Number(localStorage.getItem('flutify_taal_bpm')) || 80)
  const tanpuraRef = useRef(null)
  const taalRef = useRef(null)
  const holdMsRef = useRef(0)
  const cleanFramesRef = useRef(0)
  const wrongMsRef = useRef(0)
  const wrongFramesRef = useRef(0)
  const silenceMsRef = useRef(0)
  const attemptsOnNoteRef = useRef(0)
  const transitionUntilRef = useRef(0)
  const lastFeedbackAtRef = useRef(0)
  const subNoteIdxRef = useRef(0)
  const [subNoteStatuses, setSubNoteStatuses] = useState([])
  const subNoteStatusesRef = useRef([])
  const [subNoteDetails, setSubNoteDetails] = useState([])
  const subNoteDetailsRef = useRef([])
  const [lastGroupFeedback, setLastGroupFeedback] = useState(null)
  const [activeSubWrong, setActiveSubWrong] = useState(false)
  const pendingGroupActionRef = useRef(null)
  const rearticulateRef = useRef(null)
  const prevNoteGraceRef = useRef(null)
  const engineRef = useRef(engine)
  engineRef.current = engine
  const noteLogsRef = useRef({})
  const breathStatsRef = useRef({
    inTuneMs: 0,
    offPitchMs: 0,
    wrongNoteMs: 0,
    attempts: [],
  })
  const [breathUi, setBreathUi] = useState({ heldSec: 0, isHolding: false })
  const [tryAgainAlert, setTryAgainAlert] = useState(null)

  const handlePitchSampleRef = useRef(null)
  const mic = usePitchDetector({
    saHz: activeSaHz,
    fastMode: isCombinedExercise,
    allowedSwaras,
    onSample: (sample) => handlePitchSampleRef.current?.(sample),
  })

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

  // Mark Daily Routine step complete & submit completed session to backend when finished
  useEffect(() => {
    if (!engine.isFinished) return

    const routineId = location.state?.dailyRoutineId || engine.currentExercise?.dailyRoutineId
    if (routineId) {
      markDailyRoutineComplete(routineId)
      if (isAuthenticated) {
        api.markDailyRoutine(getTodayDateKey(), routineId).catch(() => {})
      }
    }

    if (completedSentRef.current || !sessionIdRef.current) return
    completedSentRef.current = true

    api.completeSession(sessionIdRef.current, {
      durationSeconds: engine.elapsedSeconds,
      accuracy: stats.accuracy,
      score: Math.round((aiReport?.overallScore ?? stats.accuracy) * 10),
      feedback: aiReport ?? undefined,
    }).catch(() => { })
  }, [engine.isFinished, engine.elapsedSeconds, engine.currentExercise?.dailyRoutineId, location.state?.dailyRoutineId, stats.accuracy, aiReport])

  // Keep subNoteIdxRef aligned when exercise resets/switches
  useEffect(() => {
    subNoteIdxRef.current = 0
    setSubNoteIdx(0)
    subNoteStatusesRef.current = []
    setSubNoteStatuses([])
    subNoteDetailsRef.current = []
    setSubNoteDetails([])
    setLastGroupFeedback(null)
    setActiveSubWrong(false)
    pendingGroupActionRef.current = null
    holdMsRef.current = 0
    cleanFramesRef.current = 0
    wrongMsRef.current = 0
    wrongFramesRef.current = 0
    silenceMsRef.current = 0
    attemptsOnNoteRef.current = 0
    transitionUntilRef.current = 0
    rearticulateRef.current = null
    prevNoteGraceRef.current = null
  }, [engine.currentExercise?.id])

  // Synchronized frame-level Live Mic Pitch Engine (runs once per audio frame, never double-counts React re-renders)
  handlePitchSampleRef.current = (sample) => {
    const curEngine = engineRef.current
    if (curEngine.isPaused || curEngine.isFinished || !curEngine.currentExercise) return

    const now = Date.now()

    // Transition gap after completing/skipping/restarting a note
    if (now < transitionUntilRef.current) {
      holdMsRef.current = 0
      cleanFramesRef.current = 0
      wrongMsRef.current = 0
      wrongFramesRef.current = 0
      silenceMsRef.current = 0
      setActiveSubWrong(false)
      if (curEngine.currentExercise.holdTargetSeconds) {
        setBreathUi((prev) => (prev.heldSec === 0 && !prev.isHolding ? prev : { heldSec: 0, isHolding: false }))
      }
      const gapItem = curEngine.currentNote
      const gapGroup = Array.isArray(gapItem) ? gapItem : gapItem ? [gapItem] : []
      const gapExpected = gapGroup[Math.min(subNoteIdxRef.current, Math.max(0, gapGroup.length - 1))] || '...'
      const gapMsg = pendingGroupActionRef.current ? 'Reviewing missed swaras...' : `Get ready for ${gapExpected}...`
      setLiveData((prev) =>
        prev.msg === gapMsg && prev.type === 'info'
          ? prev
          : {
            ...prev,
            detected: '...',
            pitch: '-',
            timing: pendingGroupActionRef.current ? 'Review' : 'Get Ready',
            breath: sample.breath,
            confidence: 0,
            msg: gapMsg,
            type: 'info',
          },
      )
      return
    }

    // Execute deferred retry/advance after the 900ms red/green review window
    if (pendingGroupActionRef.current) {
      const action = pendingGroupActionRef.current
      pendingGroupActionRef.current = null
      subNoteIdxRef.current = 0
      setSubNoteIdx(0)
      subNoteStatusesRef.current = []
      setSubNoteStatuses([])
      subNoteDetailsRef.current = []
      setSubNoteDetails([])
      setActiveSubWrong(false)
      rearticulateRef.current = null
      prevNoteGraceRef.current = null
      if (action.type === 'advance') {
        curEngine.nextNote()
        return
      }
    }

    const currentItem = curEngine.currentNote
    if (!currentItem) {
      curEngine.finish()
      return
    }

    const group = Array.isArray(currentItem) ? currentItem : [currentItem]
    const isGroup = group.length > 1
    const activeSubIdx = Math.min(subNoteIdxRef.current, group.length - 1)
    const expected = group[activeSubIdx]
    const groupLabel = group.join(' ')
    const isBreathMode = Boolean(curEngine.currentExercise.holdTargetSeconds)
    const holdTargetMs = isBreathMode
      ? curEngine.currentExercise.holdTargetSeconds * 1000
      : isGroup
        ? activeSubIdx === 0
          ? 70
          : 45
        : 220
    const minCleanFrames = isBreathMode ? 4 : isGroup ? (activeSubIdx === 0 ? 3 : 2) : 4

    const dt = sample.dt || (isGroup ? 20 : 50)

    const finalizeGroupAttempt = (nextStatuses, nextDetails = subNoteDetailsRef.current) => {
      const hasWrong = nextStatuses.some((s) => s === 'wrong')
      if (!hasWrong) {
        if (isGroup) {
          setLastGroupFeedback({ groupLabel, clean: true, issues: [] })
        }
        attemptsOnNoteRef.current = 0
        transitionUntilRef.current = now + (group.length > 1 ? 420 : 1050)
        rearticulateRef.current = null
        prevNoteGraceRef.current = null
        subNoteIdxRef.current = 0
        setSubNoteIdx(0)
        subNoteStatusesRef.current = []
        setSubNoteStatuses([])
        subNoteDetailsRef.current = []
        setSubNoteDetails([])
        setActiveSubWrong(false)
        recordNoteEvent(curEngine.currentNoteIndex, groupLabel, {
          cents: sample.cents,
          breath: sample.breath,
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
        curEngine.nextNote()
        return
      }

      // At least one swara in the word was wrong — keep red/green highlights visible for 900ms
      attemptsOnNoteRef.current += 1
      const wrongItems = group
        .map((swara, idx) => ({
          swara,
          status: nextStatuses[idx],
          reason: nextDetails[idx]?.reason || 'Missed',
        }))
        .filter((item) => item.status === 'wrong')
      setLastGroupFeedback({ groupLabel, clean: false, issues: wrongItems })
      const wrongSwaras = wrongItems.map((i) => i.swara).join(', ')
      recordNoteEvent(curEngine.currentNoteIndex, groupLabel, {
        issue: `Missed ${wrongSwaras}`,
        cents: sample.cents,
        breath: sample.breath,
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

      transitionUntilRef.current = now + 900
      if (attemptsOnNoteRef.current >= 3) {
        attemptsOnNoteRef.current = 0
        pendingGroupActionRef.current = { type: 'advance' }
        setTryAgainAlert({
          id: now,
          message: `3/3 tries used (missed ${wrongSwaras}) — moving to next`,
        })
      } else {
        pendingGroupActionRef.current = { type: 'retry' }
        setTryAgainAlert({
          id: now,
          message: `Try Again! Missed ${wrongSwaras} — play full "${groupLabel}" from ${group[0]} (Try ${attemptsOnNoteRef.current}/3)`,
        })
      }
    }

    // Track silence / re-articulation dips
    if (!sample.frequency) {
      silenceMsRef.current += dt
      setActiveSubWrong(false)
      if (rearticulateRef.current) {
        rearticulateRef.current.sawDip = true
      }

      if (isBreathMode) {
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
          recordNoteEvent(curEngine.currentNoteIndex, groupLabel, {
            issue: `Stopped at ${stoppedAt}s`,
            breath: 'Unstable',
            attempt: true,
          })
          setTryAgainAlert({
            id: now,
            message: `Stopped at ${stoppedAt}s on ${expected} — keep blowing without stopping!`,
          })
          holdMsRef.current = 0
          cleanFramesRef.current = 0
          silenceMsRef.current = 0
          setBreathUi({ heldSec: 0, isHolding: false })
        } else if (holdMsRef.current < 800 && silenceMsRef.current >= 350) {
          holdMsRef.current = 0
          cleanFramesRef.current = 0
          setBreathUi((prev) => (prev.heldSec === 0 && !prev.isHolding ? prev : { heldSec: 0, isHolding: false }))
        }
      } else {
        holdMsRef.current = Math.max(0, holdMsRef.current - dt)
        cleanFramesRef.current = 0
        if (silenceMsRef.current >= 140) {
          wrongMsRef.current = 0
          wrongFramesRef.current = 0
        }
        // Reset incomplete multi-note word back to first note after a long breath pause
        if (isGroup && subNoteIdxRef.current > 0 && silenceMsRef.current >= 800) {
          subNoteIdxRef.current = 0
          setSubNoteIdx(0)
          subNoteStatusesRef.current = []
          setSubNoteStatuses([])
          rearticulateRef.current = null
          prevNoteGraceRef.current = null
        }
      }

      const trialText = attemptsOnNoteRef.current > 0 ? ` (Try ${attemptsOnNoteRef.current + 1}${isBreathMode ? '' : '/3'})` : ''
      const idleMsg = isBreathMode
        ? `Hold ${expected} for ${curEngine.currentExercise.holdTargetSeconds}s${trialText}...`
        : `Play ${expected} into your mic${trialText}...`
      setLiveData((prev) =>
        prev.detected === '...' && prev.pitch === '-' && prev.msg === idleMsg && prev.breath === sample.breath
          ? prev
          : {
            ...prev,
            detected: '...',
            pitch: '-',
            timing: isBreathMode ? '0.0s' : `Try ${attemptsOnNoteRef.current + 1}/3`,
            breath: sample.breath,
            confidence: 0,
            msg: idleMsg,
            type: 'info',
          },
      )
      return
    }

    silenceMsRef.current = 0

    // Start the session timer as soon as the player plays their first note
    if (!curEngine.hasStarted) {
      curEngine.startTimer()
    }

    // Require distinct breath/tongue re-attack between repeated notes (e.g. Sa -> Sa -> Sa)
    if (rearticulateRef.current && sample.swara === rearticulateRef.current.swara) {
      const reart = rearticulateRef.current
      if (sample.rms > reart.peakRms) {
        reart.peakRms = sample.rms
      } else if (sample.rms < reart.peakRms * 0.72) {
        reart.sawDip = true
      }

      if (reart.sawDip && sample.rms >= reart.peakRms * 0.62) {
        rearticulateRef.current = null
      } else if (now - reart.startedAt < 700) {
        const msg = `Tongue / re-blow next ${expected}`
        setLiveData((prev) =>
          prev.detected === sample.swara && prev.msg === msg
            ? prev
            : {
              detected: sample.swara,
              pitch: sample.pitchLabel,
              timing: `Try ${attemptsOnNoteRef.current + 1}/3`,
              breath: sample.breath,
              msg,
              type: 'info',
              confidence: sample.confidence,
            },
        )
        return
      }
      // If held > 700ms continuously with no re-articulation, fall through so wrong/Try Again handles it
    } else if (rearticulateRef.current && sample.swara !== expected) {
      rearticulateRef.current = null
    }

    // Ignore brief release tail of previous sub-note while lifting fingers to next note in fast runs
    if (
      prevNoteGraceRef.current &&
      sample.swara === prevNoteGraceRef.current.swara &&
      sample.swara !== expected &&
      now < prevNoteGraceRef.current.until
    ) {
      return
    }
    if (prevNoteGraceRef.current && (sample.swara === expected || now >= prevNoteGraceRef.current.until)) {
      prevNoteGraceRef.current = null
    }

    const centsLimit = isGroup && group.length >= 3 ? 34 : isGroup ? 30 : 28
    const isExpectedNote = sample.swara === expected
    const isInTune = Math.abs(sample.cents) <= centsLimit

    if (isExpectedNote && isInTune) {
      wrongMsRef.current = 0
      wrongFramesRef.current = 0
      setActiveSubWrong(false)
      holdMsRef.current += dt
      cleanFramesRef.current += 1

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
        : heldMs >= holdTargetMs && cleanFramesRef.current >= minCleanFrames
          ? `✅ Perfect ${expected}!`
          : `Hold ${expected} steady...`

      setLiveData((prev) =>
        prev.detected === sample.swara && prev.pitch === sample.pitchLabel && prev.msg === msg && prev.confidence === sample.confidence
          ? prev
          : {
            detected: sample.swara,
            pitch: sample.pitchLabel,
            timing: isBreathMode
              ? `${heldSec}s / ${targetSec}s`
              : `Try ${attemptsOnNoteRef.current + 1}/3`,
            breath: sample.breath,
            msg,
            type: 'positive',
            confidence: sample.confidence,
          },
      )

      if (heldMs >= holdTargetMs && cleanFramesRef.current >= minCleanFrames) {
        holdMsRef.current = 0
        cleanFramesRef.current = 0
        wrongMsRef.current = 0
        wrongFramesRef.current = 0
        setTryAgainAlert((prev) => (prev ? null : prev))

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

        const nextStatuses = [...subNoteStatusesRef.current]
        nextStatuses[activeSubIdx] = 'correct'
        subNoteStatusesRef.current = nextStatuses
        setSubNoteStatuses(nextStatuses)

        const nextDetails = [...subNoteDetailsRef.current]
        nextDetails[activeSubIdx] = {
          swara: expected,
          status: 'correct',
          reason: Math.abs(sample.cents) <= 12 ? 'In Tune' : `${sample.cents > 0 ? '+' : ''}${sample.cents}¢`,
        }
        subNoteDetailsRef.current = nextDetails
        setSubNoteDetails(nextDetails)

        if (activeSubIdx + 1 < group.length) {
          const nextIdx = activeSubIdx + 1
          const nextSubNote = group[nextIdx]
          subNoteIdxRef.current = nextIdx
          setSubNoteIdx(nextIdx)
          if (nextSubNote === expected) {
            rearticulateRef.current = {
              swara: expected,
              peakRms: sample.rms || 0.02,
              sawDip: false,
              startedAt: now,
            }
            prevNoteGraceRef.current = null
          } else {
            rearticulateRef.current = null
            prevNoteGraceRef.current = { swara: expected, until: now + 150 }
          }
        } else {
          finalizeGroupAttempt(nextStatuses, nextDetails)
        }
      }
    } else {
      wrongMsRef.current += dt
      wrongFramesRef.current += 1

      if (isBreathMode) {
        if (!isExpectedNote) breathStatsRef.current.wrongNoteMs += dt
        else breathStatsRef.current.offPitchMs += dt

        if (holdMsRef.current >= 800 && wrongMsRef.current >= 350) {
          const stoppedAt = Number((holdMsRef.current / 1000).toFixed(1))
          const reason = !isExpectedNote
            ? `Switched to ${sample.swara}`
            : sample.cents > 0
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
          recordNoteEvent(curEngine.currentNoteIndex, groupLabel, {
            issue: `${reason} at ${stoppedAt}s`,
            cents: sample.cents,
            breath: sample.breath,
            attempt: true,
          })
          setTryAgainAlert({
            id: now,
            message: `${reason} at ${stoppedAt}s — keep ${expected} steady!`,
          })
          holdMsRef.current = 0
          cleanFramesRef.current = 0
          wrongMsRef.current = 0
          wrongFramesRef.current = 0
          setBreathUi({ heldSec: 0, isHolding: false })
        } else if (holdMsRef.current < 800 && wrongMsRef.current >= 350) {
          holdMsRef.current = 0
          cleanFramesRef.current = 0
          setBreathUi((prev) => (prev.heldSec === 0 && !prev.isHolding ? prev : { heldSec: 0, isHolding: false }))
        }
      } else {
        // Wrong note resets accumulated hold immediately so passing tones don't falsely pass
        holdMsRef.current = !isExpectedNote ? 0 : Math.max(0, holdMsRef.current - dt)
        cleanFramesRef.current = 0
        if (wrongFramesRef.current >= 2) {
          setActiveSubWrong(true)
        }
      }

      const currentTry = isBreathMode ? attemptsOnNoteRef.current + 1 : Math.min(3, attemptsOnNoteRef.current + 1)
      let msg = `Hearing ${sample.swara} — play ${expected} (Try ${currentTry}${isBreathMode ? '' : '/3'})`
      let issueLabel = `Wrong Note (${sample.swara})`
      if (isExpectedNote) {
        msg = sample.cents > 0
          ? `${expected} is slightly high — blow softer (Try ${currentTry}${isBreathMode ? '' : '/3'})`
          : `${expected} is slightly low — blow stronger (Try ${currentTry}${isBreathMode ? '' : '/3'})`
        issueLabel = sample.pitchLabel === 'Perfect' ? (sample.cents > 0 ? 'Slightly Sharp' : 'Slightly Flat') : sample.pitchLabel
      }

      setLiveData((prev) =>
        prev.detected === sample.swara && prev.pitch === sample.pitchLabel && prev.msg === msg
          ? prev
          : {
            detected: sample.swara,
            pitch: sample.pitchLabel,
            timing: isBreathMode ? 'Off Pitch' : `Try ${currentTry}/3`,
            breath: sample.breath,
            msg,
            type: 'warning',
            confidence: sample.confidence,
          },
      )

      const minWrongMs = isGroup ? 220 : 340
      const minWrongFrames = isGroup ? 5 : 4
      const feedbackCooldown = isGroup ? 280 : 1400

      // Mark wrong sub-note red in multi-note groups, or count failed trial on single notes
      if (!isBreathMode && wrongMsRef.current >= minWrongMs && wrongFramesRef.current >= minWrongFrames && now - lastFeedbackAtRef.current > feedbackCooldown) {
        lastFeedbackAtRef.current = now
        wrongMsRef.current = 0
        wrongFramesRef.current = 0
        holdMsRef.current = 0
        cleanFramesRef.current = 0
        setActiveSubWrong(false)

        if (isGroup) {
          const nextStatuses = [...subNoteStatusesRef.current]
          nextStatuses[activeSubIdx] = 'wrong'
          subNoteStatusesRef.current = nextStatuses
          setSubNoteStatuses(nextStatuses)

          const nextDetails = [...subNoteDetailsRef.current]
          nextDetails[activeSubIdx] = {
            swara: expected,
            status: 'wrong',
            reason: !isExpectedNote
              ? `You played ${sample.swara}`
              : sample.cents > 0
                ? `Sharp (+${sample.cents}¢)`
                : `Flat (${sample.cents}¢)`,
          }
          subNoteDetailsRef.current = nextDetails
          setSubNoteDetails(nextDetails)

          rearticulateRef.current = null
          prevNoteGraceRef.current = null

          if (activeSubIdx + 1 < group.length) {
            const nextIdx = activeSubIdx + 1
            subNoteIdxRef.current = nextIdx
            setSubNoteIdx(nextIdx)
            setTryAgainAlert({
              id: now,
              message: `${expected} missed (heard ${sample.swara}) — keep playing ${group[nextIdx]}`,
            })
          } else {
            finalizeGroupAttempt(nextStatuses, nextDetails)
          }
        } else {
          attemptsOnNoteRef.current += 1

          recordNoteEvent(curEngine.currentNoteIndex, groupLabel, {
            issue: issueLabel,
            cents: sample.cents,
            breath: sample.breath,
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

          if (attemptsOnNoteRef.current >= 3) {
            attemptsOnNoteRef.current = 0
            subNoteIdxRef.current = 0
            setSubNoteIdx(0)
            transitionUntilRef.current = now + 1200
            setTryAgainAlert({
              id: now,
              message: `3/3 tries used on "${groupLabel}" — moving to next`,
            })
            curEngine.nextNote()
          } else {
            transitionUntilRef.current = now + 450
            setTryAgainAlert({
              id: now,
              message: `Try Again on ${expected} — heard ${sample.swara} (Try ${attemptsOnNoteRef.current}/3)`,
            })
          }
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
  }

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
    cleanFramesRef.current = 0
    wrongMsRef.current = 0
    wrongFramesRef.current = 0
    silenceMsRef.current = 0
    attemptsOnNoteRef.current = 0
    transitionUntilRef.current = 0
    rearticulateRef.current = null
    prevNoteGraceRef.current = null
    subNoteIdxRef.current = 0
    subNoteStatusesRef.current = []
    subNoteDetailsRef.current = []
    pendingGroupActionRef.current = null
    setBreathUi({ heldSec: 0, isHolding: false })
    setTryAgainAlert(null)
    setSubNoteIdx(0)
    setSubNoteStatuses([])
    setSubNoteDetails([])
    setLastGroupFeedback(null)
    setActiveSubWrong(false)
    engine.restart()
    setStats({ correct: 0, incorrect: 0, accuracy: 100, streak: 0, time: "0:00" })
    setLiveData({ detected: '...', pitch: '-', timing: '-', breath: '-', msg: mic.isListening ? 'Play to begin...' : 'Click "Use Mic" to begin...', type: 'info', confidence: 0 })
  }

  if (!engine.currentExercise) return null

  const handleReturnToSource = () => {
    const savedPath = sessionStorage.getItem('flutify_return_path')
    if (savedPath && savedPath.startsWith('/practice/category/')) {
      navigate(savedPath)
      return
    }
    const savedSection = sessionStorage.getItem('flutify_return_section')
    const cat = engine.currentExercise?.category
    const fallbackSection =
      cat === 'BASIC_NOTES'
        ? 'section-basic-notes'
        : cat === 'SARGAMS'
          ? 'section-sargams'
          : cat === 'ALANKARS'
            ? 'section-alankars'
            : cat === 'BREATH_CONTROL'
              ? 'section-long-notes'
              : cat === 'RAAG_PRACTICE' || cat === 'CUSTOM_RIYAZ'
                ? 'section-raags'
                : 'section-categories'
    navigate('/practice', { state: { scrollTo: savedSection || fallbackSection } })
  }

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
              <>
                {tryAgainAlert && (
                  <div
                    key={tryAgainAlert.id}
                    className="absolute top-6 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-full bg-amber-50 border border-amber-200 text-amber-900 font-inter text-xs font-semibold shadow-sm whitespace-nowrap"
                  >
                    {tryAgainAlert.message}
                  </div>
                )}
                <NotationEngine
                  notes={engine.notes}
                  currentNoteIdx={engine.currentNoteIndex}
                  subNoteIdx={subNoteIdx}
                  subNoteStatuses={subNoteStatuses}
                  activeSubWrong={activeSubWrong}
                />
              </>
            )}
          </div>
          {/* Horizontal analysis widgets below notation */}
          <AnalysisStrip
            pitch={liveData.pitch}
            isPlaying={!engine.isPaused && !engine.isFinished}
            isCombined={isCombinedExercise}
            isBreathMode={Boolean(engine.currentExercise.holdTargetSeconds)}
            currentGroup={
              Array.isArray(engine.currentNote)
                ? engine.currentNote
                : engine.currentNote
                  ? [engine.currentNote]
                  : []
            }
            subNoteIdx={subNoteIdx}
            subNoteDetails={subNoteDetails}
            activeSubWrong={activeSubWrong}
            lastGroupFeedback={lastGroupFeedback}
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
        onClose={handleReturnToSource}
        onPracticeAgain={handlePracticeAgain}
        onNextSong={handleReturnToSource}
        onViewReport={handleReturnToSource}
        title={`${engine.currentExercise.title} Completed!`}
        subtitle="AI Performance Report"
        category={engine.currentExercise.category}
        report={aiReport}
      />
    </div>
  )
}

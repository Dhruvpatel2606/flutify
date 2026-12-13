import { useState, useEffect, useRef } from 'react'

import PracticeTopBar from '../components/practice/PracticeTopBar'
import LiveAIPanel from '../components/practice/LiveAIPanel'
import PracticeStatsBar from '../components/practice/PracticeStatsBar'
import NotationEngine from '../components/practice/NotationEngine'
import AnalysisStrip from '../components/practice/AnalysisStrip'
import CompletionModal from '../components/practice/CompletionModal'
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { usePracticeEngine } from '../hooks/usePracticeEngine'
import { usePitchDetector } from '../hooks/usePitchDetector'
import { BANSURI_SCALES } from '../lib/pitchDetection'
import { EXERCISES } from '../data'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function normalizeBackendExercise(ex) {
  if (!ex) return null
  const notes = Array.isArray(ex.notes)
    ? ex.notes
    : Array.isArray(ex.notesSequence)
      ? ex.notesSequence
      : EXERCISES.basicNotes[0].notes
  return { ...ex, notes }
}

const MOCK_SCENARIOS = [
  { detected: 'Sa',  pitch: 'Perfect',        timing: 'Excellent', breath: 'Stable',    msg: '✅ Perfect! Great start.',                              type: 'positive', advance: true  },
  { detected: 'Re',  pitch: 'Slightly Sharp',  timing: 'Excellent', breath: 'Stable',    msg: 'Slightly sharp on Re — ease air pressure a little.',   type: 'warning',  advance: true  },
  { detected: 'Ga',  pitch: 'Perfect',         timing: 'Excellent', breath: 'Excellent', msg: '✅ Perfect pitch on Ga.',                               type: 'positive', advance: true  },
  { detected: 'Re',  pitch: 'Slightly Flat',   timing: 'Too Fast',  breath: 'Unstable',  msg: 'Slightly flat on Ma — blow a little stronger.',        type: 'warning',  advance: false },
  { detected: 'Ma',  pitch: 'Perfect',         timing: 'Excellent', breath: 'Excellent', msg: '✅ Nice recovery! Hold that air column.',               type: 'positive', advance: true  },
  { detected: 'Pa',  pitch: 'Too Sharp',       timing: 'Excellent', breath: 'Stable',    msg: 'Too sharp — reduce air pressure significantly.',        type: 'warning',  advance: false },
  { detected: 'Pa',  pitch: 'Slightly Sharp',  timing: 'Excellent', breath: 'Stable',    msg: 'Getting closer — ease up just a little more.',          type: 'warning',  advance: false },
  { detected: 'Pa',  pitch: 'Perfect',         timing: 'Excellent', breath: 'Stable',    msg: '✅ There it is — perfect Pa!',                          type: 'positive', advance: true  },
  { detected: 'Dha', pitch: 'Too Flat',        timing: 'Excellent', breath: 'Unstable',  msg: 'Dha is too flat — push more air through.',             type: 'warning',  advance: false },
  { detected: 'Dha', pitch: 'Slightly Flat',   timing: 'Excellent', breath: 'Stable',    msg: 'Almost — just a touch more pressure on Dha.',           type: 'warning',  advance: false },
  { detected: 'Dha', pitch: 'Perfect',         timing: 'Excellent', breath: 'Stable',    msg: '✅ Perfect Dha!',                                       type: 'positive', advance: true  },
  { detected: 'Ni',  pitch: 'Perfect',         timing: 'Excellent', breath: 'Excellent', msg: '✅ Outstanding control.',                                type: 'positive', advance: true  },
  { detected: "Sa'", pitch: 'Perfect',         timing: 'Excellent', breath: 'Excellent', msg: '✅ Beautiful finish! High Sa was flawless.',             type: 'positive', advance: true  },
]

export default function PracticeSession() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const { isAuthenticated } = useAuth()
  const sessionIdRef = useRef(null)
  const completedSentRef = useRef(false)

  const initialExercise = normalizeBackendExercise(location.state?.exercise) || EXERCISES.basicNotes[0]
  const engine = usePracticeEngine(initialExercise)
  const [scaleId, setScaleId] = useState('C')
  const selectedScale = BANSURI_SCALES.find((s) => s.id === scaleId) || BANSURI_SCALES[0]
  const mic = usePitchDetector({ saHz: selectedScale.saHz })
  const holdStartRef = useRef(null)
  const lastFeedbackAtRef = useRef(0)

  // Load exercise from backend if ?exerciseId=<uuid> is present
  useEffect(() => {
    const exerciseId = searchParams.get('exerciseId')
    if (!exerciseId || !UUID_REGEX.test(exerciseId)) return

    let active = true
    api.getExercise(exerciseId)
      .then((res) => {
        if (active && res.data) {
          engine.setExercise(normalizeBackendExercise(res.data))
        }
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [searchParams, engine.setExercise])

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
      .catch(() => {})
  }, [isAuthenticated, engine.currentExercise?.id])
  
  // AI State
  const [scenarioIdx, setScenarioIdx] = useState(0)
  const [liveData, setLiveData] = useState({
    detected: '...', pitch: '-', timing: '-', breath: '-', msg: 'Play to begin...', type: 'info', confidence: 0
  })

  // Stats State
  const [stats, setStats] = useState({
    correct: 0, incorrect: 0, accuracy: 100, streak: 0, time: "0:00"
  })

  // Update stats time from engine
  useEffect(() => {
    setStats(prev => ({ ...prev, time: engine.formattedTime }))
  }, [engine.formattedTime])

  // Submit completed session to backend when finished
  useEffect(() => {
    if (!engine.isFinished || completedSentRef.current || !sessionIdRef.current) return
    completedSentRef.current = true

    api.completeSession(sessionIdRef.current, {
      durationSeconds: engine.elapsedSeconds,
      accuracy: stats.accuracy,
      score: Math.round(stats.accuracy * 10),
    }).catch(() => {})
  }, [engine.isFinished, engine.elapsedSeconds, stats.accuracy])

  // Live Mic Pitch Detection Loop
  useEffect(() => {
    if (!mic.isListening || engine.isPaused || engine.isFinished || !engine.currentExercise) return

    const expected = engine.currentNote
    if (!expected) {
      engine.finish()
      return
    }

    if (!mic.frequency) {
      holdStartRef.current = null
      setLiveData((prev) => ({
        ...prev,
        detected: '...',
        pitch: '-',
        timing: 'Live',
        breath: mic.breath,
        confidence: 0,
        msg: `Play ${expected} into your mic...`,
        type: 'info',
      }))
      return
    }

    const isExpectedNote = mic.swara === expected
    const isInTune = mic.pitchLabel === 'Perfect' || Math.abs(mic.cents) <= 25

    if (isExpectedNote && isInTune) {
      const now = Date.now()
      if (!holdStartRef.current) {
        holdStartRef.current = now
      }
      const heldMs = now - holdStartRef.current

      setLiveData({
        detected: mic.swara,
        pitch: mic.pitchLabel,
        timing: 'Live',
        breath: mic.breath,
        msg: heldMs >= 450 ? `✅ Perfect ${expected}!` : `Hold ${expected} steady...`,
        type: 'positive',
        confidence: mic.confidence,
      })

      if (heldMs >= 450) {
        holdStartRef.current = null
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
    } else {
      holdStartRef.current = null
      const now = Date.now()
      let msg = `Hearing ${mic.swara} (${mic.frequency} Hz) — aim for ${expected}.`
      if (isExpectedNote) {
        msg = mic.cents > 0
          ? `Slightly sharp on ${expected} — ease air pressure.`
          : `Slightly flat on ${expected} — blow a little stronger.`
      }

      setLiveData({
        detected: mic.swara,
        pitch: mic.pitchLabel,
        timing: 'Live',
        breath: mic.breath,
        msg,
        type: 'warning',
        confidence: mic.confidence,
      })

      if (now - lastFeedbackAtRef.current > 2500) {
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
    engine,
  ])

  // Mock AI Loop (only runs when Live Mic is off)
  useEffect(() => {
    if (mic.isListening || engine.isPaused || engine.isFinished || !engine.currentExercise) return

    const aiLoop = setInterval(() => {
      // If we're at the end, stop checking
      if (engine.currentNoteIndex >= engine.totalNotes) {
        engine.finish()
        return
      }

      // Pick scenario
      const s = MOCK_SCENARIOS[scenarioIdx % MOCK_SCENARIOS.length]
      
      // Update UI with the AI detection
      setLiveData({
        detected: s.detected,
        pitch: s.pitch,
        timing: s.timing,
        breath: s.breath,
        msg: s.msg,
        type: s.type,
        confidence: Math.floor(Math.random() * 5) + 94 // 94-99%
      })

      // Update Stats
      setStats(prev => {
        const correct = s.advance ? prev.correct + 1 : prev.correct
        const incorrect = !s.advance ? prev.incorrect + 1 : prev.incorrect
        const total = correct + incorrect
        const accuracy = total === 0 ? 100 : Math.round((correct / total) * 100)
        const streak = s.advance ? prev.streak + 1 : 0
        return { ...prev, correct, incorrect, accuracy, streak }
      })

      // Advance if the AI says the note was correct
      if (s.advance) {
        engine.nextNote()
      }
      
      setScenarioIdx(idx => idx + 1)

    }, 3500)

    return () => clearInterval(aiLoop)
  }, [mic.isListening, engine.isPaused, engine.isFinished, engine.currentNoteIndex, engine.totalNotes, engine.currentExercise, scenarioIdx, engine])

  const handleToggleMic = async () => {
    if (mic.isListening) {
      mic.stopMic()
      holdStartRef.current = null
    } else {
      await mic.startMic()
    }
  }

  const handlePracticeAgain = () => { 
    engine.restart()
    setScenarioIdx(0)
    setStats({ correct: 0, incorrect: 0, accuracy: 100, streak: 0, time: "0:00" })
    setLiveData({ detected: '...', pitch: '-', timing: '-', breath: '-', msg: 'Play to begin...', type: 'info', confidence: 0 })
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
        onChangeScale={setScaleId}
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
            <NotationEngine
              notes={engine.notes}
              currentNoteIdx={engine.currentNoteIndex}
            />
          </div>
          {/* Horizontal analysis widgets below notation */}
          <AnalysisStrip
            pitch={liveData.pitch}
            isPlaying={!engine.isPaused && !engine.isFinished}
          />
        </div>

        {/* Right Side: Live AI Panel */}
        <LiveAIPanel
          expectedNote={engine.currentNote || '-'}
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
        onClose={() => navigate('/practice')}
        onPracticeAgain={handlePracticeAgain}
        onNextSong={() => navigate('/practice')}
        onViewReport={() => navigate('/practice')}
        title={`${engine.currentExercise.title} Completed!`}
        subtitle="AI Analysis Summary"
      />
    </div>
  )
}

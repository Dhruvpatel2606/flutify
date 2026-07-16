import { useState, useEffect } from 'react'

import PracticeTopBar from '../components/practice/PracticeTopBar'
import LiveAIPanel from '../components/practice/LiveAIPanel'
import PracticeStatsBar from '../components/practice/PracticeStatsBar'
import NotationEngine from '../components/practice/NotationEngine'
import AnalysisStrip from '../components/practice/AnalysisStrip'
import CompletionModal from '../components/practice/CompletionModal'
import { useNavigate } from 'react-router-dom'
import { usePracticeEngine } from '../hooks/usePracticeEngine'
import { EXERCISES } from '../data'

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
  
  // Use the PracticeEngine with a default exercise for now
  const engine = usePracticeEngine(EXERCISES.basicNotes[0])
  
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

  // Mock AI Loop
  useEffect(() => {
    if (engine.isPaused || engine.isFinished || !engine.currentExercise) return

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
  }, [engine.isPaused, engine.isFinished, engine.currentNoteIndex, engine.totalNotes, engine.currentExercise, scenarioIdx, engine])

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
      />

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

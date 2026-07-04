import { useState } from 'react'
import PracticeNav      from '../components/practice/PracticeNav'
import AlankarInfoPanel from '../components/practice/AlankarInfoPanel'
import NotationDisplay  from '../components/practice/NotationDisplay'
import AIPanel          from '../components/practice/AIPanel'
import BottomPlayer     from '../components/practice/BottomPlayer'
import CompletionModal  from '../components/practice/CompletionModal'

export default function AlankarPlayer() {
  const [isPlaying,    setIsPlaying]    = useState(false)
  const [showModal,    setShowModal]    = useState(false)
  const [currentNote,  setCurrentNote]  = useState(0)

  const handlePlayPause  = () => setIsPlaying(p => !p)
  const handleStart      = () => setIsPlaying(true)
  const handleComplete   = () => { setIsPlaying(false); setShowModal(true) }
  const handlePracticeAgain = () => { setShowModal(false); setIsPlaying(false) }
  const handleNext       = () => setShowModal(false)

  return (
    <div
      className="h-screen overflow-hidden flex flex-col bg-[#FAF8F2]"
      style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
    >
      <PracticeNav activeLabel="Alankar Level 1" />

      <div className="flex flex-1 overflow-hidden">
        <AlankarInfoPanel
          onStartPractice={handleStart}
          onComplete={handleComplete}
        />

        <NotationDisplay
          isPlaying={isPlaying}
          currentNoteIdx={currentNote}
          onNoteClick={idx => setCurrentNote(idx)}
          progress={37}
        />

        <AIPanel />
      </div>

      <BottomPlayer
        isPlaying={isPlaying}
        onPlayPause={handlePlayPause}
        onComplete={handleComplete}
      />

      <CompletionModal
        open={showModal}
        onClose={handleComplete}
        onPracticeAgain={handlePracticeAgain}
        onNextSong={handleNext}
        onViewReport={() => setShowModal(false)}
        title="Alankar Completed!"
        subtitle="Level 1 Mastery"
      />
    </div>
  )
}

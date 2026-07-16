import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function NotationEngine({ notes = [], currentNoteIdx = 0 }) {
  const [recentlyCompleted, setRecentlyCompleted] = useState(null)

  useEffect(() => {
    if (currentNoteIdx > 0) {
      setRecentlyCompleted(currentNoteIdx - 1)
      const t = setTimeout(() => {
        setRecentlyCompleted(null)
      }, 700)
      return () => clearTimeout(t)
    }
  }, [currentNoteIdx])

  return (
    <div className="absolute inset-0 flex items-center justify-start overflow-hidden pointer-events-none pl-12 md:pl-16">
      <motion.div
        className="flex items-center gap-4 pointer-events-auto"
        animate={{ x: `calc(25vw - ${(currentNoteIdx * 136) + 60}px)` }}
        transition={{ type: 'spring', stiffness: 60, damping: 20, mass: 1 }}
        initial={false}
      >
        {notes.map((note, i) => {
          const isCurrent = i === currentNoteIdx
          const isCompleted = i < currentNoteIdx
          const isJustCompleted = i === recentlyCompleted

          return (
            <div
              key={i}
              className="flex-shrink-0 w-[120px] flex items-center justify-center select-none relative"
            >
              <AnimatePresence>
                {isJustCompleted && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.9 }}
                    animate={{ opacity: 1, y: -20, scale: 1 }}
                    exit={{ opacity: 0, y: -24, scale: 0.9 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute top-0 left-1/2 -translate-x-1/2 whitespace-nowrap z-20 pointer-events-none"
                  >
                    <span className="font-inter text-3xs font-bold tracking-widest text-bamboo uppercase bg-white/80 px-2 py-0.5 rounded-full border border-bamboo/20 shadow-sm backdrop-blur-md">
                      ✓
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              <span
                className="font-display transition-all duration-300 ease-out relative"
                style={{
                  fontFamily: "'Cormorant Garamond', Georgia, serif",
                  fontWeight: isCurrent ? 600 : isCompleted ? 500 : 400,
                  fontSize: isCurrent ? '112px' : isCompleted ? '84px' : '72px',
                  lineHeight: 1,
                  color: isCurrent ? '#C8A951' : isCompleted ? '#2E7D32' : 'rgba(30,77,61,0.2)',
                  filter: isCurrent ? 'drop-shadow(0 0 16px rgba(200,169,81,0.4))' : 'none',
                }}
              >
                {note}

                {/* Subscript indicator */}
                {isCurrent && (
                  <motion.div
                    layoutId="active-note-indicator"
                    className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-8 h-1 rounded-full bg-gold"
                    style={{ filter: 'drop-shadow(0 0 6px rgba(200,169,81,0.6))' }}
                    transition={{ type: 'spring', stiffness: 50, damping: 15 }}
                  />
                )}
              </span>
            </div>
          )
        })}
      </motion.div>
    </div>
  )
}

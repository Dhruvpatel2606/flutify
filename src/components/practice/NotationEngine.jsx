import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function NotationEngine({
  notes = [],
  currentNoteIdx = 0,
  subNoteIdx = 0,
}) {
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

  const maxGroupLen = notes.reduce(
    (max, item) => Math.max(max, Array.isArray(item) ? item.length : 1),
    1,
  )
  const slotWidth = maxGroupLen >= 3 ? 230 : maxGroupLen === 2 ? 175 : 120
  const stepWidth = slotWidth + 16

  return (
    <div className="absolute inset-0 flex items-center justify-start overflow-hidden pointer-events-none pl-12 md:pl-16">
      <motion.div
        className="flex items-center gap-4 pointer-events-auto"
        animate={{ x: `calc(25vw - ${(currentNoteIdx * stepWidth) + slotWidth / 2}px)` }}
        transition={{ type: 'spring', stiffness: 150, damping: 24, mass: 0.6 }}
        initial={false}
      >
        {notes.map((item, i) => {
          const isCurrent = i === currentNoteIdx
          const isCompleted = i < currentNoteIdx
          const isJustCompleted = i === recentlyCompleted
          const group = Array.isArray(item) ? item : [item]
          const isGrouped = group.length > 1

          return (
            <div
              key={i}
              style={{ width: slotWidth }}
              className="flex-shrink-0 flex items-center justify-center select-none relative"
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
                    <span className="font-inter text-3xs font-bold tracking-widest text-bamboo uppercase bg-white/80 px-2 py-0.5 rounded-full border border-bamboo/20 shadow-sm">
                      ✓
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {isGrouped ? (
                <div className="flex items-baseline justify-center gap-3 relative">
                  {group.map((subNote, sIdx) => {
                    const subDone = isCompleted || (isCurrent && sIdx < subNoteIdx)
                    const subActive = isCurrent && sIdx === subNoteIdx
                    return (
                      <span
                        key={`${i}-${sIdx}`}
                        className="font-display transition-all duration-200 ease-out relative"
                        style={{
                          fontFamily: "'Cormorant Garamond', Georgia, serif",
                          fontWeight: subActive ? 700 : subDone ? 600 : 400,
                          fontSize: isCurrent
                            ? maxGroupLen >= 3 ? '64px' : '78px'
                            : isCompleted ? '54px' : '48px',
                          lineHeight: 1,
                          color: subDone
                            ? '#2E7D32'
                            : subActive
                              ? '#C8A951'
                              : isCurrent
                                ? 'rgba(30,77,61,0.45)'
                                : 'rgba(30,77,61,0.2)',
                        }}
                      >
                        {subNote}
                        {subActive && (
                          <motion.div
                            layoutId="active-note-indicator"
                            className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-6 h-1 rounded-full bg-gold"
                            transition={{ type: 'spring', stiffness: 50, damping: 15 }}
                          />
                        )}
                      </span>
                    )
                  })}
                </div>
              ) : (
                <span
                  className="font-display transition-all duration-300 ease-out relative"
                  style={{
                    fontFamily: "'Cormorant Garamond', Georgia, serif",
                    fontWeight: isCurrent ? 600 : isCompleted ? 500 : 400,
                    fontSize: isCurrent ? '112px' : isCompleted ? '84px' : '72px',
                    lineHeight: 1,
                    color: isCurrent ? '#C8A951' : isCompleted ? '#2E7D32' : 'rgba(30,77,61,0.2)',
                  }}
                >
                  {group[0]}

                  {isCurrent && (
                    <motion.div
                      layoutId="active-note-indicator"
                      className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-8 h-1 rounded-full bg-gold"
                      transition={{ type: 'spring', stiffness: 50, damping: 15 }}
                    />
                  )}
                </span>
              )}
            </div>
          )
        })}
      </motion.div>
    </div>
  )
}

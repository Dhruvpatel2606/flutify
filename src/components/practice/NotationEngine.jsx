import { useState, useEffect, memo } from 'react'

const DEVANAGARI_MAP = {
  '.Pa': 'प̣', '.Dha': 'ध̣', '.Ni': 'नि̣',
  Sa: 'सा', re: 'रे॒', Re: 'रे', ga: 'ग॒', Ga: 'ग', Ma: 'म', 'Ma#': 'म तीव्र',
  Pa: 'प', dha: 'ध॒', Dha: 'ध', ni: 'नि॒', Ni: 'नि',
  "Sa'": 'सां', "Re'": 'रें', "Ga'": 'गं', "Ma'": 'मं', "Pa'": 'पं', "Dha'": 'धं', "Ni'": 'निं', "Sa''": 'सांं',
}

function NotationEngine({
  notes = [],
  currentNoteIdx = 0,
  subNoteIdx = 0,
  subNoteStatuses = [],
  activeSubWrong = false,
}) {
  const [recentlyCompleted, setRecentlyCompleted] = useState(null)

  useEffect(() => {
    if (currentNoteIdx > 0) {
      setRecentlyCompleted(currentNoteIdx - 1)
      const t = setTimeout(() => setRecentlyCompleted(null), 550)
      return () => clearTimeout(t)
    }
  }, [currentNoteIdx])

  const maxGroupLen = notes.reduce(
    (max, item) => Math.max(max, Array.isArray(item) ? item.length : 1),
    1,
  )
  const slotWidth =
    maxGroupLen >= 6
      ? 340
      : maxGroupLen === 5
        ? 300
        : maxGroupLen === 4
          ? 260
          : maxGroupLen === 3
            ? 220
            : maxGroupLen === 2
              ? 168
              : 140
  const slotGap = maxGroupLen >= 4 ? 24 : maxGroupLen > 1 ? 18 : 20
  const stepWidth = slotWidth + slotGap
  const centerOffset = currentNoteIdx * stepWidth + slotWidth / 2
  const frameWidth = slotWidth + 40
  const groupFontSize =
    maxGroupLen >= 6
      ? '36px'
      : maxGroupLen === 5
        ? '40px'
        : maxGroupLen === 4
          ? '44px'
          : maxGroupLen === 3
            ? '50px'
            : '60px'

  const activeItem = notes[currentNoteIdx]
  const activeGroup = Array.isArray(activeItem) ? activeItem : activeItem ? [activeItem] : []
  const activeSwara = activeGroup[Math.min(subNoteIdx, Math.max(0, activeGroup.length - 1))] || ''
  const activeDevanagari = DEVANAGARI_MAP[activeSwara] || ''

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden select-none pointer-events-none">
      {/* Subtle radial stage glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(200,169,81,0.10) 0%, rgba(30,77,61,0.03) 38%, transparent 70%)',
        }}
      />

      {/* Horizontal musical staff hairline */}
      <div
        className="absolute inset-x-8 top-1/2 -translate-y-1/2 h-px pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(30,77,61,0.08) 25%, rgba(200,169,81,0.35) 50%, rgba(30,77,61,0.08) 75%, transparent 100%)',
        }}
      />

      {/* Centered Premium Focus Medallion */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[28px] bg-white/85 border border-gold/35 shadow-[0_20px_50px_rgba(30,77,61,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] flex flex-col items-center justify-between py-4 px-5 pointer-events-none"
        style={{ width: frameWidth, height: 210 }}
      >
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-gold" />
          <span className="font-inter text-[9px] font-bold uppercase tracking-[0.16em] text-forest/45">
            Swara {Math.min(currentNoteIdx + 1, Math.max(1, notes.length))} / {Math.max(1, notes.length)}
          </span>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          {activeDevanagari && (
            <span className="font-inter text-xs font-medium text-gold tracking-wide">
              {activeDevanagari}
            </span>
          )}
          <div className="w-10 h-1 rounded-full bg-gradient-to-r from-bamboo/70 via-gold to-bamboo/70" />
        </div>
      </div>

      {/* GPU-accelerated sliding swara ribbon */}
      <div
        className="relative w-full h-[210px] flex items-center overflow-hidden"
        style={{
          maskImage: 'linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)',
        }}
      >
        <div
          className="absolute left-1/2 top-1/2 flex items-center will-change-transform"
          style={{
            gap: `${slotGap}px`,
            transform: `translate3d(-${centerOffset}px, -50%, 0)`,
            transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {notes.map((item, i) => {
            const isCurrent = i === currentNoteIdx
            const isCompleted = i < currentNoteIdx
            const isJustCompleted = i === recentlyCompleted
            const dist = Math.abs(i - currentNoteIdx)
            const group = Array.isArray(item) ? item : [item]
            const isGrouped = group.length > 1

            const currentScale = maxGroupLen >= 4 ? 1.05 : 1.12
            const scale = isCurrent ? currentScale : dist === 1 ? 0.8 : 0.66
            const opacity = isCurrent ? 1 : isCompleted ? 0.72 : dist === 1 ? 0.44 : 0.2

            return (
              <div
                key={i}
                className="flex-shrink-0 flex items-center justify-center relative will-change-transform"
                style={{
                  width: slotWidth,
                  transform: `translate3d(0, ${isCurrent ? -6 : 0}px, 0) scale(${scale})`,
                  opacity,
                  transition: 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease',
                }}
              >
                {isJustCompleted && (
                  <span className="absolute -top-8 left-1/2 -translate-x-1/2 font-inter text-[10px] font-bold text-bamboo bg-white px-2.5 py-0.5 rounded-full border border-bamboo/25 shadow-sm page-enter">
                    ✓
                  </span>
                )}

                {isGrouped ? (
                  <div className="flex items-baseline justify-center gap-2 whitespace-nowrap">
                    {group.map((subNote, sIdx) => {
                      const status = isCurrent ? subNoteStatuses[sIdx] : undefined
                      const subWrong = status === 'wrong' || (isCurrent && sIdx === subNoteIdx && activeSubWrong)
                      const subDone = !subWrong && (isCompleted || status === 'correct' || (isCurrent && sIdx < subNoteIdx))
                      const subActive = isCurrent && sIdx === subNoteIdx
                      return (
                        <span
                          key={`${i}-${sIdx}`}
                          className="font-display inline-block transition-transform duration-150"
                          style={{
                            fontFamily: "'Cormorant Garamond', Georgia, serif",
                            fontWeight: subActive || subWrong ? 700 : 600,
                            fontSize: groupFontSize,
                            lineHeight: 1,
                            transform: subActive ? 'translate3d(0, -3px, 0) scale(1.06)' : 'none',
                            color: subWrong
                              ? '#DC2626'
                              : subDone
                                ? '#2E7D32'
                                : subActive
                                  ? '#B58E2B'
                                  : isCurrent
                                    ? 'rgba(30,77,61,0.55)'
                                    : 'rgba(30,77,61,0.35)',
                          }}
                        >
                          {subNote}
                        </span>
                      )
                    })}
                  </div>
                ) : (
                  <span
                    className="font-display transition-colors duration-150"
                    style={{
                      fontFamily: "'Cormorant Garamond', Georgia, serif",
                      fontWeight: isCurrent ? 700 : 500,
                      fontSize: '88px',
                      lineHeight: 1,
                      color: isCurrent ? '#B58E2B' : isCompleted ? '#2E7D32' : '#1E4D3D',
                    }}
                  >
                    {group[0]}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default memo(NotationEngine)

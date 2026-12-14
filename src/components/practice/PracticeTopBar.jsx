import { ArrowLeft, Pause, Play, Target, Clock, Mic, MicOff, Music2, Drum } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { BANSURI_SCALES } from '../../lib/pitchDetection'
import { TANPURA_PRESETS, TAAL_PRESETS } from '../../lib/audioSynth'

const BPM_OPTIONS = [60, 70, 80, 90, 100, 120, 140]

export default function PracticeTopBar({
  title,
  currentNoteIndex,
  totalNotes,
  isPaused,
  onPauseToggle,
  time,
  accuracy,
  isMicActive = false,
  onToggleMic,
  scaleId = 'C',
  onChangeScale,
  customSaHz = null,
  onCalibrateSa,
  canCalibrateSa = false,
  isTanpuraOn = false,
  onToggleTanpura,
  tanpuraPreset = 'pa-sa',
  onChangeTanpuraPreset,
  isTaalOn = false,
  onToggleTaal,
  taalId = 'teentaal',
  onChangeTaal,
  taalBpm = 80,
  onChangeTaalBpm,
}) {
  const progressPercent = Math.round((currentNoteIndex / totalNotes) * 100) || 0

  return (
    <nav className="h-[52px] bg-ivory/95 border-b border-forest/8 flex items-center justify-between px-6 z-40 sticky top-0">

      {/* Left */}
      <div className="flex items-center gap-4">
        <Button to="/practice" variant="ghost" size="sm" className="w-8 h-8 !px-0 rounded-full border-forest/10 hover:border-forest/20 text-forest/40 hover:text-forest/80">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex items-center gap-2">
          <span className="font-inter text-sm font-semibold text-forest">{title}</span>
          <Badge variant="warning" className="hidden sm:inline">
            AI Coach
          </Badge>
        </div>
      </div>

      {/* Center — clean inline metrics, no pill/card */}
      <div className="flex items-center gap-6">

        {/* Progress */}
        <div className="flex items-center gap-2.5">
          <div className="w-28 h-1 bg-forest/8 rounded-full overflow-hidden">
            <motion.div
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-bamboo to-gold"
            />
          </div>
          <span className="font-inter text-xs-plus font-medium text-forest/50 tabular-nums">
            {currentNoteIndex}/{totalNotes}
          </span>
        </div>

        <div className="w-px h-4 bg-forest/10" />

        {/* Time */}
        <div className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-forest/30" strokeWidth={2} />
          <span className="font-inter text-sm font-medium text-forest/70 tabular-nums">{time}</span>
        </div>

        <div className="w-px h-4 bg-forest/10" />

        {/* Accuracy */}
        <div className="flex items-center gap-1.5">
          <Target className="w-3.5 h-3.5 text-gold" strokeWidth={2} />
          <AnimatePresence mode="wait">
            <motion.span
              key={accuracy}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.2 }}
              className="font-inter text-sm font-semibold text-forest tabular-nums"
            >
              {accuracy}%
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {isMicActive && onChangeScale && (
          <select
            aria-label="Bansuri Scale (Sa)"
            value={customSaHz ? 'CUSTOM' : scaleId}
            onChange={(e) => onChangeScale(e.target.value)}
            className="hidden sm:block rounded-lg border border-forest/15 bg-white px-2.5 py-1.5 font-inter text-xs font-medium text-forest focus:outline-none focus:border-forest"
          >
            {customSaHz && (
              <option value="CUSTOM">Sa = {customSaHz} Hz</option>
            )}
            {BANSURI_SCALES.map((s) => (
              <option key={s.id} value={s.id}>
                Sa = {s.label}
              </option>
            ))}
          </select>
        )}

        {isMicActive && onCalibrateSa && (
          <Button
            onClick={onCalibrateSa}
            disabled={!canCalibrateSa}
            variant="outline"
            size="sm"
            title="Play your flute's Sa and click to auto-tune to your Bansuri"
          >
            Set Sa
          </Button>
        )}

        {onToggleTanpura && (
          <div className="flex items-center gap-1">
            <Button
              onClick={onToggleTanpura}
              variant={isTanpuraOn ? 'primary' : 'ghost'}
              size="sm"
              title="Toggle Tanpura Shruti Drone"
            >
              <Music2 className={`w-3.5 h-3.5 ${isTanpuraOn ? 'text-gold' : ''}`} />
              <span className="hidden md:inline">Tanpura</span>
            </Button>
            {isTanpuraOn && onChangeTanpuraPreset && (
              <select
                aria-label="Tanpura Tuning"
                value={tanpuraPreset}
                onChange={(e) => onChangeTanpuraPreset(e.target.value)}
                className="hidden sm:block rounded-lg border border-forest/15 bg-white px-2 py-1.5 font-inter text-xs font-medium text-forest focus:outline-none focus:border-forest"
              >
                {TANPURA_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        {onToggleTaal && (
          <div className="flex items-center gap-1">
            <Button
              onClick={onToggleTaal}
              variant={isTaalOn ? 'primary' : 'ghost'}
              size="sm"
              title="Toggle Taal Metronome"
            >
              <Drum className={`w-3.5 h-3.5 ${isTaalOn ? 'text-gold' : ''}`} />
              <span className="hidden md:inline">Taal</span>
            </Button>
            {isTaalOn && onChangeTaal && (
              <select
                aria-label="Select Taal"
                value={taalId}
                onChange={(e) => onChangeTaal(e.target.value)}
                className="hidden sm:block rounded-lg border border-forest/15 bg-white px-2 py-1.5 font-inter text-xs font-medium text-forest focus:outline-none focus:border-forest"
              >
                {TAAL_PRESETS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            )}
            {isTaalOn && onChangeTaalBpm && (
              <select
                aria-label="Taal BPM"
                value={taalBpm}
                onChange={(e) => onChangeTaalBpm(Number(e.target.value))}
                className="hidden sm:block rounded-lg border border-forest/15 bg-white px-2 py-1.5 font-inter text-xs font-medium text-forest focus:outline-none focus:border-forest"
              >
                {BPM_OPTIONS.map((bpm) => (
                  <option key={bpm} value={bpm}>
                    {bpm} BPM
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        {onToggleMic && (
          <Button
            onClick={onToggleMic}
            variant={isMicActive ? 'primary' : 'ghost'}
            size="sm"
            title={isMicActive ? 'Switch to Demo mode' : 'Use real microphone'}
          >
            {isMicActive ? (
              <Mic className="w-3.5 h-3.5 text-gold animate-pulse" />
            ) : (
              <MicOff className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">{isMicActive ? 'Live Mic' : 'Use Mic'}</span>
          </Button>
        )}

        <Button
          onClick={onPauseToggle}
          variant={isPaused ? "primary" : "ghost"}
          size="sm"
        >
          {isPaused
            ? <Play className="w-3.5 h-3.5" fill="currentColor" />
            : <Pause className="w-3.5 h-3.5" fill="currentColor" />
          }
          {isPaused ? 'Resume' : 'Pause'}
        </Button>
      </div>
    </nav>
  )
}

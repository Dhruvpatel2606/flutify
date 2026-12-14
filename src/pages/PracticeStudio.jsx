import { useEffect, useState } from 'react'
import PracticeNav from '../components/practice/PracticeNav'
import StudioHero from '../components/library/StudioHero'
import TodaysPractice from '../components/library/TodaysPractice'
import PracticeCategories from '../components/library/PracticeCategories'
import BasicNotes from '../components/library/BasicNotes'
import SargamPractice from '../components/library/SargamPractice'
import AlankarPractice from '../components/library/AlankarPractice'
import LongNotePractice from '../components/library/LongNotePractice'
import RaagAndCustomPractice from '../components/library/RaagAndCustomPractice'
import ContinuePractice from '../components/library/ContinuePractice'
import Achievements from '../components/library/Achievements'
import Footer from '../components/layout/Footer'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'

export default function PracticeStudio() {
  const { isAuthenticated } = useAuth()
  const [backendExercises, setBackendExercises] = useState([])
  const [progressStats, setProgressStats] = useState(null)
  const [progressHistory, setProgressHistory] = useState([])

  useEffect(() => {
    let active = true

    api.getExercises({ limit: 50 })
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setBackendExercises(res.data)
        }
      })
      .catch(() => {
        // Backend offline or DB unreachable — local exercises remain active
      })

    if (isAuthenticated) {
      Promise.all([
        api.getProgressStats(),
        api.getProgressHistory({ limit: 6 }),
      ])
        .then(([statsRes, historyRes]) => {
          if (!active) return
          setProgressStats(statsRes.data)
          setProgressHistory(Array.isArray(historyRes.data) ? historyRes.data : [])
        })
        .catch(() => {})
    } else {
      setProgressStats(null)
      setProgressHistory([])
    }

    return () => {
      active = false
    }
  }, [isAuthenticated])

  return (
    <div className="min-h-screen bg-ivory font-inter antialiased overflow-x-hidden">
      {/* Passing no song title so the nav can adapt or just display default */}
      <PracticeNav />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-20 flex flex-col gap-16 md:gap-24">
        <StudioHero />
        {progressStats && (
          <div className="grid grid-cols-3 gap-4 rounded-2xl bg-white border border-forest/8 p-4 sm:p-5 shadow-sm">
            <div>
              <p className="text-xs text-forest/55">Sessions Completed</p>
              <p className="font-display text-2xl font-semibold text-forest">{progressStats.completedSessions ?? 0}</p>
            </div>
            <div>
              <p className="text-xs text-forest/55">Average Accuracy</p>
              <p className="font-display text-2xl font-semibold text-forest">{Math.round(progressStats.averageAccuracy ?? 0)}%</p>
            </div>
            <div>
              <p className="text-xs text-forest/55">Practice Minutes</p>
              <p className="font-display text-2xl font-semibold text-forest">{Math.round((progressStats.totalPracticeTimeSeconds ?? 0) / 60)}</p>
            </div>
          </div>
        )}
        <TodaysPractice exercises={backendExercises} />
        <PracticeCategories />
        <BasicNotes exercises={backendExercises} />
        <SargamPractice exercises={backendExercises} />
        <AlankarPractice exercises={backendExercises} />
        <LongNotePractice />
        <RaagAndCustomPractice />
        
        <section>
          <div className="mb-4">
            <h2 className="font-display text-[2.25rem] font-semibold text-forest mb-2"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
              Continue Practicing
            </h2>
            <p className="font-inter text-sm text-forest/60 max-w-2xl">
              Jump back into your recently practiced Alankars.
            </p>
          </div>
          {/* Re-using the landing page component for recent practice items */}
          <ContinuePractice history={progressHistory} />
        </section>
        
        <Achievements stats={progressStats} />
      </main>
      
      <Footer />
    </div>
  )
}

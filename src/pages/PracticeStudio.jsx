import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import PracticeNav from '../components/practice/PracticeNav'
import StudioHero from '../components/library/StudioHero'
import TodaysPractice from '../components/library/TodaysPractice'
import PracticeCategories from '../components/library/PracticeCategories'
import { CustomRiyazBuilder } from '../components/library/RaagAndCustomPractice'
import ContinuePractice from '../components/library/ContinuePractice'
import PracticeHeatmap from '../components/library/PracticeHeatmap'
import Achievements from '../components/library/Achievements'
import Footer from '../components/layout/Footer'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'

export default function PracticeStudio() {
  const location = useLocation()
  const { isAuthenticated } = useAuth()
  const [backendExercises, setBackendExercises] = useState([])
  const [progressStats, setProgressStats] = useState(null)
  const [progressHistory, setProgressHistory] = useState([])

  useEffect(() => {
    const targetId = location.state?.scrollTo
    if (!targetId) return
    const timer = setTimeout(() => {
      const el = document.getElementById(targetId)
      if (el) {
        el.scrollIntoView({ behavior: 'auto', block: 'start' })
      }
    }, 60)
    return () => clearTimeout(timer)
  }, [location.state?.scrollTo])

  const rememberSection = (sectionId) => {
    sessionStorage.setItem('flutify_return_path', '/practice')
    sessionStorage.setItem('flutify_return_section', sectionId)
  }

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
        <StudioHero stats={progressStats} />
        {progressStats && (
          <div className="grid grid-cols-3 gap-4 rounded-2xl bg-white border border-forest/8 p-4 sm:p-5 shadow-sm">
            <div>
              <p className="text-xs text-forest/55">Sessions Completed</p>
              <p className="font-inter text-2xl sm:text-[28px] font-bold text-forest tracking-tight tabular-nums mt-1">{progressStats.completedSessions ?? 0}</p>
            </div>
            <div>
              <p className="text-xs text-forest/55">Average Accuracy</p>
              <p className="font-inter text-2xl sm:text-[28px] font-bold text-forest tracking-tight tabular-nums mt-1">{Math.round(progressStats.averageAccuracy ?? 0)}%</p>
            </div>
            <div>
              <p className="text-xs text-forest/55">Practice Minutes</p>
              <p className="font-inter text-2xl sm:text-[28px] font-bold text-forest tracking-tight tabular-nums mt-1">{Math.round((progressStats.totalPracticeTimeSeconds ?? 0) / 60)}</p>
            </div>
          </div>
        )}
        <div id="section-todays" onClickCapture={() => rememberSection('section-todays')}>
          <TodaysPractice exercises={backendExercises} />
        </div>
        <div id="section-categories" className="scroll-mt-8" onClickCapture={() => rememberSection('section-categories')}>
          <PracticeCategories />
        </div>
        <div id="section-custom-riyaz" onClickCapture={() => rememberSection('section-custom-riyaz')}>
          <CustomRiyazBuilder />
        </div>
        
        <section id="section-continue" className="scroll-mt-8" onClickCapture={() => rememberSection('section-continue')}>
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

        <PracticeHeatmap history={progressHistory} />
        
        <Achievements stats={progressStats} />
      </main>
      
      <Footer />
    </div>
  )
}

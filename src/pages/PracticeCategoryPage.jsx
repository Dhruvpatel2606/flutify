import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import PracticeNav from '../components/practice/PracticeNav'
import BasicNotes from '../components/library/BasicNotes'
import OctavesPractice from '../components/library/OctavesPractice'
import SargamPractice from '../components/library/SargamPractice'
import AlankarPractice from '../components/library/AlankarPractice'
import LongNotePractice from '../components/library/LongNotePractice'
import { RaagPractice } from '../components/library/RaagAndCustomPractice'
import Footer from '../components/layout/Footer'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'

export default function PracticeCategoryPage() {
  const { categoryId } = useParams()
  const { isAuthenticated } = useAuth()
  const [backendExercises, setBackendExercises] = useState([])
  const [progressHistory, setProgressHistory] = useState([])

  useEffect(() => {
    api.getExercises()
      .then((res) => {
        if (res?.exercises) setBackendExercises(res.exercises)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!isAuthenticated) {
      setProgressHistory([])
      return
    }
    api.getProgressHistory(40)
      .then((res) => {
        setProgressHistory(Array.isArray(res.data) ? res.data : [])
      })
      .catch(() => {})
  }, [isAuthenticated])

  const rememberCategoryReturn = () => {
    if (categoryId) {
      sessionStorage.setItem('flutify_return_path', `/practice/category/${categoryId}`)
    }
  }

  return (
    <div className="min-h-screen bg-ivory text-forest selection:bg-forest/15">
      <PracticeNav />

      <main
        className="max-w-[1280px] mx-auto px-6 py-10 space-y-10"
        onClickCapture={rememberCategoryReturn}
      >
        <div>
          <Link
            to="/practice"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-forest/12 text-forest/80 hover:text-forest hover:border-forest/25 font-inter text-sm font-medium shadow-[0_4px_12px_rgba(30,77,61,0.04)] transition-colors duration-150"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Practice Studio
          </Link>
        </div>

        {categoryId === 'basic-notes' && (
          <BasicNotes exercises={backendExercises} />
        )}

        {categoryId === 'octaves' && (
          <OctavesPractice />
        )}

        {categoryId === 'sargams' && (
          <SargamPractice exercises={backendExercises} />
        )}

        {categoryId === 'alankars' && (
          <AlankarPractice exercises={backendExercises} history={progressHistory} />
        )}

        {categoryId === 'long-notes' && (
          <LongNotePractice />
        )}

        {categoryId === 'raags' && (
          <RaagPractice />
        )}
      </main>

      <Footer />
    </div>
  )
}

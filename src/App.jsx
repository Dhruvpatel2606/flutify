import { useEffect, lazy, Suspense } from 'react'
import './index.css'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { AuthProvider } from './context/AuthContext'
import AuthModal from './components/auth/AuthModal'
import PageTransition from './components/layout/PageTransition'

const LandingPage = lazy(() => import('./pages/LandingPage'))
const PracticeStudio = lazy(() => import('./pages/PracticeStudio'))
const PracticeCategoryPage = lazy(() => import('./pages/PracticeCategoryPage'))
const PracticeSession = lazy(() => import('./pages/PracticeSession'))

function RouteFallback() {
  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center">
      <div className="w-7 h-7 rounded-full border-2 border-forest/20 border-t-forest animate-spin" />
    </div>
  )
}

function ScrollHandler() {
  const { pathname, state } = useLocation()
  useEffect(() => {
    if (!state?.scrollTo) {
      window.scrollTo(0, 0)
    }
  }, [pathname, state])
  return null
}

function AnimatedRoutes() {
  const location = useLocation()

  return (
    <>
      <ScrollHandler />
      <Suspense fallback={<RouteFallback />}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<PageTransition><LandingPage /></PageTransition>} />
          <Route path="/practice" element={<PageTransition><PracticeStudio /></PageTransition>} />
          <Route path="/practice/category/:categoryId" element={<PageTransition><PracticeCategoryPage /></PageTransition>} />
          <Route path="/practice/session" element={<PageTransition><PracticeSession /></PageTransition>} />
        </Routes>
      </Suspense>
    </>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <BrowserRouter>
          <AnimatedRoutes />
          <AuthModal />
        </BrowserRouter>
      </AuthProvider>
    </MotionConfig>
  )
}

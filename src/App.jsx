import { lazy, Suspense } from 'react'
import './index.css'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { AuthProvider } from './context/AuthContext'
import AuthModal from './components/auth/AuthModal'
import PageTransition from './components/layout/PageTransition'

const LandingPage = lazy(() => import('./pages/LandingPage'))
const PracticeStudio = lazy(() => import('./pages/PracticeStudio'))
const PracticeSession = lazy(() => import('./pages/PracticeSession'))

function AnimatedRoutes() {
  const location = useLocation()
  
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-ivory flex items-center justify-center font-inter text-sm text-forest/60">
          Loading Flutify...
        </div>
      }
    >
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/"         element={<PageTransition><LandingPage /></PageTransition>} />
          <Route path="/practice" element={<PageTransition><PracticeStudio /></PageTransition>} />
          <Route path="/practice/session" element={<PageTransition><PracticeSession /></PageTransition>} />
        </Routes>
      </AnimatePresence>
    </Suspense>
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

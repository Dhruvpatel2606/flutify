import './index.css'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { AuthProvider } from './context/AuthContext'
import AuthModal from './components/auth/AuthModal'
import LandingPage  from './pages/LandingPage'
import PracticeStudio from './pages/PracticeStudio'
import PracticeSession from './pages/PracticeSession'
import PageTransition from './components/layout/PageTransition'

function AnimatedRoutes() {
  const location = useLocation()
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/"         element={<PageTransition><LandingPage /></PageTransition>} />
        <Route path="/practice" element={<PageTransition><PracticeStudio /></PageTransition>} />
        <Route path="/practice/session" element={<PageTransition><PracticeSession /></PageTransition>} />
      </Routes>
    </AnimatePresence>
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

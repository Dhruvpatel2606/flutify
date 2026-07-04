import './index.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LandingPage  from './pages/LandingPage'
import PracticeStudio from './pages/PracticeStudio'
import AlankarPlayer from './pages/AlankarPlayer'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"         element={<LandingPage />} />
        <Route path="/practice" element={<PracticeStudio />} />
        <Route path="/practice/alankar" element={<AlankarPlayer />} />
      </Routes>
    </BrowserRouter>
  )
}

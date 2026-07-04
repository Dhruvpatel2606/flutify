import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Music2, Search, Bell, ChevronDown, Flame, ArrowLeft } from 'lucide-react'

const NAV = ['Practice', 'AI Guru', 'Progress']

export default function PracticeNav({ activeLabel = 'Practice Session' }) {
  const [active, setActive] = useState('Practice')
  const navigate = useNavigate()

  return (
    <header className="flex-shrink-0 h-[60px] flex items-center justify-between px-6 border-b border-[#1E4D3D]/8 bg-[#FAF8F2]/92 backdrop-blur-xl z-30">
      {/* Left */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/')}
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#1E4D3D]/8 transition-colors text-[#1E4D3D]/40 hover:text-[#1E4D3D]"
          id="practice-nav-back"
          aria-label="Back to home"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <Link to="/" id="practice-nav-logo" className="flex items-center gap-2 group">
          <div className="w-7 h-7 rounded-[8px] bg-[#1E4D3D] flex items-center justify-center">
            <Music2 className="w-[14px] h-[14px] text-[#C8A951]" />
          </div>
          <span className="font-display text-[#1E4D3D] text-[1.1rem] font-semibold hidden sm:block"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
            Bansuri<span className="text-[#C8A951]">AI</span>
          </span>
        </Link>

        {/* Now playing pill */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1E4D3D]/5 border border-[#1E4D3D]/10">
          <div className="flex items-center gap-1">
            {[0.4, 0.7, 1, 0.7, 0.4].map((h, i) => (
              <div key={i} className="wave-bar !bg-[#2E7D32]" style={{ height: `${h * 14}px`, '--dur': `${0.6 + i * 0.12}s` }} />
            ))}
          </div>
          <span className="font-inter text-[11px] font-medium text-[#1E4D3D]/60">
            {activeLabel}
          </span>
        </div>
      </div>

      {/* Center Nav */}
      <nav className="hidden lg:flex items-center gap-6">
        {NAV.map(link => (
          <button
            key={link}
            id={`practice-nav-${link.toLowerCase().replace(' ', '-')}`}
            onClick={() => setActive(link)}
            className={`font-inter text-[0.8125rem] font-medium transition-colors duration-200
              ${active === link ? 'text-[#1E4D3D]' : 'text-[#1E4D3D]/45 hover:text-[#1E4D3D]/75'}`}
          >
            {link}
          </button>
        ))}
      </nav>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Search */}
        <button id="practice-search" className="w-8 h-8 flex items-center justify-center rounded-full text-[#1E4D3D]/40 hover:text-[#1E4D3D] hover:bg-[#1E4D3D]/6 transition-all">
          <Search className="w-[14px] h-[14px]" />
        </button>

        {/* Streak */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1E4D3D]/6 border border-[#1E4D3D]/10">
          <Flame className="w-3 h-3 text-[#C8A951]" />
          <span className="font-inter text-[11px] font-semibold text-[#1E4D3D]">12</span>
        </div>

        {/* Bell */}
        <button id="practice-bell" className="relative w-8 h-8 flex items-center justify-center rounded-full text-[#1E4D3D]/40 hover:text-[#1E4D3D] hover:bg-[#1E4D3D]/6 transition-all">
          <Bell className="w-[14px] h-[14px]" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#C8A951]" />
        </button>

        {/* Avatar */}
        <button id="practice-profile" className="flex items-center gap-1.5 pl-1">
          <div className="w-7 h-7 rounded-full bg-[#1E4D3D] flex items-center justify-center">
            <span className="font-inter text-white text-[10px] font-semibold">DP</span>
          </div>
          <ChevronDown className="w-3 h-3 text-[#1E4D3D]/30 hidden sm:block" />
        </button>
      </div>
    </header>
  )
}

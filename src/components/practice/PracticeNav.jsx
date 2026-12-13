
import { Link, useNavigate } from 'react-router-dom'
import { Music2, Search, Bell, ChevronDown, Flame, ArrowLeft, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function PracticeNav({ activeLabel = 'Practice Session' }) {
  const navigate = useNavigate()
  const { isAuthenticated, user, profile, openAuthModal, signOut } = useAuth()

  const initials = (profile?.displayName || user?.email || 'FL')
    .split(/[\s@]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  return (
    <header className="flex-shrink-0 h-[60px] flex items-center justify-between px-6 border-b border-forest/8 bg-ivory/92 backdrop-blur-xl z-30">
      {/* Left */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/')}
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-forest/8 transition-colors text-forest/40 hover:text-forest"
          id="practice-nav-back"
          aria-label="Back to home"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <Link to="/" id="practice-nav-logo" className="flex items-center gap-2 group">
          <div className="w-7 h-7 rounded-[8px] bg-forest flex items-center justify-center">
            <Music2 className="w-[14px] h-[14px] text-gold" />
          </div>
          <span className="font-display text-forest text-[1.1rem] font-semibold hidden sm:block"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
            Flut<span className="text-gold">ify</span>
          </span>
        </Link>

        {/* Now playing pill */}
        <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full bg-forest/5 border border-forest/10">
          <div className="flex items-center gap-1">
            {[0.4, 0.7, 1, 0.7, 0.4].map((h, i) => (
              <div key={i} className="wave-bar !bg-bamboo" style={{ height: `${h * 14}px`, '--dur': `${0.6 + i * 0.12}s` }} />
            ))}
          </div>
          <span className="font-inter text-xs-plus font-medium text-forest/60">
            {activeLabel}
          </span>
        </div>
      </div>

      {/* Center Nav Removed for absolute minimalism */}

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Search */}
        <button id="practice-search" className="w-8 h-8 flex items-center justify-center rounded-full text-forest/40 hover:text-forest hover:bg-forest/6 transition-all">
          <Search className="w-[14px] h-[14px]" />
        </button>

        {/* Streak */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-forest/6 border border-forest/10">
          <Flame className="w-3 h-3 text-gold" />
          <span className="font-inter text-xs-plus font-semibold text-forest">12</span>
        </div>

        {/* Bell */}
        <button id="practice-bell" className="relative w-8 h-8 flex items-center justify-center rounded-full text-forest/40 hover:text-forest hover:bg-forest/6 transition-all">
          <Bell className="w-[14px] h-[14px]" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-gold" />
        </button>

        {/* Avatar / Auth */}
        {isAuthenticated ? (
          <div className="flex items-center gap-1.5 pl-1">
            <div
              title={profile?.email || user?.email}
              className="w-7 h-7 rounded-full bg-forest flex items-center justify-center"
            >
              <span className="font-inter text-white text-2xs font-semibold">{initials}</span>
            </div>
            <button
              id="practice-logout"
              onClick={signOut}
              title="Log out"
              aria-label="Log out"
              className="w-7 h-7 flex items-center justify-center rounded-full text-forest/40 hover:text-forest hover:bg-forest/6 transition-all"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            id="practice-profile"
            onClick={openAuthModal}
            className="flex items-center gap-1.5 pl-1"
            title="Sign in to save progress"
          >
            <div className="w-7 h-7 rounded-full bg-forest flex items-center justify-center">
              <span className="font-inter text-white text-2xs font-semibold">IN</span>
            </div>
            <ChevronDown className="w-3 h-3 text-forest/30 hidden sm:block" />
          </button>
        )}
      </div>
    </header>
  )
}

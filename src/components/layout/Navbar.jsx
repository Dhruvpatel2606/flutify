import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Music2, ChevronRight, Menu, X, Bell, Flame, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const navLinks = [
  { label: 'Home',      href: '#home',      id: 'home' },
  { label: 'Practice',  href: '#practice',  id: 'practice' },
  { label: 'AI Guru',   href: '#ai-guru',   id: 'ai-guru' },
  { label: 'Community', href: '#community', id: 'community' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [active, setActive] = useState('home')
  const { isAuthenticated, user, profile, openAuthModal, signOut } = useAuth()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 64)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <motion.header
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-ivory/88 backdrop-blur-xl border-b border-forest/6'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className={`flex items-center transition-all duration-300 ${scrolled ? 'h-[56px]' : 'h-[64px]'} gap-8`}>

            {/* ── Logo ── */}
            <a href="#home" id="nav-logo" className="flex items-center gap-2.5 flex-shrink-0 group">
              <div className="w-[30px] h-[30px] rounded-[8px] bg-forest flex items-center justify-center shadow-sm group-hover:shadow-[0_4px_16px_rgba(30,77,61,0.3)] transition-shadow duration-300">
                <Music2 className="w-[15px] h-[15px] text-gold" />
              </div>
              <span className="font-display text-forest text-[1.2rem] font-semibold">
                Flut<span className="text-gold">ify</span>
              </span>
            </a>

            {/* ── Desktop Nav ── */}
            <nav className="hidden lg:flex items-center gap-7 flex-1 justify-center">
              {navLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  id={`nav-${link.id}`}
                  onClick={() => setActive(link.id)}
                  className="relative px-3 py-1.5 font-inter text-sm font-medium transition-colors duration-200 text-forest/70 hover:text-forest active:scale-[0.97]"
                >
                  {link.label}
                  {active === link.id && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute left-3 right-3 -bottom-1 h-[2px] bg-forest rounded-t-full"
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                </a>
              ))}
            </nav>

            {/* ── Right Cluster ── */}
            <div className="hidden lg:flex items-center gap-2 flex-shrink-0">
              {/* Streak badge */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-forest/6 border border-forest/10">
                <Flame className="w-3.5 h-3.5 text-gold" />
                <span className="font-inter text-xs font-semibold text-forest">12 day streak</span>
              </div>
              
              {/* Search */}
              <button id="nav-search" aria-label="Search" className="w-9 h-9 flex items-center justify-center rounded-full text-forest/50 hover:text-forest hover:bg-forest/6 transition-all duration-200">
                <Search className="w-[15px] h-[15px]" />
              </button>

              {/* Bell */}
              <button id="nav-bell" aria-label="Notifications" className="relative w-9 h-9 flex items-center justify-center rounded-full text-forest/50 hover:text-forest hover:bg-forest/6 transition-all duration-200">
                <Bell className="w-[15px] h-[15px]" />
                <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-gold" />
              </button>

              {/* Divider */}
              <div className="w-px h-5 bg-forest/12 mx-1" />

              {/* Login / User */}
              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  <span className="font-inter text-xs font-medium text-forest px-2 py-1">
                    {profile?.displayName || user?.email?.split('@')[0] || 'Player'}
                  </span>
                  <button
                    id="nav-logout"
                    onClick={signOut}
                    aria-label="Log out"
                    className="w-8 h-8 flex items-center justify-center rounded-full text-forest/50 hover:text-forest hover:bg-forest/6 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  id="nav-login"
                  onClick={openAuthModal}
                  className="font-inter text-xs font-medium text-forest/70 hover:text-forest px-3 py-2 transition-colors duration-200"
                >
                  Log in
                </button>
              )}

              {/* CTA */}
              <a href="#practice" id="nav-cta" className="btn-primary !py-[7px] !px-4 !text-xs">
                Get started
                <ChevronRight className="w-3 h-3" />
              </a>
            </div>

            {/* ── Mobile toggle ── */}
            <button
              className="lg:hidden ml-auto w-9 h-9 flex items-center justify-center rounded-full hover:bg-forest/6 transition-all"
              onClick={() => setMobileOpen(!mobileOpen)}
              id="nav-mobile"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-4 h-4 text-forest" /> : <Menu className="w-4 h-4 text-forest" />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* ── Mobile Menu ── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="fixed top-16 inset-x-0 z-40 bg-ivory/95 backdrop-blur-xl border-b border-forest/8 lg:hidden"
          >
            <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  className="text-forest/80 font-inter text-sm font-medium py-3 border-b border-forest/5 last:border-0 hover:text-forest transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <div className="flex gap-2.5 pt-3">
                {isAuthenticated ? (
                  <button
                    id="mobile-logout"
                    onClick={() => {
                      setMobileOpen(false)
                      signOut()
                    }}
                    className="btn-ghost flex-1 justify-center !text-xs !py-2"
                  >
                    Log out
                  </button>
                ) : (
                  <button
                    id="mobile-login"
                    onClick={() => {
                      setMobileOpen(false)
                      openAuthModal()
                    }}
                    className="btn-ghost flex-1 justify-center !text-xs !py-2"
                  >
                    Log in
                  </button>
                )}
                <a href="#practice" id="mobile-cta" className="btn-primary flex-1 justify-center !text-xs !py-2">Get started</a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

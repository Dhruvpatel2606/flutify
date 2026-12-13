import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Music2, Loader2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function AuthModal() {
  const { authModalOpen, closeAuthModal, signIn, signUp, isSupabaseConfigured } = useAuth()
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setNotice('')
    setSubmitting(true)

    try {
      if (mode === 'signin') {
        await signIn(email, password)
        closeAuthModal()
      } else {
        const res = await signUp(email, password, displayName)
        if (res?.session) {
          closeAuthModal()
        } else {
          setNotice('Check your email to confirm your account, then sign in.')
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAuthModal}
            className="absolute inset-0 bg-forest/40 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative w-full max-w-md rounded-2xl bg-ivory border border-forest/10 p-6 shadow-2xl"
          >
            <button
              onClick={closeAuthModal}
              aria-label="Close"
              className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-forest/40 hover:text-forest hover:bg-forest/6 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-8 h-8 rounded-lg bg-forest flex items-center justify-center">
                <Music2 className="w-4 h-4 text-gold" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-semibold text-forest leading-none">
                  {mode === 'signin' ? 'Welcome back' : 'Create your account'}
                </h2>
                <p className="font-inter text-xs text-forest/55 mt-1">
                  Save your Bansuri practice sessions and track accuracy
                </p>
              </div>
            </div>

            {!isSupabaseConfigured && (
              <div className="mb-4 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-800">
                Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to your root{' '}
                <code>.env</code> file to enable sign in.
              </div>
            )}

            <div className="flex gap-2 p-1 rounded-xl bg-forest/6 mb-5">
              {['signin', 'signup'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setMode(tab)
                    setError('')
                    setNotice('')
                  }}
                  className={`flex-1 py-2 rounded-lg font-inter text-xs font-semibold transition-all ${
                    mode === tab
                      ? 'bg-forest text-ivory shadow-sm'
                      : 'text-forest/60 hover:text-forest'
                  }`}
                >
                  {tab === 'signin' ? 'Log In' : 'Sign Up'}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'signup' && (
                <div>
                  <label className="block font-inter text-xs font-medium text-forest/70 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full rounded-xl border border-forest/15 bg-white px-3.5 py-2.5 font-inter text-sm text-forest focus:outline-none focus:border-forest"
                  />
                </div>
              )}

              <div>
                <label className="block font-inter text-xs font-medium text-forest/70 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-forest/15 bg-white px-3.5 py-2.5 font-inter text-sm text-forest focus:outline-none focus:border-forest"
                />
              </div>

              <div>
                <label className="block font-inter text-xs font-medium text-forest/70 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-forest/15 bg-white px-3.5 py-2.5 font-inter text-sm text-forest focus:outline-none focus:border-forest"
                />
              </div>

              {error && (
                <p className="font-inter text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              {notice && (
                <p className="font-inter text-xs text-forest bg-forest/8 border border-forest/15 rounded-lg px-3 py-2">
                  {notice}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || !isSupabaseConfigured}
                className="w-full btn-primary justify-center !py-2.5 disabled:opacity-50"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {mode === 'signin' ? 'Log in' : 'Create account'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

import { Link } from 'react-router-dom'
import { Music2 } from 'lucide-react'

const LINKS = {
  Practice: [
    { label: 'Practice Studio', to: '/practice' },
    { label: 'Basic Notes', to: '/practice/category/basic-notes' },
    { label: 'Sargams', to: '/practice/category/sargams' },
    { label: 'Alankars', to: '/practice/category/alankars' },
  ],
  Mastery: [
    { label: 'Breath Control', to: '/practice/category/long-notes' },
    { label: 'Octaves', to: '/practice/category/octaves' },
    { label: 'Raag Practice', to: '/practice/category/raags' },
  ],
}

export default function Footer() {
  return (
    <footer id="footer" className="bg-ivory border-t border-forest/8">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">

        {/* Main */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr] gap-10 py-14 lg:py-16">

          {/* Brand */}
          <div className="flex flex-col gap-4">
            <Link to="/" id="footer-logo" className="flex items-center gap-2.5 w-fit">
              <div className="w-8 h-8 rounded-[9px] bg-forest flex items-center justify-center">
                <Music2 className="w-4 h-4 text-gold" />
              </div>
              <span className="font-display text-forest text-[1.2rem] font-semibold"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                Flut<span className="text-gold">ify</span>
              </span>
            </Link>

            <p className="text-forest/55 font-inter text-sm leading-relaxed max-w-[260px]">
              Master Indian classical Bansuri with real-time pitch detection, Tanpura &amp; Tabla accompaniment, and AI feedback.
            </p>
          </div>

          {/* Link columns */}
          {Object.entries(LINKS).map(([group, links]) => (
            <div key={group} className="flex flex-col gap-4">
              <h4 className="font-inter text-xs-plus font-semibold uppercase tracking-[0.1em] text-forest">
                {group}
              </h4>
              <ul className="flex flex-col gap-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      id={`footer-${link.label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                      className="text-forest/55 font-inter text-sm hover:text-forest transition-colors duration-200"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="divider" />

        {/* Bottom */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 py-7">
          <p className="text-forest/30 font-inter text-xs">
            © 2026 Flutify · All rights reserved
          </p>
          <p className="text-forest/25 font-inter text-xs flex items-center gap-1.5">
            Made with <span className="text-gold">♪</span> for Indian classical music
          </p>
        </div>
      </div>
    </footer>
  )
}

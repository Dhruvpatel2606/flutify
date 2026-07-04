import { Music2, ArrowUpRight, Mail } from 'lucide-react'

const LINKS = {
  Learn: [
    { label: 'Practice', href: '#practice' },
    { label: 'Songs',    href: '#songs' },
    { label: 'Raags',    href: '#raags' },
    { label: 'Alankars', href: '#categories' },
    { label: 'AI Guru',  href: '#ai-guru' },
  ],
  Company: [
    { label: 'About',         href: '#about' },
    { label: 'Blog',          href: '#blog' },
    { label: 'Careers',       href: '#careers', tag: 'Hiring' },
    { label: 'Press Kit',     href: '#press' },
    { label: 'Privacy Policy',href: '#privacy' },
  ],
  Community: [
    { label: 'Discord',     href: '#discord' },
    { label: 'Twitter / X', href: '#twitter' },
    { label: 'Instagram',   href: '#instagram' },
    { label: 'YouTube',     href: '#youtube' },
    { label: 'Newsletter',  href: '#newsletter' },
  ],
}

export default function Footer() {
  return (
    <footer id="footer" className="bg-[#FAF8F2] border-t border-[#1E4D3D]/8">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">

        {/* Main */}
        <div className="grid grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr] gap-10 py-16 lg:py-20">

          {/* Brand */}
          <div className="col-span-2 lg:col-span-1 flex flex-col gap-5">
            <a href="#home" id="footer-logo" className="flex items-center gap-2.5 w-fit">
              <div className="w-8 h-8 rounded-[9px] bg-[#1E4D3D] flex items-center justify-center">
                <Music2 className="w-4 h-4 text-[#C8A951]" />
              </div>
              <span className="font-display text-[#1E4D3D] text-[1.2rem] font-semibold"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                Bansuri<span className="text-[#C8A951]">AI</span>
              </span>
            </a>

            <p className="text-[#1E4D3D]/45 font-inter text-sm leading-relaxed max-w-[220px]">
              Master Indian classical flute with an AI Guru that's always listening, always patient.
            </p>

            {/* Live count */}
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-[#2E7D32] animate-pulse" />
              <span className="font-inter text-[11px] text-[#1E4D3D]/40">10,000+ students practicing today</span>
            </div>

            {/* Newsletter */}
            <div className="flex items-center gap-2 mt-1">
              <div className="flex items-center gap-2 flex-1 px-3.5 py-2.5 rounded-full bg-[#F3F0E8] border border-[#1E4D3D]/10">
                <Mail className="w-3.5 h-3.5 text-[#1E4D3D]/30 flex-shrink-0" />
                <input
                  id="footer-email"
                  type="email"
                  placeholder="your@email.com"
                  className="bg-transparent text-[11px] font-inter text-[#1E4D3D] placeholder:text-[#1E4D3D]/30 outline-none flex-1 min-w-0"
                />
              </div>
              <button
                id="footer-subscribe"
                className="w-10 h-10 rounded-full bg-[#1E4D3D] flex items-center justify-center flex-shrink-0 hover:bg-[#163829] transition-colors"
                aria-label="Subscribe"
              >
                <ArrowUpRight className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(LINKS).map(([group, links]) => (
            <div key={group} className="flex flex-col gap-4">
              <h4 className="font-inter text-[11px] font-semibold uppercase tracking-[0.1em] text-[#1E4D3D]">
                {group}
              </h4>
              <ul className="flex flex-col gap-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      id={`footer-${link.label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                      className="group flex items-center gap-2 text-[#1E4D3D]/45 font-inter text-sm hover:text-[#1E4D3D] transition-colors duration-200"
                    >
                      {link.label}
                      {link.tag && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#2E7D32]/12 text-[#2E7D32] font-inter text-[9px] font-semibold tracking-wide">
                          {link.tag}
                        </span>
                      )}
                    </a>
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
          <p className="text-[#1E4D3D]/30 font-inter text-xs">
            © 2026 BansuriAI · All rights reserved
          </p>
          <p className="text-[#1E4D3D]/25 font-inter text-xs flex items-center gap-1.5">
            Made with <span className="text-[#C8A951]">♪</span> for Indian classical music
          </p>
        </div>
      </div>
    </footer>
  )
}

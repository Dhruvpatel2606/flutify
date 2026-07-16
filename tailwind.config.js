/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory:   '#FAF8F2',
        forest:  '#1E4D3D',
        bamboo:  '#2E7D32',
        gold:    '#C8A951',
        'gold-light': '#D4B96A',
        'gold-dark':  '#A8892F',
        surface: '#F3F0E8',
        'surface-2': '#EDE8D8',
        muted:   '#6B7280',
        'muted-light': '#9CA3AF',
        'forest-light': '#2D6A57',
        'forest-dark':  '#163829',
      },
      fontFamily: {
        cormorant: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        inter:     ['"Inter"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '2xs':      ['0.625rem',  { lineHeight: '1rem' }],
        '3xs':      ['0.5rem',    { lineHeight: '0.75rem' }],
        'xs-plus':  ['0.8125rem', { lineHeight: '1.25rem' }],
        'display':  ['clamp(52px, 6vw, 88px)', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        'display-sm': ['clamp(36px, 4vw, 56px)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'headline': ['clamp(24px, 2.5vw, 32px)', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '26': '6.5rem',
        '30': '7.5rem',
        '34': '8.5rem',
        '38': '9.5rem',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        'card':      '0 2px 12px rgba(30,77,61,0.08)',
        'card-hover':'0 16px 48px rgba(30,77,61,0.16)',
        'glass':     '0 8px 32px rgba(30,77,61,0.12)',
        'glass-sm':  '0 4px 16px rgba(30,77,61,0.08)',
        'gold':      '0 4px 24px rgba(200,169,81,0.25)',
        'inner-gold':'inset 0 0 0 1px rgba(200,169,81,0.3)',
      },
      backgroundImage: {
        'mandala': "url(\"data:image/svg+xml,%3Csvg width='400' height='400' viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='200' cy='200' r='180' fill='none' stroke='%231E4D3D' stroke-width='0.5' stroke-dasharray='4 8'/%3E%3Ccircle cx='200' cy='200' r='140' fill='none' stroke='%231E4D3D' stroke-width='0.5' stroke-dasharray='4 8'/%3E%3Ccircle cx='200' cy='200' r='100' fill='none' stroke='%231E4D3D' stroke-width='0.5' stroke-dasharray='4 8'/%3E%3C/svg%3E\")",
      },
      animation: {
        'float':     'float 6s ease-in-out infinite',
        'float-slow':'float 9s ease-in-out infinite',
        'shimmer':   'shimmer 2s linear infinite',
        'pulse-soft':'pulse-soft 3s ease-in-out infinite',
        'spin-slow': 'spin 20s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.7' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      transitionDuration: {
        '120': '120ms',
        '150': '150ms',
        '180': '180ms',
        '200': '200ms',
        '250': '250ms',
        '300': '300ms',
        '350': '350ms',
        '400': '400ms',
        '500': '500ms',
        '600': '600ms',
      },
    },
  },
  plugins: [],
}

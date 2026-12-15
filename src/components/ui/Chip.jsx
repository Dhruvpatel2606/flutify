import { forwardRef } from 'react'

const baseStyles = 'inline-flex items-center gap-2 px-4 py-2 rounded-full font-inter text-sm font-medium transition-[transform,background-color,border-color,color] duration-120 ease-out cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-1 whitespace-nowrap active:scale-[0.97]'

export const Chip = forwardRef(({
  active = false,
  className = '',
  children,
  onClick,
  ...props
}, ref) => {
  const activeStyles = 'bg-forest text-white border-forest shadow-sm'
  const inactiveStyles = 'bg-white text-forest/70 border-forest/10 hover:border-forest/30 hover:bg-forest/5'
  
  const classes = `${baseStyles} border ${active ? activeStyles : inactiveStyles} ${className}`

  return (
    <button
      ref={ref}
      className={classes}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  )
})

Chip.displayName = 'Chip'

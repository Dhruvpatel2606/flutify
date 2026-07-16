import { forwardRef } from 'react'

const baseStyles = 'rounded-[20px] sm:rounded-3xl border overflow-hidden'

const variants = {
  glass: 'bg-white/70 backdrop-blur-xl border-white/60 shadow-[0_4px_24px_rgba(30,77,61,0.04)]',
  solid: 'bg-white border-forest/5 shadow-[0_4px_24px_rgba(30,77,61,0.02)]',
  ivory: 'bg-ivory border-forest/10 shadow-[0_4px_24px_rgba(30,77,61,0.02)]',
  forest: 'bg-forest/5 border-forest/10',
}

const interactiveStyles = 'transition-all duration-180 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(30,77,61,0.08)] hover:border-white/80 cursor-pointer'

export const Card = forwardRef(({
  variant = 'glass',
  interactive = false,
  className = '',
  children,
  ...props
}, ref) => {
  const classes = `${baseStyles} ${variants[variant]} ${interactive ? interactiveStyles : ''} ${className}`

  return (
    <div ref={ref} className={classes} {...props}>
      {children}
    </div>
  )
})

Card.displayName = 'Card'

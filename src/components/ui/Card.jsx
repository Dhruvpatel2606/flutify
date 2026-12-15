import { forwardRef } from 'react'

const baseStyles = 'rounded-[20px] sm:rounded-3xl border overflow-hidden'

const variants = {
  glass: 'bg-white/95 border-forest/8 shadow-[0_6px_24px_rgba(30,77,61,0.05)]',
  solid: 'bg-white border-forest/6 shadow-[0_4px_20px_rgba(30,77,61,0.03)]',
  ivory: 'bg-ivory border-forest/10 shadow-[0_4px_20px_rgba(30,77,61,0.03)]',
  forest: 'bg-forest/5 border-forest/10',
}

const interactiveStyles =
  'transition-[transform,box-shadow,border-color] duration-150 ease-out hover:-translate-y-1 hover:shadow-[0_14px_32px_rgba(30,77,61,0.1)] hover:border-forest/20 cursor-pointer will-change-transform'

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

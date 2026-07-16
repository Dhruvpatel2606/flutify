import { forwardRef } from 'react'

const baseStyles = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-inter text-2xs font-semibold tracking-wider uppercase whitespace-nowrap'

const variants = {
  default: 'bg-forest/5 text-forest/70 border border-forest/10',
  success: 'bg-bamboo/10 text-bamboo border border-bamboo/20',
  warning: 'bg-gold/10 text-gold border border-gold/20',
  error: 'bg-red-500/10 text-red-600 border border-red-500/20',
  primary: 'bg-forest text-white border border-forest',
}

export const Badge = forwardRef(({
  variant = 'default',
  className = '',
  children,
  ...props
}, ref) => {
  const classes = `${baseStyles} ${variants[variant]} ${className}`

  return (
    <span ref={ref} className={classes} {...props}>
      {children}
    </span>
  )
})

Badge.displayName = 'Badge'

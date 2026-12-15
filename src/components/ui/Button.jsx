import { forwardRef } from 'react'
import { Link } from 'react-router-dom'

const baseStyles = 'inline-flex items-center justify-center gap-2 font-inter font-medium transition-[transform,background-color,border-color,box-shadow] duration-120 ease-out outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 whitespace-nowrap active:scale-[0.98]'

const variants = {
  primary: 'bg-forest text-ivory hover:bg-forest-dark shadow-sm hover:shadow-md hover:-translate-y-px active:scale-[0.98]',
  secondary: 'bg-gold text-forest hover:bg-gold-light shadow-sm hover:shadow-md hover:-translate-y-px active:scale-[0.98]',
  ghost: 'bg-transparent text-forest border-[1.5px] border-forest/15 hover:border-forest/40 hover:bg-forest/5 hover:-translate-y-px active:scale-[0.98]',
}

const sizes = {
  sm: 'h-9 px-4 text-xs rounded-full',
  md: 'h-11 px-7 text-sm rounded-full',
  lg: 'h-14 px-8 text-base rounded-full',
}

export const Button = forwardRef(({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  isLoading,
  disabled,
  to,
  href,
  ...props
}, ref) => {
  const classes = `${baseStyles} ${variants[variant]} ${sizes[size]} ${disabled || isLoading ? 'opacity-50 pointer-events-none' : ''} ${className}`
  const content = (
    <>
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : null}
      {children}
    </>
  )

  if (to) {
    return (
      <Link ref={ref} to={to} className={classes} {...props}>
        {content}
      </Link>
    )
  }

  if (href) {
    return (
      <a ref={ref} href={href} className={classes} {...props}>
        {content}
      </a>
    )
  }

  return (
    <button
      ref={ref}
      className={classes}
      disabled={disabled || isLoading}
      {...props}
    >
      {content}
    </button>
  )
})

Button.displayName = 'Button'

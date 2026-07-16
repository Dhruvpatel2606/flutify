import { useEffect, useState } from 'react'
import { animate, useReducedMotion } from 'framer-motion'

export function useAnimatedNumber(value, options = {}) {
  const {
    duration = 1.2,
    delay = 0,
    decimals = 0,
    ease = [0.16, 1, 0.3, 1] // Custom cubic bezier
  } = options

  const [displayValue, setDisplayValue] = useState(0)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayValue(value)
      return
    }

    const controls = animate(0, value, {
      duration,
      delay,
      ease,
      onUpdate: (v) => {
        setDisplayValue(Number(v.toFixed(decimals)))
      }
    })

    return controls.stop
  }, [value, duration, delay, decimals, ease, shouldReduceMotion])

  return displayValue
}

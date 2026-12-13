import { motion, useReducedMotion } from 'framer-motion'

export default function PageTransition({ children }) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.12, ease: [0.2, 0, 0, 1] }}
      className="w-full h-full"
    >
      {children}
    </motion.div>
  )
}

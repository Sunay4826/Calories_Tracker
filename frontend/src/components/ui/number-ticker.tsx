import { animate, useMotionValue, useTransform, motion } from 'framer-motion'
import { useEffect } from 'react'

/** Counts smoothly to a new value (number-ticker pattern from 21st.dev / Magic UI). */
export function NumberTicker({ value, digits = 0, className }: { value: number; digits?: number; className?: string }) {
  const mv = useMotionValue(0)
  const text = useTransform(mv, (v) => v.toFixed(digits))
  useEffect(() => {
    const c = animate(mv, value || 0, { duration: 0.9, ease: [0.16, 1, 0.3, 1] })
    return c.stop
  }, [value, mv])
  return <motion.span className={className}>{text}</motion.span>
}

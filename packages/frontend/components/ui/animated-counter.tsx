"use client"

import { useEffect, useRef } from "react"
import { useSpring, useTransform, motion } from "motion/react"

interface AnimatedCounterProps {
  value: number
  className?: string
}

export function AnimatedCounter({ value, className }: AnimatedCounterProps) {
  const spring = useSpring(0, {
    stiffness: 200,
    damping: 30,
  })

  const display = useTransform(spring, (current) =>
    Math.round(current).toLocaleString(),
  )

  const isInitialMount = useRef(true)

  useEffect(() => {
    if (isInitialMount.current) {
      spring.set(value)
      isInitialMount.current = false
    } else {
      spring.set(value)
    }
  }, [value, spring])

  return (
    <motion.span className={`font-mono tabular-nums ${className ?? ""}`}>
      {display}
    </motion.span>
  )
}

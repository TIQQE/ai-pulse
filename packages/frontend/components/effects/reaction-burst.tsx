"use client"

import { useEffect, useState, useCallback } from "react"
import { motion, AnimatePresence } from "motion/react"

interface Particle {
  id: string
  emoji: string
  x: number
  y: number
  angle: number
  velocity: number
}

interface ReactionBurstProps {
  emoji: string
  trigger: number // increment to trigger a new burst
}

export function ReactionBurst({ emoji, trigger }: ReactionBurstProps) {
  const [particles, setParticles] = useState<Particle[]>([])

  useEffect(() => {
    if (trigger === 0) return
    const newParticles: Particle[] = Array.from({ length: 6 }, (_, i) => ({
      id: `${trigger}-${i}`,
      emoji,
      x: 0,
      y: 0,
      angle: (Math.PI * 2 * i) / 6 + (Math.random() - 0.5) * 0.5,
      velocity: 30 + Math.random() * 40,
    }))
    setParticles(newParticles)
    const timer = setTimeout(() => setParticles([]), 700)
    return () => clearTimeout(timer)
  }, [trigger, emoji])

  return (
    <div className="absolute inset-0 pointer-events-none overflow-visible">
      <AnimatePresence>
        {particles.map((p) => (
          <motion.span
            key={p.id}
            className="absolute left-1/2 top-1/2 text-sm"
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x: Math.cos(p.angle) * p.velocity,
              y: Math.sin(p.angle) * p.velocity,
              opacity: 0,
              scale: 0.5,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            {p.emoji}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  )
}

"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "motion/react"

interface PointsToastProps {
  points: number | null
  reason: string | null
}

export function PointsToast({ points, reason }: PointsToastProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (points) {
      setVisible(true)
      const timer = setTimeout(() => setVisible(false), 2500)
      return () => clearTimeout(timer)
    }
  }, [points, reason])

  return (
    <AnimatePresence>
      {visible && points && (
        <motion.div
          className="fixed top-4 right-4 z-50"
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
        >
          <div className="bg-[#BFFF00] text-[#060B18] px-4 py-3 rounded-xl shadow-lg shadow-[#BFFF00]/20 flex items-center gap-2">
            <span className="text-2xl font-display font-bold">+{points}</span>
            <span className="text-sm font-medium opacity-80">{reason}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

"use client"

import { motion, AnimatePresence } from "motion/react"

interface ComboIndicatorProps {
  count: number
  multiplier: number
}

export function ComboIndicator({ count, multiplier }: ComboIndicatorProps) {
  return (
    <AnimatePresence>
      {count > 1 && (
        <motion.div
          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-orange-500/15"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 25 }}
        >
          <motion.span
            className="text-lg leading-none"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 0.8 }}
          >
            {"\uD83D\uDD25"}
          </motion.span>
          <span className="text-xs font-mono font-bold text-orange-400">
            {multiplier}x
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

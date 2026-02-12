"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "motion/react"

interface TimerOverlayProps {
  timer: { endsAt: string; duration: number } | null
}

export function TimerOverlay({ timer }: TimerOverlayProps) {
  const [remaining, setRemaining] = useState(0)

  useEffect(() => {
    if (!timer) { setRemaining(0); return }
    const update = () => {
      const left = Math.max(0, Math.ceil((new Date(timer.endsAt).getTime() - Date.now()) / 1000))
      setRemaining(left)
    }
    update()
    const interval = setInterval(update, 250)
    return () => clearInterval(interval)
  }, [timer])

  const minutes = Math.floor(remaining / 60)
  const seconds = remaining % 60
  const progress = timer ? 1 - remaining / timer.duration : 0

  return (
    <AnimatePresence>
      {timer && remaining > 0 && (
        <motion.div
          className="fixed top-14 left-1/2 -translate-x-1/2 z-40"
          initial={{ opacity: 0, y: -20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
        >
          <div className="bg-[#0D1425] border border-white/[0.06] rounded-xl px-6 py-3 flex items-center gap-3 shadow-lg">
            <div className="relative w-8 h-8">
              <svg className="w-8 h-8 -rotate-90" viewBox="0 0 32 32">
                <circle cx="16" cy="16" r="14" fill="none" stroke="#141E35" strokeWidth="3" />
                <circle
                  cx="16" cy="16" r="14" fill="none" stroke={remaining <= 10 ? "#FF4F6F" : "#BFFF00"}
                  strokeWidth="3" strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 14}`}
                  strokeDashoffset={`${2 * Math.PI * 14 * progress}`}
                  className="transition-all duration-250"
                />
              </svg>
            </div>
            <span className={`text-2xl font-mono font-bold tabular-nums ${remaining <= 10 ? "text-[#FF4F6F]" : "text-white"}`}>
              {minutes}:{seconds.toString().padStart(2, "0")}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

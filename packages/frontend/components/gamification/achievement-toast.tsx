"use client"

import { motion, AnimatePresence } from "motion/react"
import type { AchievementData } from "@/lib/types"
import { Zap, Flame, TrendingUp, PenTool, Heart } from "lucide-react"

const ACHIEVEMENT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  first: Zap,
  "speed-demon": Flame,
  popular: TrendingUp,
  prolific: PenTool,
  generous: Heart,
}

interface AchievementToastProps {
  achievements: AchievementData[]
}

export function AchievementToast({ achievements }: AchievementToastProps) {
  const current = achievements[0]

  return (
    <AnimatePresence>
      {current && (
        <motion.div
          key={current.id}
          className="fixed top-14 left-4 right-4 z-50"
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
        >
          <div className="max-w-lg mx-auto bg-gradient-to-r from-[#FFD700]/20 to-[#FFB800]/20 border border-[#FFD700]/30 rounded-xl px-4 py-3 flex items-center gap-3 overflow-hidden relative">
            {/* Shimmer effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"
              animate={{ x: ["-100%", "100%"] }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            />
            {/* Icon */}
            <div className="w-10 h-10 rounded-lg bg-[#FFD700]/20 flex items-center justify-center shrink-0 relative">
              {(() => {
                const Icon = ACHIEVEMENT_ICONS[current.id]
                return Icon ? <Icon className="w-5 h-5 text-[#FFD700]" /> : <Zap className="w-5 h-5 text-[#FFD700]" />
              })()}
            </div>
            {/* Content */}
            <div className="relative">
              <p className="text-[10px] text-[#FFD700] font-semibold uppercase tracking-wider">Achievement Unlocked</p>
              <p className="text-sm font-display font-bold text-white">{current.name}</p>
              <p className="text-xs text-[#6B7A99]">{current.description}</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

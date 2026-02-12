"use client"

import { Bell, Volume2, VolumeX } from "lucide-react"
import { AnimatedCounter } from "@/components/ui/animated-counter"

interface TopBarProps {
  sessionName: string
  myPoints: number
  comboCount: number
  comboMultiplier: number
  activityCount: number
  soundEnabled: boolean
  onToggleActivity: () => void
  onToggleSound: () => void
}

export function TopBar({
  sessionName,
  myPoints,
  comboCount,
  comboMultiplier,
  activityCount,
  soundEnabled,
  onToggleActivity,
  onToggleSound,
}: TopBarProps) {
  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-12 bg-[#060B18]/95 backdrop-blur-md border-b border-white/[0.06]">
      <div className="flex items-center justify-between h-full max-w-lg mx-auto px-4">
        {/* Left: Session name */}
        <h1 className="font-display text-sm font-semibold text-white truncate max-w-[40%]">
          {sessionName}
        </h1>

        {/* Right: Points, combo, activity, sound */}
        <div className="flex items-center gap-3">
          {/* Points + combo */}
          <div className="flex items-center gap-1">
            {comboCount > 1 && (
              <span className="text-xs font-mono text-orange-400 flex items-center gap-0.5">
                <span className="text-sm leading-none">&#x1F525;</span>
                <span>x{comboMultiplier}</span>
              </span>
            )}
            <AnimatedCounter
              value={myPoints}
              className="font-mono text-sm font-bold text-[#BFFF00]"
            />
            <span className="text-[10px] text-slate-500 font-mono">pts</span>
          </div>

          {/* Activity bell */}
          <button
            type="button"
            onClick={onToggleActivity}
            className="relative p-1.5 text-slate-400 hover:text-white transition-colors"
          >
            <Bell className="w-4 h-4" />
            {activityCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 flex items-center justify-center bg-[#FF4F6F] text-white text-[10px] font-bold rounded-full">
                {activityCount > 99 ? "99+" : activityCount}
              </span>
            )}
          </button>

          {/* Sound toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            className="p-1.5 text-slate-400 hover:text-white transition-colors"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

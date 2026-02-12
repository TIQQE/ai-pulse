"use client"

import { useRef, useEffect } from "react"
import { motion, AnimatePresence } from "motion/react"
import {
  Users,
  Wrench,
  MessageSquare,
  Star,
  Lightbulb,
  Trophy,
  Lock,
  Circle,
} from "lucide-react"
import type { PhaseDefinition } from "@/lib/types"
import { getPhaseOrder, getPhaseShortLabel, getPhaseIcon, getPhaseAccent } from "@/lib/types"

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Users,
  Wrench,
  MessageSquare,
  Star,
  Lightbulb,
  Trophy,
  Circle,
}

interface TabBarProps {
  phaseDefinitions: PhaseDefinition[]
  unlockedPhases: string[]
  activeTab: string
  spotlightPhase: string | null
  onTabChange: (phase: string) => void
}

export function TabBar({
  phaseDefinitions,
  unlockedPhases,
  activeTab,
  spotlightPhase,
  onTabChange,
}: TabBarProps) {
  const previousUnlockedRef = useRef<Set<string>>(new Set(unlockedPhases))
  const newlyUnlockedRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    const previousSet = previousUnlockedRef.current
    const currentSet = new Set(unlockedPhases)
    const newPhases = new Set<string>()

    for (const phase of unlockedPhases) {
      if (!previousSet.has(phase)) {
        newPhases.add(phase)
      }
    }

    newlyUnlockedRef.current = newPhases
    previousUnlockedRef.current = currentSet

    if (newPhases.size > 0) {
      const timer = setTimeout(() => {
        newlyUnlockedRef.current = new Set()
      }, 600)
      return () => clearTimeout(timer)
    }
  }, [unlockedPhases])

  const phaseOrder = getPhaseOrder(phaseDefinitions)

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 h-[60px] pb-[env(safe-area-inset-bottom)] bg-[#060B18]/95 backdrop-blur-md border-t border-white/[0.06]">
      <nav className="flex items-center justify-around h-full max-w-lg mx-auto px-1">
        {phaseOrder.map((phaseId) => {
          const isUnlocked = unlockedPhases.includes(phaseId)
          const isActive = activeTab === phaseId
          const isSpotlight = spotlightPhase === phaseId
          const isNewlyUnlocked = newlyUnlockedRef.current.has(phaseId)
          const accent = getPhaseAccent(phaseId, phaseDefinitions)
          const iconName = getPhaseIcon(phaseId, phaseDefinitions)
          const IconComponent = ICON_MAP[iconName]
          const label = getPhaseShortLabel(phaseId, phaseDefinitions)

          return (
            <button
              key={phaseId}
              type="button"
              onClick={() => isUnlocked && onTabChange(phaseId)}
              disabled={!isUnlocked}
              className="relative flex flex-col items-center justify-center flex-1 h-full gap-0.5 transition-opacity"
              style={{
                opacity: isUnlocked ? 1 : 0.3,
                cursor: isUnlocked ? "pointer" : "default",
              }}
            >
              {/* Spotlight pulse ring */}
              {isSpotlight && isUnlocked && (
                <span
                  className="absolute inset-1 rounded-lg animate-pulse-glow"
                  style={
                    {
                      "--glow-color": accent.color,
                    } as React.CSSProperties
                  }
                />
              )}

              {/* Tab unlock burst animation */}
              <AnimatePresence>
                {isNewlyUnlocked && (
                  <motion.span
                    className="absolute inset-0 rounded-lg"
                    style={{ backgroundColor: accent.color }}
                    initial={{ scale: 0.5, opacity: 0.5 }}
                    animate={{ scale: 1.3, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  />
                )}
              </AnimatePresence>

              {/* Icon wrapper */}
              <motion.div
                className="relative"
                initial={false}
                animate={
                  isNewlyUnlocked
                    ? { scale: [1, 1.4, 1] }
                    : { scale: 1 }
                }
                transition={{ duration: 0.4, ease: "easeOut" }}
              >
                {IconComponent && (
                  <span
                    className="transition-colors duration-200"
                    style={{
                      color: isActive ? accent.color : isUnlocked ? "#94a3b8" : "#334155",
                    }}
                  >
                    <IconComponent className="w-5 h-5" />
                  </span>
                )}

                {/* Lock overlay for locked tabs */}
                {!isUnlocked && (
                  <Lock className="absolute -bottom-0.5 -right-1.5 w-2.5 h-2.5 text-slate-600" />
                )}
              </motion.div>

              {/* Label */}
              <span
                className="text-[10px] font-medium leading-tight transition-colors duration-200"
                style={{
                  color: isActive ? accent.color : isUnlocked ? "#94a3b8" : "#334155",
                }}
              >
                {label}
              </span>

              {/* Active indicator underline */}
              {isActive && (
                <motion.div
                  layoutId="tab-indicator"
                  className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full"
                  style={{ backgroundColor: accent.color }}
                  transition={{
                    type: "spring",
                    stiffness: 500,
                    damping: 35,
                  }}
                />
              )}
            </button>
          )
        })}
      </nav>
    </div>
  )
}

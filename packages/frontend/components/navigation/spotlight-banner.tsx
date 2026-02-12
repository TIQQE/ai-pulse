"use client"

import { useEffect } from "react"
import { motion } from "motion/react"
import {
  Users,
  Wrench,
  MessageSquare,
  Star,
  Lightbulb,
  Trophy,
  Circle,
  X,
} from "lucide-react"
import type { PhaseDefinition } from "@/lib/types"
import { getPhaseShortLabel, getPhaseIcon, getPhaseAccent } from "@/lib/types"

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Users,
  Wrench,
  MessageSquare,
  Star,
  Lightbulb,
  Trophy,
  Circle,
}

interface SpotlightBannerProps {
  phase: string
  phaseDefinitions: PhaseDefinition[]
  message?: string
  onNavigate: () => void
  onDismiss: () => void
}

export function SpotlightBanner({
  phase,
  phaseDefinitions,
  message,
  onNavigate,
  onDismiss,
}: SpotlightBannerProps) {
  const accent = getPhaseAccent(phase, phaseDefinitions)
  const iconName = getPhaseIcon(phase, phaseDefinitions)
  const IconComponent = ICON_MAP[iconName]
  const label = getPhaseShortLabel(phase, phaseDefinitions)

  // Auto-dismiss after 8 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss()
    }, 8000)
    return () => clearTimeout(timer)
  }, [onDismiss])

  return (
    <motion.div
      className="fixed top-12 left-0 right-0 z-40 px-4 pt-2"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -80, opacity: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
    >
      <div
        className="relative max-w-lg mx-auto rounded-xl overflow-hidden animate-spotlight-pulse"
        style={{
          background: `linear-gradient(135deg, ${accent.color}22, ${accent.color}44)`,
          border: `1px solid ${accent.color}66`,
        }}
      >
        <div className="flex items-center gap-3 px-4 py-3">
          {/* Phase icon */}
          {IconComponent && (
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${accent.color}33` }}
            >
              <span style={{ color: accent.color }}>
                <IconComponent className="w-4 h-4" />
              </span>
            </div>
          )}

          {/* Content */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white">
              {label} is live!
            </p>
            {message && (
              <p className="text-xs text-white/70 truncate">{message}</p>
            )}
          </div>

          {/* Navigate button */}
          <button
            type="button"
            onClick={onNavigate}
            className="shrink-0 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors"
            style={{
              backgroundColor: accent.color,
              color: "#060B18",
            }}
          >
            Go to {label}
          </button>

          {/* Dismiss */}
          <button
            type="button"
            onClick={onDismiss}
            className="shrink-0 p-1 text-white/50 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

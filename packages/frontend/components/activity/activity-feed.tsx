"use client"

import { motion, AnimatePresence } from "motion/react"
import { X } from "lucide-react"
import type { ActivityItem } from "@/lib/types"
import { PHASE_SHORT_LABELS, PHASE_ACCENT } from "@/lib/types"

interface ActivityFeedProps {
  items: ActivityItem[]
  isOpen: boolean
  onClose: () => void
}

export function ActivityFeed({ items, isOpen, onClose }: ActivityFeedProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-50 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          {/* Drawer */}
          <motion.div
            className="fixed right-0 top-0 bottom-0 z-50 w-80 max-w-[85vw] bg-[#060B18] border-l border-white/[0.06] overflow-y-auto"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 400, damping: 35 }}
          >
            <div className="flex items-center justify-between p-4 border-b border-white/[0.06]">
              <h2 className="font-display font-semibold text-white">Activity</h2>
              <button type="button" onClick={onClose} className="p-1 text-[#6B7A99] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-2">
              {items.length === 0 && (
                <p className="text-sm text-[#6B7A99] text-center py-8">No activity yet</p>
              )}
              <AnimatePresence initial={false}>
                {items.map((item) => {
                  const accent = PHASE_ACCENT[item.phase]
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-start gap-3 py-2"
                    >
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                        style={{ backgroundColor: `${accent.color}22`, color: accent.color }}
                      >
                        {item.actorName.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white">
                          <span className="font-medium">{item.actorName}</span>{" "}
                          <span className="text-[#6B7A99]">{item.action}</span>{" "}
                          <span className="text-[#E8E8E8]">{item.detail}</span>
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span
                            className="text-[10px] font-medium px-1.5 py-0.5 rounded"
                            style={{ backgroundColor: `${accent.color}15`, color: accent.color }}
                          >
                            {PHASE_SHORT_LABELS[item.phase]}
                          </span>
                          <span className="text-[10px] text-[#6B7A99]">
                            {formatRelativeTime(item.timestamp)}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function formatRelativeTime(timestamp: string): string {
  const seconds = Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000)
  if (seconds < 5) return "just now"
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  return `${Math.floor(minutes / 60)}h ago`
}

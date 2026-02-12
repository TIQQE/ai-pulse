"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "motion/react"
import { Button } from "@/components/ui/button"

interface QuickPollProps {
  poll: { pollId: string; question: string; options: string[] } | null
}

export function QuickPoll({ poll }: QuickPollProps) {
  const [voted, setVoted] = useState<string | null>(null)

  if (!poll) return null

  return (
    <AnimatePresence>
      {!voted && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="w-full max-w-sm bg-[#0D1425] border border-white/[0.06] rounded-2xl p-6 space-y-4"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
          >
            <div className="text-center">
              <p className="text-xs text-[#00B4FF] font-semibold uppercase tracking-wider mb-2">Quick Poll</p>
              <h3 className="font-display text-lg font-bold text-white">{poll.question}</h3>
            </div>
            <div className="space-y-2">
              {poll.options.map((option) => (
                <Button
                  key={option}
                  variant="outline"
                  className="w-full h-12 text-left justify-start border-white/[0.06] text-white hover:bg-[#BFFF00]/10 hover:border-[#BFFF00]/30 hover:text-[#BFFF00]"
                  onClick={() => setVoted(option)}
                >
                  {option}
                </Button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

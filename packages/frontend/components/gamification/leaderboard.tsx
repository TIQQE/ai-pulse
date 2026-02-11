"use client"

import type { LeaderboardEntry } from "@/lib/types"

interface LeaderboardProps {
  entries: LeaderboardEntry[]
  myParticipantId: string | null
  compact?: boolean
}

const RANK_STYLES: Record<number, string> = {
  0: "bg-gradient-to-r from-yellow-400 to-amber-500 text-white",
  1: "bg-gradient-to-r from-gray-300 to-gray-400 text-gray-800",
  2: "bg-gradient-to-r from-amber-600 to-amber-700 text-white",
}

export function Leaderboard({ entries, myParticipantId, compact = false }: LeaderboardProps) {
  if (entries.length === 0) return null

  const displayEntries = compact ? entries.slice(0, 3) : entries
  const myRank = entries.findIndex((e) => e.participantId === myParticipantId)
  const myEntry = entries[myRank]

  return (
    <div className="space-y-2">
      {!compact && (
        <h3 className="text-lg font-bold text-center mb-4">Leaderboard</h3>
      )}
      <div className="space-y-1">
        {displayEntries.map((entry, index) => (
          <div
            key={entry.participantId}
            className={`flex items-center justify-between px-3 py-2 rounded-lg transition-all duration-500 ${
              entry.participantId === myParticipantId
                ? "ring-2 ring-violet-500 bg-violet-50 dark:bg-violet-900/20"
                : "bg-gray-50 dark:bg-gray-800/50"
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                  RANK_STYLES[index] || "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
                }`}
              >
                {index + 1}
              </span>
              <span className="text-sm font-medium truncate max-w-[120px]">
                {entry.displayName}
              </span>
            </div>
            <span className="text-sm font-bold text-violet-600 dark:text-violet-400">
              {entry.points} pts
            </span>
          </div>
        ))}
      </div>
      {compact && myRank >= 3 && myEntry && (
        <div className="border-t pt-2 mt-2">
          <div className="flex items-center justify-between px-3 py-2 rounded-lg ring-2 ring-violet-500 bg-violet-50 dark:bg-violet-900/20">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold bg-gray-200 dark:bg-gray-700">
                {myRank + 1}
              </span>
              <span className="text-sm font-medium">You</span>
            </div>
            <span className="text-sm font-bold text-violet-600">{myEntry.points} pts</span>
          </div>
        </div>
      )}
    </div>
  )
}

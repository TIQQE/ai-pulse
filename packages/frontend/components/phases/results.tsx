"use client"

import { Button } from "@/components/ui/button"
import { Leaderboard } from "@/components/gamification/leaderboard"
import type { LeaderboardEntry, SubmissionData } from "@/lib/types"

interface ResultsProps {
  sessionName: string
  sessionCode: string
  leaderboard: LeaderboardEntry[]
  myParticipantId: string | null
  participantCount: number
  submissions: SubmissionData[]
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"

export function Results({ sessionName, sessionCode, leaderboard, myParticipantId, participantCount, submissions }: ResultsProps) {
  const winner = leaderboard[0]

  const handleExport = async () => {
    const res = await fetch(`${API_URL}/sessions/${sessionCode}/export`)
    const text = await res.text()
    const blob = new Blob([text], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `ai-pulse-${sessionCode}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-8 px-4 pb-8">
      <div className="text-center space-y-2">
        <h2 className="font-display text-2xl font-bold text-white">Session Complete!</h2>
        <p className="text-[#6B7A99]">{sessionName}</p>
      </div>

      {/* Winner spotlight */}
      {winner && (
        <div className="text-center space-y-3 py-6">
          <div className="text-5xl">{"\uD83C\uDFC6"}</div>
          <div>
            <p className="text-lg font-display font-bold text-white">{winner.displayName}</p>
            <p className="text-sm text-[#FFD700] font-semibold">AI Visionary</p>
            <p className="text-2xl font-bold text-[#FFD700]">{winner.points} points</p>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[#0D1425] border border-white/[0.06] rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-[#BFFF00]">{participantCount}</p>
          <p className="text-xs text-[#6B7A99]">Participants</p>
        </div>
        <div className="bg-[#0D1425] border border-white/[0.06] rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-[#00E5CC]">{submissions.length}</p>
          <p className="text-xs text-[#6B7A99]">Contributions</p>
        </div>
      </div>

      <Leaderboard entries={leaderboard} myParticipantId={myParticipantId} />

      <Button
        onClick={handleExport}
        className="w-full h-12 text-lg font-semibold bg-[#FFD700] text-[#060B18] hover:bg-[#FFD700]/90"
      >
        Download Report (.md)
      </Button>
    </div>
  )
}

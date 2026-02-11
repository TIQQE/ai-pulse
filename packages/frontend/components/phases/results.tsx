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

  const handleExport = () => {
    window.open(`${API_URL}/sessions/${sessionCode}/export`, "_blank")
  }

  return (
    <div className="space-y-8 px-4 pb-8">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">Session Complete!</h2>
        <p className="text-muted-foreground">{sessionName}</p>
      </div>

      {/* Winner spotlight */}
      {winner && (
        <div className="text-center space-y-3 py-6">
          <div className="text-5xl">{"\uD83C\uDFC6"}</div>
          <div>
            <p className="text-lg font-bold">{winner.displayName}</p>
            <p className="text-sm text-violet-600 font-semibold">AI Visionary</p>
            <p className="text-2xl font-bold text-violet-600">{winner.points} points</p>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-violet-50 dark:bg-violet-900/20 rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-violet-600">{participantCount}</p>
          <p className="text-xs text-muted-foreground">Participants</p>
        </div>
        <div className="bg-cyan-50 dark:bg-cyan-900/20 rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-cyan-600">{submissions.length}</p>
          <p className="text-xs text-muted-foreground">Contributions</p>
        </div>
      </div>

      <Leaderboard entries={leaderboard} myParticipantId={myParticipantId} />

      <Button
        onClick={handleExport}
        className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-violet-600 to-cyan-600 text-white"
      >
        Download Report (.md)
      </Button>
    </div>
  )
}

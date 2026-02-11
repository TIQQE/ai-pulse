"use client"

import { useEffect, useState, use } from "react"
import { useSession } from "@/hooks/use-session"
import { Button } from "@/components/ui/button"
import { Leaderboard } from "@/components/gamification/leaderboard"
import { PHASE_ORDER, PHASE_LABELS } from "@/lib/types"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"

export default function FacilitatePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params)
  const [joined, setJoined] = useState(false)
  const session = useSession()

  const facilitatorToken = typeof window !== "undefined"
    ? sessionStorage.getItem("ai-pulse-facilitator-token") || ""
    : ""

  useEffect(() => {
    if (!joined && session.isConnected) {
      const name = sessionStorage.getItem("ai-pulse-name")
      if (name) {
        session.join(code, name)
        setJoined(true)
      }
    }
  }, [session.isConnected, joined, code, session.join])

  const currentIndex = PHASE_ORDER.indexOf(session.phase)
  const isFirst = currentIndex === 0
  const isLast = currentIndex === PHASE_ORDER.length - 1

  const handleExport = () => {
    window.open(`${API_URL}/sessions/${code}/export`, "_blank")
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-950">
      <div className="max-w-2xl mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-cyan-600 bg-clip-text text-transparent">
            AI Pulse - Facilitator
          </h1>
          <p className="text-muted-foreground">{session.sessionName}</p>
          <div className="bg-gray-100 dark:bg-gray-800 rounded-xl px-6 py-3 inline-block">
            <span className="text-sm text-muted-foreground">Code: </span>
            <span className="text-2xl font-mono font-bold tracking-[0.3em] text-violet-600">{code}</span>
          </div>
        </div>

        {/* Status */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 text-center shadow-sm border">
            <p className="text-3xl font-bold text-violet-600">{session.participants}</p>
            <p className="text-xs text-muted-foreground">Participants</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 text-center shadow-sm border">
            <p className="text-3xl font-bold text-cyan-600">{session.submissions.length}</p>
            <p className="text-xs text-muted-foreground">Submissions</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 text-center shadow-sm border">
            <p className="text-sm font-bold text-violet-600">{PHASE_LABELS[session.phase]}</p>
            <p className="text-xs text-muted-foreground">Current Phase</p>
          </div>
        </div>

        {/* Phase progress */}
        <div className="space-y-2">
          <div className="flex gap-1">
            {PHASE_ORDER.map((phase, i) => (
              <div
                key={phase}
                className={`flex-1 h-2 rounded-full transition-all ${
                  i <= currentIndex
                    ? "bg-gradient-to-r from-violet-500 to-cyan-500"
                    : "bg-gray-200 dark:bg-gray-700"
                }`}
              />
            ))}
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Lobby</span>
            <span>Tools</span>
            <span>Use Cases</span>
            <span>Experience</span>
            <span>Ideas</span>
            <span>Results</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-4">
          <Button
            variant="outline"
            onClick={() => session.prevPhase(facilitatorToken)}
            disabled={isFirst}
            className="flex-1 h-14 text-lg"
          >
            Previous
          </Button>
          <Button
            onClick={() => session.nextPhase(facilitatorToken)}
            disabled={isLast}
            className="flex-1 h-14 text-lg bg-gradient-to-r from-violet-600 to-cyan-600 text-white"
          >
            {currentIndex === 0 ? "Start Session" : isLast ? "Finished" : "Next Phase"}
          </Button>
        </div>

        {/* Connection status */}
        <div className="flex items-center justify-center gap-2 text-sm">
          <div className={`w-2 h-2 rounded-full ${session.isConnected ? "bg-green-500" : "bg-red-500"} animate-pulse`} />
          {session.isConnected ? "Connected" : "Reconnecting..."}
        </div>

        {/* Leaderboard */}
        {session.leaderboard.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border">
            <Leaderboard entries={session.leaderboard} myParticipantId={session.participantId} />
          </div>
        )}

        {/* Live submissions feed */}
        {session.submissions.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border space-y-3">
            <h3 className="font-semibold text-sm text-violet-600">Live Submissions</h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {[...session.submissions].reverse().map((sub) => (
                <div key={sub.submissionId} className="text-sm p-2 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <span className="font-medium">{sub.participantName}:</span> {sub.content}
                  {sub.voteCount > 0 && (
                    <span className="text-violet-600 ml-2 text-xs">({sub.voteCount} votes)</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Export button */}
        {session.phase === "RESULTS" && (
          <Button
            onClick={handleExport}
            className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-violet-600 to-cyan-600 text-white"
          >
            Download Report (.md)
          </Button>
        )}
      </div>
    </div>
  )
}

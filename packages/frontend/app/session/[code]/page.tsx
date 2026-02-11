"use client"

import { useEffect, useState, use } from "react"
import { useSession } from "@/hooks/use-session"
import { PointsToast } from "@/components/gamification/points-toast"
import { Leaderboard } from "@/components/gamification/leaderboard"
import { Lobby } from "@/components/phases/lobby"
import { ToolDiscovery } from "@/components/phases/tool-discovery"
import { UseCaseSharing } from "@/components/phases/use-case-sharing"
import { ExperienceRating } from "@/components/phases/experience-rating"
import { IdeaGeneration } from "@/components/phases/idea-generation"
import { Results } from "@/components/phases/results"
import { PHASE_ORDER } from "@/lib/types"

export default function SessionPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params)
  const [joined, setJoined] = useState(false)
  const [toolSubmissions, setToolSubmissions] = useState<any[]>([])
  const session = useSession()

  useEffect(() => {
    if (!joined && session.isConnected) {
      const name = sessionStorage.getItem("ai-pulse-name")
      if (name) {
        session.join(code, name)
        setJoined(true)
      }
    }
  }, [session.isConnected, joined, code, session.join])

  // Track tool submissions across phases
  useEffect(() => {
    if (session.phase === "USE_CASE_SHARING" && toolSubmissions.length === 0) {
      // Save current submissions as tool submissions when moving to phase 2
      setToolSubmissions(session.submissions)
    }
  }, [session.phase, session.submissions, toolSubmissions.length])

  // Store tool submissions when phase changes from TOOL_DISCOVERY
  useEffect(() => {
    if (session.phase === "TOOL_DISCOVERY") {
      setToolSubmissions(session.submissions)
    }
  }, [session.phase, session.submissions])

  const currentPhaseIndex = PHASE_ORDER.indexOf(session.phase)

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-950">
      {/* Points toast */}
      <PointsToast
        points={session.lastPointsEarned?.points ?? null}
        reason={session.lastPointsEarned?.reason ?? null}
      />

      {/* Phase indicator */}
      {session.participantId && session.phase !== "LOBBY" && session.phase !== "RESULTS" && (
        <div className="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b px-4 py-3">
          <div className="flex items-center justify-between max-w-lg mx-auto">
            <div className="flex gap-1">
              {PHASE_ORDER.slice(1, -1).map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 w-8 rounded-full transition-all ${
                    i <= currentPhaseIndex - 1
                      ? "bg-violet-500"
                      : "bg-gray-200 dark:bg-gray-700"
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-bold text-violet-600">{session.myPoints} pts</span>
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="max-w-lg mx-auto py-6">
        {session.phase === "LOBBY" && (
          <Lobby
            sessionName={session.sessionName}
            participantCount={session.participants}
            sessionCode={code}
          />
        )}

        {session.phase === "TOOL_DISCOVERY" && (
          <ToolDiscovery
            submissions={session.submissions}
            onSubmit={(content) => session.submit(content)}
            onVote={(targetId, voteType) => session.vote(targetId, voteType)}
          />
        )}

        {session.phase === "USE_CASE_SHARING" && (
          <UseCaseSharing
            submissions={session.submissions}
            toolSubmissions={toolSubmissions}
            onSubmit={(content, toolRef) => session.submit(content, toolRef)}
            onVote={(targetId) => session.vote(targetId, "upvote")}
          />
        )}

        {session.phase === "EXPERIENCE_RATING" && (
          <ExperienceRating
            submissions={session.submissions}
            ratings={session.ratings}
            onRate={session.rate}
            onSubmit={(content, submissionType) => session.submit(content, undefined, submissionType)}
            onReact={session.react}
          />
        )}

        {session.phase === "IDEA_GENERATION" && (
          <IdeaGeneration
            submissions={session.submissions}
            onSubmit={(content) => session.submit(content)}
            onVote={(targetId) => session.vote(targetId, "star")}
          />
        )}

        {session.phase === "RESULTS" && (
          <Results
            sessionName={session.sessionName}
            sessionCode={code}
            leaderboard={session.leaderboard}
            myParticipantId={session.participantId}
            participantCount={session.participants}
            submissions={session.submissions}
          />
        )}

        {/* Mini leaderboard (bottom) */}
        {session.participantId && session.phase !== "LOBBY" && session.phase !== "RESULTS" && (
          <div className="mt-8 px-4">
            <Leaderboard
              entries={session.leaderboard}
              myParticipantId={session.participantId}
              compact
            />
          </div>
        )}
      </div>
    </div>
  )
}

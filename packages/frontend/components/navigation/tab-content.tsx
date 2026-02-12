"use client"

import type {
  PhaseDefinition,
  SubmissionData,
  RatingData,
  LeaderboardEntry,
} from "@/lib/types"
import { Lobby } from "@/components/phases/lobby"
import { Results } from "@/components/phases/results"
import { BrainstormPhase } from "@/components/phases/brainstorm-phase"
import { DiscussPhase } from "@/components/phases/discuss-phase"
import { RatePhase } from "@/components/phases/rate-phase"

interface TabContentProps {
  phase: string
  phaseDefinitions: PhaseDefinition[]
  submissions: SubmissionData[]
  ratings: RatingData[]
  participantCount: number
  sessionCode: string
  sessionName: string
  myParticipantId: string | null
  leaderboard: LeaderboardEntry[]
  isConnected: boolean
  onSubmit: (content: string, toolRef?: string, submissionType?: string) => void
  onVote: (targetId: string, voteType: "upvote" | "star" | "plusone") => void
  onReact: (targetId: string, reaction: string) => void
  onRate: (statementId: string, rating: number) => void
}

export function TabContent({
  phase,
  phaseDefinitions,
  submissions,
  ratings,
  participantCount,
  sessionCode,
  sessionName,
  myParticipantId,
  leaderboard,
  isConnected,
  onSubmit,
  onVote,
  onReact,
  onRate,
}: TabContentProps) {
  if (phase === "LOBBY") {
    return (
      <Lobby
        sessionName={sessionName}
        participantCount={participantCount}
        sessionCode={sessionCode}
      />
    )
  }

  if (phase === "RESULTS") {
    return (
      <Results
        sessionName={sessionName}
        sessionCode={sessionCode}
        leaderboard={leaderboard}
        myParticipantId={myParticipantId}
        participantCount={participantCount}
        submissions={submissions}
      />
    )
  }

  const phaseDef = phaseDefinitions.find((p) => p.id === phase)
  if (!phaseDef) return null

  const phaseSubmissions = submissions.filter((s) => s.phase === phase)

  switch (phaseDef.type) {
    case "brainstorm":
      return (
        <BrainstormPhase
          phaseDef={phaseDef}
          submissions={phaseSubmissions}
          onSubmit={(content) => onSubmit(content)}
          onVote={(targetId) => onVote(targetId, phaseDef.voteStyle || "upvote")}
        />
      )
    case "discuss": {
      const linkedSubs = phaseDef.linkedPhaseId
        ? submissions.filter((s) => s.phase === phaseDef.linkedPhaseId)
        : []
      return (
        <DiscussPhase
          phaseDef={phaseDef}
          submissions={phaseSubmissions}
          linkedSubmissions={linkedSubs}
          onSubmit={(content, toolRef) => onSubmit(content, toolRef)}
          onVote={(targetId) => onVote(targetId, "upvote")}
        />
      )
    }
    case "rate":
      return (
        <RatePhase
          phaseDef={phaseDef}
          submissions={phaseSubmissions}
          ratings={ratings}
          onRate={onRate}
          onSubmit={(content, type) => onSubmit(content, undefined, type)}
          onReact={onReact}
        />
      )
    default:
      return null
  }
}

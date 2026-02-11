"use client"

import { useCallback, useEffect, useState } from "react"
import { useWebSocket } from "./use-websocket"
import type { Phase, SubmissionData, LeaderboardEntry, RatingData } from "@/lib/types"

interface SessionState {
  participantId: string | null
  sessionName: string
  phase: Phase
  phaseLabel: string
  participants: number
  submissions: SubmissionData[]
  leaderboard: LeaderboardEntry[]
  ratings: RatingData[]
  myPoints: number
  lastPointsEarned: { points: number; reason: string } | null
  isConnected: boolean
  error: string | null
}

interface UseSessionReturn extends SessionState {
  join: (sessionCode: string, displayName: string) => void
  submit: (content: string, toolRef?: string, submissionType?: string) => void
  vote: (targetId: string, voteType: "upvote" | "star" | "plusone") => void
  react: (targetId: string, reaction: string) => void
  rate: (statementId: string, rating: number) => void
  nextPhase: (token: string) => void
  prevPhase: (token: string) => void
}

export function useSession(): UseSessionReturn {
  const { isConnected, lastMessage, send } = useWebSocket()
  const [state, setState] = useState<SessionState>({
    participantId: null,
    sessionName: "",
    phase: "LOBBY",
    phaseLabel: "Lobby",
    participants: 0,
    submissions: [],
    leaderboard: [],
    ratings: [],
    myPoints: 0,
    lastPointsEarned: null,
    isConnected: false,
    error: null,
  })

  useEffect(() => {
    setState((s) => ({ ...s, isConnected }))
  }, [isConnected])

  useEffect(() => {
    if (!lastMessage) return

    switch (lastMessage.type) {
      case "JOINED":
        setState((s) => ({
          ...s,
          participantId: lastMessage.participantId,
          sessionName: lastMessage.sessionName,
          phase: lastMessage.currentPhase,
          participants: lastMessage.participantCount,
          error: null,
        }))
        break

      case "PARTICIPANT_JOINED":
        setState((s) => ({
          ...s,
          participants: lastMessage.participantCount,
        }))
        break

      case "PHASE_CHANGE":
        setState((s) => ({
          ...s,
          phase: lastMessage.phase,
          phaseLabel: lastMessage.phaseLabel,
          submissions: lastMessage.submissions || [],
          ratings: lastMessage.ratings || s.ratings,
        }))
        break

      case "NEW_SUBMISSION":
        setState((s) => ({
          ...s,
          submissions: [...s.submissions, lastMessage.submission],
        }))
        break

      case "VOTE_UPDATE":
        setState((s) => ({
          ...s,
          submissions: s.submissions.map((sub) =>
            sub.submissionId === lastMessage.targetId
              ? { ...sub, voteCount: lastMessage.voteCount }
              : sub
          ),
        }))
        break

      case "REACTION":
        setState((s) => ({
          ...s,
          submissions: s.submissions.map((sub) =>
            sub.submissionId === lastMessage.targetId
              ? { ...sub, reactions: lastMessage.reactions }
              : sub
          ),
        }))
        break

      case "RATING_UPDATE":
        setState((s) => {
          const existing = s.ratings.findIndex(
            (r) => r.statementId === lastMessage.statementId
          )
          const newRatings = [...s.ratings]
          const ratingData = {
            statementId: lastMessage.statementId,
            averageRating: lastMessage.averageRating,
            totalRatings: lastMessage.totalRatings,
          }
          if (existing >= 0) {
            newRatings[existing] = ratingData
          } else {
            newRatings.push(ratingData)
          }
          return { ...s, ratings: newRatings }
        })
        break

      case "LEADERBOARD_UPDATE":
        setState((s) => ({
          ...s,
          leaderboard: lastMessage.leaderboard,
        }))
        break

      case "POINTS_EARNED":
        setState((s) => ({
          ...s,
          myPoints: lastMessage.totalPoints,
          lastPointsEarned: {
            points: lastMessage.points,
            reason: lastMessage.reason,
          },
        }))
        // Clear points notification after 3 seconds
        setTimeout(() => {
          setState((s) => ({ ...s, lastPointsEarned: null }))
        }, 3000)
        break

      case "ERROR":
        setState((s) => ({ ...s, error: lastMessage.message }))
        break
    }
  }, [lastMessage])

  const join = useCallback(
    (sessionCode: string, displayName: string) => {
      send({ action: "join", sessionCode, displayName })
    },
    [send]
  )

  const submit = useCallback(
    (content: string, toolRef?: string, submissionType?: string) => {
      send({ action: "submit", content, toolRef, submissionType })
    },
    [send]
  )

  const vote = useCallback(
    (targetId: string, voteType: "upvote" | "star" | "plusone") => {
      send({ action: "vote", targetId, voteType })
    },
    [send]
  )

  const react = useCallback(
    (targetId: string, reaction: string) => {
      send({ action: "react", targetId, reaction })
    },
    [send]
  )

  const rate = useCallback(
    (statementId: string, rating: number) => {
      send({ action: "rate", statementId, rating })
    },
    [send]
  )

  const nextPhase = useCallback(
    (token: string) => {
      send({ action: "facilitator", command: "next_phase", token })
    },
    [send]
  )

  const prevPhase = useCallback(
    (token: string) => {
      send({ action: "facilitator", command: "prev_phase", token })
    },
    [send]
  )

  return {
    ...state,
    join,
    submit,
    vote,
    react,
    rate,
    nextPhase,
    prevPhase,
  }
}

"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useWebSocket } from "./use-websocket"
import type {
  SubmissionData,
  LeaderboardEntry,
  RatingData,
  ActivityItem,
  AchievementData,
  PhaseDefinition,
} from "@/lib/types"
import { DEFAULT_PHASES } from "@/lib/types"
import { playSound } from "@/lib/sounds"

interface SessionState {
  participantId: string | null
  sessionName: string
  currentPhase: string
  unlockedPhases: string[]
  activeTab: string
  spotlightPhase: string | null
  spotlightMessage: string | null
  participants: number
  submissionsByPhase: Partial<Record<string, SubmissionData[]>>
  leaderboard: LeaderboardEntry[]
  ratings: RatingData[]
  myPoints: number
  lastPointsEarned: { points: number; reason: string; combo?: number; multiplier?: number } | null
  activityFeed: ActivityItem[]
  achievements: AchievementData[]
  comboCount: number
  comboMultiplier: number
  typingByPhase: Partial<Record<string, number>>
  timer: { endsAt: string; duration: number } | null
  quickPoll: { pollId: string; question: string; options: string[] } | null
  phaseDefinitions: PhaseDefinition[]
  isConnected: boolean
  error: string | null
}

export interface UseSessionReturn extends SessionState {
  join: (sessionCode: string, displayName: string) => void
  submit: (content: string, toolRef?: string, submissionType?: string) => void
  vote: (targetId: string, voteType: "upvote" | "star" | "plusone") => void
  react: (targetId: string, reaction: string) => void
  rate: (statementId: string, rating: number) => void
  sendTyping: () => void
  setActiveTab: (phase: string) => void
  nextPhase: (token: string) => void
  prevPhase: (token: string) => void
  unlockPhase: (token: string, phase: string) => void
  setSpotlight: (token: string, phase: string, message?: string) => void
  startTimer: (token: string, duration: number) => void
  cancelTimer: (token: string) => void
  sendQuickPoll: (token: string, question: string, options: string[]) => void
}

const ACTIVITY_MAX = 50

export function useSession(): UseSessionReturn {
  const { isConnected, lastMessage, send } = useWebSocket()
  const [state, setState] = useState<SessionState>({
    participantId: null,
    sessionName: "",
    currentPhase: "LOBBY",
    unlockedPhases: ["LOBBY"],
    activeTab: "LOBBY",
    spotlightPhase: null,
    spotlightMessage: null,
    participants: 0,
    submissionsByPhase: {},
    leaderboard: [],
    ratings: [],
    myPoints: 0,
    lastPointsEarned: null,
    activityFeed: [],
    achievements: [],
    comboCount: 0,
    comboMultiplier: 1,
    typingByPhase: {},
    timer: null,
    quickPoll: null,
    phaseDefinitions: DEFAULT_PHASES,
    isConnected: false,
    error: null,
  })

  const typingTimers = useRef<Record<string, NodeJS.Timeout>>({})

  useEffect(() => {
    setState((s) => ({ ...s, isConnected }))
  }, [isConnected])

  useEffect(() => {
    if (!lastMessage) return

    switch (lastMessage.type) {
      case "JOINED":
        sessionStorage.setItem("ai-pulse-participant-id", lastMessage.participantId)
        setState((s) => ({
          ...s,
          participantId: lastMessage.participantId,
          sessionName: lastMessage.sessionName,
          currentPhase: lastMessage.currentPhase,
          unlockedPhases: lastMessage.unlockedPhases || [lastMessage.currentPhase],
          activeTab: lastMessage.currentPhase,
          spotlightPhase: lastMessage.spotlightPhase || null,
          spotlightMessage: lastMessage.spotlightMessage || null,
          participants: lastMessage.participantCount,
          submissionsByPhase: lastMessage.submissionsByPhase || {},
          ratings: lastMessage.ratings || [],
          phaseDefinitions: lastMessage.phases || DEFAULT_PHASES,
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
          currentPhase: lastMessage.phase,
          submissionsByPhase: {
            ...s.submissionsByPhase,
            [lastMessage.phase]: lastMessage.submissions || [],
          },
          ratings: lastMessage.ratings || s.ratings,
        }))
        break

      case "PHASE_UNLOCKED":
        playSound("unlock")
        setState((s) => ({
          ...s,
          unlockedPhases: lastMessage.unlockedPhases,
          activeTab: lastMessage.phase,
          submissionsByPhase: {
            ...s.submissionsByPhase,
            [lastMessage.phase]: lastMessage.submissions || [],
          },
        }))
        break

      case "SPOTLIGHT":
        setState((s) => ({
          ...s,
          spotlightPhase: lastMessage.phase,
          spotlightMessage: lastMessage.message || null,
        }))
        break

      case "NEW_SUBMISSION": {
        const sub = lastMessage.submission
        playSound("pop")
        setState((s) => {
          const phase = sub.phase || s.activeTab
          const existing = s.submissionsByPhase[phase] || []
          return {
            ...s,
            submissionsByPhase: {
              ...s.submissionsByPhase,
              [phase]: [...existing, sub],
            },
          }
        })
        break
      }

      case "VOTE_UPDATE":
        playSound("tick")
        setState((s) => {
          const phase = lastMessage.phase || s.activeTab
          const phaseSubs = s.submissionsByPhase[phase] || []
          return {
            ...s,
            submissionsByPhase: {
              ...s.submissionsByPhase,
              [phase]: phaseSubs.map((sub) =>
                sub.submissionId === lastMessage.targetId
                  ? { ...sub, voteCount: lastMessage.voteCount }
                  : sub
              ),
            },
          }
        })
        break

      case "REACTION":
        setState((s) => {
          const phase = lastMessage.phase || s.activeTab
          const phaseSubs = s.submissionsByPhase[phase] || []
          return {
            ...s,
            submissionsByPhase: {
              ...s.submissionsByPhase,
              [phase]: phaseSubs.map((sub) =>
                sub.submissionId === lastMessage.targetId
                  ? { ...sub, reactions: lastMessage.reactions }
                  : sub
              ),
            },
          }
        })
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
            combo: lastMessage.combo,
            multiplier: lastMessage.multiplier,
          },
        }))
        setTimeout(() => {
          setState((s) => ({ ...s, lastPointsEarned: null }))
        }, 3000)
        break

      case "ACTIVITY":
        setState((s) => ({
          ...s,
          activityFeed: [
            {
              id: `${Date.now()}-${Math.random()}`,
              actorName: lastMessage.actorName,
              action: lastMessage.action,
              detail: lastMessage.detail,
              phase: lastMessage.phase,
              timestamp: lastMessage.timestamp,
            },
            ...s.activityFeed,
          ].slice(0, ACTIVITY_MAX),
        }))
        break

      case "ACHIEVEMENT":
        playSound("achievement")
        setState((s) => ({
          ...s,
          achievements: [...s.achievements, lastMessage.achievement],
        }))
        // Auto-clear after 5 seconds
        setTimeout(() => {
          setState((s) => ({
            ...s,
            achievements: s.achievements.slice(1),
          }))
        }, 5000)
        break

      case "COMBO_UPDATE":
        playSound("combo")
        setState((s) => ({
          ...s,
          comboCount: lastMessage.combo,
          comboMultiplier: lastMessage.multiplier,
        }))
        // Decay combo indicator after 60 seconds
        setTimeout(() => {
          setState((s) => ({
            ...s,
            comboCount: 0,
            comboMultiplier: 1,
          }))
        }, 60000)
        break

      case "TYPING": {
        const tp = lastMessage.phase as string
        setState((s) => ({
          ...s,
          typingByPhase: {
            ...s.typingByPhase,
            [tp]: (s.typingByPhase[tp] || 0) + 1,
          },
        }))
        // Clear typing after 4 seconds
        const key = `typing-${tp}-${Date.now()}`
        if (typingTimers.current[key]) clearTimeout(typingTimers.current[key])
        typingTimers.current[key] = setTimeout(() => {
          setState((s) => ({
            ...s,
            typingByPhase: {
              ...s.typingByPhase,
              [tp]: Math.max(0, (s.typingByPhase[tp] || 1) - 1),
            },
          }))
          delete typingTimers.current[key]
        }, 4000)
        break
      }

      case "TIMER_START":
        setState((s) => ({
          ...s,
          timer: { endsAt: lastMessage.endsAt, duration: lastMessage.duration },
        }))
        break

      case "TIMER_END":
        setState((s) => ({ ...s, timer: null }))
        break

      case "QUICK_POLL":
        setState((s) => ({
          ...s,
          quickPoll: {
            pollId: lastMessage.pollId,
            question: lastMessage.question,
            options: lastMessage.options,
          },
        }))
        break

      case "ERROR":
        setState((s) => ({ ...s, error: lastMessage.message }))
        break
    }
  }, [lastMessage])

  const join = useCallback(
    (sessionCode: string, displayName: string) => {
      const existingId = sessionStorage.getItem("ai-pulse-participant-id") || undefined
      send({ action: "join", sessionCode, displayName, participantId: existingId })
    },
    [send]
  )

  const activeTabRef = useRef(state.activeTab)
  activeTabRef.current = state.activeTab

  const submit = useCallback(
    (content: string, toolRef?: string, submissionType?: string) => {
      send({ action: "submit", content, phase: activeTabRef.current, toolRef, submissionType })
    },
    [send]
  )

  const vote = useCallback(
    (targetId: string, voteType: "upvote" | "star" | "plusone") => {
      send({ action: "vote", targetId, phase: activeTabRef.current, voteType })
    },
    [send]
  )

  const react = useCallback(
    (targetId: string, reaction: string) => {
      send({ action: "react", targetId, phase: activeTabRef.current, reaction })
    },
    [send]
  )

  const rate = useCallback(
    (statementId: string, rating: number) => {
      send({ action: "rate", statementId, rating })
    },
    [send]
  )

  const lastTypingSent = useRef(0)
  const sendTyping = useCallback(() => {
    const now = Date.now()
    if (now - lastTypingSent.current < 3000) return // Debounce 3s
    lastTypingSent.current = now
    send({ action: "typing", phase: activeTabRef.current })
  }, [send])

  const setActiveTab = useCallback((phase: string) => {
    setState((s) => ({ ...s, activeTab: phase }))
  }, [])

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

  const unlockPhase = useCallback(
    (token: string, phase: string) => {
      send({ action: "facilitator", command: "unlock_phase", token, phase })
    },
    [send]
  )

  const setSpotlight = useCallback(
    (token: string, phase: string, message?: string) => {
      send({ action: "facilitator", command: "spotlight", token, phase, message })
    },
    [send]
  )

  const startTimer = useCallback(
    (token: string, duration: number) => {
      send({ action: "facilitator", command: "start_timer", token, duration })
    },
    [send]
  )

  const cancelTimer = useCallback(
    (token: string) => {
      send({ action: "facilitator", command: "cancel_timer", token })
    },
    [send]
  )

  const sendQuickPoll = useCallback(
    (token: string, question: string, options: string[]) => {
      send({ action: "facilitator", command: "quick_poll", token, message: question, pollOptions: options })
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
    sendTyping,
    setActiveTab,
    nextPhase,
    prevPhase,
    unlockPhase,
    setSpotlight,
    startTimer,
    cancelTimer,
    sendQuickPoll,
  }
}

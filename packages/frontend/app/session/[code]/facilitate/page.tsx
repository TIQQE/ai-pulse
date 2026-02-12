"use client"

import { useEffect, useState, useCallback, use } from "react"
import { useSession } from "@/hooks/use-session"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Leaderboard } from "@/components/gamification/leaderboard"
import {
  getPhaseOrder,
  getPhaseLabel,
  getPhaseShortLabel,
  getPhaseAccent,
  getPhaseIcon,
} from "@/lib/types"
import {
  Users,
  Wrench,
  MessageSquare,
  Star,
  Lightbulb,
  Trophy,
  Circle,
  Lock,
  Unlock,
  Eye,
  Timer,
  BarChart3,
  Download,
  ChevronLeft,
  ChevronRight,
  QrCode,
} from "lucide-react"
import { QRCodeSVG } from "qrcode.react"

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Users,
  Wrench,
  MessageSquare,
  Star,
  Lightbulb,
  Trophy,
  Circle,
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"

export default function FacilitatePage({
  params,
}: { params: Promise<{ code: string }> }) {
  const { code } = use(params)
  const [joined, setJoined] = useState(false)
  const [showQr, setShowQr] = useState(false)
  const [pollQuestion, setPollQuestion] = useState("")
  const [pollOptions, setPollOptions] = useState(["", ""])
  const [timerDuration, setTimerDuration] = useState<number | null>(null)
  const session = useSession()

  const [facilitatorToken, setFacilitatorToken] = useState("")
  useEffect(() => {
    setFacilitatorToken(
      sessionStorage.getItem("ai-pulse-facilitator-token") || ""
    )
  }, [])

  useEffect(() => {
    if (!session.isConnected) setJoined(false)
  }, [session.isConnected])

  useEffect(() => {
    if (!joined && session.isConnected) {
      const name = sessionStorage.getItem("ai-pulse-name")
      if (name) {
        session.join(code, name)
        setJoined(true)
      }
    }
  }, [session.isConnected, joined, code, session.join])

  const phaseOrder = getPhaseOrder(session.phaseDefinitions)
  const currentIndex = phaseOrder.indexOf(session.currentPhase)
  const isFirst = currentIndex === 0
  const isLast = currentIndex === phaseOrder.length - 1

  const allSubmissions = Object.entries(session.submissionsByPhase).flatMap(([, subs]) => subs || [])

  const getPhaseSubmissionCountFn = useCallback(
    (phase: string) => {
      return (session.submissionsByPhase[phase] || []).length
    },
    [session.submissionsByPhase]
  )

  const handleExport = async () => {
    const res = await fetch(`${API_URL}/sessions/${code}/export`)
    const text = await res.text()
    const blob = new Blob([text], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `ai-pulse-${code}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleStartTimer = (seconds: number) => {
    session.startTimer(facilitatorToken, seconds)
    setTimerDuration(null)
  }

  const handleSendPoll = () => {
    const validOptions = pollOptions.filter((o) => o.trim())
    if (!pollQuestion.trim() || validOptions.length < 2) return
    session.sendQuickPoll(facilitatorToken, pollQuestion.trim(), validOptions)
    setPollQuestion("")
    setPollOptions(["", ""])
  }

  const joinUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/?code=${code}`
      : ""

  return (
    <div className="min-h-screen bg-[#060B18] text-white">
      <div className="max-w-3xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-display font-bold text-[#BFFF00]">
            Facilitator Dashboard
          </h1>
          <p className="text-[#6B7A99]">{session.sessionName}</p>
          <div className="inline-flex items-center gap-3 bg-[#0D1425] border border-white/[0.06] rounded-xl px-6 py-3">
            <span className="text-sm text-[#6B7A99]">Code:</span>
            <span className="text-2xl font-mono font-bold tracking-[0.15em] text-[#BFFF00]">
              {code}
            </span>
            <button
              type="button"
              onClick={() => setShowQr(!showQr)}
              className="p-1.5 rounded-lg text-[#6B7A99] hover:text-white hover:bg-white/5 transition-colors"
            >
              <QrCode className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* QR Code display */}
        {showQr && (
          <div className="bg-[#0D1425] border border-white/[0.06] rounded-xl p-8 text-center space-y-4">
            <p className="text-sm text-[#6B7A99]">
              Share your screen so participants can scan
            </p>
            <div className="inline-block bg-white p-4 rounded-xl">
              <QRCodeSVG value={joinUrl} size={192} bgColor="#FFFFFF" fgColor="#060B18" level="M" />
            </div>
            <p className="text-sm font-mono text-[#6B7A99] break-all">
              {joinUrl}
            </p>
          </div>
        )}

        {/* Status cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-[#0D1425] border border-white/[0.06] rounded-xl p-4 text-center">
            <p className="text-3xl font-display font-bold text-[#BFFF00]">
              {session.participants}
            </p>
            <p className="text-xs text-[#6B7A99]">Participants</p>
          </div>
          <div className="bg-[#0D1425] border border-white/[0.06] rounded-xl p-4 text-center">
            <p className="text-3xl font-display font-bold text-[#00E5CC]">
              {allSubmissions.length}
            </p>
            <p className="text-xs text-[#6B7A99]">Submissions</p>
          </div>
          <div className="bg-[#0D1425] border border-white/[0.06] rounded-xl p-4 text-center">
            <p className="text-sm font-bold text-[#FFB800]">
              {getPhaseLabel(session.currentPhase, session.phaseDefinitions)}
            </p>
            <p className="text-xs text-[#6B7A99]">Current Phase</p>
          </div>
        </div>

        {/* Phase timeline */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-[#6B7A99] uppercase tracking-wider">
            Phases
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {phaseOrder.map((phase) => {
              const iconName = getPhaseIcon(phase, session.phaseDefinitions)
              const Icon = ICON_MAP[iconName]
              const accent = getPhaseAccent(phase, session.phaseDefinitions)
              const isUnlocked = session.unlockedPhases.includes(phase)
              const isCurrent = session.currentPhase === phase
              const isSpotlight = session.spotlightPhase === phase
              const subCount = getPhaseSubmissionCountFn(phase)

              return (
                <div
                  key={phase}
                  className="bg-[#0D1425] border rounded-xl p-3 space-y-2 transition-colors"
                  style={{
                    borderColor: isCurrent
                      ? accent.color
                      : "rgba(255,255,255,0.06)",
                    boxShadow: isCurrent
                      ? `0 0 20px ${accent.glow}`
                      : "none",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span style={{ color: accent.color }}>
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="text-xs font-semibold text-white">
                        {getPhaseShortLabel(phase, session.phaseDefinitions)}
                      </span>
                    </div>
                    {subCount > 0 && (
                      <span
                        className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full"
                        style={{
                          backgroundColor: `${accent.color}22`,
                          color: accent.color,
                        }}
                      >
                        {subCount}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        isUnlocked
                          ? null
                          : session.unlockPhase(facilitatorToken, phase)
                      }
                      className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[10px] font-medium transition-colors"
                      style={{
                        backgroundColor: isUnlocked
                          ? `${accent.color}15`
                          : "#141E35",
                        color: isUnlocked ? accent.color : "#6B7A99",
                      }}
                    >
                      {isUnlocked ? (
                        <>
                          <Unlock className="w-3 h-3" /> Open
                        </>
                      ) : (
                        <>
                          <Lock className="w-3 h-3" /> Unlock
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        session.setSpotlight(
                          facilitatorToken,
                          phase,
                          undefined
                        )
                      }
                      disabled={!isUnlocked}
                      className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[10px] font-medium transition-colors disabled:opacity-30"
                      style={{
                        backgroundColor: isSpotlight
                          ? `${accent.color}25`
                          : "#141E35",
                        color: isSpotlight ? accent.color : "#6B7A99",
                      }}
                    >
                      <Eye className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Next/Previous controls */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => session.prevPhase(facilitatorToken)}
            disabled={isFirst}
            className="flex-1 h-12 text-base border-white/[0.06] text-white hover:bg-white/5"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Previous
          </Button>
          <Button
            onClick={() => session.nextPhase(facilitatorToken)}
            disabled={isLast}
            className="flex-1 h-12 text-base bg-[#BFFF00] text-[#060B18] hover:bg-[#BFFF00]/90 font-semibold"
          >
            {currentIndex === 0
              ? "Start Session"
              : isLast
                ? "Finished"
                : "Next Phase"}
            {!isLast && <ChevronRight className="w-4 h-4 ml-1" />}
          </Button>
        </div>

        {/* Timer controls */}
        <div className="bg-[#0D1425] border border-white/[0.06] rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Timer className="w-4 h-4 text-[#6B7A99]" />
            <h3 className="text-sm font-semibold text-[#6B7A99]">Timer</h3>
          </div>
          <div className="flex gap-2 flex-wrap">
            {[30, 60, 90, 120, 300].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleStartTimer(s)}
                className="px-3 py-1.5 rounded-lg text-xs font-mono font-medium bg-[#141E35] text-[#E8E8E8] hover:bg-[#BFFF00]/10 hover:text-[#BFFF00] transition-colors"
              >
                {s < 60 ? `${s}s` : `${s / 60}m`}
              </button>
            ))}
            {session.timer && (
              <button
                type="button"
                onClick={() => session.cancelTimer(facilitatorToken)}
                className="px-3 py-1.5 rounded-lg text-xs font-mono font-medium bg-[#FF4F6F]/10 text-[#FF4F6F] hover:bg-[#FF4F6F]/20 transition-colors"
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        {/* Quick Poll */}
        <div className="bg-[#0D1425] border border-white/[0.06] rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#6B7A99]" />
            <h3 className="text-sm font-semibold text-[#6B7A99]">
              Quick Poll
            </h3>
          </div>
          <Input
            placeholder="Poll question..."
            value={pollQuestion}
            onChange={(e) => setPollQuestion(e.target.value)}
            className="h-10 bg-[#141E35] border-white/[0.06] text-white placeholder:text-[#6B7A99] text-sm"
          />
          <div className="space-y-2">
            {pollOptions.map((opt, i) => (
              <Input
                key={i}
                placeholder={`Option ${i + 1}`}
                value={opt}
                onChange={(e) => {
                  const next = [...pollOptions]
                  next[i] = e.target.value
                  setPollOptions(next)
                }}
                className="h-9 bg-[#141E35] border-white/[0.06] text-white placeholder:text-[#6B7A99] text-sm"
              />
            ))}
          </div>
          <div className="flex gap-2">
            {pollOptions.length < 4 && (
              <button
                type="button"
                onClick={() => setPollOptions([...pollOptions, ""])}
                className="text-xs text-[#6B7A99] hover:text-white transition-colors"
              >
                + Add option
              </button>
            )}
            <div className="flex-1" />
            <Button
              onClick={handleSendPoll}
              disabled={
                !pollQuestion.trim() ||
                pollOptions.filter((o) => o.trim()).length < 2
              }
              className="h-9 px-4 text-sm bg-[#00B4FF] text-[#060B18] hover:bg-[#00B4FF]/90 font-semibold"
            >
              Send Poll
            </Button>
          </div>
        </div>

        {/* Connection status */}
        <div className="flex items-center justify-center gap-2 text-sm text-[#6B7A99]">
          <div
            className={`w-2 h-2 rounded-full ${session.isConnected ? "bg-green-500" : "bg-red-500"} animate-pulse`}
          />
          {session.isConnected ? "Connected" : "Reconnecting..."}
        </div>

        {/* Leaderboard */}
        {session.leaderboard.length > 0 && (
          <div className="bg-[#0D1425] border border-white/[0.06] rounded-xl p-6">
            <Leaderboard
              entries={session.leaderboard}
              myParticipantId={session.participantId}
            />
          </div>
        )}

        {/* Live submissions feed */}
        {allSubmissions.length > 0 && (
          <div className="bg-[#0D1425] border border-white/[0.06] rounded-xl p-6 space-y-3">
            <h3 className="font-semibold text-sm text-[#BFFF00]">
              Live Submissions
            </h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {[...allSubmissions].reverse().map((sub) => (
                <div
                  key={sub.submissionId}
                  className="text-sm p-2 bg-[#141E35] rounded-lg text-white"
                >
                  <span className="font-medium text-[#E8E8E8]">
                    {sub.participantName}:
                  </span>{" "}
                  {sub.content}
                  {sub.voteCount > 0 && (
                    <span className="text-[#BFFF00] ml-2 text-xs">
                      ({sub.voteCount} votes)
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Export button - always available */}
        <Button
          onClick={handleExport}
          className="w-full h-12 text-lg font-semibold bg-[#FFD700] text-[#060B18] hover:bg-[#FFD700]/90"
        >
          <Download className="w-5 h-5 mr-2" />
          Download Report (.md)
        </Button>
      </div>
    </div>
  )
}

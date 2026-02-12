"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { PhaseDefinition, SubmissionData } from "@/lib/types"

interface BrainstormPhaseProps {
  phaseDef: PhaseDefinition
  submissions: SubmissionData[]
  onSubmit: (content: string) => void
  onVote: (targetId: string) => void
}

export function BrainstormPhase({ phaseDef, submissions, onSubmit, onVote }: BrainstormPhaseProps) {
  const [input, setInput] = useState("")
  const [votesUsed, setVotesUsed] = useState(0)
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set())
  const MAX_VOTES = 3

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    onSubmit(input.trim())
    setInput("")
  }

  const isPlusOne = phaseDef.voteStyle === "plusone"
  const isStar = phaseDef.voteStyle === "star"

  const handleVote = (targetId: string) => {
    if (isStar) {
      if (votesUsed >= MAX_VOTES || votedIds.has(targetId)) return
      onVote(targetId)
      setVotesUsed((v) => v + 1)
      setVotedIds((prev) => new Set([...prev, targetId]))
    } else {
      onVote(targetId)
    }
  }

  // For plusone: group submissions by content (case insensitive)
  if (isPlusOne) {
    const toolGroups = new Map<string, { name: string; count: number; submissionId: string; voters: string[] }>()
    for (const sub of submissions) {
      const key = sub.content.toLowerCase().trim()
      const existing = toolGroups.get(key)
      if (existing) {
        existing.count += 1
        existing.voters.push(sub.participantName)
      } else {
        toolGroups.set(key, {
          name: sub.content,
          count: 1 + sub.voteCount,
          submissionId: sub.submissionId,
          voters: [sub.participantName],
        })
      }
    }
    const sorted = [...toolGroups.values()].sort((a, b) => b.count - a.count)

    return (
      <div className="space-y-6 px-4 pb-4">
        <div className="text-center space-y-1">
          <h2 className="font-display text-xl font-bold text-white">{phaseDef.title}</h2>
          <p className="text-sm text-[#6B7A99]">{phaseDef.prompt}</p>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            placeholder={phaseDef.placeholder || "Type here..."}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="h-12 text-base bg-[#141E35] border-white/[0.06] text-white placeholder:text-[#6B7A99]"
          />
          <Button
            type="submit"
            disabled={!input.trim()}
            className="h-12 px-6 font-semibold"
            style={{
              backgroundColor: phaseDef.accentColor,
              color: "#060B18",
            }}
          >
            Add
          </Button>
        </form>

        <div className="space-y-2">
          {sorted.map((tool) => (
            <div
              key={tool.submissionId}
              className="flex items-center justify-between bg-[#0D1425] border border-white/[0.06] rounded-xl p-4"
            >
              <div className="flex-1 min-w-0">
                <span className="font-semibold text-base text-white">{tool.name}</span>
                <p className="text-xs text-[#6B7A99] truncate">
                  {tool.voters.join(", ")}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleVote(tool.submissionId)}
                className="ml-2 shrink-0"
                style={{
                  borderColor: `${phaseDef.accentColor}4D`,
                  color: phaseDef.accentColor,
                }}
              >
                +1 ({tool.count})
              </Button>
            </div>
          ))}
        </div>

        {sorted.length === 0 && (
          <p className="text-center text-[#6B7A99] py-8">
            Be the first to share!
          </p>
        )}
      </div>
    )
  }

  // For star / upvote: individual cards
  const sorted = [...submissions].sort((a, b) => b.voteCount - a.voteCount)

  return (
    <div className="space-y-6 px-4 pb-4">
      <div className="text-center space-y-1">
        <h2 className="font-display text-xl font-bold text-white">{phaseDef.title}</h2>
        <p className="text-sm text-[#6B7A99]">
          {phaseDef.prompt}
          {isStar && ` (${MAX_VOTES - votesUsed} stars left)`}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          placeholder={phaseDef.placeholder || "Type here..."}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="h-12 text-base bg-[#141E35] border-white/[0.06] text-white placeholder:text-[#6B7A99]"
        />
        <Button
          type="submit"
          disabled={!input.trim()}
          className="h-12 px-6"
          style={{
            backgroundColor: phaseDef.accentColor,
            color: "#fff",
          }}
        >
          Add
        </Button>
      </form>

      {isStar && (
        <div className="flex justify-center gap-1">
          {Array.from({ length: MAX_VOTES }).map((_, i) => (
            <span
              key={i}
              className={`text-2xl transition-all ${i < votesUsed ? "opacity-30 scale-75" : "opacity-100"}`}
            >
              {"\u2B50"}
            </span>
          ))}
        </div>
      )}

      <div className="space-y-2">
        {sorted.map((sub) => (
          <div
            key={sub.submissionId}
            className="flex items-start justify-between bg-[#0D1425] border border-white/[0.06] rounded-xl p-4"
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white">{sub.content}</p>
              <p className="text-xs text-[#6B7A99] mt-1">- {sub.participantName}</p>
            </div>
            {isStar ? (
              <Button
                variant={votedIds.has(sub.submissionId) ? "default" : "outline"}
                size="sm"
                onClick={() => handleVote(sub.submissionId)}
                disabled={votesUsed >= MAX_VOTES && !votedIds.has(sub.submissionId)}
                className={`ml-2 shrink-0 ${votedIds.has(sub.submissionId) ? "bg-[#FFD700] text-[#060B18]" : "border-white/[0.06] text-[#E8E8E8]"}`}
              >
                {"\u2B50"} {sub.voteCount}
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleVote(sub.submissionId)}
                className="ml-2 shrink-0"
                style={{ color: phaseDef.accentColor }}
              >
                <span className="mr-1">&#x25B2;</span>
                {sub.voteCount}
              </Button>
            )}
          </div>
        ))}
      </div>

      {submissions.length === 0 && (
        <p className="text-center text-[#6B7A99] py-8">
          Be the first to share!
        </p>
      )}
    </div>
  )
}

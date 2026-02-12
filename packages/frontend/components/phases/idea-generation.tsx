"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { SubmissionData } from "@/lib/types"

interface IdeaGenerationProps {
  submissions: SubmissionData[]
  onSubmit: (content: string) => void
  onVote: (targetId: string) => void
}

export function IdeaGeneration({ submissions, onSubmit, onVote }: IdeaGenerationProps) {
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

  const handleVote = (targetId: string) => {
    if (votesUsed >= MAX_VOTES || votedIds.has(targetId)) return
    onVote(targetId)
    setVotesUsed((v) => v + 1)
    setVotedIds((prev) => new Set([...prev, targetId]))
  }

  const sorted = [...submissions].sort((a, b) => b.voteCount - a.voteCount)

  return (
    <div className="space-y-6 px-4 pb-4">
      <div className="text-center space-y-1">
        <h2 className="font-display text-xl font-bold text-white">Ideas for Better AI Support</h2>
        <p className="text-sm text-[#6B7A99]">
          Brainstorm ideas, then vote on your favorites ({MAX_VOTES - votesUsed} stars left)
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          placeholder="What if we could..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="h-12 text-base bg-[#141E35] border-white/[0.06] text-white placeholder:text-[#6B7A99]"
        />
        <Button
          type="submit"
          disabled={!input.trim()}
          className="h-12 px-6 bg-[#FF4F6F] text-white hover:bg-[#FF4F6F]/90"
        >
          Add
        </Button>
      </form>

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
            <Button
              variant={votedIds.has(sub.submissionId) ? "default" : "outline"}
              size="sm"
              onClick={() => handleVote(sub.submissionId)}
              disabled={votesUsed >= MAX_VOTES && !votedIds.has(sub.submissionId)}
              className={`ml-2 shrink-0 ${votedIds.has(sub.submissionId) ? "bg-[#FFD700] text-[#060B18]" : "border-white/[0.06] text-[#E8E8E8]"}`}
            >
              {"\u2B50"} {sub.voteCount}
            </Button>
          </div>
        ))}
      </div>

      {submissions.length === 0 && (
        <p className="text-center text-[#6B7A99] py-8">
          Share your ideas for better AI support!
        </p>
      )}
    </div>
  )
}

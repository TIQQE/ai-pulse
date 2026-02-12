"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { SubmissionData } from "@/lib/types"

interface ToolDiscoveryProps {
  submissions: SubmissionData[]
  onSubmit: (content: string) => void
  onVote: (targetId: string, voteType: "plusone") => void
}

export function ToolDiscovery({ submissions, onSubmit, onVote }: ToolDiscoveryProps) {
  const [input, setInput] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    onSubmit(input.trim())
    setInput("")
  }

  // Group by tool name (case-insensitive)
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
        <h2 className="font-display text-xl font-bold text-white">What AI tools do you use?</h2>
        <p className="text-sm text-[#6B7A99]">Submit the tools you use, +1 ones you also use</p>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          placeholder="e.g. ChatGPT, Copilot, Claude..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="h-12 text-base bg-[#141E35] border-white/[0.06] text-white placeholder:text-[#6B7A99]"
        />
        <Button
          type="submit"
          disabled={!input.trim()}
          className="h-12 px-6 bg-[#BFFF00] text-[#060B18] hover:bg-[#BFFF00]/90 font-semibold"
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
              onClick={() => onVote(tool.submissionId, "plusone")}
              className="ml-2 shrink-0 border-[#BFFF00]/30 text-[#BFFF00] hover:bg-[#BFFF00]/10"
            >
              +1 ({tool.count})
            </Button>
          </div>
        ))}
      </div>

      {sorted.length === 0 && (
        <p className="text-center text-[#6B7A99] py-8">
          Be the first to share a tool!
        </p>
      )}
    </div>
  )
}

"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { SubmissionData } from "@/lib/types"

interface UseCaseSharingProps {
  submissions: SubmissionData[]
  toolSubmissions: SubmissionData[]
  onSubmit: (content: string, toolRef: string) => void
  onVote: (targetId: string) => void
}

export function UseCaseSharing({ submissions, toolSubmissions, onSubmit, onVote }: UseCaseSharingProps) {
  const [input, setInput] = useState("")
  const [selectedTool, setSelectedTool] = useState("")

  // Get unique tools from Phase 1
  const tools = new Map<string, string>()
  for (const sub of toolSubmissions) {
    const key = sub.content.toLowerCase().trim()
    if (!tools.has(key)) tools.set(key, sub.content)
  }
  const uniqueTools = [...tools.values()]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || !selectedTool) return
    onSubmit(input.trim(), selectedTool)
    setInput("")
  }

  // Group by tool
  const byTool = new Map<string, SubmissionData[]>()
  for (const sub of submissions) {
    const tool = sub.toolRef || "General"
    if (!byTool.has(tool)) byTool.set(tool, [])
    byTool.get(tool)!.push(sub)
  }

  return (
    <div className="space-y-6 px-4 pb-4">
      <div className="text-center space-y-1">
        <h2 className="font-display text-xl font-bold text-white">How do you use AI?</h2>
        <p className="text-sm text-[#6B7A99]">Pick a tool and describe your use case</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex gap-2 flex-wrap">
          {uniqueTools.map((tool) => (
            <Button
              key={tool}
              type="button"
              variant={selectedTool === tool ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedTool(tool)}
              className={selectedTool === tool ? "bg-[#00E5CC] text-[#060B18]" : "border-white/[0.06] text-[#E8E8E8] hover:bg-white/5"}
            >
              {tool}
            </Button>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Describe how you use it..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="h-12 text-base bg-[#141E35] border-white/[0.06] text-white placeholder:text-[#6B7A99]"
          />
          <Button
            type="submit"
            disabled={!input.trim() || !selectedTool}
            className="h-12 px-6 bg-[#00E5CC] text-[#060B18] hover:bg-[#00E5CC]/90 font-semibold"
          >
            Share
          </Button>
        </div>
      </form>

      <div className="space-y-6">
        {[...byTool.entries()].map(([tool, subs]) => (
          <div key={tool}>
            <h3 className="text-[#00E5CC] font-semibold text-sm mb-2">{tool}</h3>
            <div className="space-y-2">
              {subs
                .sort((a, b) => b.voteCount - a.voteCount)
                .map((sub) => (
                  <div
                    key={sub.submissionId}
                    className="flex items-start justify-between bg-[#0D1425] border border-white/[0.06] rounded-xl p-4"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white">{sub.content}</p>
                      <p className="text-xs text-[#6B7A99] mt-1">- {sub.participantName}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onVote(sub.submissionId)}
                      className="ml-2 shrink-0 text-[#00E5CC] hover:bg-[#00E5CC]/10"
                    >
                      <span className="mr-1">&#x25B2;</span>
                      {sub.voteCount}
                    </Button>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>

      {submissions.length === 0 && (
        <p className="text-center text-[#6B7A99] py-8">
          Share how you use AI in your work!
        </p>
      )}
    </div>
  )
}

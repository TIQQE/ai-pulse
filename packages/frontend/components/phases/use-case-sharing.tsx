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
        <h2 className="text-xl font-bold">How do you use AI?</h2>
        <p className="text-sm text-muted-foreground">Pick a tool and describe your use case</p>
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
              className={selectedTool === tool ? "bg-violet-600 text-white" : ""}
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
            className="h-12 text-base"
          />
          <Button
            type="submit"
            disabled={!input.trim() || !selectedTool}
            className="h-12 px-6 bg-gradient-to-r from-violet-600 to-cyan-600 text-white"
          >
            Share
          </Button>
        </div>
      </form>

      <div className="space-y-6">
        {[...byTool.entries()].map(([tool, subs]) => (
          <div key={tool}>
            <h3 className="font-semibold text-sm text-violet-600 dark:text-violet-400 mb-2">{tool}</h3>
            <div className="space-y-2">
              {subs
                .sort((a, b) => b.voteCount - a.voteCount)
                .map((sub) => (
                  <div
                    key={sub.submissionId}
                    className="flex items-start justify-between bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border animate-in fade-in duration-300"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{sub.content}</p>
                      <p className="text-xs text-muted-foreground mt-1">- {sub.participantName}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onVote(sub.submissionId)}
                      className="ml-2 shrink-0"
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
        <p className="text-center text-muted-foreground py-8">
          Share how you use AI in your work!
        </p>
      )}
    </div>
  )
}

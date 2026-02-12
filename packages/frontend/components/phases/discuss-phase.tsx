"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { PhaseDefinition, SubmissionData } from "@/lib/types"

interface DiscussPhaseProps {
  phaseDef: PhaseDefinition
  submissions: SubmissionData[]
  linkedSubmissions: SubmissionData[]
  onSubmit: (content: string, toolRef?: string) => void
  onVote: (targetId: string) => void
}

export function DiscussPhase({ phaseDef, submissions, linkedSubmissions, onSubmit, onVote }: DiscussPhaseProps) {
  const [input, setInput] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")

  // Get unique categories from linked submissions
  const categories = new Map<string, string>()
  for (const sub of linkedSubmissions) {
    const key = sub.content.toLowerCase().trim()
    if (!categories.has(key)) categories.set(key, sub.content)
  }
  const uniqueCategories = [...categories.values()]

  const hasLinkedPhase = !!phaseDef.linkedPhaseId && uniqueCategories.length > 0

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    if (hasLinkedPhase && !selectedCategory) return
    onSubmit(input.trim(), hasLinkedPhase ? selectedCategory : undefined)
    setInput("")
  }

  // Group submissions by toolRef / category
  const byCategory = new Map<string, SubmissionData[]>()
  for (const sub of submissions) {
    const cat = sub.toolRef || "General"
    if (!byCategory.has(cat)) byCategory.set(cat, [])
    byCategory.get(cat)!.push(sub)
  }

  return (
    <div className="space-y-6 px-4 pb-4">
      <div className="text-center space-y-1">
        <h2 className="font-display text-xl font-bold text-white">{phaseDef.title}</h2>
        <p className="text-sm text-[#6B7A99]">{phaseDef.prompt}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {hasLinkedPhase && (
          <div className="flex gap-2 flex-wrap">
            {uniqueCategories.map((cat) => (
              <Button
                key={cat}
                type="button"
                variant={selectedCategory === cat ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(cat)}
                className={selectedCategory === cat ? "text-[#060B18]" : "border-white/[0.06] text-[#E8E8E8] hover:bg-white/5"}
                style={selectedCategory === cat ? { backgroundColor: phaseDef.accentColor } : undefined}
              >
                {cat}
              </Button>
            ))}
          </div>
        )}
        <div className="flex gap-2">
          <Input
            placeholder={phaseDef.placeholder || "Share your thoughts..."}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="h-12 text-base bg-[#141E35] border-white/[0.06] text-white placeholder:text-[#6B7A99]"
          />
          <Button
            type="submit"
            disabled={!input.trim() || (hasLinkedPhase && !selectedCategory)}
            className="h-12 px-6 font-semibold"
            style={{
              backgroundColor: phaseDef.accentColor,
              color: "#060B18",
            }}
          >
            Share
          </Button>
        </div>
      </form>

      <div className="space-y-6">
        {[...byCategory.entries()].map(([cat, subs]) => (
          <div key={cat}>
            <h3
              className="font-semibold text-sm mb-2"
              style={{ color: phaseDef.accentColor }}
            >
              {cat}
            </h3>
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
                      className="ml-2 shrink-0"
                      style={{ color: phaseDef.accentColor }}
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
          Be the first to share!
        </p>
      )}
    </div>
  )
}

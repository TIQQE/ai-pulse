"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { PhaseDefinition, SubmissionData, RatingData } from "@/lib/types"

interface RatePhaseProps {
  phaseDef: PhaseDefinition
  submissions: SubmissionData[]
  ratings: RatingData[]
  onRate: (statementId: string, rating: number) => void
  onSubmit: (content: string, submissionType: string) => void
  onReact: (targetId: string, reaction: string) => void
}

export function RatePhase({ phaseDef, submissions, ratings, onRate, onSubmit, onReact }: RatePhaseProps) {
  const [myRatings, setMyRatings] = useState<Record<string, number>>({})
  const [storyInput, setStoryInput] = useState("")
  const storyCategories = phaseDef.storyCategories || []
  const [selectedCategory, setSelectedCategory] = useState(storyCategories[0]?.id || "")
  const statements = phaseDef.statements || []

  const handleRate = (statementId: string, rating: number) => {
    onRate(statementId, rating)
    setMyRatings((prev) => ({ ...prev, [statementId]: rating }))
  }

  const handleStorySubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!storyInput.trim() || !selectedCategory) return
    onSubmit(storyInput.trim(), selectedCategory)
    setStoryInput("")
  }

  // Group submissions by story category
  const submissionsByCategory = new Map<string, SubmissionData[]>()
  for (const cat of storyCategories) {
    submissionsByCategory.set(cat.id, submissions.filter((s) => s.submissionType === cat.id))
  }

  return (
    <div className="space-y-8 px-4 pb-4">
      <div className="text-center space-y-1">
        <h2 className="font-display text-xl font-bold text-white">{phaseDef.title}</h2>
        <p className="text-sm text-[#6B7A99]">{phaseDef.prompt}</p>
      </div>

      {/* Rating section */}
      {statements.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-semibold text-sm" style={{ color: phaseDef.accentColor }}>
            Rate Your Experience
          </h3>
          {statements.map((stmt) => {
            const ratingData = ratings.find((r) => r.statementId === stmt.id)
            const myRating = myRatings[stmt.id]

            return (
              <div key={stmt.id} className="bg-[#0D1425] border border-white/[0.06] rounded-xl p-4 space-y-2">
                <p className="text-sm font-medium text-white">{stmt.text}</p>
                <div className="flex items-center justify-between">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        onClick={() => handleRate(stmt.id, n)}
                        className="w-10 h-10 rounded-lg text-sm font-bold transition-all"
                        style={
                          myRating === n
                            ? {
                                backgroundColor: phaseDef.accentColor,
                                color: "#060B18",
                                transform: "scale(1.1)",
                              }
                            : {
                                backgroundColor: "#141E35",
                                color: "#fff",
                              }
                        }
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  {ratingData && (
                    <span className="text-sm text-[#6B7A99]">
                      avg:{" "}
                      <span className="font-bold" style={{ color: phaseDef.accentColor }}>
                        {ratingData.averageRating}
                      </span>
                      <span className="text-xs ml-1">({ratingData.totalRatings})</span>
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Stories section */}
      {storyCategories.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-semibold text-sm" style={{ color: phaseDef.accentColor }}>
            Share Your Stories
          </h3>
          <div className="flex gap-2">
            {storyCategories.map((cat) => (
              <Button
                key={cat.id}
                variant={selectedCategory === cat.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(cat.id)}
                className={selectedCategory === cat.id ? "text-white" : "border-white/[0.06] text-[#E8E8E8] hover:bg-white/5"}
                style={selectedCategory === cat.id ? { backgroundColor: cat.color } : undefined}
              >
                {cat.label}
              </Button>
            ))}
          </div>
          <form onSubmit={handleStorySubmit} className="flex gap-2">
            <Input
              placeholder={`Share a ${storyCategories.find(c => c.id === selectedCategory)?.label.toLowerCase() || "story"}...`}
              value={storyInput}
              onChange={(e) => setStoryInput(e.target.value)}
              className="h-12 text-base bg-[#141E35] border-white/[0.06] text-white placeholder:text-[#6B7A99]"
            />
            <Button
              type="submit"
              disabled={!storyInput.trim()}
              className="h-12 px-6"
              style={{
                backgroundColor: phaseDef.accentColor,
                color: "#060B18",
              }}
            >
              Share
            </Button>
          </form>

          {storyCategories.map((cat) => {
            const catSubs = submissionsByCategory.get(cat.id) || []
            if (catSubs.length === 0) return null
            return (
              <div key={cat.id}>
                <h4
                  className="text-xs font-semibold mb-2 uppercase"
                  style={{ color: cat.color }}
                >
                  {cat.label}s
                </h4>
                <div className="space-y-2">
                  {catSubs.map((sub) => (
                    <div
                      key={sub.submissionId}
                      className="rounded-xl p-4"
                      style={{
                        backgroundColor: `${cat.color}1A`,
                        border: `1px solid ${cat.color}33`,
                      }}
                    >
                      <p className="text-sm text-white">{sub.content}</p>
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-xs text-[#6B7A99]">- {sub.participantName}</p>
                        <div className="flex gap-1">
                          {["fire", "heart", "100"].map((r) => (
                            <button
                              key={r}
                              onClick={() => onReact(sub.submissionId, r)}
                              className="text-sm hover:scale-125 transition-transform px-1"
                            >
                              {r === "fire" ? "\uD83D\uDD25" : r === "heart" ? "\u2764\uFE0F" : "\uD83D\uDCAF"}
                              {sub.reactions?.[r] ? <span className="text-xs ml-0.5">{sub.reactions[r]}</span> : null}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

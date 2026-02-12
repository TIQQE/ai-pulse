"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { RATING_STATEMENTS } from "@/lib/types"
import type { SubmissionData, RatingData } from "@/lib/types"

interface ExperienceRatingProps {
  submissions: SubmissionData[]
  ratings: RatingData[]
  onRate: (statementId: string, rating: number) => void
  onSubmit: (content: string, submissionType: string) => void
  onReact: (targetId: string, reaction: string) => void
}

export function ExperienceRating({ submissions, ratings, onRate, onSubmit, onReact }: ExperienceRatingProps) {
  const [myRatings, setMyRatings] = useState<Record<string, number>>({})
  const [storyInput, setStoryInput] = useState("")
  const [storyType, setStoryType] = useState<"win" | "challenge">("win")

  const handleRate = (statementId: string, rating: number) => {
    onRate(statementId, rating)
    setMyRatings((prev) => ({ ...prev, [statementId]: rating }))
  }

  const handleStorySubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!storyInput.trim()) return
    onSubmit(storyInput.trim(), storyType)
    setStoryInput("")
  }

  const wins = submissions.filter((s) => s.submissionType === "win")
  const challenges = submissions.filter((s) => s.submissionType === "challenge")

  return (
    <div className="space-y-8 px-4 pb-4">
      <div className="text-center space-y-1">
        <h2 className="font-display text-xl font-bold text-white">Your AI Experience</h2>
        <p className="text-sm text-[#6B7A99]">Rate these statements, then share your stories</p>
      </div>

      {/* Rating section */}
      <div className="space-y-4">
        <h3 className="text-[#FFB800] font-semibold text-sm">Rate Your Experience</h3>
        {RATING_STATEMENTS.map((stmt) => {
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
                      className={`w-10 h-10 rounded-lg text-sm font-bold transition-all ${
                        myRating === n
                          ? "bg-[#FFB800] text-[#060B18] scale-110"
                          : "bg-[#141E35] text-white hover:bg-[#FFB800]/20 hover:scale-110 active:scale-95"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                {ratingData && (
                  <span className="text-sm text-[#6B7A99]">
                    avg: <span className="font-bold text-[#FFB800]">{ratingData.averageRating}</span>
                    <span className="text-xs ml-1">({ratingData.totalRatings})</span>
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Stories section */}
      <div className="space-y-4">
        <h3 className="text-[#FFB800] font-semibold text-sm">Share Your Stories</h3>
        <div className="flex gap-2">
          <Button
            variant={storyType === "win" ? "default" : "outline"}
            size="sm"
            onClick={() => setStoryType("win")}
            className={storyType === "win" ? "bg-emerald-600 text-white" : "border-white/[0.06] text-[#E8E8E8] hover:bg-white/5"}
          >
            Win
          </Button>
          <Button
            variant={storyType === "challenge" ? "default" : "outline"}
            size="sm"
            onClick={() => setStoryType("challenge")}
            className={storyType === "challenge" ? "bg-orange-600 text-white" : "border-white/[0.06] text-[#E8E8E8] hover:bg-white/5"}
          >
            Challenge
          </Button>
        </div>
        <form onSubmit={handleStorySubmit} className="flex gap-2">
          <Input
            placeholder={storyType === "win" ? "My biggest AI win..." : "My biggest AI challenge..."}
            value={storyInput}
            onChange={(e) => setStoryInput(e.target.value)}
            className="h-12 text-base bg-[#141E35] border-white/[0.06] text-white placeholder:text-[#6B7A99]"
          />
          <Button
            type="submit"
            disabled={!storyInput.trim()}
            className="h-12 px-6 bg-[#FFB800] text-[#060B18] hover:bg-[#FFB800]/90"
          >
            Share
          </Button>
        </form>

        {wins.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-emerald-500 mb-2 uppercase">Wins</h4>
            <div className="space-y-2">
              {wins.map((sub) => (
                <div key={sub.submissionId} className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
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
        )}

        {challenges.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-orange-500 mb-2 uppercase">Challenges</h4>
            <div className="space-y-2">
              {challenges.map((sub) => (
                <div key={sub.submissionId} className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4">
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
        )}
      </div>
    </div>
  )
}

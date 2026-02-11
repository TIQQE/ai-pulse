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
  const [ratedStatements, setRatedStatements] = useState<Set<string>>(new Set())
  const [storyInput, setStoryInput] = useState("")
  const [storyType, setStoryType] = useState<"win" | "challenge">("win")

  const handleRate = (statementId: string, rating: number) => {
    onRate(statementId, rating)
    setRatedStatements((prev) => new Set([...prev, statementId]))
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
        <h2 className="text-xl font-bold">Your AI Experience</h2>
        <p className="text-sm text-muted-foreground">Rate these statements, then share your stories</p>
      </div>

      {/* Rating section */}
      <div className="space-y-4">
        <h3 className="font-semibold text-sm text-violet-600">Rate Your Experience</h3>
        {RATING_STATEMENTS.map((stmt) => {
          const ratingData = ratings.find((r) => r.statementId === stmt.id)
          const rated = ratedStatements.has(stmt.id)

          return (
            <div key={stmt.id} className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border space-y-2">
              <p className="text-sm font-medium">{stmt.text}</p>
              <div className="flex items-center justify-between">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      onClick={() => handleRate(stmt.id, n)}
                      disabled={rated}
                      className={`w-10 h-10 rounded-lg text-sm font-bold transition-all ${
                        rated
                          ? "bg-gray-100 dark:bg-gray-700 cursor-default"
                          : "bg-gray-100 dark:bg-gray-700 hover:bg-violet-100 dark:hover:bg-violet-900 hover:scale-110 active:scale-95"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                {ratingData && (
                  <span className="text-sm text-muted-foreground">
                    avg: <span className="font-bold text-violet-600">{ratingData.averageRating}</span>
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
        <h3 className="font-semibold text-sm text-violet-600">Share Your Stories</h3>
        <div className="flex gap-2">
          <Button
            variant={storyType === "win" ? "default" : "outline"}
            size="sm"
            onClick={() => setStoryType("win")}
            className={storyType === "win" ? "bg-green-600 text-white" : ""}
          >
            Win
          </Button>
          <Button
            variant={storyType === "challenge" ? "default" : "outline"}
            size="sm"
            onClick={() => setStoryType("challenge")}
            className={storyType === "challenge" ? "bg-orange-600 text-white" : ""}
          >
            Challenge
          </Button>
        </div>
        <form onSubmit={handleStorySubmit} className="flex gap-2">
          <Input
            placeholder={storyType === "win" ? "My biggest AI win..." : "My biggest AI challenge..."}
            value={storyInput}
            onChange={(e) => setStoryInput(e.target.value)}
            className="h-12 text-base"
          />
          <Button
            type="submit"
            disabled={!storyInput.trim()}
            className="h-12 px-6 bg-gradient-to-r from-violet-600 to-cyan-600 text-white"
          >
            Share
          </Button>
        </form>

        {wins.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-green-600 mb-2 uppercase">Wins</h4>
            <div className="space-y-2">
              {wins.map((sub) => (
                <div key={sub.submissionId} className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
                  <p className="text-sm">{sub.content}</p>
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-xs text-muted-foreground">- {sub.participantName}</p>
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
            <h4 className="text-xs font-semibold text-orange-600 mb-2 uppercase">Challenges</h4>
            <div className="space-y-2">
              {challenges.map((sub) => (
                <div key={sub.submissionId} className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl p-4">
                  <p className="text-sm">{sub.content}</p>
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-xs text-muted-foreground">- {sub.participantName}</p>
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

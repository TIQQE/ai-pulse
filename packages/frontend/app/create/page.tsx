"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sparkles, Plus, Trash2, ChevronUp, ChevronDown } from "lucide-react"
import type { PhaseDefinition } from "@/lib/types"
import { DEFAULT_PHASES } from "@/lib/types"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"

const PHASE_TYPE_LABELS: Record<string, string> = {
  brainstorm: "Brainstorm",
  discuss: "Discuss",
  rate: "Rate & Share",
}

const ACCENT_COLORS = [
  "#BFFF00", "#00E5CC", "#FFB800", "#FF4F6F", "#00B4FF", "#A855F7",
  "#F43F5E", "#10B981", "#F59E0B", "#6366F1",
]

export default function CreatePage() {
  const router = useRouter()
  const [step, setStep] = useState<"describe" | "edit">("describe")
  const [sessionName, setSessionName] = useState("")
  const [facilitatorName, setFacilitatorName] = useState("")
  const [description, setDescription] = useState("")
  const [phases, setPhases] = useState<PhaseDefinition[]>([])
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState("")

  const handleGenerate = async () => {
    if (!description.trim()) return
    setLoading(true)
    setError("")

    try {
      const res = await fetch(`${API_URL}/ai/generate-phases`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: description.trim() }),
      })

      if (!res.ok) {
        // Fallback to defaults if AI endpoint fails
        setPhases([...DEFAULT_PHASES])
        setStep("edit")
        setLoading(false)
        return
      }

      const data = await res.json()
      setPhases(data.phases || DEFAULT_PHASES)
      setStep("edit")
    } catch {
      // Fallback to defaults
      setPhases([...DEFAULT_PHASES])
      setStep("edit")
    }
    setLoading(false)
  }

  const handleUseDefaults = () => {
    setPhases([...DEFAULT_PHASES])
    setStep("edit")
  }

  const handleCreate = async () => {
    if (!sessionName || !facilitatorName || phases.length === 0) return
    setCreating(true)
    setError("")

    try {
      const res = await fetch(`${API_URL}/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: sessionName,
          facilitatorName,
          phases,
        }),
      })

      if (!res.ok) {
        setError("Failed to create session")
        setCreating(false)
        return
      }

      const data = await res.json()
      sessionStorage.setItem("ai-pulse-name", facilitatorName)
      sessionStorage.setItem("ai-pulse-code", data.sessionCode)
      sessionStorage.setItem("ai-pulse-facilitator-token", data.facilitatorToken)
      router.push(`/session/${data.sessionCode}/facilitate`)
    } catch {
      setError("Could not connect. Please try again.")
      setCreating(false)
    }
  }

  const updatePhase = (index: number, updates: Partial<PhaseDefinition>) => {
    setPhases(prev => prev.map((p, i) => i === index ? { ...p, ...updates } : p))
  }

  const removePhase = (index: number) => {
    setPhases(prev => prev.filter((_, i) => i !== index))
  }

  const movePhase = (index: number, direction: "up" | "down") => {
    const newIndex = direction === "up" ? index - 1 : index + 1
    if (newIndex < 0 || newIndex >= phases.length) return
    setPhases(prev => {
      const next = [...prev]
      ;[next[index], next[newIndex]] = [next[newIndex], next[index]]
      return next
    })
  }

  const addPhase = () => {
    const usedColors = phases.map(p => p.accentColor)
    const nextColor = ACCENT_COLORS.find(c => !usedColors.includes(c)) || ACCENT_COLORS[phases.length % ACCENT_COLORS.length]
    setPhases(prev => [...prev, {
      id: `phase-${Date.now()}`,
      title: "New Phase",
      shortLabel: "New",
      type: "brainstorm" as const,
      prompt: "What would you like to share?",
      icon: "Lightbulb",
      accentColor: nextColor,
      voteStyle: "upvote",
      placeholder: "Type your answer...",
    }])
  }

  // Add a statement to a rate phase
  const addStatement = (phaseIndex: number) => {
    updatePhase(phaseIndex, {
      statements: [...(phases[phaseIndex].statements || []), { id: `stmt-${Date.now()}`, text: "" }]
    })
  }

  const updateStatement = (phaseIndex: number, stmtIndex: number, text: string) => {
    const stmts = [...(phases[phaseIndex].statements || [])]
    stmts[stmtIndex] = { ...stmts[stmtIndex], text }
    updatePhase(phaseIndex, { statements: stmts })
  }

  const removeStatement = (phaseIndex: number, stmtIndex: number) => {
    const stmts = (phases[phaseIndex].statements || []).filter((_, i) => i !== stmtIndex)
    updatePhase(phaseIndex, { statements: stmts })
  }

  return (
    <div className="min-h-screen bg-[#060B18] p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="space-y-4 text-center py-8">
          <div className="mx-auto w-16 h-16 bg-[#BFFF00]/10 rounded-2xl flex items-center justify-center">
            <svg className="w-10 h-10 text-[#BFFF00]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
          <h1 className="text-3xl font-display font-bold text-white">
            {step === "describe" ? "Create Session" : "Design Your Phases"}
          </h1>
          <p className="text-base text-[#6B7A99]">
            {step === "describe"
              ? "Describe your workshop and let AI design the phases"
              : `${phases.length} phases configured`}
          </p>
        </div>

        {step === "describe" && (
          <div className="space-y-6 pb-8">
            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="session-name" className="text-sm font-medium text-[#6B7A99]">
                  Session Name
                </label>
                <Input
                  id="session-name"
                  type="text"
                  placeholder="Team AI Workshop"
                  value={sessionName}
                  onChange={(e) => setSessionName(e.target.value)}
                  className="h-12 bg-[#141E35] border-white/[0.06] text-white placeholder:text-[#6B7A99]"
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="facilitator-name" className="text-sm font-medium text-[#6B7A99]">
                  Your Name
                </label>
                <Input
                  id="facilitator-name"
                  type="text"
                  placeholder="Enter your name"
                  value={facilitatorName}
                  onChange={(e) => setFacilitatorName(e.target.value)}
                  className="h-12 bg-[#141E35] border-white/[0.06] text-white placeholder:text-[#6B7A99]"
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="description" className="text-sm font-medium text-[#6B7A99]">
                  Describe Your Workshop
                </label>
                <textarea
                  id="description"
                  placeholder="e.g. We want to explore how our team uses AI tools, what works well, what doesn't, and brainstorm ideas for better AI integration..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full rounded-lg bg-[#141E35] border border-white/[0.06] text-white placeholder:text-[#6B7A99] p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#BFFF00]/50"
                />
              </div>
            </div>

            {error && (
              <div className="bg-[#FF4F6F]/10 border border-[#FF4F6F]/30 rounded-lg p-3">
                <p className="text-sm text-[#FF4F6F]">{error}</p>
              </div>
            )}

            <Button
              onClick={handleGenerate}
              disabled={loading || !sessionName || !facilitatorName || !description.trim()}
              className="w-full h-12 text-lg font-semibold bg-[#BFFF00] text-[#060B18] hover:bg-[#BFFF00]/90"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-[#060B18]/30 border-t-[#060B18] rounded-full animate-spin" />
                  Generating...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Generate Phases with AI
                </span>
              )}
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-[#6B7A99]/30" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#060B18] px-2 text-[#6B7A99]">or</span>
              </div>
            </div>

            <Button
              variant="outline"
              onClick={handleUseDefaults}
              disabled={!sessionName || !facilitatorName}
              className="w-full h-11 border-white/[0.06] text-[#E8E8E8] hover:bg-white/5"
            >
              Use Default AI Workshop Template
            </Button>

            <Button
              variant="ghost"
              className="w-full text-[#6B7A99] hover:text-white hover:bg-white/5"
              onClick={() => router.push("/")}
            >
              Back to Join
            </Button>
          </div>
        )}

        {step === "edit" && (
          <div className="space-y-4 pb-8">
            {/* Phase cards */}
            {phases.map((phase, index) => (
              <div
                key={phase.id}
                className="bg-[#0D1425] border border-white/[0.06] rounded-xl p-4 space-y-3"
                style={{ borderLeftColor: phase.accentColor, borderLeftWidth: 3 }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-xs font-mono font-bold px-2 py-0.5 rounded"
                      style={{ backgroundColor: `${phase.accentColor}22`, color: phase.accentColor }}
                    >
                      {index + 1}
                    </span>
                    <span
                      className="text-xs font-medium px-2 py-0.5 rounded"
                      style={{ backgroundColor: `${phase.accentColor}15`, color: phase.accentColor }}
                    >
                      {PHASE_TYPE_LABELS[phase.type] || phase.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => movePhase(index, "up")}
                      disabled={index === 0}
                      className="p-1 text-[#6B7A99] hover:text-white disabled:opacity-30 transition-colors"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => movePhase(index, "down")}
                      disabled={index === phases.length - 1}
                      className="p-1 text-[#6B7A99] hover:text-white disabled:opacity-30 transition-colors"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removePhase(index)}
                      className="p-1 text-[#6B7A99] hover:text-[#FF4F6F] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#6B7A99] uppercase">Title</label>
                    <Input
                      value={phase.title}
                      onChange={(e) => updatePhase(index, { title: e.target.value })}
                      className="h-9 text-sm bg-[#141E35] border-white/[0.06] text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#6B7A99] uppercase">Tab Label</label>
                    <Input
                      value={phase.shortLabel}
                      onChange={(e) => updatePhase(index, { shortLabel: e.target.value })}
                      className="h-9 text-sm bg-[#141E35] border-white/[0.06] text-white"
                      maxLength={12}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-[#6B7A99] uppercase">Prompt</label>
                  <Input
                    value={phase.prompt}
                    onChange={(e) => updatePhase(index, { prompt: e.target.value })}
                    className="h-9 text-sm bg-[#141E35] border-white/[0.06] text-white"
                  />
                </div>

                <div className="flex gap-2">
                  <div className="space-y-1 flex-1">
                    <label className="text-[10px] text-[#6B7A99] uppercase">Type</label>
                    <select
                      value={phase.type}
                      onChange={(e) => {
                        const newType = e.target.value as PhaseDefinition["type"]
                        const updates: Partial<PhaseDefinition> = { type: newType }
                        if (newType === "rate" && !phase.statements) {
                          updates.statements = [{ id: `stmt-${Date.now()}`, text: "Enter a statement to rate" }]
                          updates.storyCategories = [
                            { id: "positive", label: "Positive", color: "#10b981" },
                            { id: "negative", label: "Negative", color: "#f97316" },
                          ]
                        }
                        if (newType === "brainstorm" && !phase.voteStyle) {
                          updates.voteStyle = "upvote"
                        }
                        updatePhase(index, updates)
                      }}
                      className="w-full h-9 rounded-lg bg-[#141E35] border border-white/[0.06] text-white text-sm px-2 focus:outline-none focus:ring-2 focus:ring-[#BFFF00]/50"
                    >
                      <option value="brainstorm">Brainstorm</option>
                      <option value="discuss">Discuss</option>
                      <option value="rate">Rate & Share</option>
                    </select>
                  </div>
                  {phase.type === "brainstorm" && (
                    <div className="space-y-1 flex-1">
                      <label className="text-[10px] text-[#6B7A99] uppercase">Vote Style</label>
                      <select
                        value={phase.voteStyle || "upvote"}
                        onChange={(e) => updatePhase(index, { voteStyle: e.target.value as "plusone" | "upvote" | "star" })}
                        className="w-full h-9 rounded-lg bg-[#141E35] border border-white/[0.06] text-white text-sm px-2 focus:outline-none focus:ring-2 focus:ring-[#BFFF00]/50"
                      >
                        <option value="plusone">+1 (count)</option>
                        <option value="upvote">Upvote</option>
                        <option value="star">Star</option>
                      </select>
                    </div>
                  )}
                </div>

                {/* Rate phase: editable statements */}
                {phase.type === "rate" && (
                  <div className="space-y-2">
                    <label className="text-[10px] text-[#6B7A99] uppercase">Statements to Rate (1-5)</label>
                    {(phase.statements || []).map((stmt, si) => (
                      <div key={stmt.id} className="flex gap-1">
                        <Input
                          value={stmt.text}
                          onChange={(e) => updateStatement(index, si, e.target.value)}
                          placeholder="Statement to rate..."
                          className="h-8 text-xs bg-[#141E35] border-white/[0.06] text-white"
                        />
                        <button
                          type="button"
                          onClick={() => removeStatement(index, si)}
                          className="p-1 text-[#6B7A99] hover:text-[#FF4F6F] shrink-0"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addStatement(index)}
                      className="text-xs text-[#6B7A99] hover:text-white transition-colors"
                    >
                      + Add statement
                    </button>
                  </div>
                )}
              </div>
            ))}

            {/* Add phase button */}
            <button
              type="button"
              onClick={addPhase}
              className="w-full h-12 rounded-xl border-2 border-dashed border-white/[0.08] text-[#6B7A99] hover:border-[#BFFF00]/30 hover:text-[#BFFF00] transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Phase
            </button>

            {error && (
              <div className="bg-[#FF4F6F]/10 border border-[#FF4F6F]/30 rounded-lg p-3">
                <p className="text-sm text-[#FF4F6F]">{error}</p>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => setStep("describe")}
                className="flex-1 h-12 border-white/[0.06] text-[#E8E8E8] hover:bg-white/5"
              >
                Back
              </Button>
              <Button
                onClick={handleCreate}
                disabled={creating || phases.length === 0}
                className="flex-1 h-12 text-lg font-semibold bg-[#BFFF00] text-[#060B18] hover:bg-[#BFFF00]/90"
              >
                {creating ? "Creating..." : "Create Session"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

"use client"

import { useState, useCallback } from "react"
import { SendHorizontal } from "lucide-react"

interface FloatingComposerProps {
  placeholder: string
  accentColor: string
  onSubmit: (content: string) => void
  disabled?: boolean
  typingCount?: number
}

export function FloatingComposer({
  placeholder,
  accentColor,
  onSubmit,
  disabled = false,
  typingCount = 0,
}: FloatingComposerProps) {
  const [input, setInput] = useState("")

  const handleSubmit = useCallback(() => {
    const trimmed = input.trim()
    if (!trimmed || disabled) return
    onSubmit(trimmed)
    setInput("")
  }, [input, disabled, onSubmit])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault()
        handleSubmit()
      }
    },
    [handleSubmit],
  )

  return (
    <div className="fixed left-0 right-0 z-40" style={{ bottom: 68 }}>
      <div className="max-w-lg mx-auto px-4">
        {/* Typing indicator */}
        {typingCount > 0 && (
          <div className="mb-1.5 px-3">
            <span className="text-xs text-slate-400">
              {typingCount} {typingCount === 1 ? "person" : "people"} typing
              <span className="inline-flex ml-0.5">
                <span className="animate-bounce [animation-delay:0ms]">.</span>
                <span className="animate-bounce [animation-delay:150ms]">
                  .
                </span>
                <span className="animate-bounce [animation-delay:300ms]">
                  .
                </span>
              </span>
            </span>
          </div>
        )}

        {/* Input row */}
        <div className="flex items-center gap-2 bg-[#0D1425]/90 backdrop-blur-md border border-white/[0.06] rounded-xl px-3 py-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 outline-none disabled:opacity-50"
          />
          <button
            type="button"
            onClick={handleSubmit}
            disabled={disabled || !input.trim()}
            className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-opacity disabled:opacity-30"
            style={{ backgroundColor: accentColor }}
          >
            <SendHorizontal className="w-4 h-4 text-[#060B18]" />
          </button>
        </div>
      </div>
    </div>
  )
}

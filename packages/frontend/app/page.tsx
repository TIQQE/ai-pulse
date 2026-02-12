"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"

function JoinForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [code, setCode] = useState("")
  const [name, setName] = useState("")

  // Pre-fill code from ?code= query param (QR code scans)
  useEffect(() => {
    const codeParam = searchParams.get("code")
    if (codeParam) setCode(codeParam.toLowerCase())
  }, [searchParams])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code || !name) return
    setLoading(true)
    setError("")

    try {
      const res = await fetch(`${API_URL}/sessions/${code}`)
      if (!res.ok) {
        setError("Session not found. Check the code and try again.")
        setLoading(false)
        return
      }
      // Store name in sessionStorage
      sessionStorage.setItem("ai-pulse-name", name)
      sessionStorage.setItem("ai-pulse-code", code)
      router.push(`/session/${code}`)
    } catch {
      setError("Could not connect. Please try again.")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#060B18] p-4">
      <div className="w-full max-w-md">
        <div className="space-y-4 text-center pb-8">
          <div className="mx-auto w-16 h-16 bg-[#BFFF00]/10 rounded-2xl flex items-center justify-center">
            <svg className="w-10 h-10 text-[#BFFF00]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-display font-bold text-[#BFFF00]">
              AI Pulse
            </h1>
            <p className="text-base text-[#6B7A99]">
              Share your AI experience. Earn points. Build together.
            </p>
          </div>
        </div>

        <div className="space-y-6 pb-8">
          <form onSubmit={handleJoin} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="code" className="text-sm font-medium text-[#6B7A99]">
                Session Code
              </label>
              <Input
                id="code"
                type="text"
                placeholder="swift-fox"
                value={code}
                onChange={(e) => setCode(e.target.value.toLowerCase())}
                className="h-14 text-center text-2xl font-mono tracking-[0.15em] bg-[#141E35] border-white/[0.06] text-white placeholder:text-[#6B7A99]"
                required
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium text-[#6B7A99]">
                Your Name
              </label>
              <Input
                id="name"
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-12 bg-[#141E35] border-white/[0.06] text-white placeholder:text-[#6B7A99]"
                required
              />
            </div>

            {error && (
              <div className="bg-[#FF4F6F]/10 border border-[#FF4F6F]/30 rounded-lg p-3">
                <p className="text-sm text-[#FF4F6F]">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading || !code.trim() || !name}
              className="w-full h-12 text-lg font-semibold bg-[#BFFF00] text-[#060B18] hover:bg-[#BFFF00]/90"
            >
              {loading ? "Joining..." : "Join Session"}
            </Button>
          </form>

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
            className="w-full h-11 border-white/[0.06] text-[#E8E8E8] hover:bg-white/5"
            onClick={() => router.push("/create")}
          >
            Create New Session
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function JoinPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#060B18]">
        <div className="text-[#6B7A99]">Loading...</div>
      </div>
    }>
      <JoinForm />
    </Suspense>
  )
}

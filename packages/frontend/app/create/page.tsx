"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"

export default function CreatePage() {
  const router = useRouter()
  const [sessionName, setSessionName] = useState("")
  const [facilitatorName, setFacilitatorName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!sessionName || !facilitatorName) return
    setLoading(true)
    setError("")

    try {
      const res = await fetch(`${API_URL}/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: sessionName, facilitatorName }),
      })

      if (!res.ok) {
        setError("Failed to create session")
        setLoading(false)
        return
      }

      const data = await res.json()
      sessionStorage.setItem("ai-pulse-name", facilitatorName)
      sessionStorage.setItem("ai-pulse-code", data.sessionCode)
      sessionStorage.setItem("ai-pulse-facilitator-token", data.facilitatorToken)
      router.push(`/session/${data.sessionCode}/facilitate`)
    } catch {
      setError("Could not connect. Please try again.")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4">
      <Card className="w-full max-w-md shadow-2xl border-2 dark:border-gray-700">
        <CardHeader className="space-y-4 text-center pb-8">
          <div className="mx-auto w-20 h-20 bg-gradient-to-br from-violet-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
          <div className="space-y-2">
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-violet-600 to-cyan-600 bg-clip-text text-transparent">
              Create Session
            </CardTitle>
            <CardDescription className="text-base">
              Set up a new AI Pulse session for your team
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pb-8">
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="session-name" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Session Name
              </label>
              <Input
                id="session-name"
                type="text"
                placeholder="TIQQE AI Lunch Talk"
                value={sessionName}
                onChange={(e) => setSessionName(e.target.value)}
                className="h-12"
                required
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="facilitator-name" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Your Name
              </label>
              <Input
                id="facilitator-name"
                type="text"
                placeholder="Enter your name"
                value={facilitatorName}
                onChange={(e) => setFacilitatorName(e.target.value)}
                className="h-12"
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading || !sessionName || !facilitatorName}
              className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-700 hover:to-cyan-700 text-white"
            >
              {loading ? "Creating..." : "Create Session"}
            </Button>
          </form>

          <Button
            variant="ghost"
            className="w-full"
            onClick={() => router.push("/")}
          >
            Back to Join
          </Button>
        </CardContent>
      </Card>

      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-violet-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob" />
        <div className="absolute top-40 right-10 w-72 h-72 bg-cyan-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000" />
      </div>
    </div>
  )
}

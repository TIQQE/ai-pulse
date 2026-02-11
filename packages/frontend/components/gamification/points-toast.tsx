"use client"

import { useEffect, useState } from "react"

interface PointsToastProps {
  points: number | null
  reason: string | null
}

export function PointsToast({ points, reason }: PointsToastProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (points) {
      setVisible(true)
      const timer = setTimeout(() => setVisible(false), 2500)
      return () => clearTimeout(timer)
    }
  }, [points, reason])

  if (!visible || !points) return null

  return (
    <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top-2 fade-in duration-300">
      <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2">
        <span className="text-2xl font-bold">+{points}</span>
        <span className="text-sm font-medium opacity-90">{reason}</span>
      </div>
    </div>
  )
}

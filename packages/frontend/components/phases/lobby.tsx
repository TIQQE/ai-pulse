"use client"

interface LobbyProps {
  sessionName: string
  participantCount: number
  sessionCode: string
}

export function Lobby({ sessionName, participantCount, sessionCode }: LobbyProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8 text-center px-4">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-white">
          {sessionName}
        </h1>
        <p className="text-[#6B7A99]">Waiting for the session to start...</p>
      </div>

      <div className="space-y-4">
        <div className="text-7xl font-display font-bold text-[#BFFF00] tabular-nums">
          {participantCount}
        </div>
        <p className="text-lg text-[#6B7A99]">
          {participantCount === 1 ? "participant" : "participants"} joined
        </p>
      </div>

      <div className="bg-[#0D1425] border border-white/[0.06] rounded-xl px-8 py-4">
        <p className="text-sm text-[#6B7A99] mb-1">Session Code</p>
        <p className="text-4xl font-mono font-bold tracking-[0.15em] text-[#BFFF00]">{sessionCode}</p>
      </div>

      <div className="flex items-center gap-2 text-sm text-[#6B7A99]">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        Connected
      </div>
    </div>
  )
}

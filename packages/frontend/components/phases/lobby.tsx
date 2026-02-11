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
        <h1 className="text-3xl font-bold bg-gradient-to-r from-violet-600 to-cyan-600 bg-clip-text text-transparent">
          {sessionName}
        </h1>
        <p className="text-muted-foreground">Waiting for the session to start...</p>
      </div>

      <div className="space-y-4">
        <div className="text-7xl font-bold text-violet-600 dark:text-violet-400 tabular-nums">
          {participantCount}
        </div>
        <p className="text-lg text-muted-foreground">
          {participantCount === 1 ? "participant" : "participants"} joined
        </p>
      </div>

      <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl px-8 py-4">
        <p className="text-sm text-muted-foreground mb-1">Session Code</p>
        <p className="text-4xl font-mono font-bold tracking-[0.3em] text-violet-600">{sessionCode}</p>
      </div>

      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        Connected
      </div>
    </div>
  )
}

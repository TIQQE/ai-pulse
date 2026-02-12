"use client"

import { useEffect, useState, useCallback, use } from "react"
import { AnimatePresence, motion } from "motion/react"
import { useSession } from "@/hooks/use-session"
import { TopBar } from "@/components/navigation/top-bar"
import { TabBar } from "@/components/navigation/tab-bar"
import { TabContent } from "@/components/navigation/tab-content"
import { SpotlightBanner } from "@/components/navigation/spotlight-banner"
import { PointsToast } from "@/components/gamification/points-toast"
import { AchievementToast } from "@/components/gamification/achievement-toast"
import { ActivityFeed } from "@/components/activity/activity-feed"
import { TimerOverlay } from "@/components/activity/timer-overlay"
import { QuickPoll } from "@/components/activity/quick-poll"
import { getPhaseAccent } from "@/lib/types"
import { getSoundEnabled, setSoundEnabled } from "@/lib/sounds"
import type { SubmissionData } from "@/lib/types"

export default function SessionPage({
  params,
}: { params: Promise<{ code: string }> }) {
  const { code } = use(params)
  const [joined, setJoined] = useState(false)
  const [showActivity, setShowActivity] = useState(false)
  const [soundEnabled, setSoundOn] = useState(true)
  const [dismissedSpotlight, setDismissedSpotlight] = useState<string | null>(
    null
  )
  const session = useSession()

  // Init sound toggle from localStorage after mount
  useEffect(() => {
    setSoundOn(getSoundEnabled())
  }, [])

  // Reset joined state when connection drops
  useEffect(() => {
    if (!session.isConnected) setJoined(false)
  }, [session.isConnected])

  // Auto-join on connect
  useEffect(() => {
    if (!joined && session.isConnected) {
      const name = sessionStorage.getItem("ai-pulse-name")
      if (name) {
        session.join(code, name)
        setJoined(true)
      }
    }
  }, [session.isConnected, joined, code, session.join])

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      setSoundEnabled(!prev)
      return !prev
    })
  }, [])

  // Navigate to spotlight phase
  const handleSpotlightNavigate = useCallback(() => {
    if (session.spotlightPhase) {
      session.setActiveTab(session.spotlightPhase)
      setDismissedSpotlight(session.spotlightPhase)
    }
  }, [session.spotlightPhase, session.setActiveTab])

  // Reset dismissed spotlight when it changes
  useEffect(() => {
    setDismissedSpotlight(null)
  }, [session.spotlightPhase])

  // Flatten all submissions from submissionsByPhase for TabContent
  const allSubmissions: SubmissionData[] = Object.entries(
    session.submissionsByPhase
  ).flatMap(([phase, subs]) =>
    (subs || []).map((s) => ({
      ...s,
      phase: s.phase || phase,
    }))
  )

  // Background glow based on active tab
  const accent = getPhaseAccent(session.activeTab, session.phaseDefinitions)

  return (
    <div
      className="min-h-screen bg-[#060B18] text-white transition-all duration-700"
      style={{
        backgroundImage: `
          radial-gradient(circle at 50% 30%, ${accent.glow} 0%, transparent 50%),
          radial-gradient(circle 1px at center, rgba(255,255,255,0.03) 1px, transparent 1px)
        `,
        backgroundSize: "100% 100%, 24px 24px",
      }}
    >
      {/* Top bar */}
      <TopBar
        sessionName={session.sessionName}
        myPoints={session.myPoints}
        comboCount={session.comboCount}
        comboMultiplier={session.comboMultiplier}
        activityCount={session.activityFeed.length}
        soundEnabled={soundEnabled}
        onToggleActivity={() => setShowActivity(!showActivity)}
        onToggleSound={toggleSound}
      />

      {/* Spotlight banner */}
      <AnimatePresence>
        {session.spotlightPhase &&
          session.spotlightPhase !== session.activeTab &&
          dismissedSpotlight !== session.spotlightPhase && (
            <SpotlightBanner
              phase={session.spotlightPhase}
              phaseDefinitions={session.phaseDefinitions}
              message={session.spotlightMessage || undefined}
              onNavigate={handleSpotlightNavigate}
              onDismiss={() =>
                setDismissedSpotlight(session.spotlightPhase)
              }
            />
          )}
      </AnimatePresence>

      {/* Points toast */}
      <PointsToast
        points={session.lastPointsEarned?.points ?? null}
        reason={session.lastPointsEarned?.reason ?? null}
      />

      {/* Achievement toast */}
      <AchievementToast achievements={session.achievements} />

      {/* Timer overlay */}
      <TimerOverlay timer={session.timer} />

      {/* Quick poll */}
      <QuickPoll poll={session.quickPoll} />

      {/* Activity feed drawer */}
      <ActivityFeed
        items={session.activityFeed}
        isOpen={showActivity}
        onClose={() => setShowActivity(false)}
      />

      {/* Main content area */}
      <main className="pt-14 pb-[140px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={session.activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="max-w-lg mx-auto py-4"
          >
            <TabContent
              phase={session.activeTab}
              phaseDefinitions={session.phaseDefinitions}
              submissions={allSubmissions}
              ratings={session.ratings}
              participantCount={session.participants}
              sessionCode={code}
              sessionName={session.sessionName}
              myParticipantId={session.participantId}
              leaderboard={session.leaderboard}
              isConnected={session.isConnected}
              onSubmit={session.submit}
              onVote={session.vote}
              onReact={session.react}
              onRate={session.rate}
            />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom tab bar */}
      <TabBar
        phaseDefinitions={session.phaseDefinitions}
        unlockedPhases={session.unlockedPhases}
        activeTab={session.activeTab}
        spotlightPhase={session.spotlightPhase}
        onTabChange={session.setActiveTab}
      />
    </div>
  )
}

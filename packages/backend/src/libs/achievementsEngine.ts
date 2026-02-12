import { ACHIEVEMENTS } from "@/types/session";
import type { Phase } from "@/types/session";
import { SessionRepo } from "./sessionRepo";
import { broadcastAll, sendToConnection } from "./wsResponse";

interface AchievementContext {
  event: "submission" | "vote_received" | "vote_given";
  phase: Phase;
  submissionCount?: number;
  voteGivenCount?: number;
  voteReceivedCount?: number;
  isFirstInPhase?: boolean;
  comboCount?: number;
}

export async function checkAndAwardAchievements(
  sessionCode: string,
  participantId: string,
  connectionId: string,
  context: AchievementContext,
): Promise<void> {
  const participant = await SessionRepo.getParticipant(sessionCode, participantId);
  if (!participant) return;
  const existing = participant.achievements || [];

  const newAchievements: string[] = [];

  // "First!" -- first submission in a phase
  if (context.event === "submission" && context.isFirstInPhase && !existing.includes("first")) {
    newAchievements.push("first");
  }

  // "Speed Demon" -- 3 submissions in 60 seconds (combo count >= 3)
  if (context.event === "submission" && (context.comboCount || 0) >= 3 && !existing.includes("speed-demon")) {
    newAchievements.push("speed-demon");
  }

  // "Prolific" -- 10+ total submissions
  if (context.event === "submission" && (context.submissionCount || 0) >= 10 && !existing.includes("prolific")) {
    newAchievements.push("prolific");
  }

  // "Popular Opinion" -- submission gets 5+ votes
  if (context.event === "vote_received" && (context.voteReceivedCount || 0) >= 5 && !existing.includes("popular")) {
    newAchievements.push("popular");
  }

  // "Generous" -- voted on 10+ items
  if (context.event === "vote_given" && (context.voteGivenCount || 0) >= 10 && !existing.includes("generous")) {
    newAchievements.push("generous");
  }

  for (const achievementId of newAchievements) {
    await SessionRepo.addAchievement(sessionCode, participantId, achievementId);
    const achievementDef = ACHIEVEMENTS.find((a) => a.id === achievementId);
    if (achievementDef) {
      await sendToConnection(connectionId, {
        type: "ACHIEVEMENT",
        participantId,
        achievement: achievementDef,
      });
      await broadcastAll(sessionCode, {
        type: "ACTIVITY",
        actorName: participant.displayName,
        action: "earned",
        detail: achievementDef.name,
        phase: context.phase,
        timestamp: new Date().toISOString(),
      });
    }
  }
}

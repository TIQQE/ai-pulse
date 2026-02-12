import { SessionRepo } from "./sessionRepo";
import { broadcastAll, sendToConnection } from "./wsResponse";

export const POINTS = {
  JOIN: 5,
  NEW_TOOL: 10,
  PLUS_ONE: 3,
  MULTI_TOOL_BONUS: 5,
  SUBMIT_USE_CASE: 10,
  GIVE_UPVOTE: 2,
  RECEIVE_UPVOTE: 3,
  MULTI_TOOL_USECASE_BONUS: 5,
  RATE_STATEMENT: 3,
  SHARE_STORY: 10,
  REACT_TO_STORY: 2,
  SUBMIT_IDEA: 10,
  RECEIVE_STAR: 5,
  USE_ALL_STARS: 2,
  FIRST_IN_PHASE: 5,
} as const;

export async function awardPoints(
  sessionCode: string,
  participantId: string,
  connectionId: string,
  points: number,
  reason: string,
  combo?: { multiplier: number; count: number },
): Promise<void> {
  const finalPoints = combo && combo.multiplier > 1 ? Math.round(points * combo.multiplier) : points;
  const totalPoints = await SessionRepo.addPoints(sessionCode, participantId, finalPoints);

  await sendToConnection(connectionId, {
    type: "POINTS_EARNED",
    points: finalPoints,
    reason: combo && combo.multiplier > 1 ? `${reason} (${combo.multiplier}x combo!)` : reason,
    totalPoints,
    combo: combo?.count,
    multiplier: combo?.multiplier,
  });

  await broadcastLeaderboard(sessionCode);
}

export async function broadcastLeaderboard(sessionCode: string): Promise<void> {
  const participants = await SessionRepo.getParticipants(sessionCode);
  const leaderboard = participants
    .sort((a, b) => b.points - a.points)
    .map((p) => ({
      participantId: p.participantId,
      displayName: p.displayName,
      points: p.points,
    }));

  await broadcastAll(sessionCode, {
    type: "LEADERBOARD_UPDATE",
    leaderboard,
  });
}

import { SessionRepo } from "./sessionRepo";
import { sendToConnection, broadcastAll } from "./wsResponse";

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
} as const;

export async function awardPoints(
  sessionCode: string,
  participantId: string,
  connectionId: string,
  points: number,
  reason: string
): Promise<void> {
  const totalPoints = await SessionRepo.addPoints(
    sessionCode,
    participantId,
    points
  );

  await sendToConnection(connectionId, {
    type: "POINTS_EARNED",
    points,
    reason,
    totalPoints,
  });

  await broadcastLeaderboard(sessionCode);
}

export async function broadcastLeaderboard(
  sessionCode: string
): Promise<void> {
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

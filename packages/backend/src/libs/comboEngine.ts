import { SessionRepo } from "./sessionRepo";
import { sendToConnection } from "./wsResponse";

const COMBO_WINDOW_MS = 60_000; // 60 seconds

export async function processCombo(
  sessionCode: string,
  participantId: string,
  connectionId: string,
): Promise<{ multiplier: number; count: number }> {
  const participant = await SessionRepo.getParticipant(sessionCode, participantId);
  if (!participant) return { multiplier: 1.0, count: 0 };

  const now = Date.now();
  const lastTs = participant.lastSubmissionAt ? new Date(participant.lastSubmissionAt).getTime() : 0;
  const withinWindow = now - lastTs < COMBO_WINDOW_MS;

  const comboCount = withinWindow ? (participant.comboCount || 0) + 1 : 1;
  let multiplier = 1.0;
  if (comboCount >= 3) multiplier = 2.0;
  else if (comboCount >= 2) multiplier = 1.5;

  await SessionRepo.updateParticipantCombo(sessionCode, participantId, comboCount, new Date().toISOString());

  if (multiplier > 1.0) {
    await sendToConnection(connectionId, {
      type: "COMBO_UPDATE",
      combo: comboCount,
      multiplier,
    });
  }

  return { multiplier, count: comboCount };
}

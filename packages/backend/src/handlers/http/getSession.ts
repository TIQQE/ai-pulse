import type { APIGatewayProxyHandlerV2 } from "aws-lambda";
import { notOk404, notOk500, ok } from "@/libs/response";
import { SessionRepo } from "@/libs/sessionRepo";

export const handler: APIGatewayProxyHandlerV2 = async (event) => {
  try {
    const code = event.pathParameters?.code;
    if (!code) return notOk404("Session code required");

    const session = await SessionRepo.getSession(code);
    if (!session) return notOk404("Session not found");

    const participants = await SessionRepo.getParticipants(code);

    return ok({
      sessionCode: session.sessionCode,
      name: session.name,
      currentPhase: session.currentPhase,
      participantCount: participants.length,
      status: session.status,
    });
  } catch (error) {
    console.error("Error getting session:", error);
    return notOk500(
      error instanceof Error ? error : new Error("Failed to get session")
    );
  }
};

import type { APIGatewayProxyHandlerV2 } from "aws-lambda";
import { notOk400, notOk500, ok } from "@/libs/response";
import { SessionRepo } from "@/libs/sessionRepo";
import type { Session } from "@/types/session";

function generateCode(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

function generateToken(): string {
  return crypto.randomUUID();
}

export const handler: APIGatewayProxyHandlerV2 = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");

    if (!body.name || !body.facilitatorName) {
      return notOk400("name and facilitatorName are required");
    }

    const sessionCode = generateCode();
    const facilitatorToken = generateToken();
    const now = new Date().toISOString();

    const session: Session = {
      pk: `SESSION#${sessionCode}`,
      sk: "META",
      gsi1pk: "SESSIONS",
      gsi1sk: `SESSION#${now}`,
      sessionCode,
      name: body.name,
      facilitatorName: body.facilitatorName,
      facilitatorToken,
      currentPhase: "LOBBY",
      createdAt: now,
      status: "active",
    };

    await SessionRepo.createSession(session);

    return ok({
      sessionCode,
      facilitatorToken,
      name: session.name,
    });
  } catch (error) {
    console.error("Error creating session:", error);
    return notOk500(
      error instanceof Error ? error : new Error("Failed to create session")
    );
  }
};

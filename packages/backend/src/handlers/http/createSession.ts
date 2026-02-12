import type { APIGatewayProxyHandlerV2 } from "aws-lambda";
import { notOk400, notOk500, ok } from "@/libs/response";
import { SessionRepo } from "@/libs/sessionRepo";
import type { Session } from "@/types/session";
import { CODE_ADJECTIVES, CODE_NOUNS, DEFAULT_PHASES } from "@/types/session";

function generateWordPairCode(): string {
  const adj = CODE_ADJECTIVES[Math.floor(Math.random() * CODE_ADJECTIVES.length)];
  const noun = CODE_NOUNS[Math.floor(Math.random() * CODE_NOUNS.length)];
  return `${adj}-${noun}`;
}

async function generateUniqueCode(): Promise<string> {
  for (let i = 0; i < 10; i++) {
    const code = generateWordPairCode();
    const existing = await SessionRepo.getSession(code);
    if (!existing) return code;
  }
  // Fallback: add random suffix
  return `${generateWordPairCode()}-${Math.floor(Math.random() * 100)}`;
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

    const sessionCode = await generateUniqueCode();
    const facilitatorToken = generateToken();
    const now = new Date().toISOString();
    const phases = body.phases || DEFAULT_PHASES;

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
      unlockedPhases: ["LOBBY"],
      createdAt: now,
      status: "active",
      phases,
    };

    await SessionRepo.createSession(session);

    return ok({
      sessionCode,
      facilitatorToken,
      name: session.name,
    });
  } catch (error) {
    console.error("Error creating session:", error);
    return notOk500(error instanceof Error ? error : new Error("Failed to create session"));
  }
};

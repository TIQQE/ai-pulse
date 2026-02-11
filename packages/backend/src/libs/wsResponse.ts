import {
  ApiGatewayManagementApiClient,
  PostToConnectionCommand,
  GoneException,
} from "@aws-sdk/client-apigatewaymanagementapi";
import type { ServerMessage } from "@/types/websocket";
import { SessionRepo } from "./sessionRepo";

let client: ApiGatewayManagementApiClient | null = null;

const getClient = (): ApiGatewayManagementApiClient => {
  if (!client) {
    client = new ApiGatewayManagementApiClient({
      endpoint: process.env.WS_ENDPOINT,
    });
  }
  return client;
};

export async function sendToConnection(
  connectionId: string,
  message: ServerMessage
): Promise<void> {
  try {
    await getClient().send(
      new PostToConnectionCommand({
        ConnectionId: connectionId,
        Data: Buffer.from(JSON.stringify(message)),
      })
    );
  } catch (error) {
    if (error instanceof GoneException) {
      console.log(`Connection ${connectionId} is gone`);
    } else {
      throw error;
    }
  }
}

export async function broadcast(
  sessionCode: string,
  message: ServerMessage,
  excludeConnectionId?: string
): Promise<void> {
  const connections = await SessionRepo.getConnectionsBySession(sessionCode);
  await Promise.allSettled(
    connections
      .filter((c) => c.connectionId !== excludeConnectionId)
      .map((conn) => sendToConnection(conn.connectionId, message))
  );
}

export async function broadcastAll(
  sessionCode: string,
  message: ServerMessage
): Promise<void> {
  const connections = await SessionRepo.getConnectionsBySession(sessionCode);
  await Promise.allSettled(
    connections.map((conn) => sendToConnection(conn.connectionId, message))
  );
}

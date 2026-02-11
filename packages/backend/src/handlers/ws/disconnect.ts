import type { APIGatewayProxyWebsocketHandlerV2 } from "aws-lambda";
import { SessionRepo } from "@/libs/sessionRepo";
import { broadcastAll } from "@/libs/wsResponse";

export const handler: APIGatewayProxyWebsocketHandlerV2 = async (event) => {
  const connectionId = event.requestContext.connectionId;
  console.log("WebSocket disconnected:", connectionId);

  try {
    const connInfo = await SessionRepo.getConnectionInfo(connectionId);
    if (connInfo) {
      await SessionRepo.deleteConnection(connInfo.sessionCode, connectionId);
      const participants = await SessionRepo.getParticipants(
        connInfo.sessionCode
      );
      await broadcastAll(connInfo.sessionCode, {
        type: "PARTICIPANT_JOINED",
        displayName: "",
        participantCount: participants.length,
      });
    }
  } catch (error) {
    console.error("Error handling disconnect:", error);
  }

  return { statusCode: 200, body: "Disconnected" };
};

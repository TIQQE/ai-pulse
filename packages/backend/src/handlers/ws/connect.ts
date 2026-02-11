import type { APIGatewayProxyWebsocketHandlerV2 } from "aws-lambda";

export const handler: APIGatewayProxyWebsocketHandlerV2 = async (event) => {
  console.log("WebSocket connected:", event.requestContext.connectionId);
  return { statusCode: 200, body: "Connected" };
};

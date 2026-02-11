import type { APIGatewayProxyHandlerV2 } from "aws-lambda";
import { ok } from "@/libs/response";

export const handler: APIGatewayProxyHandlerV2 = async () => {
  return ok({
    status: "healthy",
    service: "ai-pulse",
    timestamp: new Date().toISOString(),
  });
};

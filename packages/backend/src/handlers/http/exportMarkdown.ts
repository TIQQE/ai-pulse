import type { APIGatewayProxyHandlerV2 } from "aws-lambda";
import { notOk404, notOk500 } from "@/libs/response";
import { SessionRepo } from "@/libs/sessionRepo";
import { generateMarkdown } from "@/libs/markdownExport";

export const handler: APIGatewayProxyHandlerV2 = async (event) => {
  try {
    const code = event.pathParameters?.code;
    if (!code) return notOk404("Session code required");

    const session = await SessionRepo.getSession(code);
    if (!session) return notOk404("Session not found");

    const markdown = await generateMarkdown(code);

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "text/markdown",
        "Content-Disposition": `attachment; filename="ai-pulse-${code}.md"`,
        "Access-Control-Allow-Origin": "*",
      },
      body: markdown,
    };
  } catch (error) {
    console.error("Error exporting markdown:", error);
    return notOk500(
      error instanceof Error ? error : new Error("Failed to export")
    );
  }
};

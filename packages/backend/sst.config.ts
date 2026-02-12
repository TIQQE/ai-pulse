/// <reference types="sst" />
declare const $app: any;
declare const $config: any;
declare const sst: any;

export default $config({
  app(input: { stage?: string }) {
    return {
      name: "ai-pulse",
      home: "aws",
      providers: {
        aws: { region: "eu-north-1" },
      },
      removal: input?.stage === "production" ? "retain" : "remove",
    };
  },
  async run() {
    const openAiKey = new sst.Secret("OpenAIApiKey");

    const table = new sst.aws.Dynamo("SessionsTable", {
      fields: {
        pk: "string",
        sk: "string",
        gsi1pk: "string",
        gsi1sk: "string",
      },
      primaryIndex: { hashKey: "pk", rangeKey: "sk" },
      globalIndexes: {
        GSI1: { hashKey: "gsi1pk", rangeKey: "gsi1sk" },
      },
    });

    const sharedEnv = {
      TABLE_NAME: table.name,
    };

    const api = new sst.aws.ApiGatewayV2("Api", {
      cors: {
        allowHeaders: ["Content-Type"],
        allowMethods: ["GET", "POST", "OPTIONS"],
        allowOrigins: ["*"],
      },
    });

    api.route("GET /health", {
      handler: "src/handlers/http/health.handler",
      link: [table],
      environment: sharedEnv,
    });

    api.route("POST /sessions", {
      handler: "src/handlers/http/createSession.handler",
      link: [table],
      environment: sharedEnv,
      timeout: "5 seconds",
    });

    api.route("GET /sessions/{code}", {
      handler: "src/handlers/http/getSession.handler",
      link: [table],
      environment: sharedEnv,
      timeout: "5 seconds",
    });

    api.route("GET /sessions/{code}/export", {
      handler: "src/handlers/http/exportMarkdown.handler",
      link: [table],
      environment: sharedEnv,
      timeout: "10 seconds",
    });

    api.route("POST /ai/generate-phases", {
      handler: "src/handlers/http/generatePhases.handler",
      link: [openAiKey],
      timeout: "30 seconds",
    });

    const wsApi = new sst.aws.ApiGatewayWebSocket("WsApi");

    const wsSharedEnv = {
      TABLE_NAME: table.name,
      WS_ENDPOINT: wsApi.managementEndpoint,
    };

    const wsPermissions = {
      actions: ["execute-api:ManageConnections"],
      resources: ["*"],
    };

    wsApi.route("$connect", {
      handler: "src/handlers/ws/connect.handler",
      link: [table],
      environment: wsSharedEnv,
      timeout: "5 seconds",
    });

    wsApi.route("$disconnect", {
      handler: "src/handlers/ws/disconnect.handler",
      link: [table],
      environment: wsSharedEnv,
      timeout: "5 seconds",
      permissions: [wsPermissions],
    });

    wsApi.route("$default", {
      handler: "src/handlers/ws/default.handler",
      link: [table],
      environment: wsSharedEnv,
      timeout: "10 seconds",
      permissions: [wsPermissions],
    });

    return {
      ApiUrl: api.url,
      WsUrl: wsApi.url,
      TableName: table.name,
      Stage: $app.stage,
    };
  },
});

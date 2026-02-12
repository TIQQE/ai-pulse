import {
  DeleteCommand,
  GetCommand,
  PutCommand,
  QueryCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import type {
  Connection,
  Participant,
  Phase,
  Rating,
  Session,
  Submission,
  Vote,
} from "@/types/session";
import { ddbDocClient, getTableName } from "./db";

export class SessionRepo {
  static async createSession(session: Session): Promise<void> {
    await ddbDocClient.send(new PutCommand({ TableName: getTableName(), Item: session }));
  }

  static async getSession(code: string): Promise<Session | null> {
    const result = await ddbDocClient.send(
      new GetCommand({
        TableName: getTableName(),
        Key: { pk: `SESSION#${code}`, sk: "META" },
      }),
    );
    return (result.Item as Session) || null;
  }

  static async updatePhase(code: string, phase: Phase): Promise<void> {
    await ddbDocClient.send(
      new UpdateCommand({
        TableName: getTableName(),
        Key: { pk: `SESSION#${code}`, sk: "META" },
        UpdateExpression: "SET currentPhase = :phase",
        ExpressionAttributeValues: { ":phase": phase },
      }),
    );
  }

  static async updateUnlockedPhases(code: string, unlockedPhases: Phase[]): Promise<void> {
    await ddbDocClient.send(
      new UpdateCommand({
        TableName: getTableName(),
        Key: { pk: `SESSION#${code}`, sk: "META" },
        UpdateExpression: "SET unlockedPhases = :phases",
        ExpressionAttributeValues: { ":phases": unlockedPhases },
      }),
    );
  }

  static async setSpotlight(code: string, phase: Phase | null, message?: string): Promise<void> {
    if (phase) {
      await ddbDocClient.send(
        new UpdateCommand({
          TableName: getTableName(),
          Key: { pk: `SESSION#${code}`, sk: "META" },
          UpdateExpression: "SET spotlightPhase = :phase, spotlightMessage = :msg",
          ExpressionAttributeValues: { ":phase": phase, ":msg": message || "" },
        }),
      );
    } else {
      await ddbDocClient.send(
        new UpdateCommand({
          TableName: getTableName(),
          Key: { pk: `SESSION#${code}`, sk: "META" },
          UpdateExpression: "REMOVE spotlightPhase, spotlightMessage",
        }),
      );
    }
  }

  static async saveConnection(conn: Connection): Promise<void> {
    await ddbDocClient.send(new PutCommand({ TableName: getTableName(), Item: conn }));
  }

  static async deleteConnection(sessionCode: string, connectionId: string): Promise<void> {
    await ddbDocClient.send(
      new DeleteCommand({
        TableName: getTableName(),
        Key: {
          pk: `SESSION#${sessionCode}`,
          sk: `CONN#${connectionId}`,
        },
      }),
    );
  }

  static async getConnectionsBySession(code: string): Promise<Connection[]> {
    const result = await ddbDocClient.send(
      new QueryCommand({
        TableName: getTableName(),
        KeyConditionExpression: "pk = :pk AND begins_with(sk, :sk)",
        ExpressionAttributeValues: {
          ":pk": `SESSION#${code}`,
          ":sk": "CONN#",
        },
      }),
    );
    return (result.Items || []) as Connection[];
  }

  static async getConnectionInfo(connectionId: string): Promise<Connection | null> {
    const result = await ddbDocClient.send(
      new QueryCommand({
        TableName: getTableName(),
        IndexName: "GSI1",
        KeyConditionExpression: "gsi1pk = :gsi1pk",
        ExpressionAttributeValues: {
          ":gsi1pk": `CONN#${connectionId}`,
        },
      }),
    );
    return (result.Items?.[0] as Connection) || null;
  }

  static async saveParticipant(participant: Participant): Promise<void> {
    await ddbDocClient.send(new PutCommand({ TableName: getTableName(), Item: participant }));
  }

  static async getParticipants(code: string): Promise<Participant[]> {
    const result = await ddbDocClient.send(
      new QueryCommand({
        TableName: getTableName(),
        KeyConditionExpression: "pk = :pk AND begins_with(sk, :sk)",
        ExpressionAttributeValues: {
          ":pk": `SESSION#${code}`,
          ":sk": "PARTICIPANT#",
        },
      }),
    );
    return (result.Items || []) as Participant[];
  }

  static async getParticipant(code: string, participantId: string): Promise<Participant | null> {
    const result = await ddbDocClient.send(
      new GetCommand({
        TableName: getTableName(),
        Key: {
          pk: `SESSION#${code}`,
          sk: `PARTICIPANT#${participantId}`,
        },
      }),
    );
    return (result.Item as Participant) || null;
  }

  static async addPoints(code: string, participantId: string, points: number): Promise<number> {
    const result = await ddbDocClient.send(
      new UpdateCommand({
        TableName: getTableName(),
        Key: {
          pk: `SESSION#${code}`,
          sk: `PARTICIPANT#${participantId}`,
        },
        UpdateExpression: "SET points = points + :pts",
        ExpressionAttributeValues: { ":pts": points },
        ReturnValues: "ALL_NEW",
      }),
    );
    return (result.Attributes as Participant).points;
  }

  static async updateParticipantCombo(
    code: string,
    participantId: string,
    comboCount: number,
    lastSubmissionAt: string,
  ): Promise<void> {
    await ddbDocClient.send(
      new UpdateCommand({
        TableName: getTableName(),
        Key: { pk: `SESSION#${code}`, sk: `PARTICIPANT#${participantId}` },
        UpdateExpression: "SET comboCount = :combo, lastSubmissionAt = :ts",
        ExpressionAttributeValues: { ":combo": comboCount, ":ts": lastSubmissionAt },
      }),
    );
  }

  static async addAchievement(code: string, participantId: string, achievementId: string): Promise<string[]> {
    const result = await ddbDocClient.send(
      new UpdateCommand({
        TableName: getTableName(),
        Key: { pk: `SESSION#${code}`, sk: `PARTICIPANT#${participantId}` },
        UpdateExpression: "SET achievements = list_append(if_not_exists(achievements, :empty), :achievement)",
        ExpressionAttributeValues: { ":empty": [], ":achievement": [achievementId] },
        ReturnValues: "ALL_NEW",
      }),
    );
    return (result.Attributes as Participant).achievements || [];
  }

  static async incrementSubmissionCount(code: string, participantId: string): Promise<number> {
    const result = await ddbDocClient.send(
      new UpdateCommand({
        TableName: getTableName(),
        Key: { pk: `SESSION#${code}`, sk: `PARTICIPANT#${participantId}` },
        UpdateExpression: "SET submissionCount = if_not_exists(submissionCount, :zero) + :one",
        ExpressionAttributeValues: { ":zero": 0, ":one": 1 },
        ReturnValues: "ALL_NEW",
      }),
    );
    return (result.Attributes as Participant).submissionCount || 1;
  }

  static async incrementVoteGivenCount(code: string, participantId: string): Promise<number> {
    const result = await ddbDocClient.send(
      new UpdateCommand({
        TableName: getTableName(),
        Key: { pk: `SESSION#${code}`, sk: `PARTICIPANT#${participantId}` },
        UpdateExpression: "SET voteGivenCount = if_not_exists(voteGivenCount, :zero) + :one",
        ExpressionAttributeValues: { ":zero": 0, ":one": 1 },
        ReturnValues: "ALL_NEW",
      }),
    );
    return (result.Attributes as Participant).voteGivenCount || 1;
  }

  static async saveSubmission(submission: Submission): Promise<void> {
    await ddbDocClient.send(new PutCommand({ TableName: getTableName(), Item: submission }));
  }

  static async getSubmissionsByPhase(code: string, phase: Phase): Promise<Submission[]> {
    const result = await ddbDocClient.send(
      new QueryCommand({
        TableName: getTableName(),
        IndexName: "GSI1",
        KeyConditionExpression: "gsi1pk = :gsi1pk",
        ExpressionAttributeValues: {
          ":gsi1pk": `SESSION#${code}#PHASE#${phase}`,
        },
      }),
    );
    return (result.Items || []) as Submission[];
  }

  static async incrementVote(code: string, submissionSk: string): Promise<number> {
    const result = await ddbDocClient.send(
      new UpdateCommand({
        TableName: getTableName(),
        Key: { pk: `SESSION#${code}`, sk: submissionSk },
        UpdateExpression: "SET voteCount = voteCount + :one",
        ExpressionAttributeValues: { ":one": 1 },
        ReturnValues: "ALL_NEW",
      }),
    );
    return (result.Attributes as Submission).voteCount;
  }

  static async addReaction(
    code: string,
    submissionSk: string,
    reaction: string,
  ): Promise<Record<string, number>> {
    const result = await ddbDocClient.send(
      new UpdateCommand({
        TableName: getTableName(),
        Key: { pk: `SESSION#${code}`, sk: submissionSk },
        UpdateExpression: "SET reactions.#r = if_not_exists(reactions.#r, :zero) + :one",
        ExpressionAttributeNames: { "#r": reaction },
        ExpressionAttributeValues: { ":zero": 0, ":one": 1 },
        ReturnValues: "ALL_NEW",
      }),
    );
    return (result.Attributes as Submission).reactions;
  }

  static async saveVote(vote: Vote): Promise<boolean> {
    try {
      await ddbDocClient.send(
        new PutCommand({
          TableName: getTableName(),
          Item: vote,
          ConditionExpression: "attribute_not_exists(pk)",
        }),
      );
      return true;
    } catch (error: any) {
      if (error.name === "ConditionalCheckFailedException") {
        return false;
      }
      throw error;
    }
  }

  static async saveRating(rating: Rating): Promise<void> {
    await ddbDocClient.send(new PutCommand({ TableName: getTableName(), Item: rating }));
  }

  static async getRating(code: string, participantId: string, statementId: string): Promise<Rating | null> {
    const result = await ddbDocClient.send(
      new GetCommand({
        TableName: getTableName(),
        Key: {
          pk: `SESSION#${code}`,
          sk: `RATING#${participantId}#${statementId}`,
        },
      }),
    );
    return (result.Item as Rating) || null;
  }

  static async getRatingsByStatement(code: string, statementId: string): Promise<Rating[]> {
    const result = await ddbDocClient.send(
      new QueryCommand({
        TableName: getTableName(),
        IndexName: "GSI1",
        KeyConditionExpression: "gsi1pk = :gsi1pk",
        ExpressionAttributeValues: {
          ":gsi1pk": `SESSION#${code}#RATINGS#${statementId}`,
        },
      }),
    );
    return (result.Items || []) as Rating[];
  }

  static async getRatingsByStatementConsistent(code: string, statementId: string): Promise<Rating[]> {
    const result = await ddbDocClient.send(
      new QueryCommand({
        TableName: getTableName(),
        KeyConditionExpression: "pk = :pk AND begins_with(sk, :skPrefix)",
        ExpressionAttributeValues: {
          ":pk": `SESSION#${code}`,
          ":skPrefix": "RATING#",
        },
        ConsistentRead: true,
      }),
    );
    // Filter to only ratings for this specific statement
    return ((result.Items || []) as Rating[]).filter((r) => r.statementId === statementId);
  }

  static async getAllSessionData(code: string): Promise<any[]> {
    const result = await ddbDocClient.send(
      new QueryCommand({
        TableName: getTableName(),
        KeyConditionExpression: "pk = :pk",
        ExpressionAttributeValues: {
          ":pk": `SESSION#${code}`,
        },
      }),
    );
    return result.Items || [];
  }
}

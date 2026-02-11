import type { APIGatewayProxyWebsocketHandlerV2 } from "aws-lambda";
import { SessionRepo } from "@/libs/sessionRepo";
import { broadcastAll, sendToConnection } from "@/libs/wsResponse";
import {
  awardPoints,
  broadcastLeaderboard,
  POINTS,
} from "@/libs/pointsEngine";
import type { ClientMessage } from "@/types/websocket";
import type {
  Connection,
  Participant,
  Rating,
  Submission,
  Vote,
} from "@/types/session";
import {
  PHASE_ORDER,
  PHASE_LABELS,
  RATING_STATEMENTS,
} from "@/types/session";

export const handler: APIGatewayProxyWebsocketHandlerV2 = async (event) => {
  const connectionId = event.requestContext.connectionId;
  const body: ClientMessage = JSON.parse(event.body || "{}");

  try {
    switch (body.action) {
      case "join":
        return await handleJoin(connectionId, body);
      case "submit":
        return await handleSubmit(connectionId, body);
      case "vote":
        return await handleVote(connectionId, body);
      case "react":
        return await handleReact(connectionId, body);
      case "rate":
        return await handleRate(connectionId, body);
      case "facilitator":
        return await handleFacilitator(connectionId, body);
      default:
        await sendToConnection(connectionId, {
          type: "ERROR",
          message: "Unknown action",
        });
        return { statusCode: 400, body: "Unknown action" };
    }
  } catch (error) {
    console.error("Error handling message:", error);
    await sendToConnection(connectionId, {
      type: "ERROR",
      message: error instanceof Error ? error.message : "Internal error",
    });
    return { statusCode: 500, body: "Error" };
  }
};

async function handleJoin(
  connectionId: string,
  msg: Extract<ClientMessage, { action: "join" }>
) {
  const { sessionCode, displayName } = msg;

  const session = await SessionRepo.getSession(sessionCode);
  if (!session) {
    await sendToConnection(connectionId, {
      type: "ERROR",
      message: "Session not found",
    });
    return { statusCode: 400, body: "Session not found" };
  }

  const participantId = crypto.randomUUID().slice(0, 8);
  const now = new Date().toISOString();

  const conn: Connection = {
    pk: `SESSION#${sessionCode}`,
    sk: `CONN#${connectionId}`,
    gsi1pk: `CONN#${connectionId}`,
    gsi1sk: `SESSION#${sessionCode}`,
    connectionId,
    sessionCode,
    participantId,
    connectedAt: now,
  };
  await SessionRepo.saveConnection(conn);

  const participant: Participant = {
    pk: `SESSION#${sessionCode}`,
    sk: `PARTICIPANT#${participantId}`,
    gsi1pk: `SESSION#${sessionCode}#PARTICIPANTS`,
    gsi1sk: `SCORE#${participantId}`,
    participantId,
    displayName,
    sessionCode,
    points: POINTS.JOIN,
    joinedAt: now,
  };
  await SessionRepo.saveParticipant(participant);

  const participants = await SessionRepo.getParticipants(sessionCode);

  await sendToConnection(connectionId, {
    type: "JOINED",
    participantId,
    displayName,
    participantCount: participants.length,
    sessionName: session.name,
    currentPhase: session.currentPhase,
  });

  await broadcastAll(sessionCode, {
    type: "PARTICIPANT_JOINED",
    displayName,
    participantCount: participants.length,
  });

  await sendToConnection(connectionId, {
    type: "POINTS_EARNED",
    points: POINTS.JOIN,
    reason: "Joined the session!",
    totalPoints: POINTS.JOIN,
  });

  await broadcastLeaderboard(sessionCode);

  return { statusCode: 200, body: "Joined" };
}

async function handleSubmit(
  connectionId: string,
  msg: Extract<ClientMessage, { action: "submit" }>
) {
  const connInfo = await SessionRepo.getConnectionInfo(connectionId);
  if (!connInfo)
    return { statusCode: 400, body: "Not connected to session" };

  const session = await SessionRepo.getSession(connInfo.sessionCode);
  if (!session) return { statusCode: 400, body: "Session not found" };

  const participant = await SessionRepo.getParticipant(
    connInfo.sessionCode,
    connInfo.participantId
  );
  if (!participant)
    return { statusCode: 400, body: "Participant not found" };

  const now = new Date().toISOString();
  const submissionId = crypto.randomUUID().slice(0, 8);
  const phase = session.currentPhase;

  const submission: Submission = {
    pk: `SESSION#${connInfo.sessionCode}`,
    sk: `SUB#${phase}#${now}#${submissionId}`,
    gsi1pk: `SESSION#${connInfo.sessionCode}#PHASE#${phase}`,
    gsi1sk: `SUB#${now}`,
    submissionId,
    participantId: connInfo.participantId,
    participantName: participant.displayName,
    phase,
    content: msg.content,
    toolRef: msg.toolRef,
    voteCount: 0,
    reactions: {},
    createdAt: now,
  };
  await SessionRepo.saveSubmission(submission);

  await broadcastAll(connInfo.sessionCode, {
    type: "NEW_SUBMISSION",
    submission: {
      submissionId,
      participantName: participant.displayName,
      content: msg.content,
      toolRef: msg.toolRef,
      voteCount: 0,
      submissionType: msg.submissionType,
    },
  });

  let points = 0;
  let reason = "";
  switch (phase) {
    case "TOOL_DISCOVERY":
      points = POINTS.NEW_TOOL;
      reason = "Shared a tool!";
      break;
    case "USE_CASE_SHARING":
      points = POINTS.SUBMIT_USE_CASE;
      reason = "Shared a use case!";
      break;
    case "EXPERIENCE_RATING":
      points = POINTS.SHARE_STORY;
      reason =
        msg.submissionType === "win"
          ? "Shared a win!"
          : "Shared a challenge!";
      break;
    case "IDEA_GENERATION":
      points = POINTS.SUBMIT_IDEA;
      reason = "Shared an idea!";
      break;
  }

  if (points > 0) {
    await awardPoints(
      connInfo.sessionCode,
      connInfo.participantId,
      connectionId,
      points,
      reason
    );
  }

  return { statusCode: 200, body: "Submitted" };
}

async function handleVote(
  connectionId: string,
  msg: Extract<ClientMessage, { action: "vote" }>
) {
  const connInfo = await SessionRepo.getConnectionInfo(connectionId);
  if (!connInfo) return { statusCode: 400, body: "Not connected" };

  const session = await SessionRepo.getSession(connInfo.sessionCode);
  if (!session) return { statusCode: 400, body: "Session not found" };

  const vote: Vote = {
    pk: `SESSION#${connInfo.sessionCode}`,
    sk: `VOTE#${connInfo.participantId}#${msg.targetId}`,
    participantId: connInfo.participantId,
    targetId: msg.targetId,
    voteType: msg.voteType,
    createdAt: new Date().toISOString(),
  };

  const saved = await SessionRepo.saveVote(vote);
  if (!saved) {
    await sendToConnection(connectionId, {
      type: "ERROR",
      message: "Already voted",
    });
    return { statusCode: 200, body: "Already voted" };
  }

  const submissions = await SessionRepo.getSubmissionsByPhase(
    connInfo.sessionCode,
    session.currentPhase
  );
  const targetSub = submissions.find(
    (s) => s.submissionId === msg.targetId
  );
  if (!targetSub) {
    await sendToConnection(connectionId, {
      type: "ERROR",
      message: "Submission not found",
    });
    return { statusCode: 400, body: "Submission not found" };
  }

  const newCount = await SessionRepo.incrementVote(
    connInfo.sessionCode,
    targetSub.sk
  );

  await broadcastAll(connInfo.sessionCode, {
    type: "VOTE_UPDATE",
    targetId: msg.targetId,
    voteCount: newCount,
  });

  const voterPoints =
    msg.voteType === "plusone" ? POINTS.PLUS_ONE : POINTS.GIVE_UPVOTE;
  const voterReason =
    msg.voteType === "plusone" ? "+1'd a tool!" : "Upvoted!";
  await awardPoints(
    connInfo.sessionCode,
    connInfo.participantId,
    connectionId,
    voterPoints,
    voterReason
  );

  if (targetSub.participantId !== connInfo.participantId) {
    const connections = await SessionRepo.getConnectionsBySession(
      connInfo.sessionCode
    );
    const authorConn = connections.find(
      (c) => c.participantId === targetSub.participantId
    );
    if (authorConn) {
      const authorPoints =
        msg.voteType === "star"
          ? POINTS.RECEIVE_STAR
          : POINTS.RECEIVE_UPVOTE;
      const authorReason =
        msg.voteType === "star"
          ? "Your idea got a star!"
          : "Your submission got upvoted!";
      await awardPoints(
        connInfo.sessionCode,
        targetSub.participantId,
        authorConn.connectionId,
        authorPoints,
        authorReason
      );
    }
  }

  return { statusCode: 200, body: "Voted" };
}

async function handleReact(
  connectionId: string,
  msg: Extract<ClientMessage, { action: "react" }>
) {
  const connInfo = await SessionRepo.getConnectionInfo(connectionId);
  if (!connInfo) return { statusCode: 400, body: "Not connected" };

  const session = await SessionRepo.getSession(connInfo.sessionCode);
  if (!session) return { statusCode: 400, body: "Session not found" };

  const submissions = await SessionRepo.getSubmissionsByPhase(
    connInfo.sessionCode,
    session.currentPhase
  );
  const targetSub = submissions.find(
    (s) => s.submissionId === msg.targetId
  );
  if (!targetSub) return { statusCode: 400, body: "Not found" };

  const reactions = await SessionRepo.addReaction(
    connInfo.sessionCode,
    targetSub.sk,
    msg.reaction
  );

  await broadcastAll(connInfo.sessionCode, {
    type: "REACTION",
    targetId: msg.targetId,
    reactions,
  });

  await awardPoints(
    connInfo.sessionCode,
    connInfo.participantId,
    connectionId,
    POINTS.REACT_TO_STORY,
    "Reacted!"
  );

  return { statusCode: 200, body: "Reacted" };
}

async function handleRate(
  connectionId: string,
  msg: Extract<ClientMessage, { action: "rate" }>
) {
  const connInfo = await SessionRepo.getConnectionInfo(connectionId);
  if (!connInfo) return { statusCode: 400, body: "Not connected" };

  const participant = await SessionRepo.getParticipant(
    connInfo.sessionCode,
    connInfo.participantId
  );
  if (!participant)
    return { statusCode: 400, body: "Participant not found" };

  const now = new Date().toISOString();
  const rating: Rating = {
    pk: `SESSION#${connInfo.sessionCode}`,
    sk: `RATING#${connInfo.participantId}#${msg.statementId}`,
    gsi1pk: `SESSION#${connInfo.sessionCode}#RATINGS#${msg.statementId}`,
    gsi1sk: `RATING#${now}`,
    participantId: connInfo.participantId,
    participantName: participant.displayName,
    statementId: msg.statementId,
    rating: msg.rating,
    createdAt: now,
  };
  await SessionRepo.saveRating(rating);

  const allRatings = await SessionRepo.getRatingsByStatement(
    connInfo.sessionCode,
    msg.statementId
  );
  const avg =
    allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length;

  await broadcastAll(connInfo.sessionCode, {
    type: "RATING_UPDATE",
    statementId: msg.statementId,
    averageRating: Math.round(avg * 10) / 10,
    totalRatings: allRatings.length,
  });

  await awardPoints(
    connInfo.sessionCode,
    connInfo.participantId,
    connectionId,
    POINTS.RATE_STATEMENT,
    "Rated a statement!"
  );

  return { statusCode: 200, body: "Rated" };
}

async function handleFacilitator(
  connectionId: string,
  msg: Extract<ClientMessage, { action: "facilitator" }>
) {
  const connInfo = await SessionRepo.getConnectionInfo(connectionId);
  if (!connInfo) return { statusCode: 400, body: "Not connected" };

  const session = await SessionRepo.getSession(connInfo.sessionCode);
  if (!session) return { statusCode: 400, body: "Session not found" };

  if (msg.token !== session.facilitatorToken) {
    await sendToConnection(connectionId, {
      type: "ERROR",
      message: "Not authorized",
    });
    return { statusCode: 403, body: "Not authorized" };
  }

  const currentIndex = PHASE_ORDER.indexOf(session.currentPhase);
  let newIndex: number;

  if (msg.command === "next_phase") {
    newIndex = Math.min(currentIndex + 1, PHASE_ORDER.length - 1);
  } else {
    newIndex = Math.max(currentIndex - 1, 0);
  }

  const newPhase = PHASE_ORDER[newIndex];
  await SessionRepo.updatePhase(connInfo.sessionCode, newPhase);

  const submissions = await SessionRepo.getSubmissionsByPhase(
    connInfo.sessionCode,
    newPhase
  );

  let ratings: any[] | undefined;
  if (newPhase === "EXPERIENCE_RATING") {
    ratings = [];
    for (const stmt of RATING_STATEMENTS) {
      const stmtRatings = await SessionRepo.getRatingsByStatement(
        connInfo.sessionCode,
        stmt.id
      );
      if (stmtRatings.length > 0) {
        const avg =
          stmtRatings.reduce((sum, r) => sum + r.rating, 0) /
          stmtRatings.length;
        ratings.push({
          statementId: stmt.id,
          averageRating: Math.round(avg * 10) / 10,
          totalRatings: stmtRatings.length,
        });
      }
    }
  }

  await broadcastAll(connInfo.sessionCode, {
    type: "PHASE_CHANGE",
    phase: newPhase,
    phaseLabel: PHASE_LABELS[newPhase],
    submissions: submissions.map((s) => ({
      submissionId: s.submissionId,
      participantName: s.participantName,
      content: s.content,
      toolRef: s.toolRef,
      voteCount: s.voteCount,
      submissionType: s.toolRef,
    })),
    ratings,
  });

  return { statusCode: 200, body: "Phase changed" };
}

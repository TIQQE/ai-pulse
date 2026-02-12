import type { APIGatewayProxyWebsocketHandlerV2 } from "aws-lambda";
import { checkAndAwardAchievements } from "@/libs/achievementsEngine";
import { processCombo } from "@/libs/comboEngine";
import { awardPoints, broadcastLeaderboard, POINTS } from "@/libs/pointsEngine";
import { SessionRepo } from "@/libs/sessionRepo";
import { broadcast, broadcastAll, sendToConnection } from "@/libs/wsResponse";
import type { Connection, Participant, Rating, Submission, Vote } from "@/types/session";
import { DEFAULT_PHASES, getPhaseLabels, getPhaseOrder } from "@/types/session";
import type { ClientMessage } from "@/types/websocket";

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
      case "typing":
        return await handleTyping(connectionId, body);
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

function formatSubmission(s: Submission) {
  return {
    submissionId: s.submissionId,
    participantId: s.participantId,
    participantName: s.participantName,
    content: s.content,
    toolRef: s.toolRef,
    voteCount: s.voteCount,
    reactions: s.reactions,
    submissionType: s.submissionType,
    phase: s.phase,
  };
}

async function handleJoin(connectionId: string, msg: Extract<ClientMessage, { action: "join" }>) {
  const { sessionCode, displayName } = msg;

  const session = await SessionRepo.getSession(sessionCode);
  if (!session) {
    await sendToConnection(connectionId, { type: "ERROR", message: "Session not found" });
    return { statusCode: 400, body: "Session not found" };
  }

  const now = new Date().toISOString();
  let participantId = msg.participantId || "";
  let isReconnect = false;

  if (participantId) {
    const existing = await SessionRepo.getParticipant(sessionCode, participantId);
    if (existing) {
      isReconnect = true;
    } else {
      participantId = "";
    }
  }

  if (!participantId) {
    participantId = crypto.randomUUID().slice(0, 8);
  }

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

  if (!isReconnect) {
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
  }

  const participants = await SessionRepo.getParticipants(sessionCode);
  const existingParticipant = isReconnect
    ? await SessionRepo.getParticipant(sessionCode, participantId)
    : null;

  // Derive unlockedPhases for backward compat
  const unlockedPhases = session.unlockedPhases || [session.currentPhase];

  // Load submissions for ALL unlocked phases
  const submissionsByPhase: Record<string, any[]> = {};
  for (const phase of unlockedPhases) {
    if (phase === "LOBBY" || phase === "RESULTS") continue;
    const subs = await SessionRepo.getSubmissionsByPhase(sessionCode, phase);
    submissionsByPhase[phase] = subs.map(formatSubmission);
  }

  // Load ratings if any rate-type phase is unlocked
  const phases = session.phases || DEFAULT_PHASES;
  const ratePhases = phases.filter(p => p.type === "rate");
  let ratings: any[] | undefined;
  const hasUnlockedRatePhase = ratePhases.some(rp => unlockedPhases.includes(rp.id));
  if (hasUnlockedRatePhase) {
    ratings = [];
    const statements = ratePhases.flatMap(rp => rp.statements || []);
    for (const stmt of statements) {
      const stmtRatings = await SessionRepo.getRatingsByStatement(sessionCode, stmt.id);
      if (stmtRatings.length > 0) {
        const avg = stmtRatings.reduce((sum, r) => sum + r.rating, 0) / stmtRatings.length;
        ratings.push({
          statementId: stmt.id,
          averageRating: Math.round(avg * 10) / 10,
          totalRatings: stmtRatings.length,
        });
      }
    }
  }

  await sendToConnection(connectionId, {
    type: "JOINED",
    participantId,
    displayName,
    participantCount: participants.length,
    sessionName: session.name,
    currentPhase: session.currentPhase,
    unlockedPhases,
    spotlightPhase: session.spotlightPhase,
    spotlightMessage: session.spotlightMessage,
    submissionsByPhase,
    ratings,
    phases,
  });

  if (!isReconnect) {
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

    await broadcastAll(sessionCode, {
      type: "ACTIVITY",
      actorName: displayName,
      action: "joined",
      detail: "the session",
      phase: "LOBBY",
      timestamp: now,
    });
  } else {
    await sendToConnection(connectionId, {
      type: "POINTS_EARNED",
      points: 0,
      reason: "Welcome back!",
      totalPoints: existingParticipant?.points || 0,
    });
  }

  await broadcastLeaderboard(sessionCode);

  return { statusCode: 200, body: "Joined" };
}

async function handleSubmit(
  connectionId: string,
  msg: Extract<ClientMessage, { action: "submit" }>,
) {
  const connInfo = await SessionRepo.getConnectionInfo(connectionId);
  if (!connInfo) return { statusCode: 400, body: "Not connected to session" };

  const session = await SessionRepo.getSession(connInfo.sessionCode);
  if (!session) return { statusCode: 400, body: "Session not found" };

  const participant = await SessionRepo.getParticipant(connInfo.sessionCode, connInfo.participantId);
  if (!participant) return { statusCode: 400, body: "Participant not found" };

  // Use client-specified phase, validate it's unlocked
  const phase = msg.phase || session.currentPhase;
  const unlockedPhases = session.unlockedPhases || [session.currentPhase];
  if (!unlockedPhases.includes(phase)) {
    await sendToConnection(connectionId, { type: "ERROR", message: "Phase not unlocked" });
    return { statusCode: 400, body: "Phase not unlocked" };
  }

  const now = new Date().toISOString();
  const submissionId = crypto.randomUUID().slice(0, 8);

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
    submissionType: msg.submissionType,
    voteCount: 0,
    reactions: {},
    createdAt: now,
  };
  await SessionRepo.saveSubmission(submission);

  await broadcastAll(connInfo.sessionCode, {
    type: "NEW_SUBMISSION",
    submission: {
      submissionId,
      participantId: connInfo.participantId,
      participantName: participant.displayName,
      content: msg.content,
      toolRef: msg.toolRef,
      voteCount: 0,
      submissionType: msg.submissionType,
      phase,
    },
  });

  // Combo processing
  const combo = await processCombo(connInfo.sessionCode, connInfo.participantId, connectionId);

  // Check if first in phase
  const phaseSubmissions = await SessionRepo.getSubmissionsByPhase(connInfo.sessionCode, phase);
  const isFirstInPhase = phaseSubmissions.length === 1;

  // Track submission count
  const submissionCount = await SessionRepo.incrementSubmissionCount(connInfo.sessionCode, connInfo.participantId);

  // Points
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
      reason = msg.submissionType === "win" ? "Shared a win!" : "Shared a challenge!";
      break;
    case "IDEA_GENERATION":
      points = POINTS.SUBMIT_IDEA;
      reason = "Shared an idea!";
      break;
  }

  if (isFirstInPhase) {
    points += POINTS.FIRST_IN_PHASE;
    reason = `${reason} (First!)`;
  }

  if (points > 0) {
    await awardPoints(connInfo.sessionCode, connInfo.participantId, connectionId, points, reason, combo);
  }

  // Activity broadcast
  await broadcastAll(connInfo.sessionCode, {
    type: "ACTIVITY",
    actorName: participant.displayName,
    action: "submitted",
    detail: msg.content.length > 40 ? `${msg.content.slice(0, 40)}...` : msg.content,
    phase,
    timestamp: now,
  });

  // Achievements
  await checkAndAwardAchievements(connInfo.sessionCode, connInfo.participantId, connectionId, {
    event: "submission",
    phase,
    submissionCount,
    isFirstInPhase,
    comboCount: combo.count,
  });

  return { statusCode: 200, body: "Submitted" };
}

async function handleVote(connectionId: string, msg: Extract<ClientMessage, { action: "vote" }>) {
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
    await sendToConnection(connectionId, { type: "ERROR", message: "Already voted" });
    return { statusCode: 200, body: "Already voted" };
  }

  // Use client-specified phase to find the submission
  const phase = msg.phase || session.currentPhase;
  const submissions = await SessionRepo.getSubmissionsByPhase(connInfo.sessionCode, phase);
  const targetSub = submissions.find((s) => s.submissionId === msg.targetId);
  if (!targetSub) {
    await sendToConnection(connectionId, { type: "ERROR", message: "Submission not found" });
    return { statusCode: 400, body: "Submission not found" };
  }

  // Prevent self-voting
  if (targetSub.participantId === connInfo.participantId) {
    await sendToConnection(connectionId, { type: "ERROR", message: "Cannot vote on your own submission" });
    return { statusCode: 400, body: "Cannot self-vote" };
  }

  const newCount = await SessionRepo.incrementVote(connInfo.sessionCode, targetSub.sk);

  await broadcastAll(connInfo.sessionCode, {
    type: "VOTE_UPDATE",
    targetId: msg.targetId,
    voteCount: newCount,
    phase,
  });

  // Track vote count for achievements
  const voteGivenCount = await SessionRepo.incrementVoteGivenCount(connInfo.sessionCode, connInfo.participantId);

  const voterPoints = msg.voteType === "plusone" ? POINTS.PLUS_ONE : POINTS.GIVE_UPVOTE;
  const voterReason = msg.voteType === "plusone" ? "+1'd a tool!" : "Upvoted!";
  await awardPoints(connInfo.sessionCode, connInfo.participantId, connectionId, voterPoints, voterReason);

  // Award points to author
  const connections = await SessionRepo.getConnectionsBySession(connInfo.sessionCode);
  const authorConn = connections.find((c) => c.participantId === targetSub.participantId);
  if (authorConn) {
    const authorPoints = msg.voteType === "star" ? POINTS.RECEIVE_STAR : POINTS.RECEIVE_UPVOTE;
    const authorReason = msg.voteType === "star" ? "Your idea got a star!" : "Your submission got upvoted!";
    await awardPoints(connInfo.sessionCode, targetSub.participantId, authorConn.connectionId, authorPoints, authorReason);

    // Check popular opinion achievement for author
    await checkAndAwardAchievements(connInfo.sessionCode, targetSub.participantId, authorConn.connectionId, {
      event: "vote_received",
      phase,
      voteReceivedCount: newCount,
    });
  }

  // Check generous achievement for voter
  await checkAndAwardAchievements(connInfo.sessionCode, connInfo.participantId, connectionId, {
    event: "vote_given",
    phase,
    voteGivenCount,
  });

  // Activity
  const participant = await SessionRepo.getParticipant(connInfo.sessionCode, connInfo.participantId);
  if (participant) {
    await broadcastAll(connInfo.sessionCode, {
      type: "ACTIVITY",
      actorName: participant.displayName,
      action: msg.voteType === "star" ? "starred" : "upvoted",
      detail: targetSub.content.length > 30 ? `${targetSub.content.slice(0, 30)}...` : targetSub.content,
      phase,
      timestamp: new Date().toISOString(),
    });
  }

  return { statusCode: 200, body: "Voted" };
}

async function handleReact(connectionId: string, msg: Extract<ClientMessage, { action: "react" }>) {
  const connInfo = await SessionRepo.getConnectionInfo(connectionId);
  if (!connInfo) return { statusCode: 400, body: "Not connected" };

  // Use client-specified phase
  const phase = msg.phase;
  const submissions = await SessionRepo.getSubmissionsByPhase(connInfo.sessionCode, phase);
  const targetSub = submissions.find((s) => s.submissionId === msg.targetId);
  if (!targetSub) return { statusCode: 400, body: "Not found" };

  const reactions = await SessionRepo.addReaction(connInfo.sessionCode, targetSub.sk, msg.reaction);

  await broadcastAll(connInfo.sessionCode, {
    type: "REACTION",
    targetId: msg.targetId,
    reactions,
    phase,
  });

  await awardPoints(
    connInfo.sessionCode,
    connInfo.participantId,
    connectionId,
    POINTS.REACT_TO_STORY,
    "Reacted!",
  );

  return { statusCode: 200, body: "Reacted" };
}

async function handleRate(connectionId: string, msg: Extract<ClientMessage, { action: "rate" }>) {
  const connInfo = await SessionRepo.getConnectionInfo(connectionId);
  if (!connInfo) return { statusCode: 400, body: "Not connected" };

  const participant = await SessionRepo.getParticipant(connInfo.sessionCode, connInfo.participantId);
  if (!participant) return { statusCode: 400, body: "Participant not found" };

  // Check if this is a re-rate (existing rating for this participant+statement)
  const existingRating = await SessionRepo.getRating(connInfo.sessionCode, connInfo.participantId, msg.statementId);
  const isReRate = !!existingRating;

  const now = new Date().toISOString();
  const rating: Rating = {
    pk: `SESSION#${connInfo.sessionCode}`,
    sk: `RATING#${connInfo.participantId}#${msg.statementId}`,
    gsi1pk: `SESSION#${connInfo.sessionCode}#RATINGS#${msg.statementId}`,
    gsi1sk: `RATING#${connInfo.participantId}`,
    participantId: connInfo.participantId,
    participantName: participant.displayName,
    statementId: msg.statementId,
    rating: msg.rating,
    createdAt: existingRating?.createdAt || now,
    updatedAt: now,
  };
  await SessionRepo.saveRating(rating);

  // Query all ratings from the base table (strongly consistent) to avoid GSI eventual consistency issues
  const allRatings = await SessionRepo.getRatingsByStatementConsistent(connInfo.sessionCode, msg.statementId);
  const avg = allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length;

  await broadcastAll(connInfo.sessionCode, {
    type: "RATING_UPDATE",
    statementId: msg.statementId,
    averageRating: Math.round(avg * 10) / 10,
    totalRatings: allRatings.length,
  });

  // Only award points on first rating, not re-rates
  if (!isReRate) {
    await awardPoints(
      connInfo.sessionCode,
      connInfo.participantId,
      connectionId,
      POINTS.RATE_STATEMENT,
      "Rated a statement!",
    );
  }

  return { statusCode: 200, body: "Rated" };
}

async function handleTyping(connectionId: string, msg: Extract<ClientMessage, { action: "typing" }>) {
  // Lightweight: just broadcast a typing indicator
  const connInfo = await SessionRepo.getConnectionInfo(connectionId);
  if (!connInfo) return { statusCode: 400, body: "Not connected" };

  // We broadcast a simple typing event - the frontend aggregates counts
  await broadcast(connInfo.sessionCode, {
    type: "TYPING",
    phase: msg.phase,
    count: 1,
  }, connectionId);

  return { statusCode: 200, body: "Typing" };
}

async function handleFacilitator(
  connectionId: string,
  msg: Extract<ClientMessage, { action: "facilitator" }>,
) {
  const connInfo = await SessionRepo.getConnectionInfo(connectionId);
  if (!connInfo) return { statusCode: 400, body: "Not connected" };

  const session = await SessionRepo.getSession(connInfo.sessionCode);
  if (!session) return { statusCode: 400, body: "Session not found" };

  if (msg.token !== session.facilitatorToken) {
    await sendToConnection(connectionId, { type: "ERROR", message: "Not authorized" });
    return { statusCode: 403, body: "Not authorized" };
  }

  switch (msg.command) {
    case "next_phase":
    case "prev_phase": {
      const phases = session.phases || DEFAULT_PHASES;
      const phaseOrder = getPhaseOrder(phases);
      const phaseLabels = getPhaseLabels(phases);
      const currentIndex = phaseOrder.indexOf(session.currentPhase);
      const newIndex = msg.command === "next_phase"
        ? Math.min(currentIndex + 1, phaseOrder.length - 1)
        : Math.max(currentIndex - 1, 0);

      const newPhase = phaseOrder[newIndex];
      await SessionRepo.updatePhase(connInfo.sessionCode, newPhase);

      // Also manage unlockedPhases for free-roam
      const unlockedPhases = session.unlockedPhases || [session.currentPhase];
      if (!unlockedPhases.includes(newPhase)) {
        unlockedPhases.push(newPhase);
        await SessionRepo.updateUnlockedPhases(connInfo.sessionCode, unlockedPhases);
      }

      // Set spotlight to new phase
      await SessionRepo.setSpotlight(connInfo.sessionCode, newPhase);

      const submissions = await SessionRepo.getSubmissionsByPhase(connInfo.sessionCode, newPhase);

      // Check if this is a rate-type phase
      const ratePhase = phases.find(p => p.id === newPhase && p.type === "rate");
      let ratings: any[] | undefined;
      if (ratePhase) {
        ratings = [];
        const statements = ratePhase.statements || [];
        for (const stmt of statements) {
          const stmtRatings = await SessionRepo.getRatingsByStatement(connInfo.sessionCode, stmt.id);
          if (stmtRatings.length > 0) {
            const avg = stmtRatings.reduce((sum, r) => sum + r.rating, 0) / stmtRatings.length;
            ratings.push({
              statementId: stmt.id,
              averageRating: Math.round(avg * 10) / 10,
              totalRatings: stmtRatings.length,
            });
          }
        }
      }

      // Broadcast phase unlock
      await broadcastAll(connInfo.sessionCode, {
        type: "PHASE_UNLOCKED",
        phase: newPhase,
        unlockedPhases,
        submissions: submissions.map(formatSubmission),
      });

      // Also broadcast spotlight
      await broadcastAll(connInfo.sessionCode, {
        type: "SPOTLIGHT",
        phase: newPhase,
      });

      // Backward compat: also send PHASE_CHANGE
      await broadcastAll(connInfo.sessionCode, {
        type: "PHASE_CHANGE",
        phase: newPhase,
        phaseLabel: phaseLabels[newPhase] || newPhase,
        submissions: submissions.map(formatSubmission),
        ratings,
      });

      break;
    }

    case "unlock_phase": {
      const phases = session.phases || DEFAULT_PHASES;
      const phaseOrder = getPhaseOrder(phases);
      if (!msg.phase || !phaseOrder.includes(msg.phase)) {
        await sendToConnection(connectionId, { type: "ERROR", message: "Invalid phase" });
        return { statusCode: 400, body: "Invalid phase" };
      }
      const unlockedPhases = session.unlockedPhases || [session.currentPhase];
      if (!unlockedPhases.includes(msg.phase)) {
        unlockedPhases.push(msg.phase);
        await SessionRepo.updateUnlockedPhases(connInfo.sessionCode, unlockedPhases);
        await SessionRepo.updatePhase(connInfo.sessionCode, msg.phase);
      }
      const submissions = await SessionRepo.getSubmissionsByPhase(connInfo.sessionCode, msg.phase);
      await broadcastAll(connInfo.sessionCode, {
        type: "PHASE_UNLOCKED",
        phase: msg.phase,
        unlockedPhases,
        submissions: submissions.map(formatSubmission),
      });
      break;
    }

    case "spotlight": {
      const spotlightPhase = msg.phase || null;
      await SessionRepo.setSpotlight(connInfo.sessionCode, spotlightPhase, msg.message);
      if (spotlightPhase) {
        await broadcastAll(connInfo.sessionCode, {
          type: "SPOTLIGHT",
          phase: spotlightPhase,
          message: msg.message,
        });
      }
      break;
    }

    case "quick_poll": {
      const pollId = crypto.randomUUID().slice(0, 8);
      await broadcastAll(connInfo.sessionCode, {
        type: "QUICK_POLL",
        pollId,
        question: msg.message || "Quick vote!",
        options: msg.pollOptions || ["Yes", "No"],
      });
      break;
    }

    case "start_timer": {
      const duration = msg.duration || 60;
      const endsAt = new Date(Date.now() + duration * 1000).toISOString();
      await broadcastAll(connInfo.sessionCode, {
        type: "TIMER_START",
        duration,
        endsAt,
      });
      break;
    }

    case "cancel_timer": {
      await broadcastAll(connInfo.sessionCode, {
        type: "TIMER_END",
      });
      break;
    }
  }

  return { statusCode: 200, body: "OK" };
}

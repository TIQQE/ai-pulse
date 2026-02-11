import type { Phase } from "./session";

export type ClientMessage =
  | { action: "join"; sessionCode: string; displayName: string }
  | { action: "submit"; content: string; toolRef?: string; submissionType?: "win" | "challenge" }
  | { action: "vote"; targetId: string; voteType: "upvote" | "star" | "plusone" }
  | { action: "react"; targetId: string; reaction: string }
  | { action: "rate"; statementId: string; rating: number }
  | { action: "facilitator"; command: "next_phase" | "prev_phase"; token: string };

export type ServerMessage =
  | { type: "JOINED"; participantId: string; displayName: string; participantCount: number; sessionName: string; currentPhase: Phase }
  | { type: "PARTICIPANT_JOINED"; displayName: string; participantCount: number }
  | { type: "PHASE_CHANGE"; phase: Phase; phaseLabel: string; submissions: any[]; ratings?: any[] }
  | { type: "NEW_SUBMISSION"; submission: { submissionId: string; participantName: string; content: string; toolRef?: string; voteCount: number; submissionType?: string } }
  | { type: "VOTE_UPDATE"; targetId: string; voteCount: number }
  | { type: "REACTION"; targetId: string; reactions: Record<string, number> }
  | { type: "RATING_UPDATE"; statementId: string; averageRating: number; totalRatings: number }
  | { type: "LEADERBOARD_UPDATE"; leaderboard: { participantId: string; displayName: string; points: number }[] }
  | { type: "POINTS_EARNED"; points: number; reason: string; totalPoints: number }
  | { type: "ERROR"; message: string };

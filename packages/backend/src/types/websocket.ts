import type { Phase, PhaseDefinition } from "./session";

export type ClientMessage =
  | { action: "join"; sessionCode: string; displayName: string; participantId?: string }
  | { action: "submit"; content: string; phase: Phase; toolRef?: string; submissionType?: "win" | "challenge" }
  | { action: "vote"; targetId: string; phase: Phase; voteType: "upvote" | "star" | "plusone" }
  | { action: "react"; targetId: string; phase: Phase; reaction: string }
  | { action: "rate"; statementId: string; rating: number }
  | { action: "typing"; phase: Phase }
  | {
      action: "facilitator";
      command: "next_phase" | "prev_phase" | "unlock_phase" | "spotlight" | "quick_poll" | "start_timer" | "cancel_timer";
      token: string;
      phase?: Phase;
      message?: string;
      pollOptions?: string[];
      duration?: number;
    };

export type ServerMessage =
  | {
      type: "JOINED";
      participantId: string;
      displayName: string;
      participantCount: number;
      sessionName: string;
      currentPhase: Phase;
      unlockedPhases: Phase[];
      spotlightPhase?: Phase;
      spotlightMessage?: string;
      submissionsByPhase: Record<string, any[]>;
      ratings?: any[];
      phases: PhaseDefinition[];
    }
  | { type: "PARTICIPANT_JOINED"; displayName: string; participantCount: number }
  | { type: "PHASE_CHANGE"; phase: Phase; phaseLabel: string; submissions: any[]; ratings?: any[] }
  | { type: "PHASE_UNLOCKED"; phase: Phase; unlockedPhases: Phase[]; submissions: any[] }
  | { type: "SPOTLIGHT"; phase: Phase; message?: string }
  | { type: "ACTIVITY"; actorName: string; action: string; detail: string; phase: Phase; timestamp: string }
  | { type: "ACHIEVEMENT"; participantId: string; achievement: { id: string; name: string; description: string; icon: string } }
  | { type: "COMBO_UPDATE"; combo: number; multiplier: number }
  | { type: "TYPING"; phase: Phase; count: number }
  | { type: "QUICK_POLL"; pollId: string; question: string; options: string[] }
  | { type: "POLL_RESULT"; pollId: string; results: Record<string, number> }
  | { type: "TIMER_START"; duration: number; endsAt: string }
  | { type: "TIMER_END" }
  | {
      type: "NEW_SUBMISSION";
      submission: {
        submissionId: string;
        participantId: string;
        participantName: string;
        content: string;
        toolRef?: string;
        voteCount: number;
        submissionType?: string;
        phase: Phase;
      };
    }
  | { type: "VOTE_UPDATE"; targetId: string; voteCount: number; phase: Phase }
  | { type: "REACTION"; targetId: string; reactions: Record<string, number>; phase: Phase }
  | { type: "RATING_UPDATE"; statementId: string; averageRating: number; totalRatings: number }
  | {
      type: "LEADERBOARD_UPDATE";
      leaderboard: { participantId: string; displayName: string; points: number }[];
    }
  | { type: "POINTS_EARNED"; points: number; reason: string; totalPoints: number; combo?: number; multiplier?: number }
  | { type: "ERROR"; message: string };

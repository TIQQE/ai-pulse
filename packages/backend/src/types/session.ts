export type Phase =
  | "LOBBY"
  | "TOOL_DISCOVERY"
  | "USE_CASE_SHARING"
  | "EXPERIENCE_RATING"
  | "IDEA_GENERATION"
  | "RESULTS";

export const PHASE_ORDER: Phase[] = [
  "LOBBY",
  "TOOL_DISCOVERY",
  "USE_CASE_SHARING",
  "EXPERIENCE_RATING",
  "IDEA_GENERATION",
  "RESULTS",
];

export const PHASE_LABELS: Record<Phase, string> = {
  LOBBY: "Lobby",
  TOOL_DISCOVERY: "What AI tools do you use?",
  USE_CASE_SHARING: "How do you use them?",
  EXPERIENCE_RATING: "What works? What doesn't?",
  IDEA_GENERATION: "How could AI support us better?",
  RESULTS: "Results",
};

export interface Session {
  pk: string;
  sk: string;
  gsi1pk: string;
  gsi1sk: string;
  sessionCode: string;
  name: string;
  facilitatorName: string;
  facilitatorToken: string;
  currentPhase: Phase;
  createdAt: string;
  status: "active" | "completed";
}

export interface Participant {
  pk: string;
  sk: string;
  gsi1pk: string;
  gsi1sk: string;
  participantId: string;
  displayName: string;
  sessionCode: string;
  points: number;
  joinedAt: string;
}

export interface Connection {
  pk: string;
  sk: string;
  gsi1pk: string;
  gsi1sk: string;
  connectionId: string;
  sessionCode: string;
  participantId: string;
  connectedAt: string;
}

export interface Submission {
  pk: string;
  sk: string;
  gsi1pk: string;
  gsi1sk: string;
  submissionId: string;
  participantId: string;
  participantName: string;
  phase: Phase;
  content: string;
  toolRef?: string;
  voteCount: number;
  reactions: Record<string, number>;
  createdAt: string;
}

export interface Vote {
  pk: string;
  sk: string;
  participantId: string;
  targetId: string;
  voteType: "upvote" | "star" | "plusone";
  createdAt: string;
}

export interface Rating {
  pk: string;
  sk: string;
  gsi1pk: string;
  gsi1sk: string;
  participantId: string;
  participantName: string;
  statementId: string;
  rating: number;
  createdAt: string;
}

export const RATING_STATEMENTS = [
  { id: "time-saving", text: "AI saves me significant time in my daily work" },
  { id: "trust-output", text: "I trust AI-generated output without heavy review" },
  { id: "confident", text: "I feel confident using AI tools" },
  { id: "easy-integrate", text: "AI tools are easy to integrate into my workflow" },
  { id: "want-more", text: "I wish I could use AI for more tasks" },
];

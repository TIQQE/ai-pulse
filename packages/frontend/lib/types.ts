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

export const PHASE_ICONS: Record<Phase, string> = {
  LOBBY: "Users",
  TOOL_DISCOVERY: "Wrench",
  USE_CASE_SHARING: "MessageSquare",
  EXPERIENCE_RATING: "Star",
  IDEA_GENERATION: "Lightbulb",
  RESULTS: "Trophy",
};

export const RATING_STATEMENTS = [
  { id: "time-saving", text: "AI saves me significant time in my daily work" },
  { id: "trust-output", text: "I trust AI-generated output without heavy review" },
  { id: "confident", text: "I feel confident using AI tools" },
  { id: "easy-integrate", text: "AI tools are easy to integrate into my workflow" },
  { id: "want-more", text: "I wish I could use AI for more tasks" },
];

export interface SubmissionData {
  submissionId: string;
  participantName: string;
  content: string;
  toolRef?: string;
  voteCount: number;
  reactions?: Record<string, number>;
  submissionType?: string;
}

export interface LeaderboardEntry {
  participantId: string;
  displayName: string;
  points: number;
}

export interface RatingData {
  statementId: string;
  averageRating: number;
  totalRatings: number;
}

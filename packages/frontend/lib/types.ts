export type Phase = string;

export interface PhaseDefinition {
  id: string;
  title: string;
  shortLabel: string;
  type: "brainstorm" | "discuss" | "rate";
  prompt: string;
  icon: string;
  accentColor: string;
  voteStyle?: "plusone" | "upvote" | "star";
  placeholder?: string;
  statements?: { id: string; text: string }[];
  storyCategories?: { id: string; label: string; color: string }[];
  linkedPhaseId?: string;
}

export const DEFAULT_PHASES: PhaseDefinition[] = [
  {
    id: "tool-discovery",
    title: "What AI tools do you use?",
    shortLabel: "Tools",
    type: "brainstorm",
    prompt: "Submit the tools you use, +1 ones you also use",
    icon: "Wrench",
    accentColor: "#BFFF00",
    voteStyle: "plusone",
    placeholder: "e.g. ChatGPT, Copilot, Claude...",
  },
  {
    id: "use-case-sharing",
    title: "How do you use them?",
    shortLabel: "Uses",
    type: "discuss",
    prompt: "Share how you use AI tools in your work",
    icon: "MessageSquare",
    accentColor: "#00E5CC",
    linkedPhaseId: "tool-discovery",
  },
  {
    id: "experience-rating",
    title: "What works? What doesn't?",
    shortLabel: "Experience",
    type: "rate",
    prompt: "Rate these statements, then share your stories",
    icon: "Star",
    accentColor: "#FFB800",
    statements: [
      { id: "time-saving", text: "AI saves me significant time in my daily work" },
      { id: "trust-output", text: "I trust AI-generated output without heavy review" },
      { id: "confident", text: "I feel confident using AI tools" },
      { id: "easy-integrate", text: "AI tools are easy to integrate into my workflow" },
      { id: "want-more", text: "I wish I could use AI for more tasks" },
    ],
    storyCategories: [
      { id: "win", label: "Win", color: "#10b981" },
      { id: "challenge", label: "Challenge", color: "#f97316" },
    ],
  },
  {
    id: "idea-generation",
    title: "How could AI support us better?",
    shortLabel: "Ideas",
    type: "brainstorm",
    prompt: "Share your ideas for better AI integration",
    icon: "Lightbulb",
    accentColor: "#FF4F6F",
    voteStyle: "star",
    placeholder: "My idea for better AI support...",
  },
];

export function getPhaseOrder(phases: PhaseDefinition[]): string[] {
  return ["LOBBY", ...phases.map(p => p.id), "RESULTS"];
}

export function getPhaseAccent(phaseId: string, phases: PhaseDefinition[]): { color: string; glow: string } {
  if (phaseId === "LOBBY") return { color: "#64748B", glow: "rgba(100,116,139,0.15)" };
  if (phaseId === "RESULTS") return { color: "#FFD700", glow: "rgba(255,215,0,0.15)" };
  const def = phases.find(p => p.id === phaseId);
  if (!def) return { color: "#64748B", glow: "rgba(100,116,139,0.15)" };
  const hex = def.accentColor;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return { color: hex, glow: `rgba(${r},${g},${b},0.15)` };
}

export function getPhaseLabel(phaseId: string, phases: PhaseDefinition[]): string {
  if (phaseId === "LOBBY") return "Lobby";
  if (phaseId === "RESULTS") return "Results";
  return phases.find(p => p.id === phaseId)?.title || phaseId;
}

export function getPhaseShortLabel(phaseId: string, phases: PhaseDefinition[]): string {
  if (phaseId === "LOBBY") return "Lobby";
  if (phaseId === "RESULTS") return "Results";
  return phases.find(p => p.id === phaseId)?.shortLabel || phaseId;
}

export function getPhaseIcon(phaseId: string, phases: PhaseDefinition[]): string {
  if (phaseId === "LOBBY") return "Users";
  if (phaseId === "RESULTS") return "Trophy";
  return phases.find(p => p.id === phaseId)?.icon || "Circle";
}

export function getPhaseDef(phaseId: string, phases: PhaseDefinition[]): PhaseDefinition | undefined {
  return phases.find(p => p.id === phaseId);
}

// Backward-compatible constants derived from DEFAULT_PHASES
export const PHASE_ORDER = getPhaseOrder(DEFAULT_PHASES);
export const PHASE_LABELS: Record<string, string> = Object.fromEntries(
  PHASE_ORDER.map(id => [id, getPhaseLabel(id, DEFAULT_PHASES)])
);
export const PHASE_SHORT_LABELS: Record<string, string> = Object.fromEntries(
  PHASE_ORDER.map(id => [id, getPhaseShortLabel(id, DEFAULT_PHASES)])
);
export const PHASE_ICONS: Record<string, string> = Object.fromEntries(
  PHASE_ORDER.map(id => [id, getPhaseIcon(id, DEFAULT_PHASES)])
);
export const PHASE_ACCENT: Record<string, { color: string; glow: string }> = Object.fromEntries(
  PHASE_ORDER.map(id => [id, getPhaseAccent(id, DEFAULT_PHASES)])
);

export const RATING_STATEMENTS = [
  { id: "time-saving", text: "AI saves me significant time in my daily work" },
  { id: "trust-output", text: "I trust AI-generated output without heavy review" },
  { id: "confident", text: "I feel confident using AI tools" },
  { id: "easy-integrate", text: "AI tools are easy to integrate into my workflow" },
  { id: "want-more", text: "I wish I could use AI for more tasks" },
];

export const REACTIONS = ["fire", "lightbulb", "mind-blown", "clap", "bullseye"] as const;
export type Reaction = (typeof REACTIONS)[number];
export const REACTION_EMOJIS: Record<Reaction, string> = {
  fire: "\uD83D\uDD25",
  lightbulb: "\uD83D\uDCA1",
  "mind-blown": "\uD83E\uDD2F",
  clap: "\uD83D\uDC4F",
  bullseye: "\uD83C\uDFAF",
};

export interface SubmissionData {
  submissionId: string;
  participantId: string;
  participantName: string;
  content: string;
  toolRef?: string;
  voteCount: number;
  reactions?: Record<string, number>;
  submissionType?: string;
  phase: string;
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

export interface ActivityItem {
  id: string;
  actorName: string;
  action: string;
  detail: string;
  phase: string;
  timestamp: string;
}

export interface AchievementData {
  id: string;
  name: string;
  description: string;
  icon: string;
}

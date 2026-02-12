export type Phase = string;

export interface PhaseDefinition {
  id: string;
  title: string;
  shortLabel: string;
  type: "brainstorm" | "discuss" | "rate";
  prompt: string;
  icon: string;
  accentColor: string;
  // brainstorm options
  voteStyle?: "plusone" | "upvote" | "star";
  placeholder?: string;
  // rate options
  statements?: { id: string; text: string }[];
  storyCategories?: { id: string; label: string; color: string }[];
  // discuss options
  linkedPhaseId?: string;
}

export const RATING_STATEMENTS = [
  { id: "time-saving", text: "AI saves me significant time in my daily work" },
  { id: "trust-output", text: "I trust AI-generated output without heavy review" },
  { id: "confident", text: "I feel confident using AI tools" },
  { id: "easy-integrate", text: "AI tools are easy to integrate into my workflow" },
  { id: "want-more", text: "I wish I could use AI for more tasks" },
];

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
    statements: RATING_STATEMENTS,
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

// Keep PHASE_ORDER as default for backward compat
export const PHASE_ORDER = getPhaseOrder(DEFAULT_PHASES);

export function getPhaseLabels(phases: PhaseDefinition[]): Record<string, string> {
  const labels: Record<string, string> = { LOBBY: "Lobby", RESULTS: "Results" };
  for (const p of phases) labels[p.id] = p.title;
  return labels;
}

export const PHASE_LABELS = getPhaseLabels(DEFAULT_PHASES);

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
  unlockedPhases: Phase[];
  spotlightPhase?: Phase;
  spotlightMessage?: string;
  createdAt: string;
  status: "active" | "completed";
  phases?: PhaseDefinition[];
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
  lastSubmissionAt?: string;
  comboCount?: number;
  achievements?: string[];
  submissionCount?: number;
  voteGivenCount?: number;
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
  submissionType?: string;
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
  updatedAt?: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first", name: "First!", description: "First to submit in a phase", icon: "Zap" },
  { id: "speed-demon", name: "Speed Demon", description: "3 submissions in 60 seconds", icon: "Flame" },
  { id: "popular", name: "Popular Opinion", description: "Submission gets 5+ votes", icon: "TrendingUp" },
  { id: "prolific", name: "Prolific", description: "10+ total submissions", icon: "PenTool" },
  { id: "generous", name: "Generous", description: "Voted on 10+ items", icon: "Heart" },
];

export const CODE_ADJECTIVES = [
  "swift", "bold", "neon", "wild", "cool", "epic", "hyper", "mega", "vivid", "rapid",
  "bright", "sharp", "lucid", "prime", "turbo", "cosmic", "sonic", "azure", "blaze", "frost",
  "pixel", "cyber", "nova", "ultra", "zen", "lush", "stark", "crisp", "lunar", "solar",
  "astral", "gleam", "surge", "drift", "pulse", "flux", "warp", "apex", "zest", "glow",
  "edge", "echo", "storm", "ember", "forge", "nexus", "prism", "vapor", "orbit", "quark",
];

export const CODE_NOUNS = [
  "fox", "hawk", "wave", "spark", "fern", "node", "byte", "core", "beam", "jade",
  "reef", "bolt", "pike", "lynx", "mesa", "dusk", "dawn", "palm", "arch", "hive",
  "loop", "grid", "disk", "coil", "lens", "axis", "helm", "cove", "vale", "peak",
  "dale", "glen", "mist", "sage", "lark", "wren", "crow", "dove", "bass", "riff",
  "drum", "tune", "fuse", "chip", "wire", "code", "data", "link", "port", "sync",
];

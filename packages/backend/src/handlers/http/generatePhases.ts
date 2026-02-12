import type { APIGatewayProxyHandlerV2 } from "aws-lambda";
import { notOk400, notOk500, ok } from "@/libs/response";

import { Resource } from "sst";

const AVAILABLE_ICONS = [
  "Wrench", "MessageSquare", "Star", "Lightbulb", "Heart", "Zap", "Target",
  "BookOpen", "Users", "Globe", "Layers", "Compass", "Rocket", "Shield",
  "Brain", "Puzzle", "TrendingUp", "BarChart3", "Megaphone", "Palette",
];

const ACCENT_COLORS = [
  "#BFFF00", "#00E5CC", "#FFB800", "#FF4F6F", "#00B4FF", "#A855F7",
  "#F43F5E", "#10B981", "#F59E0B", "#6366F1",
];

export const handler: APIGatewayProxyHandlerV2 = async (event) => {
  try {
    const apiKey = (Resource as any).OpenAIApiKey.value as string;
    if (!apiKey) {
      return notOk500(new Error("OpenAI API key not configured"));
    }

    const body = JSON.parse(event.body || "{}");
    const { description } = body;

    if (!description || typeof description !== "string") {
      return notOk400("description is required");
    }

    const systemPrompt = `You are a workshop designer. Given a description of a workshop or meeting topic, create 3-5 interactive phases for participants. Each phase should have a specific interaction type.

Available phase types:
- "brainstorm": Participants submit short text items, others can vote. Good for collecting ideas, tools, suggestions. Has voteStyle: "plusone" (for collecting/counting), "upvote" (for ranking), or "star" (for favorites).
- "discuss": Participants submit longer text linked to categories from a previous brainstorm phase. Good for elaborating on items collected earlier. Set linkedPhaseId to the id of the brainstorm phase to link to.
- "rate": Participants rate 3-5 statements on a 1-5 scale and share categorized stories. Good for measuring sentiment, gathering experiences. Include statements array and storyCategories array.

Rules:
- Create 3-5 phases (not counting Lobby/Results which are automatic)
- Each phase needs a unique id (lowercase, hyphenated, e.g. "team-tools")
- shortLabel must be 1-2 words max
- title should be a question or action prompt
- prompt is the instruction shown to participants
- Pick icons from: ${AVAILABLE_ICONS.join(", ")}
- Pick accent colors from: ${ACCENT_COLORS.join(", ")} (each phase should have a different color)
- For "rate" phases, include 3-5 relevant statements and 2 story categories
- For "discuss" phases, set linkedPhaseId to reference a brainstorm phase
- Make phases flow logically

Respond with ONLY a JSON array of phase objects, no markdown, no explanation.`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: description },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenAI API error:", errorText);
      return notOk500(new Error("Failed to generate phases"));
    }

    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content || "[]";

    // Parse the JSON response, stripping any markdown code fences
    const cleaned = content.replace(/```json?\n?/g, "").replace(/```\n?/g, "").trim();
    const phases = JSON.parse(cleaned);

    return ok({ phases });
  } catch (error) {
    console.error("Error generating phases:", error);
    return notOk500(error instanceof Error ? error : new Error("Failed to generate phases"));
  }
};

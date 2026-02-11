import { SessionRepo } from "./sessionRepo";
import { RATING_STATEMENTS } from "@/types/session";

export async function generateMarkdown(sessionCode: string): Promise<string> {
  const session = await SessionRepo.getSession(sessionCode);
  if (!session) throw new Error("Session not found");

  const participants = await SessionRepo.getParticipants(sessionCode);
  const toolSubmissions = await SessionRepo.getSubmissionsByPhase(
    sessionCode,
    "TOOL_DISCOVERY"
  );
  const useCaseSubmissions = await SessionRepo.getSubmissionsByPhase(
    sessionCode,
    "USE_CASE_SHARING"
  );
  const experienceSubmissions = await SessionRepo.getSubmissionsByPhase(
    sessionCode,
    "EXPERIENCE_RATING"
  );
  const ideaSubmissions = await SessionRepo.getSubmissionsByPhase(
    sessionCode,
    "IDEA_GENERATION"
  );

  const lines: string[] = [];

  lines.push(`# AI Pulse: ${session.name}`);
  lines.push(
    `**Date**: ${new Date(session.createdAt).toLocaleDateString()}`
  );
  lines.push(`**Participants**: ${participants.length}`);
  lines.push("");
  lines.push("---");
  lines.push("");
  lines.push("## Participants");
  lines.push(participants.map((p) => p.displayName).join(", "));
  lines.push("");
  lines.push("---");
  lines.push("");

  // Round 1: Tools
  lines.push("## Round 1: AI Tools We Use");
  lines.push("");
  if (toolSubmissions.length > 0) {
    const toolMap = new Map<
      string,
      { count: number; names: string[] }
    >();
    for (const sub of toolSubmissions) {
      const key = sub.content.toLowerCase().trim();
      const existing = toolMap.get(key);
      if (existing) {
        existing.count += 1 + sub.voteCount;
        if (!existing.names.includes(sub.content))
          existing.names.push(sub.content);
      } else {
        toolMap.set(key, {
          count: 1 + sub.voteCount,
          names: [sub.content],
        });
      }
    }
    const sorted = [...toolMap.entries()].sort(
      (a, b) => b[1].count - a[1].count
    );
    lines.push("### Tools (by popularity)");
    sorted.forEach(([, tool], i) => {
      lines.push(
        `${i + 1}. **${tool.names[0]}** - mentioned by ${tool.count} people`
      );
    });
  } else {
    lines.push("*No tools were submitted*");
  }
  lines.push("");
  lines.push("---");
  lines.push("");

  // Round 2: Use Cases
  lines.push("## Round 2: How We Use AI");
  lines.push("");
  if (useCaseSubmissions.length > 0) {
    const byTool = new Map<string, typeof useCaseSubmissions>();
    for (const sub of useCaseSubmissions) {
      const tool = sub.toolRef || "General";
      if (!byTool.has(tool)) byTool.set(tool, []);
      byTool.get(tool)!.push(sub);
    }
    for (const [tool, subs] of byTool) {
      lines.push(`### ${tool}`);
      const sorted = subs.sort((a, b) => b.voteCount - a.voteCount);
      for (const sub of sorted) {
        const votes =
          sub.voteCount > 0 ? ` (${sub.voteCount} upvotes)` : "";
        lines.push(
          `- "${sub.content}" - *${sub.participantName}*${votes}`
        );
      }
      lines.push("");
    }
  } else {
    lines.push("*No use cases were submitted*");
  }
  lines.push("---");
  lines.push("");

  // Round 3: Experience
  lines.push("## Round 3: Our Experience");
  lines.push("");
  lines.push("### Sentiment Ratings (1-5 scale)");
  lines.push("| Statement | Average | Responses |");
  lines.push("|-----------|---------|-----------|");
  for (const stmt of RATING_STATEMENTS) {
    const ratings = await SessionRepo.getRatingsByStatement(
      sessionCode,
      stmt.id
    );
    if (ratings.length > 0) {
      const avg =
        ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;
      lines.push(
        `| ${stmt.text} | ${avg.toFixed(1)} | ${ratings.length} |`
      );
    } else {
      lines.push(`| ${stmt.text} | - | 0 |`);
    }
  }
  lines.push("");

  const wins = experienceSubmissions.filter((s) => s.toolRef === "win");
  const challenges = experienceSubmissions.filter(
    (s) => s.toolRef === "challenge"
  );

  if (wins.length > 0) {
    lines.push("### Wins");
    for (const sub of wins) {
      lines.push(`- "${sub.content}" - *${sub.participantName}*`);
    }
    lines.push("");
  }

  if (challenges.length > 0) {
    lines.push("### Challenges");
    for (const sub of challenges) {
      lines.push(`- "${sub.content}" - *${sub.participantName}*`);
    }
    lines.push("");
  }

  lines.push("---");
  lines.push("");

  // Round 4: Ideas
  lines.push("## Round 4: Ideas for Better AI Support");
  lines.push("");
  if (ideaSubmissions.length > 0) {
    lines.push("### Top Ideas (by votes)");
    const sorted = ideaSubmissions.sort(
      (a, b) => b.voteCount - a.voteCount
    );
    sorted.forEach((sub, i) => {
      const stars =
        sub.voteCount > 0 ? ` (${sub.voteCount} stars)` : "";
      lines.push(
        `${i + 1}. **"${sub.content}"** - *${sub.participantName}*${stars}`
      );
    });
  } else {
    lines.push("*No ideas were submitted*");
  }
  lines.push("");
  lines.push("---");
  lines.push("");

  // Leaderboard
  lines.push("## Leaderboard");
  lines.push("");
  lines.push("| Rank | Name | Points | Title |");
  lines.push("|------|------|--------|-------|");
  const sorted = participants.sort((a, b) => b.points - a.points);
  sorted.forEach((p, i) => {
    let title = "AI Explorer";
    if (i === 0) title = "AI Visionary";
    else if (i === 1) title = "Prompt Master";
    else if (i === 2) title = "Digital Pioneer";
    else if (i < sorted.length / 2) title = "AI Enthusiast";
    lines.push(
      `| ${i + 1} | ${p.displayName} | ${p.points} | ${title} |`
    );
  });
  lines.push("");
  lines.push("---");
  lines.push("");
  lines.push(
    `*Generated by AI Pulse on ${new Date().toLocaleDateString()}*`
  );

  return lines.join("\n");
}

import type { Annotation, Project, Reaction, ReactionKind, SummaryDraft, SummarySection } from "./types";

/**
 * The evidence behind a summary: annotations grouped by kind and passage, plus counts of who took part,
 * so readers can judge representativeness. The written summary itself (AI draft, team-edited) lives in
 * summary-draft.ts and cites these same annotations.
 */

export interface PassageFinding {
  passageId: string;
  heading: string;
  annotations: Annotation[];
}

export interface Summary {
  participants: number;
  annotations: number;
  reactions: number;
  /** Questions: features people did not understand. */
  misunderstood: PassageFinding[];
  /** "This would affect me because…": failure modes raised from lived experience. */
  failureModes: PassageFinding[];
  /** Contested clauses, most contested first. */
  contested: PassageFinding[];
  /** What people endorsed. */
  endorsed: PassageFinding[];
  reactionsByPassage: Record<string, Record<ReactionKind, number>>;
}

function group(project: Project, list: Annotation[]): PassageFinding[] {
  return project.artifact.passages
    .map((p) => ({
      passageId: p.id,
      heading: p.heading,
      annotations: list.filter((a) => a.passageId === p.id),
    }))
    .filter((f) => f.annotations.length > 0)
    .sort((x, y) => y.annotations.length - x.annotations.length);
}

export function buildSummary(
  project: Project,
  allAnnotations: Annotation[],
  allReactions: Reaction[],
): Summary {
  const annotations = allAnnotations.filter((a) => a.projectId === project.id);
  const reactions = allReactions.filter((r) => r.projectId === project.id);
  const people = new Set([
    ...annotations.map((a) => a.participantId),
    ...reactions.map((r) => r.participantId),
  ]);

  const reactionsByPassage: Summary["reactionsByPassage"] = {};
  for (const p of project.artifact.passages) {
    reactionsByPassage[p.id] = { clear: 0, unclear: 0, worried: 0, hopeful: 0 };
  }
  for (const r of reactions) reactionsByPassage[r.passageId] && reactionsByPassage[r.passageId][r.kind]++;

  const byKind = (k: Annotation["kind"]) => group(project, annotations.filter((a) => a.kind === k));

  return {
    participants: people.size,
    annotations: annotations.length,
    reactions: reactions.length,
    misunderstood: byKind("question"),
    failureModes: byKind("affects_me"),
    contested: byKind("contest"),
    endorsed: byKind("agree"),
    reactionsByPassage,
  };
}

/**
 * Markdown export of the team's summary. Each point carries footnote-style references to the
 * comments behind it, so the summary stays traceable wherever it's pasted.
 */
export function summaryToMarkdown(
  project: Project,
  s: Summary,
  draft: SummaryDraft,
  annotations: Annotation[],
  sectionLabels: Record<SummarySection, string>,
  sectionOrder: SummarySection[],
): string {
  // Comment numbers match the summary page: position in `annotations` (oldest first), from 1.
  const byId = new Map(annotations.map((a) => [a.id, a]));
  const numberOf = new Map(annotations.map((a, i) => [a.id, i + 1]));
  const cited = new Set<string>();
  const ref = (id: string) => {
    cited.add(id);
    return `[${numberOf.get(id)}]`;
  };
  const status = draft.reviewedAt
    ? `Reviewed by ${draft.reviewedBy || "the team"} on ${draft.reviewedAt.slice(0, 10)}.`
    : "DRAFT: not yet reviewed by the team.";
  const origin = draft.draftedBy === "outline" ? "Written by the team from an outline." : `Drafted by AI (${draft.draftedBy})${draft.editedAt ? " and edited by the team" : ""}.`;

  let out = `# Summary: ${project.artifact.title}\n\n${status} ${origin}\n\n`;
  out += `Goal: ${project.goal.statement}\n\nWho took part: ${s.participants} people, ${s.annotations} comments, ${s.reactions} reactions.\n\n`;
  if (draft.overview) out += `${draft.overview}\n`;
  for (const sec of sectionOrder) {
    const pts = draft.points.filter((p) => p.section === sec);
    if (!pts.length) continue;
    out += `\n## ${sectionLabels[sec]}\n\n`;
    out += pts.map((p) => `- ${p.text} ${p.annotationIds.filter((id) => byId.has(id)).map(ref).join("")}`.trimEnd()).join("\n") + "\n";
  }
  if (cited.size) {
    out += `\n## Comments cited\n\n`;
    for (const id of [...cited].sort((x, y) => numberOf.get(x)! - numberOf.get(y)!)) {
      const a = byId.get(id)!;
      const n = numberOf.get(id);
      const passage = project.artifact.passages.find((p) => p.id === a.passageId)?.heading ?? "";
      out += `${n}. "${a.text}" (${a.author}, on ${passage})\n`;
    }
  }
  return out;
}

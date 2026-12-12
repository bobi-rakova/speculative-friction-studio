import type { Annotation, Project, Reaction, ReactionKind } from "./types";

/**
 * The team summary: the bridge from fiction back to the product.
 * Deterministic and fully traceable: every item links to the annotations behind it,
 * and the header shows who took part, so readers can judge representativeness.
 * (An AI-drafted narrative can sit on top of this later; it should cite these same items.)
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

/** Plain-text export the team can paste into a roadmap ticket or an audit file. */
export function summaryToMarkdown(project: Project, s: Summary): string {
  const section = (title: string, items: PassageFinding[]) =>
    items.length === 0
      ? ""
      : `\n## ${title}\n\n` +
        items
          .map(
            (f) =>
              `- **${f.heading}** (${f.annotations.length})\n` +
              f.annotations.map((a) => `  - "${a.text}" (${a.author})`).join("\n"),
          )
          .join("\n") +
        "\n";
  return (
    `# Summary: ${project.artifact.title}\n\n` +
    `Goal: ${project.goal.statement}\n\n` +
    `Grounded in: ${project.grounding.subject} (${project.grounding.sourceUrl})\n\n` +
    `Who took part: ${s.participants} people, ${s.annotations} annotations, ${s.reactions} reactions.\n` +
    section("Contested clauses", s.contested) +
    section("Features people did not understand", s.misunderstood) +
    section("Failure modes users raised", s.failureModes) +
    section("What people endorsed", s.endorsed)
  );
}

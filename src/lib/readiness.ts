import { getTemplate } from "./templates";
import type { Project } from "./types";

export type StepId = "goal" | "ground" | "world" | "make" | "engage" | "review" | "publish";

export const STEPS: { id: StepId; label: string; blurb: string }[] = [
  { id: "goal", label: "Set the goal", blurb: "Who should come away knowing what" },
  { id: "ground", label: "Ground it", blurb: "The real product page it's about" },
  { id: "world", label: "Worldbuild", blurb: "One person, one moment, 1–3 years out" },
  { id: "make", label: "Build the artifact", blurb: "Pick a template and write it" },
  { id: "engage", label: "Choose how others engage", blurb: "Annotate, contest, fork; who can see it" },
  { id: "review", label: "Get a second read", blurb: "Optional sign-off from a colleague" },
  { id: "publish", label: "Publish", blurb: "Private link or public library" },
];

const isUrl = (s: string) => {
  try {
    const u = new URL(s);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
};

/** Returns, per step, the things still missing. An empty list means the step is complete. */
export function missing(p: Project): Record<StepId, string[]> {
  const starter = new Set(getTemplate(p.artifact.templateId).starter.map((s) => s.text));
  const written = p.artifact.passages.filter((ps) => ps.text.trim() && !starter.has(ps.text));
  return {
    goal: [
      p.goal.statement.trim().length < 15 && "Write the goal as one full sentence",
      !(p.creator.name.trim() || p.creator.org.trim()) && "Add your name, so participants know who made it",
    ].filter(Boolean) as string[],
    ground: [
      !p.grounding.subject.trim() && "Name the feature or product it's about",
      !isUrl(p.grounding.sourceUrl) && "Add a link to the real product page or help docs",
    ].filter(Boolean) as string[],
    world: [
      !p.world.person.trim() && "Describe the person who lives there",
      !p.world.moment.trim() && "Describe the moment the product fails or surprises them",
    ].filter(Boolean) as string[],
    make: [
      !p.artifact.title.trim() && "Give the artifact a title",
      !p.artifact.frame.trim() && "Write the 'you are here' frame",
      written.length < p.artifact.passages.length &&
        `Rewrite ${p.artifact.passages.length - written.length} starter passage(s) in your own words`,
    ].filter(Boolean) as string[],
    engage: [
      !(p.engagement.annotate || p.engagement.contest || p.engagement.reactions) && "Turn on at least one way to engage",
      !p.engagement.seedQuestions.some((q) => q.trim()) && "Add at least one seed question",
    ].filter(Boolean) as string[],
    review: [], // optional in the solo studio
    publish: [p.status !== "published" && "Publish the page"].filter(Boolean) as string[],
  } as Record<StepId, string[]>;
}

export function readyToPublish(p: Project) {
  const m = missing(p);
  return (["goal", "ground", "world", "make", "engage", "review"] as StepId[]).every((s) => m[s].filter(Boolean).length === 0);
}

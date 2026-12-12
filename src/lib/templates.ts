import type { Passage, TemplateId } from "./types";

export interface ArtifactTemplate {
  id: TemplateId;
  name: string;
  /** What kind of thing from the future this is. */
  kind: string;
  description: string;
  /** Good for showing... */
  bestFor: string;
  defaultTitle: string;
  /** Starter passages, written as prompts the creator overwrites. */
  starter: Omit<Passage, "id">[];
}

export const TEMPLATES: ArtifactTemplate[] = [
  {
    id: "licence",
    name: "Terms or licence",
    kind: "Legal document",
    description:
      "Terms of service or a licence from the future: what the product may do, what users can refuse, and how disputes are settled.",
    bestFor: "Consent, data use, hand-offs to humans, revoking access",
    defaultTitle: "Terms of service, 2029",
    starter: [
      { heading: "1. What this product does", text: "Describe, in plain words, what the product does for the person in your world." },
      { heading: "2. What it will never do", text: "Name a limit the product commits to, even when it would be convenient to break it." },
      { heading: "3. When a human takes over", text: "Say when the product hands off to a person, and how fast." },
      { heading: "4. What it remembers", text: "Say what is stored, for how long, and who can see it." },
      { heading: "5. When it gets it wrong", text: "Name a failure mode the product has, and what the user can do about it." },
      { heading: "6. Withdrawing consent", text: "Say how a user revokes consent and what happens to their data." },
    ],
  },
  {
    id: "label",
    name: "Product label",
    kind: "Packaging",
    description:
      "A nutrition-style label stuck on the product: ingredients, known side effects, warnings and who it is not for.",
    bestFor: "Model capabilities, known limits, intended and unintended users",
    defaultTitle: "AI assistant: product label",
    starter: [
      { heading: "Made from", text: "What data and models the product is built on." },
      { heading: "Good at", text: "The two or three things it reliably does well." },
      { heading: "Known side effects", text: "A failure mode users have run into." },
      { heading: "Not suitable for", text: "Who or what situations it should not be used for." },
      { heading: "Warnings", text: "What a user should watch for." },
      { heading: "If something goes wrong", text: "Where to report it and what happens next." },
    ],
  },
  {
    id: "incident",
    name: "Incident report",
    kind: "Internal document",
    description:
      "An incident report written after the product failed someone, set in the future: what happened, why, and what changed.",
    bestFor: "Failure modes, escalation paths, accountability",
    defaultTitle: "Incident report #2031-014",
    starter: [
      { heading: "Summary", text: "One paragraph: what happened to whom." },
      { heading: "Timeline", text: "The moments that mattered, in order." },
      { heading: "What the user saw", text: "The failure from the user's point of view." },
      { heading: "Root cause", text: "Why the product behaved this way." },
      { heading: "What we changed", text: "The fix, and what it costs the product." },
      { heading: "Open questions", text: "What the team still disagrees about." },
    ],
  },
];

export function getTemplate(id: TemplateId): ArtifactTemplate {
  const t = TEMPLATES.find((t) => t.id === id);
  if (!t) throw new Error(`Unknown template: ${id}`);
  return t;
}

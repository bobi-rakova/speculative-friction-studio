// Core domain model for the studio.
// Mirrors the creator loop in "Design fiction studio: user journeys":
// goal -> grounding -> world -> artifact -> engagement -> review -> publish.

/** v1 ships "educate" only; the others are modelled so the data shape won't change later. */
export type GoalType = "educate" | "debate" | "codesign";

export type ProjectStatus = "draft" | "in_review" | "published";

export interface Goal {
  type: GoalType;
  /** One sentence: who should come away knowing or deciding what. */
  statement: string;
}

/** The present-day thing the fiction is about. The studio asks for one real source. */
export interface Grounding {
  subject: string;
  sourceUrl: string;
}

/** Worldbuilding prompts, trimmed for product teams (one user, one moment 1-3 years out). */
export interface World {
  year: number;
  person: string;
  moment: string;
  frictionPoints: string;
}

export type TemplateId = "licence" | "label" | "incident";

/** A passage is the unit people annotate and contest: a clause, a label row, a report field. */
export interface Passage {
  id: string;
  heading: string;
  text: string;
}

export interface ArtifactContent {
  templateId: TemplateId;
  title: string;
  /** The "you are here" frame shown before the fiction. */
  frame: string;
  passages: Passage[];
}

/** private_link: anyone with the link. public: also listed in the public library. (later: "group" | "class") */
export type AccessMode = "private_link" | "public";

export interface EngagementSettings {
  annotate: boolean;
  contest: boolean;
  reactions: boolean;
  /** Let participants make their own version. Forks stay linked to the original creator's goal. */
  fork: boolean;
  access: AccessMode;
  seedQuestions: string[];
}

/** Team sign-off before publishing (legal or trust and safety). */
export interface Review {
  reviewer: string;
  notes: string;
  approvedAt: string | null;
}

/** One step in how an artifact was built: a workshop, a paper, a pilot. */
export interface Milestone {
  /** Free text ("2023", "Spring 2024"), left empty when not confirmed. */
  when: string;
  title: string;
  body: string;
  link?: { label: string; url: string };
  /** True until the entry has been checked against speculativefriction.org/designfictions. */
  needsReview?: boolean;
}

export interface ForkOf {
  /** Null if the original was deleted. */
  projectId: string | null;
  title: string;
  creatorName: string;
}

export interface Project {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: ProjectStatus;
  creator: { name: string; org: string };
  goal: Goal;
  grounding: Grounding;
  world: World;
  artifact: ArtifactContent;
  engagement: EngagementSettings;
  review: Review;
  publishedAt: string | null;
  /** Set when this project is a fork. Its goal is the original's and cannot be edited. */
  forkOf?: ForkOf | null;
  /** Shown on the artifact page: how it was built. Used by the featured artifacts. */
  history?: Milestone[];
  /** Featured artifacts are pinned to the top of the public library. */
  featured?: boolean;
  /** One-paragraph description for library cards. */
  blurb?: string;
}

export type AnnotationKind = "agree" | "question" | "affects_me" | "contest";

export interface Annotation {
  id: string;
  projectId: string;
  passageId: string;
  kind: AnnotationKind;
  text: string;
  /** Display name, or "Anonymous". Participants are credited on the page. */
  author: string;
  createdAt: string;
  /** Written by the person looking at the page. */
  mine: boolean;
}

export type ReactionKind = "clear" | "unclear" | "worried" | "hopeful";

/** How many people gave one kind of reaction to one passage. */
export interface ReactionTally {
  passageId: string;
  kind: ReactionKind;
  count: number;
  /** True if the person looking at the page is one of them. */
  mine: boolean;
}

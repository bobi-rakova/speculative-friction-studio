"use client";

import { useSyncExternalStore } from "react";
import { getTemplate } from "./templates";
import { SEED_ANNOTATIONS, SEED_PROJECTS, SEED_REACTIONS } from "./seed";
import { FEATURED, FEATURED_IDS } from "@/content/design-fictions";
import type {
  Annotation,
  AnnotationKind,
  Project,
  Reaction,
  ReactionKind,
  SummaryDraft,
  TemplateId,
} from "./types";

/**
 * Storage for v1 lives in the browser (localStorage) so the foundation runs as a static site.
 * Everything goes through this module: swapping it for an API client is the only change needed
 * when a backend arrives. Keep components free of direct localStorage access.
 */

interface DB {
  version: 1;
  projects: Project[];
  annotations: Annotation[];
  reactions: Reaction[];
  /** Debate summaries by project id (kept apart from projects so featured artifacts can have one). */
  summaries?: Record<string, SummaryDraft>;
}

const KEY = "friction-studio:v2";
const PARTICIPANT_KEY = "friction-studio:participant";

const seedDB = (): DB => ({
  version: 1,
  projects: structuredClone(SEED_PROJECTS),
  annotations: structuredClone(SEED_ANNOTATIONS),
  reactions: structuredClone(SEED_REACTIONS),
});

let cache: DB | null = null;
const listeners = new Set<() => void>();

function load(): DB {
  if (cache) return cache;
  if (typeof window === "undefined") return (cache = seedDB());
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as DB) : seedDB();
  } catch {
    cache = seedDB();
  }
  return cache;
}

function commit(next: DB) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * What components see: the stored DB with the featured artifacts (static content) in front.
 * Memoised per stored snapshot so useSyncExternalStore gets a stable reference.
 */
const views = new WeakMap<DB, DB>();
function view(db: DB): DB {
  let v = views.get(db);
  if (!v) {
    v = { ...db, projects: [...FEATURED, ...db.projects.filter((p) => !FEATURED_IDS.has(p.id))] };
    views.set(db, v);
  }
  return v;
}

const serverSnapshot = seedDB();

/** React hook: the whole DB, re-rendering on any change (fine at prototype scale). */
export function useDB(): DB {
  return useSyncExternalStore(subscribe, () => view(load()), () => view(serverSnapshot));
}

export const isFeatured = (id: string) => FEATURED_IDS.has(id);

function findProject(id: string): Project | undefined {
  return view(load()).projects.find((p) => p.id === id);
}

export const uid = (prefix = "") =>
  prefix + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export function participantId(): string {
  if (typeof window === "undefined") return "server";
  let id = window.localStorage.getItem(PARTICIPANT_KEY);
  if (!id) {
    id = uid("p_");
    window.localStorage.setItem(PARTICIPANT_KEY, id);
  }
  return id;
}

// ---------- Projects ----------

export function createProject(templateId: TemplateId = "licence"): Project {
  const t = getTemplate(templateId);
  const now = new Date().toISOString();
  const project: Project = {
    id: uid("prj_"),
    createdAt: now,
    updatedAt: now,
    status: "draft",
    creator: { name: "", org: "" },
    goal: { type: "educate", statement: "" },
    grounding: { subject: "", sourceUrl: "" },
    world: { year: new Date().getFullYear() + 2, person: "", moment: "", frictionPoints: "" },
    artifact: {
      templateId,
      title: t.defaultTitle,
      frame: "",
      passages: t.starter.map((p) => ({ ...p, id: uid("ps_") })),
    },
    engagement: {
      annotate: true,
      contest: true,
      reactions: true,
      fork: true,
      access: "private_link",
      seedQuestions: [""],
    },
    review: { reviewer: "", notes: "", approvedAt: null },
    publishedAt: null,
  };
  const db = load();
  commit({ ...db, projects: [project, ...db.projects] });
  return project;
}

export function updateProject(id: string, patch: (p: Project) => Project) {
  if (isFeatured(id)) return; // featured artifacts are static content
  const db = load();
  commit({
    ...db,
    projects: db.projects.map((p) => {
      if (p.id !== id) return p;
      const next = { ...patch(structuredClone(p)), updatedAt: new Date().toISOString() };
      // Forks stay linked to the original creator's goal: it can't be edited away.
      if (next.forkOf) {
        const original = findProject(next.forkOf.projectId);
        if (original) next.goal = structuredClone(original.goal);
      }
      return next;
    }),
  });
}

/**
 * Make your own version of a published artifact. The fork keeps the original's goal
 * (locked) and grounding, starts from a copy of its passages, and links back to it.
 */
export function createFork(sourceId: string): Project | null {
  const src = findProject(sourceId);
  if (!src || !src.engagement.fork) return null;
  const now = new Date().toISOString();
  const fork: Project = {
    id: uid("prj_"),
    createdAt: now,
    updatedAt: now,
    status: "draft",
    creator: { name: "", org: "" },
    goal: structuredClone(src.goal),
    grounding: structuredClone(src.grounding),
    world: structuredClone(src.world),
    artifact: {
      ...structuredClone(src.artifact),
      title: `${src.artifact.title} (my version)`,
      passages: src.artifact.passages.map((p) => ({ ...p, id: uid("ps_") })),
    },
    engagement: { ...structuredClone(src.engagement), access: "private_link" },
    review: { reviewer: "", notes: "", approvedAt: null },
    publishedAt: null,
    forkOf: { projectId: src.id, title: src.artifact.title, creatorName: src.creator.name || src.creator.org },
  };
  const db = load();
  commit({ ...db, projects: [fork, ...db.projects] });
  return fork;
}

export function forksOf(db: DB, id: string): Project[] {
  return db.projects.filter((p) => p.forkOf?.projectId === id && p.status === "published");
}

export function deleteProject(id: string) {
  if (isFeatured(id)) return;
  const db = load();
  commit({
    ...db,
    projects: db.projects.filter((p) => p.id !== id),
    annotations: db.annotations.filter((a) => a.projectId !== id),
    reactions: db.reactions.filter((r) => r.projectId !== id),
    summaries: Object.fromEntries(Object.entries(db.summaries ?? {}).filter(([k]) => k !== id)),
  });
}

/** Swap the template, keeping any passages the creator already wrote. */
export function switchTemplate(id: string, templateId: TemplateId) {
  const t = getTemplate(templateId);
  updateProject(id, (p) => {
    const starterTexts = new Set(
      getTemplate(p.artifact.templateId).starter.map((s) => s.text),
    );
    const untouched = p.artifact.passages.every((ps) => starterTexts.has(ps.text));
    return {
      ...p,
      artifact: {
        ...p.artifact,
        templateId,
        title: untouched ? t.defaultTitle : p.artifact.title,
        passages: untouched
          ? t.starter.map((s) => ({ ...s, id: uid("ps_") }))
          : p.artifact.passages,
      },
    };
  });
}

// ---------- Engagement ----------

/*
 * No moderation in v1. When the moderation layer arrives, annotations should pass through it here
 * (hold, flag, or publish) before they are committed; keep the call sites unchanged.
 */
export function addAnnotation(input: {
  projectId: string;
  passageId: string;
  kind: AnnotationKind;
  text: string;
  author: string;
}) {
  const db = load();
  const a: Annotation = {
    ...input,
    author: input.author.trim() || "Anonymous",
    id: uid("an_"),
    participantId: participantId(),
    createdAt: new Date().toISOString(),
  };
  commit({ ...db, annotations: [...db.annotations, a] });
  return a;
}

/** One reaction of each kind per person per passage; tapping again removes it. */
export function toggleReaction(projectId: string, passageId: string, kind: ReactionKind) {
  const db = load();
  const pid = participantId();
  const existing = db.reactions.find(
    (r) =>
      r.projectId === projectId &&
      r.passageId === passageId &&
      r.kind === kind &&
      r.participantId === pid,
  );
  commit({
    ...db,
    reactions: existing
      ? db.reactions.filter((r) => r !== existing)
      : [...db.reactions, { id: uid("rx_"), projectId, passageId, kind, participantId: pid }],
  });
}

// ---------- Summaries ----------

export function getSummary(db: DB, projectId: string): SummaryDraft | null {
  return db.summaries?.[projectId] ?? null;
}

export function saveSummary(projectId: string, draft: SummaryDraft | null) {
  const db = load();
  const summaries = { ...(db.summaries ?? {}) };
  if (draft) summaries[projectId] = draft;
  else delete summaries[projectId];
  commit({ ...db, summaries });
}

/** A team edit. Any edit clears "reviewed": the team signs off on what it will actually use. */
export function editSummary(projectId: string, patch: (d: SummaryDraft) => SummaryDraft) {
  const current = load().summaries?.[projectId];
  if (!current) return;
  saveSummary(projectId, { ...patch(structuredClone(current)), editedAt: new Date().toISOString(), reviewedAt: null });
}

/** Dev helper: restore the example data. */
export function resetToSeed() {
  commit(seedDB());
}

const noopSubscribe = () => () => {};
/** False during static render and hydration, true after. Use it to avoid flashing "not found". */
export function useHydrated() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

"use client";

import { useSyncExternalStore } from "react";
import { getTemplate } from "./templates";
import { SEED_ANNOTATIONS, SEED_PROJECTS, SEED_REACTIONS } from "./seed";
import type {
  Annotation,
  AnnotationKind,
  Project,
  Reaction,
  ReactionKind,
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
}

const KEY = "friction-studio:v1";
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

const serverSnapshot = seedDB();

/** React hook: the whole DB, re-rendering on any change (fine at prototype scale). */
export function useDB(): DB {
  return useSyncExternalStore(subscribe, load, () => serverSnapshot);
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
  const db = load();
  commit({
    ...db,
    projects: db.projects.map((p) =>
      p.id === id ? { ...patch(structuredClone(p)), updatedAt: new Date().toISOString() } : p,
    ),
  });
}

export function deleteProject(id: string) {
  const db = load();
  commit({
    ...db,
    projects: db.projects.filter((p) => p.id !== id),
    annotations: db.annotations.filter((a) => a.projectId !== id),
    reactions: db.reactions.filter((r) => r.projectId !== id),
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

/** Dev helper: restore the example data. */
export function resetToSeed() {
  commit(seedDB());
}

const noopSubscribe = () => () => {};
/** False during static render and hydration, true after. Use it to avoid flashing "not found". */
export function useHydrated() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FEATURED, FEATURED_IDS } from "@/content/design-fictions";
import { EXAMPLE } from "./seed";
import { profileFrom } from "./profile";
import { ensureSomeone, supabase, useAuth } from "./supabase";
import { getTemplate } from "./templates";
import type { Annotation, AnnotationKind, ForkOf, Passage, Project, ReactionKind, ReactionTally, TemplateId } from "./types";

/**
 * Everything that loads or saves goes through this module. Data lives in Supabase; who may do what
 * is enforced there (supabase/migrations), not here. The checks in this file are only for friendliness.
 */

export const uid = (prefix = "") =>
  prefix + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

// ---------- Featured artifacts ----------
// Their text ships with the site. The database holds a matching row (supabase/featured.sql) so people
// can comment on and fork them. Links use the short id; the database uses the fixed one.

export const FEATURED_DB_IDS: Record<string, string> = {
  twsw: "7e540000-0000-4000-8000-000000000001",
  "social-license": "7e540000-0000-4000-8000-000000000002",
};
const toDbId = (id: string) => FEATURED_DB_IDS[id] ?? id;
const fromDbId = (id: string) => Object.keys(FEATURED_DB_IDS).find((k) => FEATURED_DB_IDS[k] === id) ?? id;
export const isFeatured = (id: string) => FEATURED_IDS.has(id);
const isUuid = (id: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);

// ---------- Rows <-> projects ----------

/** The columns a creator can write. */
interface Columns {
  status: Project["status"];
  access: Project["engagement"]["access"];
  creator_name: string;
  creator_org: string;
  goal_type: Project["goal"]["type"];
  goal_statement: string;
  subject: string;
  source_url: string;
  world_year: number;
  world_person: string;
  world_moment: string;
  friction_points: string;
  template_id: TemplateId;
  title: string;
  frame: string;
  passages: Passage[];
  allow_annotate: boolean;
  allow_contest: boolean;
  allow_reactions: boolean;
  allow_fork: boolean;
  seed_questions: string[];
}
interface Row extends Columns {
  id: string;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}
interface ReviewRow { reviewer: string; notes: string; approved_at: string | null }
interface ForkRow { original_id: string | null; original_title: string; original_creator: string }

const toColumns = (p: Project): Columns => ({
  status: p.status,
  access: p.engagement.access,
  creator_name: p.creator.name,
  creator_org: p.creator.org,
  goal_type: p.goal.type,
  goal_statement: p.goal.statement,
  subject: p.grounding.subject,
  source_url: p.grounding.sourceUrl.trim(),
  world_year: p.world.year,
  world_person: p.world.person,
  world_moment: p.world.moment,
  friction_points: p.world.frictionPoints,
  template_id: p.artifact.templateId,
  title: p.artifact.title,
  frame: p.artifact.frame,
  passages: p.artifact.passages,
  allow_annotate: p.engagement.annotate,
  allow_contest: p.engagement.contest,
  allow_reactions: p.engagement.reactions,
  allow_fork: p.engagement.fork,
  seed_questions: p.engagement.seedQuestions,
});

const toReviewRow = (p: Project): ReviewRow => ({
  reviewer: p.review.reviewer,
  notes: p.review.notes,
  approved_at: p.review.approvedAt,
});

const toForkOf = (f: ForkRow | null | undefined): ForkOf | null =>
  f ? { projectId: f.original_id && fromDbId(f.original_id), title: f.original_title, creatorName: f.original_creator } : null;

const toProject = (r: Row, fork?: ForkRow | null, review?: ReviewRow | null): Project => ({
  id: fromDbId(r.id),
  createdAt: r.created_at,
  updatedAt: r.updated_at,
  publishedAt: r.published_at,
  status: r.status,
  creator: { name: r.creator_name, org: r.creator_org },
  goal: { type: r.goal_type, statement: r.goal_statement },
  grounding: { subject: r.subject, sourceUrl: r.source_url },
  world: { year: r.world_year, person: r.world_person, moment: r.world_moment, frictionPoints: r.friction_points },
  artifact: { templateId: r.template_id, title: r.title, frame: r.frame, passages: r.passages },
  engagement: {
    annotate: r.allow_annotate,
    contest: r.allow_contest,
    reactions: r.allow_reactions,
    fork: r.allow_fork,
    access: r.access,
    seedQuestions: r.seed_questions,
  },
  review: { reviewer: review?.reviewer ?? "", notes: review?.notes ?? "", approvedAt: review?.approved_at ?? null },
  forkOf: toForkOf(fork),
});

interface DbError { message: string; code?: string }

/** Plain words for the errors people can do something about. */
function explain(e: DbError): string {
  if (e.message.includes("published_is_complete"))
    return "A published artifact needs a title, a goal, at least one passage and a full link (https://…). Fill in what's missing, or unpublish it first.";
  if (e.code === "23514") return "Something is too long to save. Shorten the last thing you changed.";
  if (e.code === "42501" || e.code === "PGRST301") return "You don't have permission to do that. Try signing in again.";
  if (/fetch|network/i.test(e.message)) return "Couldn't reach the server. Check your connection.";
  return e.message;
}
const check = (error: DbError | null) => {
  if (error) throw new Error(explain(error));
};

// ---------- Loading ----------

interface Loaded<T> { data: T | null; error: string; loading: boolean; reload: () => Promise<void> }

/** Runs `load` when `key` changes; a null key waits. Keeps the old data on screen while reloading. */
function useLoad<T>(key: string | null, load: () => Promise<T>): Loaded<T> {
  const [state, setState] = useState<{ key: string | null; data: T | null; error: string }>({ key: null, data: null, error: "" });
  const loadRef = useRef(load);
  const keyRef = useRef(key);
  useEffect(() => {
    loadRef.current = load;
    keyRef.current = key;
  });
  const reload = useCallback(async () => {
    const k = keyRef.current;
    if (k === null) return;
    try {
      const data = await loadRef.current();
      if (keyRef.current === k) setState({ key: k, data, error: "" });
    } catch (e) {
      if (keyRef.current === k) setState((s) => ({ key: k, data: s.key === k ? s.data : null, error: (e as Error).message }));
    }
  }, []);
  useEffect(() => void reload(), [key, reload]);
  const current = state.key === key && key !== null;
  return { data: current ? state.data : null, error: current ? state.error : "", loading: !current, reload };
}

export interface Listed { project: Project; notes: number; forks: number }
type ListedRow = Row & { featured: boolean; comments: { id: string }[]; copies: { count: number }[]; origin: ForkRow | ForkRow[] | null };

// Comments are counted by id: a plain count would need access to who wrote them, which is hidden.
const LISTED =
  "*, comments(id), copies:forks!forks_original_id_fkey(count), origin:forks!forks_fork_id_fkey(original_id, original_title, original_creator)";
const one = <T,>(x: T | T[] | null | undefined): T | null => (Array.isArray(x) ? x[0] ?? null : x ?? null);
const toListed = (r: ListedRow): Listed => ({
  project: toProject(r, one(r.origin)),
  notes: r.comments.length,
  forks: r.copies[0]?.count ?? 0,
});

/** Public artifacts, newest first. Featured ones come back as counts, keyed by their short id. */
export function useLibrary() {
  return useLoad("library", async () => {
    const { data, error } = await supabase().from("artifacts").select(LISTED)
      .eq("status", "published").eq("access", "public")
      .order("published_at", { ascending: false }).limit(200);
    check(error);
    const all = (data as unknown as ListedRow[]).map(toListed);
    return {
      community: all.filter((x) => !isFeatured(x.project.id)),
      featured: Object.fromEntries(all.filter((x) => isFeatured(x.project.id)).map((x) => [x.project.id, x])),
    };
  });
}

export function useMyArtifacts() {
  const { userId } = useAuth();
  return useLoad(userId, async () => {
    const { data, error } = await supabase().from("artifacts").select(LISTED)
      .eq("owner_id", userId!).order("updated_at", { ascending: false });
    check(error);
    return (data as unknown as ListedRow[]).map(toListed);
  });
}

// ---------- One artifact, as a participant sees it ----------

export interface ArtifactPage {
  project: Project;
  annotations: Annotation[];
  reactions: ReactionTally[];
  forks: { id: string; title: string; creatorName: string }[];
}

export function useArtifactPage(id: string) {
  const { ready, userId } = useAuth();
  const page = useLoad<ArtifactPage | null>(ready ? id : null, async () => {
    const featured = FEATURED.find((p) => p.id === id);
    const dbId = toDbId(id);
    if (!isUuid(dbId)) return null;
    const { data, error } = await supabase().rpc("get_artifact_page", { artifact_id: dbId });
    check(error);
    if (!data) return featured ? { project: featured, annotations: [], reactions: [], forks: [] } : null;
    return {
      project: featured ?? toProject(data.artifact, data.fork_of),
      annotations: data.comments.map((c: Record<string, string | boolean>) => ({
        id: c.id, projectId: id, passageId: c.passage_id, kind: c.kind, text: c.body,
        author: c.author_name, createdAt: c.created_at, mine: c.mine,
      })),
      reactions: data.reactions.map((r: { passage_id: string; kind: ReactionKind; count: number; mine: boolean }) => ({
        passageId: r.passage_id, kind: r.kind, count: r.count, mine: r.mine,
      })),
      forks: data.forks.map((f: { id: string; title: string; creator_name: string }) => ({ id: f.id, title: f.title, creatorName: f.creator_name })),
    };
  });
  // Which comments are "mine" depends on who is here. Reload in place, so a half-written comment survives.
  const { reload } = page;
  useEffect(() => void reload(), [userId, reload]);
  return page;
}

/** Responses are refused by the database if the artifact isn't live or that kind is switched off. */
const checkResponse = (error: DbError | null) => {
  if (error?.code === "42501") throw new Error("This artifact isn't taking that kind of response right now.");
  check(error);
};

/*
 * No moderation in v1: comments publish immediately. When a moderation layer arrives, hold or flag
 * them in the database (a status column plus the read rule), so it can't be skipped.
 */
export async function addAnnotation(input: { projectId: string; passageId: string; kind: AnnotationKind; text: string; author: string }) {
  await ensureSomeone();
  const { error } = await supabase().from("comments").insert({
    artifact_id: toDbId(input.projectId),
    passage_id: input.passageId,
    kind: input.kind,
    body: input.text,
    author_name: input.author.trim().slice(0, 100) || "Anonymous",
  });
  checkResponse(error);
}

export async function deleteAnnotation(id: string) {
  const { error } = await supabase().from("comments").delete().eq("id", id);
  check(error);
}

/** One reaction of each kind per person per passage; tapping again removes it. */
export async function toggleReaction(projectId: string, passageId: string, kind: ReactionKind, on: boolean) {
  await ensureSomeone();
  const row = { artifact_id: toDbId(projectId), passage_id: passageId, kind };
  const { error } = on
    ? await supabase().from("reactions").insert(row)
    : await supabase().from("reactions").delete().match(row); // the access rules limit this to your own
  if (error?.code === "23505") return; // already there, e.g. from another tab
  checkResponse(error);
}

// ---------- Creating, forking, deleting ----------

async function insertArtifact(columns: Partial<Columns>): Promise<string> {
  const { data, error } = await supabase().from("artifacts").insert(columns).select("id").single();
  check(error);
  return data!.id;
}

/** New artifacts start with the name and organization on the account, which the creator can change. */
export async function createProject(templateId: TemplateId = "licence"): Promise<string> {
  const t = getTemplate(templateId);
  const meta = (await supabase().auth.getSession()).data.session?.user.user_metadata;
  const name = typeof meta?.display_name === "string" ? meta.display_name.trim().slice(0, 200) : "";
  return insertArtifact({
    creator_name: name,
    creator_org: profileFrom(meta).organization,
    template_id: templateId,
    title: t.defaultTitle,
    passages: t.starter.map((p) => ({ ...p, id: uid("ps_") })),
    seed_questions: [""],
  });
}

/** Adds an editable copy of the example, as a private draft. */
export const addExample = () => insertArtifact({ ...toColumns(EXAMPLE), status: "draft", access: "private_link" });

/** The fork keeps the original's goal, starts from a copy of its passages, and links back to it. */
export async function createFork(sourceId: string): Promise<string> {
  const id = toDbId(sourceId);
  if (!isUuid(id)) throw new Error("This artifact can't be forked.");
  const { data, error } = await supabase().rpc("create_fork", { source_id: id });
  if (error?.code === "42501") throw new Error("This artifact can't be forked. It may be unpublished, or its creator turned forking off.");
  check(error);
  return data as string;
}

export async function deleteProject(id: string) {
  const { error } = await supabase().from("artifacts").delete().eq("id", id);
  check(error);
}

/** Swap the template, keeping any passages the creator already wrote. */
export function withTemplate(p: Project, templateId: TemplateId): Project {
  const t = getTemplate(templateId);
  const starterTexts = new Set(getTemplate(p.artifact.templateId).starter.map((s) => s.text));
  const untouched = p.artifact.passages.every((ps) => starterTexts.has(ps.text));
  return {
    ...p,
    artifact: {
      ...p.artifact,
      templateId,
      title: untouched ? t.defaultTitle : p.artifact.title,
      passages: untouched ? t.starter.map((s) => ({ ...s, id: uid("ps_") })) : p.artifact.passages,
    },
  };
}

// ---------- Editing ----------

export type SaveState = { status: "saved" | "saving"; error: "" } | { status: "error"; error: string };

/**
 * One open editor. Typing updates the screen at once and is saved shortly after. Only one save runs
 * at a time, and only changed columns are sent.
 */
class Draft {
  current: Project;
  private saved: Project;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private running: Promise<void> | null = null;

  constructor(project: Project, private onChange: (p: Project, s: SaveState) => void) {
    this.current = this.saved = project;
  }

  get dirty() {
    return this.current !== this.saved;
  }

  update(patch: (p: Project) => Project) {
    const before = this.current.status;
    this.current = patch(structuredClone(this.current));
    this.onChange(this.current, { status: "saving", error: "" });
    clearTimeout(this.timer);
    // Publishing and review steps save right away; typing waits for a pause.
    this.timer = setTimeout(() => void this.flush(), this.current.status !== before ? 0 : 600);
  }

  flush(): Promise<void> {
    clearTimeout(this.timer);
    if (!this.dirty) return this.running ?? Promise.resolve();
    return (this.running ??= this.save().finally(() => {
      this.running = null;
    }));
  }

  private async save() {
    while (this.dirty) {
      const next = this.current;
      try {
        await this.send(next);
        this.saved = next;
      } catch (e) {
        // A publish that didn't go through must not look published.
        const { status, publishedAt } = this.saved;
        this.current = { ...this.current, status, publishedAt };
        this.onChange(this.current, { status: "error", error: (e as Error).message });
        return;
      }
    }
    this.onChange(this.current, { status: "saved", error: "" });
  }

  private async send(next: Project) {
    const was = toColumns(this.saved);
    const now = toColumns(next);
    const changed = Object.fromEntries(
      Object.entries(now).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(was[k as keyof Columns])),
    );
    if (Object.keys(changed).length) {
      const { data, error } = await supabase().from("artifacts").update(changed).eq("id", next.id).select("id");
      check(error);
      if (!data?.length) throw new Error("This artifact couldn't be saved. It may have been deleted, or you may be signed out.");
    }
    // After the content: changing content clears an earlier sign-off in the database.
    if (JSON.stringify(toReviewRow(next)) !== JSON.stringify(toReviewRow(this.saved))) {
      const { error } = await supabase().from("artifact_reviews").upsert({ artifact_id: next.id, ...toReviewRow(next) });
      check(error);
    }
  }
}

export function useEditor(id: string) {
  const { userId } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [save, setSave] = useState<SaveState>({ status: "saved", error: "" });
  const draft = useRef<Draft | null>(null);

  const loaded = useLoad(userId ? `${id}|${userId}` : null, async () => {
    if (!isUuid(id)) return null;
    const { data, error } = await supabase().from("artifacts")
      .select("*, comments(passage_id), artifact_reviews(reviewer, notes, approved_at), origin:forks!forks_fork_id_fkey(original_id, original_title, original_creator)")
      .eq("id", id).eq("owner_id", userId!).maybeSingle();
    check(error);
    if (!data) return null;
    const notes: Record<string, number> = {};
    for (const c of data.comments as { passage_id: string }[]) notes[c.passage_id] = (notes[c.passage_id] ?? 0) + 1;
    return { project: toProject(data as Row, one<ForkRow>(data.origin), one<ReviewRow>(data.artifact_reviews)), notes };
  });

  useEffect(() => {
    if (!loaded.data) return;
    const d = new Draft(loaded.data.project, (p, s) => {
      setProject(p);
      setSave(s);
    });
    draft.current = d;
    setProject(d.current);
    setSave({ status: "saved", error: "" });
    const warn = (e: BeforeUnloadEvent) => {
      if (!d.dirty) return;
      void d.flush();
      e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      void d.flush(); // leaving the editor saves whatever is still waiting
    };
  }, [loaded.data]);

  return {
    project: loaded.data ? project : null,
    loading: loaded.loading || (!!loaded.data && !project),
    loadError: loaded.error,
    /** Comments per passage id when the editor was opened. */
    notes: loaded.data?.notes ?? {},
    save,
    update: useCallback((patch: (p: Project) => Project) => draft.current?.update(patch), []),
    retry: useCallback(() => void draft.current?.flush(), []),
  };
}

// ---------- Artifacts from before accounts ----------
// Earlier versions saved to this browser. They can be copied into an account; the originals are left alone.

const OLD_KEY = "friction-studio:v2";
const IMPORTED_KEY = "friction-studio:imported";

const readJson = <T,>(key: string, fallback: T): T => {
  try {
    return (JSON.parse(localStorage.getItem(key) ?? "null") as T) ?? fallback;
  } catch {
    return fallback;
  }
};

export function browserArtifacts(): Project[] {
  const done = new Set(readJson<string[]>(IMPORTED_KEY, []));
  return (readJson<{ projects?: Project[] }>(OLD_KEY, {}).projects ?? []).filter(
    (p) => !done.has(p.id) && !FEATURED_IDS.has(p.id) && !(p.id === EXAMPLE.id && p.updatedAt === EXAMPLE.updatedAt),
  );
}

/** Copies one over as a private draft. Comments aren't copied: they belong to whoever wrote them. */
export async function importFromBrowser(p: Project) {
  const columns: Columns = { ...toColumns(p), status: "draft", access: "private_link" };
  if (p.forkOf?.projectId && isFeatured(p.forkOf.projectId)) {
    const id = await createFork(p.forkOf.projectId);
    const { error } = await supabase().from("artifacts").update(columns).eq("id", id);
    check(error);
  } else {
    await insertArtifact(columns);
  }
  localStorage.setItem(IMPORTED_KEY, JSON.stringify([...readJson<string[]>(IMPORTED_KEY, []), p.id]));
}

"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { Loading, NotFound } from "@/components/ui";
import { KIND_META } from "@/lib/annotation-meta";
import { editSummary, getSummary, saveSummary, uid, useHydrated } from "@/lib/store";
import { buildSummary, summaryToMarkdown, type PassageFinding } from "@/lib/summary";
import {
  DraftError, draftOutline, draftWithClaude, getApiKey, MODEL, SECTION_LABELS, SECTION_ORDER, setApiKey,
} from "@/lib/summary-draft";
import type { Annotation, AnnotationKind, Project, ReactionKind, SummaryDraft, SummarySection } from "@/lib/types";
import { useProjectFromQuery } from "@/lib/use-project";

const REACTION_TONE: Record<ReactionKind, string> = {
  clear: "bg-agree",
  hopeful: "bg-future",
  unclear: "bg-question",
  worried: "bg-friction",
};

function SummaryPage() {
  const hydrated = useHydrated();
  const { project, annotations, reactions, db } = useProjectFromQuery();
  const [copied, setCopied] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);

  if (!hydrated) return <Loading />;
  if (!project) return <NotFound what="summary" />;

  const s = buildSummary(project, annotations, reactions);
  const draft = getSummary(db, project.id);
  // Stable comment numbers, oldest first, used by citations and the evidence list alike.
  const ordered = [...annotations].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const numberOf = new Map(ordered.map((a, i) => [a.id, i + 1]));
  const md = draft ? summaryToMarkdown(project, s, draft, ordered, SECTION_LABELS, SECTION_ORDER) : "";

  const focus = (id: string) => {
    setFocused(id);
    document.getElementById(`comment-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const download = () => {
    const blob = new Blob([md], { type: "text/markdown" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${project.artifact.title.replace(/[^\w]+/g, "-").toLowerCase()}-summary.md`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="max-w-3xl">
          <p className="eyebrow">Debate summary</p>
          <h1 className="mt-2 text-4xl font-semibold">{project.artifact.title}</h1>
          <p className="mt-3 text-ink-soft"><span className="font-medium text-ink">Goal:</span> {project.goal.statement}</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/a/?id=${project.id}`} className="btn-ghost">Open the page</Link>
          <button className="btn-secondary" disabled={!draft} onClick={() => { navigator.clipboard.writeText(md); setCopied(true); }}>{copied ? "Copied" : "Copy as Markdown"}</button>
          <button className="btn-primary" disabled={!draft} onClick={download}>Download</button>
        </div>
      </div>

      {/* Who took part: lets readers judge representativeness */}
      <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-rule bg-rule sm:grid-cols-4">
        {[
          ["People", s.participants],
          ["Comments", s.annotations],
          ["Contests", s.contested.reduce((n, f) => n + f.annotations.length, 0)],
          ["Reactions", s.reactions],
        ].map(([k, v]) => (
          <div key={k} className="bg-card p-5">
            <dt className="eyebrow">{k}</dt>
            <dd className="mt-1 font-display text-4xl font-semibold">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-14">
          {draft ? (
            <DraftEditor project={project} draft={draft} annotations={ordered} numberOf={numberOf} participants={s.participants} onCite={focus} />
          ) : (
            <StartDraft project={project} annotations={ordered} participants={s.participants} />
          )}

          <section>
            <h2 className="text-2xl font-semibold">All comments</h2>
            <p className="mt-1 text-ink-soft">The evidence behind the summary, grouped by what people did. Numbers match the citations above.</p>
            <div className="mt-6 space-y-10">
              <FindingSection title="Contested" kind="contest" items={s.contested} projectId={project.id} numberOf={numberOf} focused={focused} />
              <FindingSection title="Questions" kind="question" items={s.misunderstood} projectId={project.id} numberOf={numberOf} focused={focused} />
              <FindingSection title="This would affect me" kind="affects_me" items={s.failureModes} projectId={project.id} numberOf={numberOf} focused={focused} />
              <FindingSection title="Agreed" kind="agree" items={s.endorsed} projectId={project.id} numberOf={numberOf} focused={focused} />
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <div className="rounded-lg border border-rule bg-card p-5">
            <p className="eyebrow">Reactions by passage</p>
            <ul className="mt-4 space-y-4">
              {project.artifact.passages.map((p) => {
                const r = s.reactionsByPassage[p.id];
                const total = Object.values(r).reduce((a, b) => a + b, 0);
                return (
                  <li key={p.id}>
                    <div className="flex justify-between text-sm"><span className="truncate pr-2">{p.heading}</span><span className="text-muted">{total}</span></div>
                    <div className="mt-1 flex h-2 overflow-hidden rounded-full bg-paper-deep">
                      {total > 0 && (Object.keys(r) as ReactionKind[]).map((k) => (
                        <div key={k} className={REACTION_TONE[k]} style={{ width: `${(r[k] / total) * 100}%` }} title={`${k}: ${r[k]}`} />
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted">
              {(Object.keys(REACTION_TONE) as ReactionKind[]).map((k) => (
                <span key={k} className="flex items-center gap-1"><span className={`h-2 w-2 rounded-full ${REACTION_TONE[k]}`} />{k}</span>
              ))}
            </div>
          </div>
          <div className="rounded-lg border border-rule bg-card p-5 text-sm">
            <p className="eyebrow">How this summary works</p>
            <ol className="mt-3 list-decimal space-y-1.5 pl-4 text-ink-soft">
              <li>Claude drafts it from the comments.</li>
              <li>Every point links to the comments behind it.</li>
              <li>The team edits it, then marks it reviewed.</li>
            </ol>
            <p className="mt-3 text-muted">Grounded in <a className="underline" href={project.grounding.sourceUrl} target="_blank" rel="noreferrer">{project.grounding.subject}</a>.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

// ---------- Starting a draft ----------

function StartDraft({ project, annotations, participants }: { project: Project; annotations: Annotation[]; participants: number }) {
  const [key, setKey] = useState(getApiKey());
  const [keyInput, setKeyInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const none = annotations.length === 0;

  const run = async () => {
    setBusy(true);
    setError("");
    try {
      saveSummary(project.id, await draftWithClaude(project, annotations, participants));
    } catch (e) {
      setError(e instanceof DraftError ? e.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-xl border border-rule bg-card p-8">
      <p className="eyebrow">Summary</p>
      <h2 className="mt-2 text-2xl font-semibold">Draft the summary</h2>
      <p className="mt-2 max-w-2xl text-ink-soft">
        Claude reads the {annotations.length} comments and drafts a summary. Every point links to the comments behind it.
        You edit the draft, then mark it reviewed before you use it.
      </p>

      {none ? (
        <p className="mt-6 text-sm text-muted">No comments yet. Share the page, then come back.</p>
      ) : key ? (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button className="btn-primary" disabled={busy} onClick={run}>{busy ? "Drafting… (this can take a minute)" : "Draft with Claude"}</button>
          <button className="btn-ghost" disabled={busy} onClick={() => saveSummary(project.id, draftOutline(project, annotations))}>Start from an outline instead (no AI)</button>
          <button className="text-sm text-muted underline underline-offset-4" onClick={() => { setApiKey(""); setKey(""); }}>Remove API key</button>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          <form className="flex max-w-xl gap-2" onSubmit={(e) => { e.preventDefault(); setApiKey(keyInput); setKey(keyInput.trim()); setKeyInput(""); }}>
            <input type="password" className="field" placeholder="Claude API key (sk-ant-…)" value={keyInput} onChange={(e) => setKeyInput(e.target.value)} autoComplete="off" />
            <button className="btn-primary shrink-0" disabled={!keyInput.trim()}>Save key</button>
          </form>
          <p className="hint max-w-xl">
            Prototype setup: the key is stored in this browser only and sent only to Anthropic&apos;s API. Get one from the Claude Console.
          </p>
          <button className="btn-ghost !px-0" onClick={() => saveSummary(project.id, draftOutline(project, annotations))}>Or start from an outline (no AI)</button>
        </div>
      )}
      {error && <p className="mt-4 rounded-md bg-friction-soft p-3 text-sm text-friction">{error}</p>}
    </section>
  );
}

// ---------- Editing a draft ----------

function DraftEditor({ project, draft, annotations, numberOf, participants, onCite }: {
  project: Project; draft: SummaryDraft; annotations: Annotation[]; numberOf: Map<string, number>; participants: number; onCite: (id: string) => void;
}) {
  const [reviewer, setReviewer] = useState(draft.reviewedBy);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const byId = new Map(annotations.map((a) => [a.id, a]));
  const edit = (patch: (d: SummaryDraft) => SummaryDraft) => editSummary(project.id, patch);
  const editPoint = (id: string, patch: Partial<SummaryDraft["points"][number]>) =>
    edit((d) => ({ ...d, points: d.points.map((p) => (p.id === id ? { ...p, ...patch, edited: true } : p)) }));
  const newer = annotations.length - draft.annotationCount;
  const isAI = draft.draftedBy !== "outline";
  const uncited = draft.points.filter((p) => p.annotationIds.length === 0).length;

  const redraft = async () => {
    if (!confirm("Replace this summary, including your edits, with a new draft?")) return;
    setBusy(true);
    setError("");
    try {
      saveSummary(project.id, await draftWithClaude(project, annotations, participants));
    } catch (e) {
      setError(e instanceof DraftError ? e.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      {/* Status bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-xl border border-rule bg-paper-deep px-5 py-3 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${isAI ? "bg-future-soft text-future" : "bg-card text-ink-soft"}`}>
            {isAI ? `AI draft · ${draft.draftedBy === MODEL ? "Claude Opus 5.5" : draft.draftedBy}` : "Outline"}
          </span>
          <span className="text-muted">{new Date(draft.draftedAt).toLocaleDateString()}</span>
          {draft.editedAt && <span className="text-muted">· edited by the team</span>}
        </div>
        {draft.reviewedAt ? (
          <span className="rounded-full bg-agree-soft px-2.5 py-0.5 text-xs font-medium text-agree">
            Reviewed by {draft.reviewedBy || "the team"} · {new Date(draft.reviewedAt).toLocaleDateString()}
          </span>
        ) : (
          <span className="rounded-full bg-question-soft px-2.5 py-0.5 text-xs font-medium text-question">Not reviewed yet</span>
        )}
      </div>

      <div className="space-y-8 rounded-b-xl border border-t-0 border-rule bg-card p-6">
        {newer > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-question-soft/60 p-3 text-sm text-question">
            <span>{newer} new {newer === 1 ? "comment" : "comments"} since this draft.</span>
            {getApiKey() && <button className="btn-secondary !py-1" disabled={busy} onClick={redraft}>{busy ? "Drafting…" : "Redraft with Claude"}</button>}
          </div>
        )}
        {error && <p className="rounded-md bg-friction-soft p-3 text-sm text-friction">{error}</p>}

        <div>
          <label className="label" htmlFor="overview">Overview</label>
          <textarea id="overview" rows={3} className="field" value={draft.overview} placeholder="The main tensions, in two or three sentences."
            onChange={(e) => edit((d) => ({ ...d, overview: e.target.value }))} />
        </div>

        {SECTION_ORDER.map((sec) => (
          <SectionEditor key={sec} section={sec} draft={draft} byId={byId} numberOf={numberOf} annotations={annotations}
            onCite={onCite} editPoint={editPoint}
            remove={(id) => edit((d) => ({ ...d, points: d.points.filter((p) => p.id !== id) }))}
            add={() => edit((d) => ({ ...d, points: [...d.points, { id: uid("pt_"), section: sec, text: "", annotationIds: [], edited: true }] }))} />
        ))}

        {/* Review */}
        <div className="flex flex-wrap items-end gap-3 border-t border-rule pt-6">
          {draft.reviewedAt ? (
            <p className="text-sm text-ink-soft">Reviewed and ready to use. Any edit sends it back to draft.</p>
          ) : (
            <>
              <div className="min-w-[220px] flex-1">
                <label className="label" htmlFor="reviewer">Reviewed by</label>
                <input id="reviewer" className="field" value={reviewer} placeholder="Your name" onChange={(e) => setReviewer(e.target.value)} />
              </div>
              <button className="btn-primary" disabled={!reviewer.trim()}
                onClick={() => saveSummary(project.id, { ...draft, reviewedAt: new Date().toISOString(), reviewedBy: reviewer.trim() })}>
                Mark as reviewed
              </button>
              {uncited > 0 && <p className="w-full text-sm text-question">{uncited} {uncited === 1 ? "point isn't" : "points aren't"} linked to any comment.</p>}
            </>
          )}
          <button className="btn-ghost ml-auto text-friction" onClick={() => confirm("Delete this summary and start again?") && saveSummary(project.id, null)}>Start over</button>
        </div>
      </div>
    </section>
  );
}

function SectionEditor({ section, draft, byId, numberOf, annotations, onCite, editPoint, remove, add }: {
  section: SummarySection;
  draft: SummaryDraft;
  byId: Map<string, Annotation>;
  numberOf: Map<string, number>;
  annotations: Annotation[];
  onCite: (id: string) => void;
  editPoint: (id: string, patch: Partial<SummaryDraft["points"][number]>) => void;
  remove: (id: string) => void;
  add: () => void;
}) {
  const points = draft.points.filter((p) => p.section === section);
  return (
    <div>
      <h3 className="text-lg font-semibold">{SECTION_LABELS[section]}</h3>
      <ul className="mt-3 space-y-3">
        {points.map((p) => {
          const cited = p.annotationIds.filter((id) => byId.has(id));
          return (
            <li key={p.id} className="rounded-lg border border-rule p-3">
              <div className="flex gap-2">
                <textarea aria-label="Point" rows={2} className="field text-[15px]" value={p.text} onChange={(e) => editPoint(p.id, { text: e.target.value })} />
                <button className="btn-ghost !px-2 self-start text-friction" aria-label="Remove point" onClick={() => remove(p.id)}>✕</button>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {cited.length === 0 && <span className="text-xs text-question">Not linked to a comment</span>}
                {cited.map((id) => {
                  const a = byId.get(id)!;
                  return (
                    <span key={id} className={`inline-flex items-center rounded-full text-xs ${KIND_META[a.kind].tone}`}>
                      <button className="py-0.5 pl-2 pr-1 font-medium" title={`"${a.text}" (${a.author})`} onClick={() => onCite(id)}>
                        #{numberOf.get(id)} {a.author}
                      </button>
                      <button className="py-0.5 pl-0.5 pr-2 opacity-60 hover:opacity-100" aria-label={`Unlink comment ${numberOf.get(id)}`}
                        onClick={() => editPoint(p.id, { annotationIds: p.annotationIds.filter((x) => x !== id) })}>×</button>
                    </span>
                  );
                })}
                <select aria-label="Link a comment" className="max-w-[170px] rounded-full border border-rule bg-card px-2 py-0.5 text-xs text-ink-soft" value=""
                  onChange={(e) => e.target.value && editPoint(p.id, { annotationIds: [...p.annotationIds, e.target.value] })}>
                  <option value="">+ link a comment</option>
                  {annotations.filter((a) => !p.annotationIds.includes(a.id)).map((a) => (
                    <option key={a.id} value={a.id}>#{numberOf.get(a.id)} {a.author}: {a.text.slice(0, 60)}</option>
                  ))}
                </select>
              </div>
            </li>
          );
        })}
      </ul>
      <button className="mt-2 text-sm text-muted underline underline-offset-4 hover:text-ink" onClick={add}>+ Add a point</button>
    </div>
  );
}

// ---------- Evidence ----------

function FindingSection({ title, kind, items, projectId, numberOf, focused }: {
  title: string; kind: AnnotationKind; items: PassageFinding[]; projectId: string; numberOf: Map<string, number>; focused: string | null;
}) {
  if (items.length === 0) return null;
  return (
    <div>
      <div className="flex items-baseline gap-3">
        <h3 className="text-xl font-semibold">{title}</h3>
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${KIND_META[kind].tone}`}>{items.reduce((n, f) => n + f.annotations.length, 0)}</span>
      </div>
      <div className="mt-4 space-y-4">
        {items.map((f) => (
          <div key={f.passageId} className="rounded-lg border border-rule bg-card p-5">
            <Link href={`/a/?id=${projectId}&passage=${f.passageId}`} className="font-display text-lg font-semibold hover:underline">
              {f.heading} <span className="text-sm font-normal text-muted">· {f.annotations.length}</span>
            </Link>
            <ul className="mt-3 space-y-2">
              {f.annotations.map((a) => (
                <li key={a.id} id={`comment-${a.id}`}
                  className={`scroll-mt-24 rounded border-l-2 pl-3 text-[15px] transition ${focused === a.id ? "border-future bg-future-soft/60 py-1" : "border-rule"}`}>
                  <span className="mr-1 font-mono text-xs text-muted">#{numberOf.get(a.id)}</span>
                  &ldquo;{a.text}&rdquo; <span className="text-sm text-muted">· {a.author}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<Loading />}><SummaryPage /></Suspense>;
}

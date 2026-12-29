"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { ArtifactView } from "@/components/artifact-view";
import { FullAccountNeeded, MembersOnly } from "@/components/sign-in";
import { Loading, NotFound, Problem, StatusPill, Toggle } from "@/components/ui";
import { missing, readyToPublish, STEPS, type StepId } from "@/lib/readiness";
import { isFeatured, uid, useEditor, withTemplate, type SaveState } from "@/lib/store";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/supabase";
import { TEMPLATES } from "@/lib/templates";
import type { Project } from "@/lib/types";

type Patch = (p: Project) => Project;

/** Edits to the artifact or its framing clear any earlier sign-off: reviewers approve what ships. */
const ARTIFACT_STEPS: StepId[] = ["goal", "ground", "world", "make", "engage"];

function Editor() {
  const id = useSearchParams().get("id") ?? "";
  const { project, loading, loadError, notes, save: saveState, update, retry } = useEditor(id);
  const initial = useSearchParams().get("step") as StepId | null;
  const [step, setStep] = useState<StepId>(initial && STEPS.some((s) => s.id === initial) ? initial : "goal");

  if (isFeatured(id)) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="text-3xl font-semibold">Featured artifacts can&apos;t be edited</h1>
        <p className="mt-3 text-ink-soft">Fork it to make your own version. Your fork keeps its goal and links back to it.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href={`/a/?id=${id}`} className="btn-secondary">Open it</Link>
          <Link href={`/studio/fork/?from=${id}`} className="btn-primary">Fork it</Link>
        </div>
      </div>
    );
  }
  if (loading) return <Loading />;
  if (loadError) return <Problem message={loadError} />;
  if (!project) return <NotFound />;

  const m = missing(project);
  const idx = STEPS.findIndex((s) => s.id === step);

  const save = (patch: Patch) =>
    update((p) => {
      const next = patch(p);
      if (ARTIFACT_STEPS.includes(step) && next.review.approvedAt) {
        next.review = { ...next.review, approvedAt: null };
        if (next.status === "in_review") next.status = "draft";
      }
      return next;
    });

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 lg:grid-cols-[240px_1fr]">
      {/* Step rail */}
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="mb-4 flex items-center gap-2">
          <StatusPill status={project.status} />
          <Link href="/studio/" className="text-sm text-muted hover:text-ink">All artifacts</Link>
        </div>
        <SaveNote save={saveState} onRetry={retry} />
        <ol className="space-y-1">
          {STEPS.map((s, i) => {
            const done = m[s.id].length === 0;
            const active = s.id === step;
            return (
              <li key={s.id}>
                <button
                  onClick={() => setStep(s.id)}
                  className={`flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left transition ${active ? "bg-card shadow-sm ring-1 ring-rule" : "hover:bg-paper-deep"}`}
                >
                  <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${done ? "bg-agree text-white" : active ? "bg-ink text-paper" : "border border-rule text-muted"}`}>
                    {done ? "✓" : i + 1}
                  </span>
                  <span>
                    <span className="block text-sm font-medium">{s.label}</span>
                    <span className="block text-xs text-muted">{s.blurb}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </aside>

      {/* Step body */}
      <section className="min-w-0">
        <p className="eyebrow">Step {idx + 1} of {STEPS.length}</p>
        <h1 className="mt-1 text-3xl font-semibold">{STEPS[idx].label}</h1>

        <div className="mt-6">
          {step === "goal" && <GoalStep p={project} save={save} />}
          {step === "ground" && <GroundStep p={project} save={save} />}
          {step === "world" && <WorldStep p={project} save={save} />}
          {step === "make" && <MakeStep p={project} save={save} notes={notes} />}
          {step === "engage" && <EngageStep p={project} save={save} />}
          {step === "review" && <ReviewStep p={project} save={update} />}
          {step === "publish" && <PublishStep p={project} save={update} saveState={saveState} />}
        </div>

        {m[step].length > 0 && step !== "publish" && (
          <ul className="mt-6 space-y-1 rounded-lg bg-question-soft/60 p-4 text-sm text-question">
            {m[step].map((x) => <li key={x}>· {x}</li>)}
          </ul>
        )}

        <div className="mt-8 flex justify-between border-t border-rule pt-5">
          <button className="btn-ghost" disabled={idx === 0} onClick={() => setStep(STEPS[idx - 1].id)}>← Back</button>
          {idx < STEPS.length - 1 && (
            <button className="btn-primary" onClick={() => setStep(STEPS[idx + 1].id)}>Next: {STEPS[idx + 1].label}</button>
          )}
        </div>
      </section>
    </div>
  );
}

function SaveNote({ save, onRetry }: { save: SaveState; onRetry: () => void }) {
  if (save.status === "error") {
    return (
      <div className="mb-4 rounded-lg bg-friction-soft p-3 text-sm text-friction" role="alert">
        <strong>Not saved.</strong> {save.error}{" "}
        <button className="underline" onClick={onRetry}>Try again</button>
      </div>
    );
  }
  return <p className="mb-3 px-3 text-xs text-muted" role="status">{save.status === "saving" ? "Saving…" : "Saved"}</p>;
}

// ---------- Steps ----------

interface StepProps { p: Project; save: (patch: Patch) => void }

function GoalStep({ p, save }: StepProps) {
  if (p.forkOf) {
    return (
      <div className="space-y-6">
        <div className="rounded-lg border border-rule bg-card p-5">
          <p className="eyebrow">Goal from the original · locked</p>
          <p className="mt-2 font-display text-xl leading-snug">{p.goal.statement}</p>
          <p className="hint mt-3">
            This is a fork of {p.forkOf.projectId ? <Link className="underline" href={`/a/?id=${p.forkOf.projectId}`}>{p.forkOf.title}</Link> : p.forkOf.title} by{" "}
            {p.forkOf.creatorName}. Forks stay linked to the original creator&apos;s goal, so every version answers the same question.
          </p>
        </div>
        <CreatorFields p={p} save={save} />
      </div>
    );
  }
  const goalTypes = [
    { id: "educate", label: "Educate", hint: "Teach users how the product works and where it fails", enabled: true },
    { id: "debate", label: "Debate", hint: "Open a policy or legal question (coming later)", enabled: false },
    { id: "codesign", label: "Co-design", hint: "Converge on a real artifact together (coming later)", enabled: false },
  ] as const;
  return (
    <div className="space-y-6">
      <div>
        <span className="label">Goal type</span>
        <div className="grid gap-3 sm:grid-cols-3">
          {goalTypes.map((g) => (
            <button key={g.id} disabled={!g.enabled}
              onClick={() => save((x) => ({ ...x, goal: { ...x.goal, type: g.id } }))}
              className={`rounded-lg border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${p.goal.type === g.id ? "border-ink bg-card ring-2 ring-ink/10" : "border-rule bg-card hover:border-ink/40"}`}>
              <span className="block font-medium">{g.label}</span>
              <span className="hint block">{g.hint}</span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="label" htmlFor="goal">The goal, in one sentence</label>
        <textarea id="goal" rows={3} className="field" value={p.goal.statement}
          placeholder="Beta users should come away knowing when the assistant hands off to a human and what it remembers."
          onChange={(e) => save((x) => ({ ...x, goal: { ...x.goal, statement: e.target.value } }))} />
        <p className="hint">Who should come away knowing or deciding what? Participants see this first.</p>
      </div>
      <CreatorFields p={p} save={save} />
    </div>
  );
}

function CreatorFields({ p, save }: StepProps) {
  return (
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="org">Team or organization (optional)</label>
          <input id="org" className="field" value={p.creator.org} placeholder="Acme AI"
            onChange={(e) => save((x) => ({ ...x, creator: { ...x.creator, org: e.target.value } }))} />
        </div>
        <div>
          <label className="label" htmlFor="name">Your name (shown on the page)</label>
          <input id="name" className="field" value={p.creator.name} placeholder="Ana Ruiz"
            onChange={(e) => save((x) => ({ ...x, creator: { ...x.creator, name: e.target.value } }))} />
        </div>
      </div>
  );
}

function GroundStep({ p, save }: StepProps) {
  return (
    <div className="space-y-6">
      <p className="max-w-2xl text-ink-soft">Name the present-day thing this fiction is about. Participants see it before the fiction, so they know what is real.</p>
      <div>
        <label className="label" htmlFor="subject">Feature or product</label>
        <input id="subject" className="field" value={p.grounding.subject} placeholder="Our assistant's memory and crisis hand-off"
          onChange={(e) => save((x) => ({ ...x, grounding: { ...x.grounding, subject: e.target.value } }))} />
      </div>
      <div>
        <label className="label" htmlFor="src">Link to the real product page or help docs</label>
        <input id="src" type="url" className="field" value={p.grounding.sourceUrl} placeholder="https://"
          onChange={(e) => save((x) => ({ ...x, grounding: { ...x.grounding, sourceUrl: e.target.value } }))} />
      </div>
    </div>
  );
}

const NUDGES = [
  "What would make this person trust the product more than they do today?",
  "Where does the product do the right thing, but the user can't tell?",
  "What does the product do well enough that the user stops checking?",
  "Who else is in the room when the product fails: a friend, a parent, a colleague?",
];

function WorldStep({ p, save }: StepProps) {
  const now = new Date().getFullYear();
  const [nudge, setNudge] = useState<number | null>(null);
  return (
    <div className="space-y-6">
      <p className="max-w-2xl text-ink-soft">Be specific: one person, one year, one moment where the product fails or surprises them. Specific futures produce feedback people can act on.</p>
      <div>
        <span className="label">Year</span>
        <div className="flex gap-2">
          {[1, 2, 3].map((n) => (
            <button key={n} onClick={() => save((x) => ({ ...x, world: { ...x.world, year: now + n } }))}
              className={`rounded-full border px-4 py-1.5 text-sm ${p.world.year === now + n ? "border-ink bg-ink text-paper" : "border-rule bg-card hover:border-ink/40"}`}>
              {now + n}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="label" htmlFor="person">Who lives there</label>
        <input id="person" className="field" value={p.world.person} placeholder="Maya, 34, a night-shift nurse who talks to her companion on the drive home"
          onChange={(e) => save((x) => ({ ...x, world: { ...x.world, person: e.target.value } }))} />
      </div>
      <div>
        <label className="label" htmlFor="moment">The moment the product fails or surprises them</label>
        <textarea id="moment" rows={4} className="field" value={p.world.moment}
          onChange={(e) => save((x) => ({ ...x, world: { ...x.world, moment: e.target.value } }))} />
      </div>
      <div>
        <label className="label" htmlFor="friction">Friction points</label>
        <textarea id="friction" rows={2} className="field" value={p.world.frictionPoints}
          placeholder="Where should someone pause, question or refuse?"
          onChange={(e) => save((x) => ({ ...x, world: { ...x.world, frictionPoints: e.target.value } }))} />
      </div>
      <div className="rounded-lg border border-future/30 bg-future-soft/50 p-4">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-future"><span className="font-semibold">Stuck in a dystopia?</span> Try a hopeful-future prompt.</p>
          <button className="btn-secondary !py-1" onClick={() => setNudge(((nudge ?? -1) + 1) % NUDGES.length)}>
            {nudge === null ? "Give me a prompt" : "Another"}
          </button>
        </div>
        {nudge !== null && <p className="mt-3 font-display text-lg italic">{NUDGES[nudge]}</p>}
      </div>
    </div>
  );
}

function MakeStep({ p, save, notes }: StepProps & { notes: Record<string, number> }) {
  const [preview, setPreview] = useState(false);
  const setPassage = (id: string, field: "heading" | "text", v: string) =>
    save((x) => ({ ...x, artifact: { ...x.artifact, passages: x.artifact.passages.map((ps) => (ps.id === id ? { ...ps, [field]: v } : ps)) } }));
  const remove = (id: string) => {
    const n = notes[id] ?? 0;
    if (n && !confirm(`This passage has ${n} ${n === 1 ? "comment" : "comments"}. If you remove it, people won't be able to read ${n === 1 ? "it" : "them"} anymore. Remove it?`)) return;
    save((x) => ({ ...x, artifact: { ...x.artifact, passages: x.artifact.passages.filter((q) => q.id !== id) } }));
  };
  const move = (i: number, d: -1 | 1) =>
    save((x) => {
      const ps = [...x.artifact.passages];
      const j = i + d;
      if (j < 0 || j >= ps.length) return x;
      [ps[i], ps[j]] = [ps[j], ps[i]];
      return { ...x, artifact: { ...x.artifact, passages: ps } };
    });

  return (
    <div className="space-y-6">
      <div>
        <span className="label">Template</span>
        <div className="grid gap-3 sm:grid-cols-3">
          {TEMPLATES.map((t) => (
            <button key={t.id} onClick={() => t.id !== p.artifact.templateId && save((x) => withTemplate(x, t.id))}
              className={`rounded-lg border p-4 text-left transition ${p.artifact.templateId === t.id ? "border-ink bg-card ring-2 ring-ink/10" : "border-rule bg-card hover:border-ink/40"}`}>
              <span className="block font-medium">{t.name}</span>
              <span className="hint block">{t.bestFor}</span>
            </button>
          ))}
        </div>
        <p className="hint">Switching keeps your passages once you&apos;ve started writing.</p>
      </div>

      <div className="flex items-center justify-between">
        <div className="inline-flex rounded-full border border-rule bg-card p-1 text-sm">
          <button onClick={() => setPreview(false)} className={`rounded-full px-3 py-1 ${!preview ? "bg-ink text-paper" : ""}`}>Write</button>
          <button onClick={() => setPreview(true)} className={`rounded-full px-3 py-1 ${preview ? "bg-ink text-paper" : ""}`}>Preview as a participant</button>
        </div>
      </div>

      {preview ? (
        <div className="rounded-lg bg-paper-deep p-6">
          {p.artifact.frame && <p className="mx-auto mb-6 max-w-2xl font-display text-lg italic text-future">{p.artifact.frame}</p>}
          <ArtifactView artifact={p.artifact} />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="title">Title</label>
              <input id="title" className="field" value={p.artifact.title}
                onChange={(e) => save((x) => ({ ...x, artifact: { ...x.artifact, title: e.target.value } }))} />
            </div>
            <div>
              <label className="label" htmlFor="frame">&ldquo;You are here&rdquo; frame</label>
              <input id="frame" className="field" value={p.artifact.frame}
                placeholder={`It is ${p.world.year}. You just signed up for…`}
                onChange={(e) => save((x) => ({ ...x, artifact: { ...x.artifact, frame: e.target.value } }))} />
            </div>
          </div>
          <div className="space-y-3">
            {p.artifact.passages.map((ps, i) => (
              <div key={ps.id} className="rounded-lg border border-rule bg-card p-4">
                <div className="flex items-center gap-2">
                  <input aria-label="Passage heading" className="field !py-1.5 font-medium" value={ps.heading}
                    onChange={(e) => setPassage(ps.id, "heading", e.target.value)} />
                  <button className="btn-ghost !px-2" aria-label="Move up" onClick={() => move(i, -1)}>↑</button>
                  <button className="btn-ghost !px-2" aria-label="Move down" onClick={() => move(i, 1)}>↓</button>
                  <button className="btn-ghost !px-2 text-friction" aria-label="Remove passage"
                    onClick={() => remove(ps.id)}>✕</button>
                </div>
                <textarea aria-label="Passage text" rows={3} className="field mt-2" value={ps.text}
                  onChange={(e) => setPassage(ps.id, "text", e.target.value)} />
              </div>
            ))}
            <button className="btn-secondary"
              onClick={() => save((x) => ({ ...x, artifact: { ...x.artifact, passages: [...x.artifact.passages, { id: uid("ps_"), heading: "New passage", text: "" }] } }))}>
              + Add passage
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function EngageStep({ p, save }: StepProps) {
  const e = p.engagement;
  const set = (patch: Partial<Project["engagement"]>) => save((x) => ({ ...x, engagement: { ...x.engagement, ...patch } }));
  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2">
        <Toggle label="Annotate" hint="Agree, ask a question, or say how it would affect them" checked={e.annotate} onChange={(v) => set({ annotate: v })} />
        <Toggle label="Contest" hint="Mark a passage as contested, with a reason. Visible to everyone." checked={e.contest} onChange={(v) => set({ contest: v })} />
        <Toggle label="One-tap reactions" hint="Clear, unclear, worried, hopeful: for low-effort visitors" checked={e.reactions} onChange={(v) => set({ reactions: v })} />
        <Toggle label="Fork" hint="Participants can make their own version. Forks keep your goal and link back." checked={e.fork} onChange={(v) => set({ fork: v })} />
      </div>
      <div>
        <span className="label">Who can join</span>
        <div className="grid gap-3 sm:grid-cols-2">
          <Toggle label="Private link" hint="Only people you share the link with" checked={e.access === "private_link"} onChange={() => set({ access: "private_link" })} />
          <Toggle label="Public library" hint="Listed in the library for anyone to read, annotate and fork. Not moderated yet." checked={e.access === "public"} onChange={() => set({ access: "public" })} />
        </div>
      </div>
      <div>
        <span className="label">Seed questions (2 or 3)</span>
        <div className="space-y-2">
          {e.seedQuestions.map((q, i) => (
            <div key={i} className="flex gap-2">
              <input className="field" value={q} placeholder="Would you want a human to take over in the moment described in clause 3?"
                onChange={(ev) => set({ seedQuestions: e.seedQuestions.map((x, j) => (j === i ? ev.target.value : x)) })} />
              {e.seedQuestions.length > 1 && (
                <button className="btn-ghost text-friction" aria-label="Remove question" onClick={() => set({ seedQuestions: e.seedQuestions.filter((_, j) => j !== i) })}>✕</button>
              )}
            </div>
          ))}
          {e.seedQuestions.length < 3 && (
            <button className="btn-secondary" onClick={() => set({ seedQuestions: [...e.seedQuestions, ""] })}>+ Add question</button>
          )}
        </div>
      </div>
    </div>
  );
}

function ReviewStep({ p, save }: StepProps) {
  const m = missing(p);
  const blockers = (["goal", "ground", "world", "make", "engage"] as StepId[]).flatMap((s) => m[s]);
  const set = (patch: Partial<Project["review"]>) => save((x) => ({ ...x, review: { ...x.review, ...patch } }));
  return (
    <div className="space-y-6">
      <p className="max-w-2xl text-ink-soft">
        Optional. Ask someone to read the artifact before it goes out: a colleague, or legal or trust &amp; safety if it
        is about a real product. Their sign-off is recorded. Editing earlier steps after sign-off clears it.
      </p>
      <div className="rounded-lg bg-paper-deep p-6"><ArtifactView artifact={p.artifact} /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="reviewer">Reviewer</label>
          <input id="reviewer" className="field" value={p.review.reviewer} placeholder="Legal (name)"
            onChange={(e) => set({ reviewer: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="notes">Review notes</label>
          <input id="notes" className="field" value={p.review.notes} placeholder="Conditions, changes requested"
            onChange={(e) => set({ notes: e.target.value })} />
        </div>
      </div>
      {p.review.approvedAt ? (
        <div className="flex items-center justify-between rounded-lg bg-agree-soft p-4 text-agree">
          <span>Signed off by <strong>{p.review.reviewer}</strong> on {new Date(p.review.approvedAt).toLocaleDateString()}.</span>
          <button className="btn-ghost" onClick={() => set({ approvedAt: null })}>Withdraw</button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          <button className="btn-secondary" disabled={p.status === "in_review"}
            onClick={() => save((x) => ({ ...x, status: x.status === "published" ? x.status : "in_review" }))}>
            {p.status === "in_review" ? "Waiting for review" : "Mark as ready for review"}
          </button>
          <button className="btn-primary" disabled={!p.review.reviewer.trim() || blockers.length > 0}
            onClick={() => save((x) => ({ ...x, review: { ...x.review, approvedAt: new Date().toISOString() } }))}>
            Record sign-off
          </button>
          {blockers.length > 0 && <p className="w-full text-sm text-muted">Finish the earlier steps before sign-off ({blockers.length} left).</p>}
        </div>
      )}
    </div>
  );
}

function PublishStep({ p, save, saveState }: StepProps & { saveState: SaveState }) {
  const [copied, setCopied] = useState(false);
  const { fullAccount } = useAuth();
  const url = typeof window !== "undefined" ? `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/a/?id=${p.id}` : "";
  if (p.status === "published") {
    return (
      <div className="space-y-5">
        <div className="rounded-lg bg-agree-soft p-5 text-agree">
          Published {p.publishedAt && new Date(p.publishedAt).toLocaleDateString()}
          {p.engagement.access === "public" ? <> and listed in the <Link href="/library/" className="underline">public library</Link>.</> : ". Share this link with the people you want to hear from."}
        </div>
        <div className="flex gap-2">
          <input readOnly className="field font-mono text-sm" value={url} onFocus={(e) => e.currentTarget.select()} />
          <button className="btn-primary" onClick={() => { navigator.clipboard.writeText(url); setCopied(true); }}>{copied ? "Copied" : "Copy"}</button>
        </div>
        <div className="flex gap-3">
          <Link href={`/a/?id=${p.id}`} className="btn-secondary">Open the page</Link>
          <button className="btn-ghost" onClick={() => save((x) => ({ ...x, status: "draft", publishedAt: null }))}>Unpublish</button>
        </div>
      </div>
    );
  }
  const ready = readyToPublish(p);
  return (
    <div className="space-y-5">
      <p className="text-ink-soft">{ready ? "Everything is in place." : "A few things are still missing:"}</p>
      {!ready && (
        <ul className="space-y-1 text-sm">
          {Object.entries(missing(p)).filter(([s]) => s !== "publish").flatMap(([s, xs]) => xs.map((x) => (
            <li key={s + x} className="text-question">· <span className="text-muted">{STEPS.find((st) => st.id === s)?.label}:</span> {x}</li>
          )))}
        </ul>
      )}
      {fullAccount ? (
        <button className="btn-primary" disabled={!ready || saveState.status === "error"}
          onClick={() => save((x) => ({ ...x, status: "published", publishedAt: new Date().toISOString() }))}>
          {p.engagement.access === "public" ? "Publish to the public library" : "Publish as a private link"}
        </button>
      ) : (
        <FullAccountNeeded next={`/studio/edit/?id=${p.id}&step=publish`}>
          Your draft is saved. To publish it, you need a full account.
        </FullAccountNeeded>
      )}
    </div>
  );
}

function Gate() {
  const query = useSearchParams().toString();
  return (
    <MembersOnly title="Sign in to edit your artifacts" next={`/studio/edit/?${query}`}>
      <Editor />
    </MembersOnly>
  );
}

export default function Page() {
  return <Suspense fallback={<Loading />}><Gate /></Suspense>;
}

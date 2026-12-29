"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArtifactView, type PassageDecor } from "@/components/artifact-view";
import { Loading, NotFound, Problem } from "@/components/ui";
import { addAnnotation, deleteAnnotation, toggleReaction, useArtifactPage, type ArtifactPage } from "@/lib/store";
import { SignInNeeded, useAuth } from "@/lib/supabase";
import { SITE } from "@/lib/site";
import { KIND_META } from "@/lib/annotation-meta";
import type { Annotation, AnnotationKind, Milestone, Passage, Project, ReactionKind, ReactionTally } from "@/lib/types";

const REACTIONS: { kind: ReactionKind; label: string }[] = [
  { kind: "clear", label: "Clear" },
  { kind: "unclear", label: "Unclear" },
  { kind: "worried", label: "Worried" },
  { kind: "hopeful", label: "Hopeful" },
];

const NAME_KEY = "friction-studio:display-name";

function ParticipantPage() {
  const id = useSearchParams().get("id") ?? "";
  const { data, loading, error, reload } = useArtifactPage(id);
  const loaded = !!data;
  // ?passage= deep-links straight to a passage's notes
  const linked = useSearchParams().get("passage");
  const [activeId, setActiveId] = useState<string | null>(linked);

  // Content renders after hydration, so jump to #history (etc.) once it exists.
  useEffect(() => {
    if (loaded && window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, [loaded]);

  if (loading) return <Loading />;
  if (error && !data) return <Problem message={error} onRetry={reload} />;
  if (!data) return <NotFound />;
  const { project, annotations, reactions, forks } = data;

  const isPreview = project.status !== "published";
  const active = project.artifact.passages.find((p) => p.id === activeId) ?? null;

  const decor: Record<string, PassageDecor> = {};
  for (const ps of project.artifact.passages) {
    const list = annotations.filter((a) => a.passageId === ps.id);
    decor[ps.id] = {
      active: ps.id === activeId,
      annotations: list.length,
      contested: list.filter((a) => a.kind === "contest").length,
    };
  }

  const contributors = [...new Set(annotations.map((a) => a.author))];
  const reactionCount = reactions.reduce((n, r) => n + r.count, 0);
  const byline = [project.creator.name, project.creator.org].filter((x, i, a) => x && a.indexOf(x) === i).join(" · ");

  return (
    <div>
      {isPreview && (
        <div className="bg-question-soft py-2 text-center text-sm text-question">
          Preview: this artifact is not published yet. <Link href={`/studio/edit/?id=${project.id}`} className="underline">Back to the editor</Link>
        </div>
      )}

      {project.forkOf && (
        <div className="border-b border-rule bg-paper-deep py-2 text-center text-sm text-ink-soft">
          A version of{" "}
          {project.forkOf.projectId ? <Link href={`/a/?id=${project.forkOf.projectId}`} className="font-medium text-ink underline">{project.forkOf.title}</Link> : <strong>{project.forkOf.title}</strong>}
          {" "}by {project.forkOf.creatorName}. Forks keep the original creator&apos;s goal.
        </div>
      )}

      {/* 1. Land: the real thing, before the fiction */}
      <section className="border-b border-rule bg-card/70">
        <div className="mx-auto max-w-6xl px-5 py-8">
          <p className="eyebrow">{byline || "Anonymous"}</p>
          <p className="mt-2 max-w-3xl font-display text-2xl leading-snug">{project.goal.statement}</p>
          <p className="mt-3 text-sm text-ink-soft">
            About something real today:{" "}
            <a href={project.grounding.sourceUrl} target="_blank" rel="noreferrer" className="font-medium text-ink underline decoration-rule underline-offset-4">
              {project.grounding.subject}
            </a>
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 lg:grid-cols-[1fr_360px]">
        <div>
          {/* 2. Step in */}
          {project.artifact.frame && (
            <p className="mx-auto mb-8 max-w-2xl border-l-2 border-future pl-4 font-display text-xl italic text-future">{project.artifact.frame}</p>
          )}
          <ArtifactView artifact={project.artifact} decor={decor} onPassageClick={(p) => setActiveId(p.id === activeId ? null : p.id)} />
          <p className="mt-4 text-center text-sm text-muted">Select any passage to react, annotate or contest it.</p>
        </div>

        {/* 3–4. React and contest */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          {active ? (
            <PassagePanel
              key={active.id}
              projectId={project.id}
              passage={active}
              annotations={annotations.filter((a) => a.passageId === active.id)}
              reactions={reactions.filter((r) => r.passageId === active.id)}
              allowed={project.engagement}
              live={!isPreview}
              reload={reload}
              onClose={() => setActiveId(null)}
            />
          ) : (
            <div className="space-y-5">
              {project.engagement.seedQuestions.filter((q) => q.trim()).length > 0 && (
                <div className="rounded-lg border border-rule bg-card p-5">
                  <p className="eyebrow">{project.forkOf ? "The original creator asked" : "The creator is asking"}</p>
                  <ul className="mt-3 space-y-3">
                    {project.engagement.seedQuestions.filter((q) => q.trim()).map((q) => (
                      <li key={q} className="font-display text-lg leading-snug">{q}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="rounded-lg border border-rule bg-card p-5 text-sm">
                <p className="eyebrow">On the record</p>
                <p className="mt-2 text-ink-soft">
                  {annotations.length} annotations, {annotations.filter((a) => a.kind === "contest").length} contests,{" "}
                  {reactionCount} reactions.
                </p>
                {contributors.length > 0 && (
                  <p className="mt-2 text-ink-soft"><span className="font-medium text-ink">With thanks to</span> {contributors.join(", ")}.</p>
                )}
              </div>
              {project.engagement.fork && !isPreview && <ForkCard project={project} forks={forks} />}
            </div>
          )}
        </aside>
      </div>

      {project.history && project.history.length > 0 && <History items={project.history} />}
    </div>
  );
}

function PassagePanel({
  projectId, passage, annotations, reactions, allowed, live, reload, onClose,
}: {
  projectId: string;
  passage: Passage;
  annotations: Annotation[];
  reactions: ReactionTally[];
  allowed: { annotate: boolean; contest: boolean; reactions: boolean };
  /** Only published artifacts take responses. */
  live: boolean;
  reload: () => Promise<void>;
  onClose: () => void;
}) {
  const kinds = (Object.keys(KIND_META) as AnnotationKind[]).filter((k) => (k === "contest" ? allowed.contest : allowed.annotate));
  const [kind, setKind] = useState<AnnotationKind>(kinds[0] ?? "question");
  const [text, setText] = useState("");
  const [name, setName] = useState(() => (typeof window !== "undefined" ? localStorage.getItem(NAME_KEY) ?? "" : ""));
  // Suggest the account's name, unless they've already chosen one here (or chosen to leave it blank).
  const accountName = useAuth().name;
  useEffect(() => {
    if (accountName && localStorage.getItem(NAME_KEY) === null) setName(accountName);
  }, [accountName]);

  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Error | null>(null);
  const tally = (k: ReactionKind) => reactions.find((r) => r.kind === k);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setProblem(null);
    try {
      await action();
      await reload();
    } catch (e) {
      setProblem(e as Error);
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    localStorage.setItem(NAME_KEY, name);
    void run(async () => {
      await addAnnotation({ projectId, passageId: passage.id, kind, text: text.trim(), author: name });
      setText("");
    });
  };

  return (
    <div className="rounded-lg border border-rule bg-card">
      <div className="flex items-start justify-between gap-3 border-b border-rule p-4">
        <div>
          <p className="eyebrow">Selected</p>
          <p className="mt-1 font-display text-lg font-semibold leading-tight">{passage.heading}</p>
        </div>
        <button onClick={onClose} className="btn-ghost !px-2" aria-label="Close">✕</button>
      </div>

      {problem && (
        <p className="border-b border-rule bg-friction-soft p-4 text-sm text-friction" role="alert">
          {problem.message}{" "}
          {problem instanceof SignInNeeded && (
            <Link className="underline" href={`/signin/?next=${encodeURIComponent(`/a/?id=${projectId}&passage=${passage.id}`)}`}>Sign in</Link>
          )}
        </p>
      )}
      {!live && <p className="border-b border-rule p-4 text-sm text-muted">People can respond once this is published.</p>}

      {live && allowed.reactions && (
        <div className="flex flex-wrap gap-2 border-b border-rule p-4">
          {REACTIONS.map((r) => (
            <button key={r.kind} disabled={busy} aria-pressed={!!tally(r.kind)?.mine}
              onClick={() => run(() => toggleReaction(projectId, passage.id, r.kind, !tally(r.kind)?.mine))}
              className={`rounded-full border px-3 py-1 text-sm transition ${tally(r.kind)?.mine ? "border-ink bg-ink text-paper" : "border-rule hover:border-ink/40"}`}>
              {r.label} <span className="opacity-60">{tally(r.kind)?.count ?? 0}</span>
            </button>
          ))}
        </div>
      )}

      {live && kinds.length > 0 && (
        <form onSubmit={submit} className="space-y-3 border-b border-rule p-4">
          <div className="flex flex-wrap gap-1.5">
            {kinds.map((k) => (
              <button type="button" key={k} onClick={() => setKind(k)}
                className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${kind === k ? KIND_META[k].tone + " ring-1 ring-current" : "bg-paper-deep text-ink-soft"}`}>
                {KIND_META[k].label}
              </button>
            ))}
          </div>
          <textarea rows={3} maxLength={5000} className="field text-sm" placeholder={KIND_META[kind].prompt} value={text} onChange={(e) => setText(e.target.value)} />
          {kind === "contest" && <p className="hint !mt-0">Contested passages are visible to everyone.</p>}
          <div className="flex gap-2">
            <input className="field !py-1.5 text-sm" maxLength={100} placeholder="Your name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
            <button className="btn-primary shrink-0" disabled={busy || !text.trim()}>{busy ? "Posting…" : "Post"}</button>
          </div>
        </form>
      )}

      <ul className="max-h-[360px] divide-y divide-rule overflow-y-auto">
        {annotations.length === 0 && <li className="p-4 text-sm text-muted">No notes yet. Be the first.</li>}
        {[...annotations].reverse().map((a) => (
          <li key={a.id} id={`annotation-${a.id}`} className="p-4">
            <div className="flex items-center gap-2 text-xs">
              <span className={`rounded-full px-2 py-0.5 font-medium ${KIND_META[a.kind].tone}`}>{KIND_META[a.kind].label}</span>
              <span className="text-muted">{a.author}</span>
              {a.mine && (
                <button className="ml-auto text-muted underline hover:text-friction" disabled={busy}
                  onClick={() => confirm("Delete your comment?") && run(() => deleteAnnotation(a.id))}>
                  Delete
                </button>
              )}
            </div>
            <p className="mt-1.5 text-sm">{a.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ForkCard({ project, forks }: { project: Project; forks: ArtifactPage["forks"] }) {
  return (
    <div className="rounded-lg border border-rule bg-card p-5 text-sm">
      <p className="eyebrow">Make your own version</p>
      <p className="mt-2 text-ink-soft">
        Fork it to write the stricter version, the version for teenagers, the one you&apos;d actually sign. Your fork keeps
        this artifact&apos;s goal and links back here.
      </p>
      <Link href={`/studio/fork/?from=${project.id}`} className="btn-secondary mt-3">Fork this artifact</Link>
      {forks.length > 0 && (
        <ul className="mt-4 space-y-1.5 border-t border-rule pt-3">
          {forks.map((f) => (
            <li key={f.id}>
              <Link href={`/a/?id=${f.id}`} className="text-ink underline decoration-rule underline-offset-4 hover:decoration-ink">{f.title}</Link>
              <span className="text-muted"> · {f.creatorName || "Anonymous"}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function History({ items }: { items: Milestone[] }) {
  const unconfirmed = items.some((m) => m.needsReview);
  return (
    <section id="history" className="scroll-mt-20 border-t border-rule bg-card/60">
      <div className="mx-auto max-w-6xl px-5 py-14">
        <p className="eyebrow">How it was built</p>
        <h2 className="mt-2 text-3xl font-semibold">From speculation to practice</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {items.map((m) => (
            <li key={m.title} className="border-t-2 border-ink pt-4">
              <span className="font-mono text-sm text-friction">{m.when || " "}</span>
              <h3 className="mt-1 text-lg font-semibold">{m.title}</h3>
              <p className="mt-2 text-[15px] text-ink-soft">{m.body}</p>
              {m.link && (
                <a href={m.link.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm underline decoration-rule underline-offset-4 hover:decoration-ink">
                  {m.link.label} ↗
                </a>
              )}
            </li>
          ))}
        </ol>
        <p className="mt-8 text-sm text-muted">
          {unconfirmed ? "This history is being confirmed. " : ""}The full story is on{" "}
          <a href={SITE.designFictionsUrl} className="underline">speculativefriction.org</a>.
        </p>
      </div>
    </section>
  );
}

export default function Page() {
  return <Suspense fallback={<Loading />}><ParticipantPage /></Suspense>;
}

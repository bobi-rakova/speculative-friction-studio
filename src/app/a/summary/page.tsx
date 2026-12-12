"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { Loading, NotFound } from "@/components/ui";
import { KIND_META } from "@/lib/annotation-meta";
import { useHydrated } from "@/lib/store";
import { buildSummary, summaryToMarkdown, type PassageFinding } from "@/lib/summary";
import type { AnnotationKind, ReactionKind } from "@/lib/types";
import { useProjectFromQuery } from "@/lib/use-project";

const REACTION_TONE: Record<ReactionKind, string> = {
  clear: "bg-agree",
  hopeful: "bg-future",
  unclear: "bg-question",
  worried: "bg-friction",
};

function SummaryPage() {
  const hydrated = useHydrated();
  const { project, annotations, reactions } = useProjectFromQuery();
  const [copied, setCopied] = useState(false);

  if (!hydrated) return <Loading />;
  if (!project) return <NotFound what="summary" />;

  const s = buildSummary(project, annotations, reactions);
  const md = summaryToMarkdown(project, s);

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
          <p className="eyebrow">Summary for the team</p>
          <h1 className="mt-2 text-4xl font-semibold">{project.artifact.title}</h1>
          <p className="mt-3 text-ink-soft"><span className="font-medium text-ink">Goal:</span> {project.goal.statement}</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/a/?id=${project.id}`} className="btn-ghost">Open the page</Link>
          <button className="btn-secondary" onClick={() => { navigator.clipboard.writeText(md); setCopied(true); }}>{copied ? "Copied" : "Copy as Markdown"}</button>
          <button className="btn-primary" onClick={download}>Download</button>
        </div>
      </div>

      {/* Who took part: lets readers judge representativeness */}
      <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-rule bg-rule sm:grid-cols-4">
        {[
          ["People", s.participants],
          ["Annotations", s.annotations],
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
        <div className="space-y-12">
          <FindingSection title="Contested clauses" kind="contest" lead="What users want changed. Each is a candidate for the roadmap or the disclosures." items={s.contested} projectId={project.id} />
          <FindingSection title="Features people didn't understand" kind="question" lead="Gaps for onboarding and help docs." items={s.misunderstood} projectId={project.id} />
          <FindingSection title="Failure modes users raised" kind="affects_me" lead="How the product could fail these people, in their words." items={s.failureModes} projectId={project.id} />
          <FindingSection title="What people endorsed" kind="agree" lead="Commitments worth keeping." items={s.endorsed} projectId={project.id} />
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
            <p className="eyebrow">Where this goes</p>
            <ul className="mt-3 space-y-1.5 text-ink-soft">
              <li>· Product roadmap</li>
              <li>· Help docs and disclosures</li>
              <li>· Audit evidence of user consultation</li>
            </ul>
            <p className="mt-3 text-muted">Grounded in <a className="underline" href={project.grounding.sourceUrl} target="_blank" rel="noreferrer">{project.grounding.subject}</a>.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function FindingSection({ title, lead, kind, items, projectId }: {
  title: string; lead: string; kind: AnnotationKind; items: PassageFinding[]; projectId: string;
}) {
  return (
    <section>
      <div className="flex items-baseline gap-3">
        <h2 className="text-2xl font-semibold">{title}</h2>
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${KIND_META[kind].tone}`}>{items.reduce((n, f) => n + f.annotations.length, 0)}</span>
      </div>
      <p className="mt-1 text-ink-soft">{lead}</p>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted">Nothing yet.</p>
      ) : (
        <div className="mt-5 space-y-4">
          {items.map((f) => (
            <div key={f.passageId} className="rounded-lg border border-rule bg-card p-5">
              <Link href={`/a/?id=${projectId}&passage=${f.passageId}`} className="font-display text-lg font-semibold hover:underline">
                {f.heading} <span className="text-sm font-normal text-muted">· {f.annotations.length}</span>
              </Link>
              <ul className="mt-3 space-y-2">
                {f.annotations.map((a) => (
                  <li key={a.id} className="border-l-2 border-rule pl-3 text-[15px]">
                    &ldquo;{a.text}&rdquo; <span className="text-sm text-muted">· {a.author}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function Page() {
  return <Suspense fallback={<Loading />}><SummaryPage /></Suspense>;
}

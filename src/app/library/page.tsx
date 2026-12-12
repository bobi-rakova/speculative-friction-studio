"use client";

import Link from "next/link";
import { ArtifactView } from "@/components/artifact-view";
import { PageHeader } from "@/components/chrome";
import { forksOf, useDB, useHydrated } from "@/lib/store";
import { getTemplate } from "@/lib/templates";
import type { Project } from "@/lib/types";

export default function LibraryPage() {
  const db = useDB();
  const hydrated = useHydrated();
  const featured = db.projects.filter((p) => p.featured);
  const community = db.projects.filter((p) => !p.featured && p.status === "published" && p.engagement.access === "public");

  return (
    <>
      <PageHeader eyebrow="Public library" title="Design fictions, open for debate">
        Artifacts from possible futures that anyone can read, annotate, contest and fork. Start with the two that began
        Speculative Friction, and see how each was built.
      </PageHeader>

      <section className="mx-auto max-w-6xl space-y-8 px-5">
        {featured.map((p) => (
          <FeaturedCard key={p.id} p={p} notes={db.annotations.filter((a) => a.projectId === p.id).length} forks={forksOf(db, p.id).length} />
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold">From the studio</h2>
            <p className="mt-1 text-ink-soft">Artifacts and forks published to the library.</p>
          </div>
          <Link href="/studio/new/" className="btn-primary">Make your own</Link>
        </div>
        {!hydrated ? null : community.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed border-rule p-10 text-center text-ink-soft">
            Nothing here yet. Fork one of the artifacts above, or start your own and publish it to the library.
          </div>
        ) : (
          <ul className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {community.map((p) => (
              <li key={p.id}>
                <Link href={`/a/?id=${p.id}`} className="block h-full rounded-lg border border-rule bg-card p-5 transition hover:border-ink/40">
                  <p className="eyebrow">{getTemplate(p.artifact.templateId).name}{p.forkOf ? " · fork" : ""}</p>
                  <h3 className="mt-1 text-xl font-semibold">{p.artifact.title}</h3>
                  {p.forkOf && <p className="mt-1 text-sm text-muted">A version of {p.forkOf.title}</p>}
                  <p className="mt-2 line-clamp-3 text-[15px] text-ink-soft">{p.goal.statement}</p>
                  <p className="mt-3 text-sm text-muted">{p.creator.name || p.creator.org || "Anonymous"}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-sm text-muted">
          Prototype note: until accounts and shared storage are added, artifacts published here are visible in the browser that made them.
        </p>
      </section>
    </>
  );
}

function FeaturedCard({ p, notes, forks }: { p: Project; notes: number; forks: number }) {
  const milestones = p.history ?? [];
  return (
    <article className="grid overflow-hidden rounded-xl border border-rule bg-card lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col p-8">
        <p className="eyebrow">Featured · {p.creator.name}</p>
        <h2 className="mt-2 text-4xl font-semibold">{p.artifact.title}</h2>
        <p className="mt-3 text-lg text-ink-soft">{p.blurb}</p>
        {milestones.length > 0 && (
          <ol className="mt-6 space-y-2 border-l border-rule pl-4 text-sm">
            {milestones.map((m) => (
              <li key={m.title}>
                <span className="font-mono text-xs text-friction">{m.when || "·"}</span>{" "}
                <span className="text-ink">{m.title}</span>
              </li>
            ))}
          </ol>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-3 pt-8">
          <Link href={`/a/?id=${p.id}`} className="btn-primary">Read and debate</Link>
          <Link href={`/a/?id=${p.id}#history`} className="btn-secondary">How it was built</Link>
          <span className="text-sm text-muted">{notes} {notes === 1 ? "note" : "notes"} · {forks} {forks === 1 ? "fork" : "forks"}</span>
        </div>
      </div>
      <div className="relative h-[420px] overflow-hidden bg-paper-deep p-6 lg:h-[520px] [mask-image:linear-gradient(to_bottom,black_70%,transparent)]">
        <div className="origin-top scale-[0.8]"><ArtifactView artifact={p.artifact} /></div>
      </div>
    </article>
  );
}

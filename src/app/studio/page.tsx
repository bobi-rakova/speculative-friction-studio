"use client";

import Link from "next/link";
import { PageHeader } from "@/components/chrome";
import { Loading, StatusPill } from "@/components/ui";
import { deleteProject, resetToSeed, useDB, useHydrated } from "@/lib/store";
import { getTemplate } from "@/lib/templates";

export default function StudioPage() {
  const db = useDB();
  const hydrated = useHydrated();
  if (!hydrated) return <Loading />;
  const mine = db.projects.filter((p) => !p.featured);

  return (
    <>
      <PageHeader eyebrow="Studio" title="Your artifacts">
        Your drafts and published artifacts, with the debate summary for each. Saved in this browser.
      </PageHeader>
      <section className="mx-auto max-w-6xl px-5">
        <div className="mb-4 flex justify-end">
          <Link href="/studio/new/" className="btn-primary">New artifact</Link>
        </div>
        {mine.length === 0 ? (
          <div className="rounded-lg border border-dashed border-rule p-12 text-center text-ink-soft">
            No artifacts yet. <Link href="/studio/new/" className="underline">Start one</Link>.
          </div>
        ) : (
          <ul className="divide-y divide-rule overflow-hidden rounded-lg border border-rule bg-card">
            {mine.map((p) => {
              const notes = db.annotations.filter((a) => a.projectId === p.id).length;
              return (
                <li key={p.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <StatusPill status={p.status} />
                      <span className="text-xs text-muted">
                        {getTemplate(p.artifact.templateId).name}
                        {p.engagement.access === "public" ? " · public library" : " · private link"}
                        {p.forkOf ? ` · fork of ${p.forkOf.title}` : ""}
                      </span>
                    </div>
                    <h2 className="mt-1 truncate text-xl font-semibold">{p.artifact.title || "Untitled"}</h2>
                    <p className="truncate text-sm text-ink-soft">{p.goal.statement || "No goal yet"}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {p.status === "published" && (
                      <>
                        <Link href={`/a/?id=${p.id}`} className="btn-ghost">Page</Link>
                        <Link href={`/a/summary/?id=${p.id}`} className="btn-secondary">Summary · {notes}</Link>
                      </>
                    )}
                    <Link href={`/studio/edit/?id=${p.id}`} className="btn-secondary">Edit</Link>
                    <button
                      className="btn-ghost text-friction"
                      onClick={() => confirm(`Delete "${p.artifact.title}" and all its annotations?`) && deleteProject(p.id)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <button
          className="mt-6 text-sm text-muted underline underline-offset-4 hover:text-ink"
          onClick={() => confirm("Replace everything in this browser with the example data?") && resetToSeed()}
        >
          Reset to example data
        </button>
      </section>
    </>
  );
}

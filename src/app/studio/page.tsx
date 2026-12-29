"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageHeader } from "@/components/chrome";
import { MembersOnly } from "@/components/sign-in";
import { Loading, Problem, StatusPill } from "@/components/ui";
import { addExample, browserArtifacts, deleteProject, importFromBrowser, useMyArtifacts } from "@/lib/store";
import { signOut, useAuth } from "@/lib/supabase";
import { getTemplate } from "@/lib/templates";

function Studio() {
  const router = useRouter();
  const { email, name, fullAccount } = useAuth();
  const { data, error, loading, reload } = useMyArtifacts();
  const [old, setOld] = useState(browserArtifacts);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setProblem("");
    try {
      await action();
    } catch (e) {
      setProblem((e as Error).message);
    }
    setBusy(false);
  };

  const importAll = () =>
    run(async () => {
      try {
        for (const p of old) {
          await importFromBrowser(p).catch((e: Error) => {
            throw new Error(`"${p.artifact.title}" couldn't be imported. ${e.message}`);
          });
        }
      } finally {
        setOld(browserArtifacts());
        await reload();
      }
    });

  return (
    <>
      <PageHeader eyebrow="Studio" title="Your artifacts">
        Your drafts and published artifacts, saved to your account.
      </PageHeader>
      <section className="mx-auto max-w-6xl px-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            Signed in as {name ?? email}{fullAccount ? "" : " (guest)"} ·{" "}
            <Link href="/account/" className="underline underline-offset-4 hover:text-ink">{fullAccount ? "Account" : "Add a password to publish"}</Link> ·{" "}
            <button className="underline underline-offset-4 hover:text-ink" onClick={() => signOut()}>Sign out</button>
          </p>
          <Link href="/studio/new/" className="btn-primary">New artifact</Link>
        </div>
        {problem && <p className="mb-4 rounded-lg bg-friction-soft p-4 text-sm text-friction" role="alert">{problem}</p>}
        {old.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rule bg-card p-4">
            <p className="text-sm text-ink-soft">
              {old.length === 1 ? "1 artifact is" : `${old.length} artifacts are`} saved only in this browser, from before accounts.
              Import to copy {old.length === 1 ? "it" : "them"} into your account as private drafts. Comments aren&apos;t copied.
            </p>
            <button className="btn-secondary" disabled={busy} onClick={importAll}>{busy ? "Importing…" : "Import"}</button>
          </div>
        )}
        {loading ? <Loading /> : error && !data ? <Problem message={error} onRetry={reload} /> : data!.length === 0 ? (
          <div className="rounded-lg border border-dashed border-rule p-12 text-center text-ink-soft">
            No artifacts yet. <Link href="/studio/new/" className="underline">Start one</Link>, or{" "}
            <button className="underline" disabled={busy} onClick={() => run(async () => router.push(`/studio/edit/?id=${await addExample()}&step=make`))}>
              open an example to edit
            </button>.
          </div>
        ) : (
          <ul className="divide-y divide-rule overflow-hidden rounded-lg border border-rule bg-card">
            {data!.map(({ project: p, notes }) => (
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
                    <Link href={`/a/?id=${p.id}`} className="btn-secondary">Page · {notes} {notes === 1 ? "note" : "notes"}</Link>
                  )}
                  <Link href={`/studio/edit/?id=${p.id}`} className="btn-secondary">Edit</Link>
                  <button
                    className="btn-ghost text-friction"
                    disabled={busy}
                    onClick={() =>
                      confirm(`Delete "${p.artifact.title}" and all its annotations? This can't be undone.`) &&
                      run(async () => {
                        await deleteProject(p.id);
                        await reload();
                      })
                    }
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default function StudioPage() {
  return (
    <MembersOnly title="Sign in to your studio" next="/studio/">
      <Studio />
    </MembersOnly>
  );
}

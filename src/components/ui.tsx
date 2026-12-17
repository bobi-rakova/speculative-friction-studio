"use client";

import Link from "next/link";
import type { ProjectStatus } from "@/lib/types";

export function StatusPill({ status }: { status: ProjectStatus }) {
  const map = {
    draft: "bg-paper-deep text-ink-soft",
    in_review: "bg-question-soft text-question",
    published: "bg-agree-soft text-agree",
  } as const;
  const label = { draft: "Draft", in_review: "In review", published: "Published" }[status];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${map[status]}`}>{label}</span>;
}

export function Loading() {
  return <div className="mx-auto max-w-6xl px-5 py-24 text-center text-muted">Loading…</div>;
}

export function Problem({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-5 py-16 text-center" role="alert">
      <p className="text-friction">{message}</p>
      {onRetry && <button className="btn-secondary mt-4" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function NotFound({ what = "artifact" }: { what?: string }) {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="text-3xl font-semibold">This {what} isn&apos;t here</h1>
      <p className="mt-3 text-ink-soft">
        It may have been deleted or unpublished, or the link may be incomplete. If it&apos;s yours, sign in from the
        studio to find it.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/studio/" className="btn-secondary">Go to the studio</Link>
        <Link href="/studio/new/" className="btn-primary">Build an artifact</Link>
      </div>
    </div>
  );
}

export function Toggle({ checked, onChange, label, hint, disabled }: {
  checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; disabled?: boolean;
}) {
  return (
    <label className={`flex items-start gap-3 rounded-lg border border-rule bg-card p-4 ${disabled ? "opacity-50" : "cursor-pointer hover:border-ink/40"}`}>
      <input type="checkbox" className="mt-1 h-4 w-4 accent-[var(--color-ink)]" checked={checked} disabled={disabled}
        onChange={(e) => onChange(e.target.checked)} />
      <span>
        <span className="block text-[15px] font-medium">{label}</span>
        {hint && <span className="hint block">{hint}</span>}
      </span>
    </label>
  );
}

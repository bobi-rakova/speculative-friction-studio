import Link from "next/link";
import { NAV, SITE } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="border-b border-rule bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/70 sticky top-0 z-30">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2">
          <Mark />
          <span className="font-display text-lg font-semibold">{SITE.name}</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full px-3 py-1.5 text-ink-soft hover:bg-paper-deep hover:text-ink">
              {n.label}
            </Link>
          ))}
          <Link href="/studio/new/" className="btn-primary ml-2 hidden sm:inline-flex">
            Start an artifact
          </Link>
        </nav>
      </div>
    </header>
  );
}

/** Two offset strokes: the present, and a future rubbing against it. */
export function Mark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <rect x="3" y="5" width="13" height="13" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x="8" y="8" width="13" height="13" rx="2" fill="var(--color-friction)" opacity="0.9" />
    </svg>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-rule">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          {SITE.name} builds on{" "}
          <a href={SITE.parent.url} className="underline decoration-rule underline-offset-4 hover:text-ink">
            {SITE.parent.name}
          </a>
          : friction as a design material.
        </p>
        <p>{SITE.domain} · MVP: your drafts stay in this browser</p>
      </div>
    </footer>
  );
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-6 pt-12">
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h1 className="text-4xl font-semibold sm:text-5xl">{title}</h1>
      {children && <div className="mt-4 max-w-2xl text-lg text-ink-soft">{children}</div>}
    </div>
  );
}

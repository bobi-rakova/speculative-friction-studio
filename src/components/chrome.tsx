import Image from "next/image";
import Link from "next/link";
import { AccountLink } from "@/components/account-link";
import { NAV, SITE } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="border-b border-rule bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/70 sticky top-0 z-30">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-y-2 px-5 py-2.5 sm:h-14 sm:flex-nowrap sm:py-0">
        <Link href="/" className="flex items-center gap-2.5">
          <Image src="/images/logo.webp" alt="" width={28} height={28} className="shrink-0 rounded-md" priority />
          <span className="font-sans text-lg font-semibold">
            <abbr title={SITE.name} className="no-underline sm:hidden">
              <span aria-hidden>{SITE.shortName}</span>
              <span className="sr-only">{SITE.name}</span>
            </abbr>
            <span className="hidden sm:inline">{SITE.name}</span>
          </span>
        </Link>
        <nav className="font-sans -mx-2 flex max-w-[calc(100%+1rem)] items-center gap-0.5 overflow-x-auto whitespace-nowrap px-2 text-sm sm:mx-0 sm:max-w-none sm:gap-1 sm:overflow-visible sm:px-0">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full px-2 py-1.5 text-ink-soft hover:bg-paper-deep hover:text-ink sm:px-3">
              {n.label}
            </Link>
          ))}
          <AccountLink className="max-w-[10rem] truncate rounded-full px-2 py-1.5 text-ink-soft hover:bg-paper-deep hover:text-ink sm:px-3" />
          <Link href="/studio/new/" className="btn-primary ml-2 hidden sm:inline-flex">
            Build an artifact
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-rule">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          <span className="font-medium text-ink-soft">{SITE.shortName}</span>
          {/* , short for {SITE.name}, builds on{" "}
          <a href={SITE.parent.url} className="underline decoration-rule underline-offset-4 hover:text-ink">
            the Speculative Friction in AI
          </a>
          {" "}community and collaborative projects */}
        </p>
        <p>{SITE.domain} · Bogdana Rakova</p>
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

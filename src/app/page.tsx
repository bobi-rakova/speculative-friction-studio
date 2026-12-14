import Image from "next/image";
import Link from "next/link";
import { ScenarioTimeline } from "@/components/scenario-timeline";
import { FEATURED } from "@/content/design-fictions";
import { SITE } from "@/lib/site";

const LOOP = [
  { n: "01", title: "Set a goal", body: "One sentence: who should come away knowing or deciding what. Ground it in a real product page, bill or case." },
  { n: "02", title: "Build the artifact", body: "Worldbuild a moment a few years out, then make the thing from that future: a license, a label, an incident report." },
  { n: "03", title: "Invite friction", body: "People annotate, contest clauses and say how it would affect them. Disagreement is visible, not buried." },
  { n: "04", title: "Bring it back", body: "Take what people said back to the team: into the roadmap, the help docs, the audit file." },
];

const AUDIENCES = [
  {
    who: "Product teams",
    status: "Now",
    body: "Show users how your product works and where it fails, before it fails them. Leave with evidence of user consultation.",
    icon: { src: "/images/icon-lightbulb.png", width: 78, height: 113 },
  },
  {
    who: "Researchers and policymakers",
    status: "Next",
    body: "Open a policy question to clinicians, patients, vendors. Leave with a citable map of positions and forks.",
    icon: { src: "/images/icon-magnifier.png", width: 85, height: 112 },
  },
  {
    who: "Educators",
    status: "Next",
    body: "Teach AI literacy by making. Students build and contest each other's terms of service.",
    icon: { src: "/images/icon-okhand.png", width: 84, height: 108 },
  },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-14 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <p className="eyebrow mb-4">Design fiction studio</p>
          <h1 className="text-5xl font-semibold leading-[1.05] sm:text-6xl">
            Artifacts from possible futures, <span className="italic text-friction">so we can question the present.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink-soft">{SITE.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/studio/new/" className="btn-primary px-5 py-2.5">Start an artifact</Link>
            <Link href="/library/" className="btn-secondary px-5 py-2.5">Explore the library</Link>
          </div>
        </div>
        <div className="relative">
          <div className="absolute -inset-4 -rotate-2 rounded-lg bg-accent-soft" aria-hidden />
          <div className="relative overflow-hidden rounded-lg">
            <Image
              src="/images/hero.webp"
              alt="A person and a robot, each reaching out an offered hand toward the other"
              width={1200}
              height={921}
              className="h-auto w-full"
              priority
            />
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="mx-auto max-w-6xl px-5 pb-16">
        <p className="eyebrow">The problem</p>
        <h2 className="mt-2 max-w-2xl text-3xl font-semibold">A future you can&apos;t argue with doesn&apos;t move anything</h2>
        <p className="mt-4 max-w-2xl text-ink-soft">
          Most AI foresight — trend reports, scenario decks, board memos — describes what might happen at a level no
          one can act on. &ldquo;AI companions may affect how children form attachments&rdquo; is a sentence everyone
          nods at and no one can contest, fork, or hold a team to. The studio&apos;s bet: dialogue toward prosocial
          goals needs friction at the level of a clause, a chat log, a form field — not a scenario.
        </p>
        <p className="mt-10 text-sm font-medium text-muted">
          Twelve years of how AI&apos;s future has been imagined in public — a book, essays, government reports, a
          paper, a video — placed on the actual day each appeared. Hover a dot. Each is a forecast; none was built to
          be argued with.
        </p>
        <ScenarioTimeline />
        <p className="mt-3 max-w-2xl font-medium">
          That&apos;s the difference the studio is built around: not a forecast you nod at, but an artifact someone
          has to answer to.
        </p>
      </section>

      {/* Loop */}
      <section className="border-y border-rule bg-card/60">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-3xl font-semibold">How it works</h2>
          <p className="mt-2 max-w-2xl text-ink-soft">A creator publishes once. Everyone engages with the same page, and what they say can change something real.</p>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {LOOP.map((s) => (
              <li key={s.n} className="border-t-2 border-ink pt-4">
                <span className="font-mono text-sm text-friction">{s.n}</span>
                <h3 className="mt-1 text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-[15px] text-ink-soft">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Library */}
      <section className="mx-auto max-w-6xl px-5 pt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">From the library</p>
            <h2 className="mt-2 text-3xl font-semibold">Where Speculative Friction started</h2>
          </div>
          <Link href="/library/" className="btn-ghost">See the library →</Link>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {FEATURED.map((p) => (
            <Link key={p.id} href={`/a/?id=${p.id}`} className="group rounded-lg border border-rule bg-card p-6 transition hover:border-ink/40">
              <p className="eyebrow">{p.creator.name}</p>
              <h3 className="mt-2 text-2xl font-semibold group-hover:underline">{p.artifact.title}</h3>
              <p className="mt-2 text-[15px] text-ink-soft">{p.blurb}</p>
              <p className="mt-4 text-sm font-medium">Read, contest or fork it · see how it was built</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Audiences */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-3xl font-semibold">Who it&apos;s for</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {AUDIENCES.map((a) => (
            <div key={a.who} className="rounded-lg border border-rule bg-card p-6">
              <Image src={a.icon.src} alt="" width={a.icon.width} height={a.icon.height} className="h-12 w-auto" />
              <div className="mt-4 flex items-center justify-between">
                <h3 className="text-xl font-semibold">{a.who}</h3>
                <span className={`font-sans rounded-full px-2.5 py-0.5 text-xs font-medium ${a.status === "Now" ? "bg-brand text-white" : "bg-paper-deep text-muted"}`}>
                  {a.status}
                </span>
              </div>
              <p className="mt-3 text-[15px] text-ink-soft">{a.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Method teaser */}
      <section className="mx-auto max-w-6xl px-5">
        <div className="grid gap-8 rounded-xl bg-ink p-10 text-paper md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="eyebrow !text-paper/60">The method</p>
            <p className="mt-3 max-w-3xl font-display text-2xl leading-snug sm:text-3xl">
              Friction is a design material. Contestability is a commitment. Futures are plural, specific, and at least one of them is hopeful.
            </p>
          </div>
          <Link href="/method/" className="inline-flex items-center justify-center rounded-full bg-paper px-5 py-2.5 text-sm font-medium text-ink hover:bg-paper-deep">
            Read the method
          </Link>
        </div>
      </section>
    </>
  );
}

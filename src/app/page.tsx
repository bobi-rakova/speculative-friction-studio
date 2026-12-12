import Link from "next/link";
import { ArtifactView } from "@/components/artifact-view";
import { SEED_PROJECTS } from "@/lib/seed";
import { SITE } from "@/lib/site";

const example = SEED_PROJECTS[0];

const LOOP = [
  { n: "01", title: "Set a goal", body: "One sentence: who should come away knowing or deciding what. Ground it in a real product page, bill or case." },
  { n: "02", title: "Build the artifact", body: "Worldbuild a moment a few years out, then make the thing from that future: a licence, a label, an incident report." },
  { n: "03", title: "Invite friction", body: "People annotate, contest clauses and say how it would affect them. Disagreement is visible, not buried." },
  { n: "04", title: "Bring it back", body: "A summary traced to every annotation goes back to the team: into the roadmap, the help docs, the audit file." },
];

const AUDIENCES = [
  { who: "Product teams", status: "Now", body: "Show users how your product works and where it fails, before it fails them. Leave with evidence of user consultation." },
  { who: "Researchers and policymakers", status: "Next", body: "Open a policy question to clinicians, patients, vendors. Leave with a citable map of positions and forks." },
  { who: "Educators", status: "Next", body: "Teach AI literacy by making. Students build and contest each other's terms of service." },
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
            <Link href={`/a/?id=${example.id}`} className="btn-secondary px-5 py-2.5">Try the example as a participant</Link>
          </div>
        </div>
        <div className="relative">
          <div className="absolute -inset-4 -rotate-2 rounded-lg bg-paper-deep" aria-hidden />
          <div className="relative max-h-[520px] overflow-hidden [mask-image:linear-gradient(to_bottom,black_70%,transparent)]">
            <ArtifactView
              artifact={example.artifact}
              decor={{ ps_3: { contested: 1, annotations: 3 }, ps_4: { contested: 1, annotations: 3 } }}
            />
          </div>
        </div>
      </section>

      {/* Loop */}
      <section className="border-y border-rule bg-card/60">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-3xl font-semibold">How it works</h2>
          <p className="mt-2 max-w-2xl text-ink-soft">A creator publishes once. Everyone engages with the same page, and their activity rolls up into one summary that changes something real.</p>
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

      {/* Audiences */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-3xl font-semibold">Who it&apos;s for</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {AUDIENCES.map((a) => (
            <div key={a.who} className="rounded-lg border border-rule bg-card p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">{a.who}</h3>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${a.status === "Now" ? "bg-ink text-paper" : "bg-paper-deep text-muted"}`}>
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

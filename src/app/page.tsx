import Image from "next/image";
import Link from "next/link";
import { ScenarioTimeline } from "@/components/scenario-timeline";
import { FEATURED } from "@/content/design-fictions";
import { SITE } from "@/lib/site";

const LOOP = [
  {
    n: "01",
    title: "Build an artifact",
    body: "Picture a moment from a possible future and build a tangible artifact from it, shaped around a point of productive or unproductive friction.",
  },
  {
    n: "02",
    title: "Debate",
    body: "Your team and others comment on the artifact, question, or even contest it, so you can see where people disagree and explore other possibilities.",
  },
  {
    n: "03",
    title: "Get the insight",
    body: "SF Studio turns the debate into a report showing where people agreed, disagreed, what they misunderstood, and what they'd change.",
  },
  {
    n: "04",
    title: "Iterate",
    body: "Each disagreement becomes a question or scenario to explore further through real-world case studies, workshops, and forecasting.",
  },
];

const AUDIENCES = [
  {
    who: "Product teams",
    body: "Show users how your product works and where it fails, before it fails them. Engage with third-party auditors. Leave with evidence of meaningful consultations.",
    icon: { src: "/images/icon-lightbulb.png", width: 78, height: 113 },
  },
  {
    who: "Researchers & policymakers",
    body: "Open a policy question to researchers, domain experts, vendors, and impacted communities. Leave with a structured map of positions and challenges.",
    icon: { src: "/images/icon-magnifier.png", width: 85, height: 112 },
  },
  {
    who: "Educators",
    body: "Teach AI literacy at the intersection of AI, data, and society through building engaging design fiction artifacts that challenge the status quo.",
    icon: { src: "/images/icon-okhand.png", width: 84, height: 108 },
  },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-14 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <p className="eyebrow mb-4"></p>
          <h1 className="text-5xl font-semibold leading-[1.05] sm:text-6xl">
            Artifacts from possible futures, <span className="italic text-friction">
              so we can stress-test AI product roadmaps.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink-soft">{SITE.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/studio/new/" className="btn-primary px-5 py-2.5">Build an artifact</Link>
            <Link href="/library/" className="btn-secondary px-5 py-2.5">Explore the library</Link>
          </div>
        </div>
        <figure>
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
          <figcaption className="mt-9 text-center font-sans text-sm text-muted">Illustration by Yan Li</figcaption>
        </figure>
      </section>

      {/* Problem */}
      <section className="mx-auto max-w-6xl px-5 pb-16">
        <p className="eyebrow"></p>
        <h2 className="mt-2 max-w-2xl text-3xl font-semibold">A future you can&apos;t have a dialogue with doesn&apos;t change your mind about the present</h2>
        <p className="mt-4 max-w-2xl text-ink-soft">
          AI scenarios persuade with a thought experiment (the paperclip maximizer), a borrowed history (a new Manhattan Project), a vivid image (a country of geniuses in a datacenter), a choice of endings (race or slowdown) and a memo from the future (the 2028 crisis).
          Hover over the dots to explore existing scenarios imagined in public through books, essays, government reports, papers, etc.
          <br /><br />
          Most AI foresight — trend reports, scenario decks, board memos — describes what might happen at a level no
          one can act on. Our vision is that dialogue toward prosocial goals needs to make frictions visible and engage
          with them.
        </p>
        <p className="mt-4 max-w-2xl text-ink-soft">
          Our mission is to enable the development of design fiction artifacts that:
        </p>
        <ul className="mt-3 max-w-2xl list-disc space-y-1.5 pl-5 text-ink-soft marker:text-friction">
          <li>Empower everyone to participate in AI scenarios for the future</li>
          <li>Advance prosocial outcomes such as child safety and critical thinking</li>
          <li>Foster human-centered AI design interfaces and innovation</li>
        </ul>
        <p className="mt-10 text-sm font-medium text-muted">
          
        </p>
        <ScenarioTimeline />
        <p className="mt-3 max-w-2xl font-medium">
          Narrative devices such as thought experiments used in AI Scenarios could bring more value if they are design fictions you can engage with. 
       
          That&apos;s the difference the Studio is built around: not a forecast to read, but an artifact to
          engage with and leverage in your product and research roadmap.
        </p>
      </section>

      {/* Loop */}
      <section className="border-y border-rule bg-card/60">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-3xl font-semibold">How it works</h2>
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
            <p className="eyebrow"></p>
            <h2 className="mt-2 text-3xl font-semibold">Explore the Library</h2>
          </div>
          <Link href="/library/" className="btn-ghost">To the library →</Link>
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
              <h3 className="mt-4 text-xl font-semibold">{a.who}</h3>
              <p className="mt-3 text-[15px] text-ink-soft">{a.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Method teaser */}
      <section className="mx-auto max-w-6xl px-5">
        <div className="grid gap-8 rounded-xl bg-ink p-10 text-paper md:grid-cols-[1fr_auto] md:items-end">
          <div>
            
            <p className="mt-3 max-w-3xl font-display text-2xl leading-snug sm:text-3xl">
              Well-designed, frictional interventions can reduce the risks of overreliance on AI and foster prosocial outcomes like critical thinking and child safety. Let's expand our collective imagination about what that looks like through design fiction.
            </p>
          </div>
          <Link href="/method/" className="inline-flex items-center justify-center rounded-full bg-paper px-5 py-2.5 text-sm font-medium text-ink hover:bg-paper-deep">
            Read our research
          </Link>
        </div>
      </section>
    </>
  );
}

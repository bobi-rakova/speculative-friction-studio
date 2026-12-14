import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/chrome";

export const metadata: Metadata = { title: "Research" };

const RESOURCES = [
  {
    date: "November 19, 2026",
    kind: "Collaborative paper",
    title: "Characterising Frictional AI Research: A Review of Strategies to Counter Cognitive Offloading through Friction in Human-AI Interaction",
    href: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7700118",
    body: "A scoping review of 65 peer-reviewed papers, guided by four research questions. We map the terminology and definitions; the recurring frictional strategies tested or proposed across medicine, education, knowledge work, and creative practice; evaluation methods and metrics; and open challenges.",
  },
  {
    date: "November 19, 2026",
    kind: "Guide · Data & Society",
    title: "How to Run a Friction Audit: A Structured Activity for Builders, Policymakers, and Educators",
    href: "https://datasociety.net/research-library/how-to-run-a-friction-audit-a-structured-activity-for-builders-policymakers-and-educators/",
    body: "Helps teams evaluate, eliminate, or deploy friction selectively, where it could be of most value.",
  },
  {
    date: "July 7, 2026",
    kind: "Keynote & workshop",
    title: "Mapping Frictional AI: An Atlas for Human Agency, Cognitive Engagement, and Participatory Governance",
    href: "https://sites.google.com/view/frictional-ai/home",
    body: "Presented at the Frictional Design in Hybrid Human-AI Systems workshop at the Hybrid Human-Artificial Intelligence conference (HHAI 2026) in Brussels.",
  },
  {
    date: "2022–2024",
    kind: "Mozilla-funded research",
    title: "Speculative Friction in AI Design and Governance",
    href: "https://speculativefriction.org/about",
    body: "An initiative led by Bogdana Rakova, Sr. Trustworthy AI fellow at Mozilla Foundation. A community exploring how (un)productive friction shapes our interactions with AI systems. Instead of assuming technology should always be seamless, the project asks what kinds of frictions help people think critically, make better decisions, and maintain agency in increasingly automated environments.",
  },
];

const PRINCIPLES = [
  {
    title: "Friction as a design material",
    source: "Speculative Friction",
    body: "Seamless products hide the moments where people should pause, question or refuse. The studio puts those moments on the page and asks people to dwell on them.",
  },
  {
    title: "Contestability is a commitment",
    source: "Terms-we-Serve-with",
    body: "Any participant can mark a passage as contested and give a reason. Contested passages are visible to everyone.",
  },
  {
    title: "Licenses are social, not only legal",
    source: "The AI agent social license",
    body: "An agreement between a product and the people it serves is negotiated. Artifacts like licenses and labels make that negotiation concrete enough to argue about.",
  },
  {
    title: "Speculative specificity",
    source: "Ed Finn's worldbuilding workshops",
    body: "A named person, a year, a place, a moment. Vague futures produce vague feedback; specific ones produce clauses people can disagree with.",
  },
  {
    title: "Plural futures, at least one hopeful",
    source: "Ed Finn's worldbuilding workshops",
    body: "Explore two or three futures rather than one. When a group gets stuck in dystopia, the studio offers a hopeful-future prompt to unstick them.",
  },
];

export default function MethodPage() {
  return (
    <>
      <PageHeader eyebrow="Research" title="Fiction that feeds back into real decisions">
        A design fiction artifact is a thing from a possible future, made so we can question the present. The studio turns
        that practice into a loop that ends in a product decision, a policy draft or a lesson.
      </PageHeader>
      <section className="mx-auto max-w-6xl px-5 pt-6">
        <h2 className="text-3xl font-semibold">Research and resources</h2>
        <ul className="mt-6 border-b border-rule">
          {RESOURCES.map((r) => (
            <li key={r.href} className="grid gap-3 border-t border-rule py-8 md:grid-cols-[13rem_1fr] md:gap-8">
              <div>
                <p className="font-sans text-sm font-medium">{r.date}</p>
                <p className="mt-1 font-sans text-sm text-muted">{r.kind}</p>
              </div>
              <div className="max-w-3xl">
                <h3 className="text-xl font-semibold leading-snug">
                  <a href={r.href} className="underline decoration-brand/40 underline-offset-4 hover:text-brand hover:decoration-brand">
                    {r.title}
                  </a>
                </h3>
                <p className="mt-3 text-ink-soft">{r.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="mx-auto max-w-6xl px-5 pt-16">
        <h2 className="text-3xl font-semibold">Principles</h2>
        <div className="mt-6 grid gap-px overflow-hidden rounded-lg border border-rule bg-rule md:grid-cols-2 lg:grid-cols-3">
          {PRINCIPLES.map((p) => (
            <div key={p.title} className="bg-card p-6 md:last:col-span-2">
              <p className="eyebrow">{p.source}</p>
              <h3 className="mt-2 text-xl font-semibold">{p.title}</h3>
              <p className="mt-2 text-[15px] text-ink-soft">{p.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-14 max-w-2xl">
          <h2 className="text-2xl font-semibold">From fiction to pilot</h2>
          <p className="mt-3 text-ink-soft">
            Terms-we-Serve-with began as a speculative agreement and became a pilot with Kwanele (now GRIT). The studio is
            built so that path is the normal one: a co-designed fork can become the real document.
          </p>
          <Link href="/studio/new/" className="btn-primary mt-6">Start an artifact</Link>
        </div>
      </section>
    </>
  );
}

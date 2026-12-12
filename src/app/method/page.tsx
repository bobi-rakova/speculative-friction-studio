import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/chrome";

export const metadata: Metadata = { title: "Method" };

const PRINCIPLES = [
  {
    title: "Friction as a design material",
    source: "Speculative Friction",
    body: "Seamless products hide the moments where people should pause, question or refuse. The studio puts those moments on the page and asks people to dwell on them.",
  },
  {
    title: "Contestability is a commitment",
    source: "Terms-we-Serve-with",
    body: "Any participant can mark a passage as contested and give a reason. Contested passages are visible to everyone, and they lead the summary, not its footnotes.",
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
  {
    title: "Traceable summaries",
    source: "Studio principle",
    body: "Every claim in a summary links to the annotations behind it, and shows who took part, so readers can judge how representative it is.",
  },
];

export default function MethodPage() {
  return (
    <>
      <PageHeader eyebrow="Method" title="Fiction that feeds back into real decisions">
        A design fiction artifact is a thing from a possible future, made so we can question the present. The studio turns
        that practice into a loop that ends in a product decision, a policy draft or a lesson.
      </PageHeader>
      <section className="mx-auto max-w-6xl px-5">
        <div className="grid gap-px overflow-hidden rounded-lg border border-rule bg-rule md:grid-cols-2 lg:grid-cols-3">
          {PRINCIPLES.map((p) => (
            <div key={p.title} className="bg-card p-6">
              <p className="eyebrow">{p.source}</p>
              <h2 className="mt-2 text-xl font-semibold">{p.title}</h2>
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

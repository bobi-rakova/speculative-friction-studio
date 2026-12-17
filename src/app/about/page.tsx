import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader } from "@/components/chrome";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "About" };

const link = "underline decoration-brand/40 underline-offset-4 hover:text-brand hover:decoration-brand";
const SUBSTACK = "https://speculativefriction.substack.com";
const post = (slug: string) => `${SUBSTACK}/p/${slug}`;

/** Photos from the project's history. Edit `caption` to change the text under each one. */
const PHOTOS = [
  {
    src: "/images/about/mozfest-2023.jpg",
    width: 1400,
    height: 746,
    alt: "A virtual MozFest 2023 venue with participants' avatars around a stage showing a speaker card for Bogdana (Bobi) Rakova, Mozilla Trustworthy AI Fellow",
    caption:
      "MozFest 2023 Funder Coffee House, March 22, 2023: a talk on speculative fiction and feminist social imaginaries in trust-based philanthropy.",
  },
  {
    src: "/images/about/innovation.jpg",
    width: 1400,
    height: 1195,
    alt: "Bogdana Rakova smiling and pointing at the word Innovation on a large black and white wall",
    caption: "Bogdana Rakova, who leads Speculative F(r)iction.",
  },
  {
    src: "/images/about/workshop-notes.jpg",
    width: 1400,
    height: 1050,
    alt: "Dozens of handwritten sticky notes arranged in columns on a wooden table",
    caption: "Sticky notes from a speculative design workshop, where participants mapped the frictions they want and the ones they don't.",
  },
  {
    src: "/images/about/brussels-2026.jpg",
    width: 1050,
    height: 1400,
    alt: "About twenty people wearing HHAI 2026 badges posing together on a wide wooden staircase",
    caption: "Participants of the Frictional Design in Hybrid Human-AI Systems workshop at HHAI 2026, Brussels, July 7, 2026.",
  },
];

const HISTORY: { when: string; body: React.ReactNode }[] = [
  {
    when: "2022",
    body: (
      <>
        Bogdana Rakova joins the Mozilla Foundation as a Senior Trustworthy AI Fellow, working on socio-technical
        evaluations of generative AI and participatory design that centers equity, access and consent.
      </>
    ),
  },
  {
    when: "March 2023",
    body: (
      <>
        A MozFest 2023 talk explores speculative fiction and feminist social imaginaries in trust-based
        philanthropy.
      </>
    ),
  },
  {
    when: "May 2023",
    body: (
      <>
        Kwanele uses Terms-we-Serve-with, a speculative alternative to terms of service, to design its AI chatbot, and
        wins second prize in Mozilla&apos;s Responsible AI Challenge.
      </>
    ),
  },
  {
    when: "December 2023",
    body: (
      <>
        The{" "}
        <a className={link} href="https://foundation.mozilla.org/en/blog/speculative-friction-in-generative-ai/">
          Speculative F(r)iction in Generative AI
        </a>{" "}
        initiative launches, asking what kinds of constructive friction could improve transparency, evaluation and human
        agency in generative AI.
      </>
    ),
  },
  {
    when: "January 2024",
    body: (
      <>
        An online panel and workshop with Gemma Petrie, Sophia Bazile, Richmond Y. Wong and Tyler Munyua. 79
        participants imagine a world where every AI agent needs a social license to operate, and{" "}
        <a className={link} href="https://foundation.mozilla.org/en/blog/building-positive-futures-for-generative-ai-adoption-in-healthcare/">
          the findings
        </a>{" "}
        shape the AI agent social license.
      </>
    ),
  },
  {
    when: "April 2025",
    body: (
      <>
        After the fellowship, the work continues as a{" "}
        <a className={link} href={SUBSTACK}>Substack series</a>: expert interviews, and a call for{" "}
        <a className={link} href={post("legal-fiction-as-institutional-imagination")}>
          Legal Fiction as Institutional Imagination
        </a>{" "}
        that brings in short stories from volunteer writers.
      </>
    ),
  },
  {
    when: "2026",
    body: (
      <>
        A Data &amp; Society guide to running a friction audit, a keynote at HHAI 2026 in Brussels, and SF Studio, where
        anyone can build and debate design fictions.
      </>
    ),
  },
];

type Person = { name: string; role: string; href: string };

const CONTRIBUTORS: { group: string; people: Person[] }[] = [
  {
    group: "Advisors and collaborators",
    people: [
      { name: "Pamela Dubin", role: "Mentor", href: "https://www.linkedin.com/in/pameladubin/" },
      { name: "Amy Schapiro Raikar", role: "Advisor", href: "https://www.linkedin.com/in/amyraikar/" },
      { name: "Brett M. Frischmann", role: "Collaborator", href: "https://www.linkedin.com/in/brett-frischmann-2592a616/" },
      { name: "Chiara Natali", role: "Collaborative academic paper and workshop", href: "https://www.linkedin.com/in/chiaranatali/" },
      { name: "Val Elefante", role: "Co-author of two interviews", href: post("collective-bargaining-through-code") },
      { name: "Brandon Jackson", role: "Feedback on the series launch", href: post("introducing-a-new-blog-series-speculative") },
      { name: "Zachary Schlosser", role: "Collaborative workshop", href: post("introducing-a-new-blog-series-speculative") },
      { name: "Tyson Cole", role: "Collaborative workshop", href: post("legal-fiction-as-institutional-imagination") },
      { name: "Sophia Kim", role: "Artwork for Synthetic Creativity", href: post("synthetic-creativity") },
    ],
  },
  {
    group: "Fiction writers",
    people: [
      { name: "Melissa Rae Gunning", role: "Talking Heads", href: post("talking-heads") },
      { name: "Kevin Hunt", role: "Newsfeed Notification", href: post("newsfeed-notification-legally-blind") },
      { name: "Nikki Hekmat", role: "Synthetic Creativity", href: post("synthetic-creativity") },
      { name: "Eli Duffy (The Strange Atlas)", role: "Moderate Risk", href: post("moderate-risk-when-a-systems-risk") },
    ],
  },
  {
    group: "Interviews",
    people: [
      { name: "Brett M. Frischmann", role: "The Case for Cognitive Speed Bumps", href: post("the-case-for-cognitive-speed-bumps") },
      { name: "Daniel Binns", role: "Glitching Toward Understanding", href: post("glitching-toward-understanding-speculative") },
      { name: "Christopher Muscato", role: "Collective Bargaining Through Code", href: post("collective-bargaining-through-code") },
      { name: "Kim van Sparrentak", role: "The Friction Frontier from an EU Policy Perspective", href: post("the-friction-frontier-from-an-eu") },
      { name: "Lia Holland", role: "The Journey Matters", href: post("the-journey-matters-resisting-tech") },
      { name: "Michael Atleson", role: "Cautionary Tales and Compliance", href: post("cautionary-tales-and-compliance-becoming") },
      { name: "Andreu Belsunces", role: "Hype as Governance", href: post("hype-as-governance") },
      { name: "Tamara Kneese", role: "Building AI and AI Governance from the Ground Up", href: post("building-ai-and-ai-governance-from") },
    ],
  },
];

const LINKS = [
  { label: "Speculative F(r)iction in AI Design and Governance on Substack", href: SUBSTACK, note: "Interviews, essays, and short fiction" },
  { label: "speculativefriction.org", href: SITE.parent.url, note: "An explorative AI literacy initiative and creative community of practice." },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader title="Where Speculative F(r)iction began">
        Speculative F(r)iction Studio started during{" "}
        <a className={link} href={SITE.personalUrl}>Bogdana Rakova</a>&apos;s Senior Trustworthy AI Fellowship at the Mozilla
        Foundation (2022–2024). Instead of assuming technology should always be seamless, it asks what kinds of friction
        help people think critically, make better decisions and keep their agency, and uses fiction to make those
        questions concrete enough to debate.
      </PageHeader>

      <section className="mx-auto grid max-w-6xl gap-12 px-5 pt-6 lg:grid-cols-[1fr_1fr]">
        <div>
          <h2 className="text-3xl font-semibold">Origins</h2>
          <ol className="mt-6 space-y-6 border-l border-rule pl-6">
            {HISTORY.map((h) => (
              <li key={h.when} className="relative">
                <span className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full bg-friction" aria-hidden />
                <p className="font-sans text-sm font-medium">{h.when}</p>
                <p className="mt-1 text-ink-soft">{h.body}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="columns-1 gap-5 sm:columns-2 lg:columns-2">
          {PHOTOS.map((p) => (
            <figure key={p.src} className="mb-5 break-inside-avoid">
              <Image src={p.src} alt={p.alt} width={p.width} height={p.height} className="h-auto w-full rounded-lg" />
              <figcaption className="mt-2 font-sans text-xs leading-relaxed text-muted">{p.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-16">
        <h2 className="text-3xl font-semibold">Contributors</h2>
        <p className="mt-3 max-w-2xl text-ink-soft">
          The project has grown through people who gave their time: writing fiction, sitting for interviews, editing,
          drawing and giving feedback. Thank you.
        </p>
        <div className="mt-8 grid gap-10 lg:grid-cols-3">
          {CONTRIBUTORS.map((g) => (
            <div key={g.group}>
              <h3 className="border-t-2 border-ink pt-4 text-xl font-semibold">{g.group}</h3>
              <ul className="mt-4 space-y-3">
                {g.people.map((p) => (
                  <li key={p.name}>
                    <a className={`font-sans font-semibold ${link}`} href={p.href}>{p.name}</a>
                    <p className="text-[15px] text-ink-soft">{p.role}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-16">
        <h2 className="text-3xl font-semibold">Follow the work</h2>
        <ul className="mt-6 grid gap-5 md:grid-cols-3">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="group block h-full rounded-lg border border-rule bg-card p-6 transition hover:border-ink/40">
                <p className="font-sans text-lg font-semibold group-hover:underline">{l.label} ↗</p>
                <p className="mt-2 text-[15px] text-ink-soft">{l.note}</p>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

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

type Reading = { title: string; href: string; note: React.ReactNode };

const FICTION: { heading: string; items: Reading[] }[] = [
  {
    heading: "Science fiction for innovation",
    items: [
      {
        title: "Imagination Desk",
        href: "https://csi.asu.edu/category/projects/imagination-desk/",
        note: (
          <>
            <span className="font-medium text-ink">Arizona State University&apos;s Center for Science and the Imagination</span>{" "}
            2026 podcast episodes on AI and imagination, with Pat Pataranutaporn, Brian Christian and others.
          </>
        ),
      },
      {
        title: "Science fiction and the quest for innovation",
        href: "https://www.sciencedirect.com/science/article/abs/pii/S0166497225000045",
        note: "A 2025 journal article.",
      },
      {
        title: "Science, Fiction, and Entrepreneurship",
        href: "https://journals.sagepub.com/doi/10.1177/25151274251374657",
        note: "Brändle and Kuckertz, 2025, on teaching founders futures thinking through sci-fi.",
      },
      {
        title: "What Companies that Excel at Strategic Foresight Do Differently",
        href: "https://www.bcg.com/publications/2026/what-companies-that-excel-at-strategic-foresight-do-differently",
        note: "BCG, 2026, on foresight in general rather than science fiction.",
      },
    ],
  },
  {
    heading: "Design fiction for AI and policy",
    items: [
      {
        title: "What can science fiction tell us about the future of AI policy?",
        href: "https://link.springer.com/article/10.1007/s00146-021-01273-2",
        note: "Andrew Dana Hudson, Ed Finn and Ruth Wylie, AI & Society, 2023. After reading 96 AI stories and interviewing experts, they found most fiction stuck on killer robots and superintelligence, and called for stories about bias, accountability and consent instead.",
      },
      {
        title: "Fostering Design-Policy Collaboration through Contestation",
        href: "https://arxiv.org/pdf/2603.28331",
        note: "A 2026 paper on an “adversarial futuring” method.",
      },
      {
        title: "The future of AI in government services and global risks",
        href: "https://link.springer.com/article/10.1186/s40309-025-00253-9",
        note: "A 2025 article drawing lessons from design fictions.",
      },
      {
        title: "Hopeful Failure: How Collaborative Design Fiction Reimagines AI",
        href: "https://doi.org/10.1145/3800645.3813092",
        note: "A 2026 ACM paper.",
      },
    ],
  },
  {
    heading: "Fiction and science",
    items: [
      {
        title: "Advancing science by designing for surprise",
        href: "https://gking.harvard.edu/publication/advancing-science-by-designing-for-surprise/",
        note: "James Evans, Casey Petroff and Gary King, Science, July 16, 2026. They argue that a scientist's job is to shift what the widest audience expects, so framing and audience should be designed, not added at the end. It doesn't discuss fiction, but it supports the case for artifacts that make a future surprising to people outside expert circles.",
      },
      {
        title: "The science fiction science method",
        href: "https://www.nature.com/articles/s41586-025-09194-6",
        note: "Iyad Rahwan, Azim Shariff and Jean-François Bonnefon, Nature, 2025. They propose testing how people react to future technologies by putting them in simulated future scenarios, before those technologies are built.",
      },
      {
        title: "Thought Experiment: Science Fiction as a Science Driver",
        href: "https://physics.aps.org/articles/v19/15",
        note: "Charles Day, Physics Magazine, February 2, 2026. A response to Rahwan's paper, arguing that real science fiction engages people more than realistic simulations do.",
      },
    ],
  },
];

const PRINCIPLES = [
  {
    title: "",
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
      <PageHeader title="The research behind friction and fiction">
        <p>
          Speculative F(r)iction Studio sits where two fields of research meet. Research on friction shows that
          well-designed pauses and obstacles can keep people thinking critically when they use AI. Research on fiction
          shows that stories and artifacts from possible futures help people imagine, debate and shape technology before
          it arrives. On this page you&apos;ll find our own work on frictional AI, followed by the wider evidence for
          using fiction in innovation, policy and science.
        </p>
        <p className="mt-4 text-base">
          <strong className="font-semibold text-ink">What is friction?</strong> In{" "}
          <a href="https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7700118" className="underline decoration-brand/40 underline-offset-4 hover:text-brand hover:decoration-brand">
            a new paper characterizing the emerging frictional AI field
          </a>{" "}
          based on the last decade of human-AI interaction research, we find that friction is a viable design strategy to foster users’ cognitive engagement and critical thinking.
        </p>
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
        <h2 className="text-3xl font-semibold">Fiction research evidence</h2>
        <p className="mt-3 max-w-2xl text-ink-soft">
          We&apos;ve seen growing evidence for the impact of using fiction to empower AI innovation, policy, education, as
          well as science.
        </p>
        <div className="mt-8 grid gap-10 lg:grid-cols-3">
          {FICTION.map((group) => (
            <div key={group.heading}>
              <h3 className="border-t-2 border-ink pt-4 text-xl font-semibold">{group.heading}</h3>
              <ul className="mt-5 space-y-5">
                {group.items.map((r) => (
                  <li key={r.href}>
                    <a href={r.href} className="font-sans font-semibold leading-snug underline decoration-brand/40 underline-offset-4 hover:text-brand hover:decoration-brand">
                      {r.title}
                    </a>
                    <p className="mt-1.5 text-[15px] text-ink-soft">{r.note}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/chrome";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Pricing" };

const link = "underline decoration-brand/40 underline-offset-4 hover:text-brand hover:decoration-brand";

type Source = { label: string; href: string };

const MODELS: { model: string; examples: { source: Source; text: string }[]; ours: string }[] = [
  {
    model: "In-house futurist",
    examples: [
      {
        source: { label: "Intel", href: "https://www.bloomberg.com/news/articles/2011-08-11/intel-hopes-sci-fi-will-help-future-products" },
        text: ": Brian David Johnson ran “science fiction prototyping” there, commissioning sci-fi stories to shape future chip products.",
      },
    ],
    ours: "Team plan: a product team gets its own space in the SF Studio platform to rapidly build and experiment with artifacts",
  },
  {
    model: "Commissioned project",
    examples: [
      {
        source: { label: "SciFutures", href: "https://www.inverse.com/article/34866-scifutures-corporate-consulting-writer-job-freelance" },
        text: ", an agency that pays a network of sci-fi writers to write stories for corporate clients.",
      },
      {
        source: { label: "Superflux", href: "https://superflux.in/index.php/work/futureenergylab" },
        text: ", for the UAE government's Future Energy Lab.",
      },
    ],
    ours: "Paid design fiction sprint: we guide one team through building artifacts on a use case they choose",
  },
  {
    model: "Membership",
    examples: [
      {
        source: { label: "Institute for the Future", href: "https://iftf.org/vantage-partnership/terms" },
        text: ": companies pay for its Vantage partnership to get the yearly Ten-Year Forecast, workshops and custom foresight work.",
      },
    ],
    ours: "Annual plan with templates, a library of artifacts and group sessions",
  },
  {
    model: "Public program",
    examples: [
      {
        source: { label: "Red Team Defense", href: "https://www.psl.eu/en/article/final-season-red-team-defense-0/" },
        text: ": the French armed forces paid sci-fi writers over three seasons to write threat scenarios for 2030 to 2060.",
      },
    ],
    ours: "A funder pays for an open debate on one policy question, with the artifacts and summaries made public",
  },
];

const TIERS = [
  {
    tier: "Free",
    price: "$0",
    includes: "Browse the public library, comment on artifacts and publish one public artifact",
    forWho: "Anyone curious, and teams trying SF Studio",
  },
  {
    tier: "Team plan",
    price: "$25",
    unit: "per person a month, billed yearly",
    includes: "Private artifacts, all templates, AI debate summaries and question sets",
    forWho: "Product and policy teams",
  },
  {
    tier: "Design fiction sprint",
    price: "$8,000–$15,000",
    includes:
      "Two to three weeks in which we guide one team to an artifact, a debate, a summary and a set of questions. Includes a year of the team plan.",
    forWho: "Companies exploring the futures and risks of one product or decision",
  },
  {
    tier: "Prediction market debate",
    price: "$3,000–$5,000",
    unit: "per set",
    includes:
      "10 to 20 questions identified from points of disagreement during a design fiction debate. Each question has a clear source that settles it and early signs to watch.",
    forWho: "Forecasting and prediction market platforms",
  },
  {
    tier: "Funded open debate",
    price: "$20,000–$50,000",
    includes: "One public debate on a policy question, with all artifacts and summaries published",
    forWho: "Foundations, funders and policy groups",
  },
];

export default function PricingPage() {
  return (
    <>
      <PageHeader title="What if imagination is the currency of the future?">
      </PageHeader>

      <section className="mx-auto max-w-6xl px-5">
        <div className="max-w-2xl space-y-4 text-ink-soft">
          {/* <p>
            By our rough estimates, AI 2027 reached about 10 million people, mostly through a video adaptation rather
            than the text. A handful of others, such as Machines of Loving Grace and Situational Awareness, reached
            around a million, and the rest stayed in expert circles.
          </p> */}
          <p className="font-display text-xl leading-snug text-ink">
            The business model bet we&apos;re making is that democratizing the demand and supply of design fictions can
            empower AI innovation, safe AI adoption, AI literacy, and sharper questions for forecasting and prediction
            markets.
          </p>
          <p>
            Science fiction has long been a driver of innovation. Speculative design fiction is the process of creating
            tangible artifacts that help people imagine, engage with, debate, and create a bridge towards possible
            futures. It aims to create a provocation about what is possible, what should be possible, what is likely
            and, at the end of the day, what could create value.
          </p>
          <p>
            Today, everyday people experience speculative design fiction through interactive installations at
            technology museums like the{" "}
            <a className={link} href="https://misalignmentmuseum.com/">Misalignment Museum</a> in San Francisco and on
            global stages like <a className={link} href="https://ars.electronica.art/festival/en/">Ars Electronica</a>.
          </p>
          <p>
            It is also something elite companies and governments are paying for, hiring science fiction authors or
            boutique consulting groups to help them transform their business. Our ongoing AI research collaborations,
            as well as economic models and market research, have inspired our rapid iteration on Speculative F(r)iction
            Studio&apos;s business model and pricing below.
          </p>
        </div>

        {/* Models: a table on wide screens, labelled cards on narrow ones */}
        <div className="mt-8 overflow-hidden rounded-lg border border-rule bg-card">
          <div className="hidden grid-cols-[12rem_1fr_1fr] gap-6 border-b border-rule bg-paper-deep px-6 py-3 md:grid">
            {["Model", "Examples today", "SF Studio's differentiation"].map((h) => (
              <p key={h} className="eyebrow">{h}</p>
            ))}
          </div>
          <ul className="divide-y divide-rule">
            {MODELS.map((m) => (
              <li key={m.model} className="grid gap-3 px-6 py-5 text-[15px] md:grid-cols-[12rem_1fr_1fr] md:gap-6">
                <p className="font-sans font-semibold">{m.model}</p>
                <Cell label="Examples today">
                  {m.examples.map((e) => (
                    <span key={e.source.label} className="block [&+&]:mt-2">
                      <a className={link} href={e.source.href}>{e.source.label}</a>
                      {e.text}
                    </span>
                  ))}
                </Cell>
                <Cell label="SF Studio's differentiation" strong>{m.ours}</Cell>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-16">
        <h2 className="text-3xl font-semibold">Pricing</h2>
        <p className="mt-3 max-w-2xl text-ink-soft">
          These are our initial prices. We&apos;ll test them with our first customers and adjust them as we learn what
          each tier is worth.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {TIERS.map((t) => (
            <div
              key={t.tier}
              className="flex flex-col rounded-lg border border-rule bg-card p-6"
            >
              <h3 className="text-xl font-semibold">{t.tier}</h3>
              <p className="mt-3 font-sans text-2xl font-semibold">{t.price}</p>
              {t.unit && <p className="font-sans text-sm text-muted">{t.unit}</p>}
              <p className="mt-4 flex-1 text-[15px] text-ink-soft">{t.includes}</p>
              <p className="mt-4 border-t border-rule pt-3 text-sm text-muted">
                <span className="font-medium text-ink">For:</span> {t.forWho}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-8 max-w-2xl text-ink-soft">
          We plan to start with design fiction sprints, offered as pilots at the low end of the range for our first two
          or three clients. Sprints show the value quickly and add real artifacts to the public library, and a
          membership with group sessions can come later, once enough teams are paying.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-16">
        <h2 className="text-3xl font-semibold">Early traction</h2>
        <div className="mt-4 grid items-start gap-10 lg:grid-cols-[1fr_420px]">
          <div>
            <div className="max-w-2xl space-y-4 text-ink-soft">
            <p>
              Our first pilot was with Kwanele South Africa. Kwanele built Zuzi, an AI chatbot that helps survivors of
              gender-based violence learn their rights and find legal services. Kwanele&apos;s team used{" "}
              <Link className={link} href="/a/?id=twsw">Terms-we-Serve-with</Link>, one of our design fiction artifacts,
              in the early design of Zuzi to decide how AI should fit their mission, values and users&apos; needs. That
              work was a big part of Kwanele&apos;s winning entry: second prize, $30,000, in Mozilla&apos;s Responsible AI
              Challenge in May 2023. We then ran two scenario-writing workshops that helped Kwanele test Zuzi&apos;s
              strengths and weaknesses.
            </p>
            </div>
            <figure className="mt-8 max-w-3xl border-l-2 border-friction pl-6">
            <blockquote className="font-display text-xl leading-snug sm:text-2xl">
              &ldquo;AI is hugely underutilized in certain population groups, where it has the potential to do huge good.
              &hellip; We are all feeling our way through this space, and these workshops, organized by Bogdana and with
              the help of other researchers, helped us ensure we hold ourselves to high standards of testing and
              deployment.&rdquo;
            </blockquote>
            <figcaption className="mt-4 font-sans text-sm text-muted">
              Leonora Tima, Kwanele&apos;s founder and executive director. More on the{" "}
              <a className={link} href="https://www.mozillafoundation.org/en/blog/evaluating-llms-through-a-federated-scenario-writing-approach/">
                Mozilla Foundation blog
              </a>
              .
            </figcaption>
          </figure>
          </div>
          <figure>
            <Image
              src="/images/early-traction.jpg"
              alt="Two people holding an oversized cheque from the Mozilla Responsible AI Challenge, made out to Kwanele Chat Bot for $30,000, second prize, dated May 31, 2023"
              width={1400}
              height={954}
              className="h-auto w-full rounded-lg"
            />
            <figcaption className="mt-3 text-center font-sans text-sm text-muted">
              Bogdana with Leonora Tima, holding Kwanele&apos;s Mozilla Responsible AI Challenge prize
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-16">
        <div className="grid gap-8 rounded-xl bg-ink p-10 text-paper md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <h2 className="text-3xl font-semibold">Work with us</h2>
            <p className="mt-3 max-w-2xl text-lg text-paper/85">
              Are you a product or policy team weighing a decision about AI? Book a pilot design fiction sprint. In two
              to three weeks, we guide your team to an artifact, a debate, a summary and an interactive design fiction
              prototype you can take back to your work.
            </p>
          </div>
          {SITE.contactUrl && (
            <a href={SITE.contactUrl} className="font-sans inline-flex items-center justify-center rounded-full bg-paper px-5 py-2.5 text-sm font-medium text-ink hover:bg-paper-deep">
              Book a pilot sprint
            </a>
          )}
        </div>
      </section>
    </>
  );
}

function Cell({ label, strong, children }: { label: string; strong?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <p className="eyebrow mb-1 md:hidden">{label}</p>
      <p className={strong ? "text-ink" : "text-ink-soft"}>{children}</p>
    </div>
  );
}

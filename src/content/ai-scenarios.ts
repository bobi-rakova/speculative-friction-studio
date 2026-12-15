// Published AI foresight: books, essays, papers, government reports, a video,
// a newsletter. Source: ai-scenarios-timeline.csv, kept in sync by hand. Each
// entry is a real published thing, with the sourcing attached — the point the
// timeline makes on the homepage is that these are abstract by design, not by
// accident.
export interface ScenarioEvent {
  /** "YYYY-MM-DD" (day precision) or "YYYY-MM" (month precision). */
  date: string;
  precision: "day" | "month";
  scenario: string;
  event: string;
  authors: string;
  format: string;
  /** Where it first appeared (publisher, site, journal). */
  firstAppeared: string;
  source: string;
  /** "yes" if the date is independently confirmed; "yes (…)" if confirmed but worth a note; otherwise the caveat itself. */
  confirmed: string;
  link: string;
  /** Reach as reported in the CSV (often a range or "Not estimated") — shown verbatim in the tooltip/list. */
  estEngagement: string;
  engagementBasis: string;
  /**
   * A single representative number derived by hand from estEngagement, for
   * sizing the dot on a log scale only — never shown as a precise figure.
   * null where the CSV says "Not estimated": those render at the floor size.
   */
  engagementEstimate: number | null;
  /**
   * A later version of the same scenario (a journal version, an update). Each scenario gets one dot, at its
   * first appearance; later versions are mentioned in its tooltip instead of getting a dot of their own.
   */
  later?: { text: string; link: string };
}

export const AI_SCENARIOS: ScenarioEvent[] = [
  {
    date: "2014-07-03",
    precision: "day",
    scenario: "Superintelligence",
    event: "First published (UK hardback)",
    authors: "Nick Bostrom",
    format: "Book",
    firstAppeared: "Oxford University Press",
    source: "Oxford Martin School publication page",
    confirmed: "yes",
    link: "https://india.oup.com/product/superintelligence-9780198739838",
    estEngagement: "1M+ (over 12 years)",
    engagementBasis: "Estimate: ~22K Goodreads ratings, NYT science bestseller list Aug 2014",
    engagementEstimate: 1_000_000,
  },
  {
    date: "2019-03-17",
    precision: "day",
    scenario: "What Failure Looks Like",
    event: "First published",
    authors: "Paul Christiano",
    format: "Essay (blog post)",
    firstAppeared: "AI Alignment Forum",
    source: "Original post header",
    confirmed: "yes",
    link: "https://www.alignmentforum.org/posts/HBxe6wdjxK239zajf/what-failure-looks-like",
    estEngagement: "10K-100K",
    engagementBasis: "Ranked first in LessWrong 2019 review; karma not visible",
    engagementEstimate: 32_000,
  },
  {
    date: "2023-10-25",
    precision: "day",
    scenario: "Future Risks of Frontier AI",
    event: "First published as Annex A of the frontier AI discussion paper",
    authors: "UK government (DSIT publication; earlier task credited GO-Science)",
    format: "Government report",
    firstAppeared: "GOV.UK",
    source: "GOV.UK publication page change notes",
    confirmed: "yes",
    link: "https://www.gov.uk/government/publications/frontier-ai-capabilities-and-risks-discussion-paper/future-risks-of-frontier-ai-annex-a",
    estEngagement: "~10K or fewer",
    engagementBasis: "Guess: no engagement data found",
    engagementEstimate: 7_000,
  },
  {
    date: "2024-06-04",
    precision: "day",
    scenario: "Situational Awareness",
    event: "First published",
    authors: "Leopold Aschenbrenner",
    format: "Essay series (website + PDF)",
    firstAppeared: "situational-awareness.ai",
    source: "Site says June 2024; day from same-day EA Forum linkpost",
    confirmed: "yes",
    link: "https://situational-awareness.ai/",
    estEngagement: "~1M",
    engagementBasis: "Estimate: no view counts; ~300K X followers, widely reported as viral",
    engagementEstimate: 1_000_000,
  },
  {
    date: "2024-10-11",
    precision: "day",
    scenario: "Machines of Loving Grace",
    event: "First published",
    authors: "Dario Amodei",
    format: "Essay",
    firstAppeared: "darioamodei.com",
    source: "Site says October 2024; a blog post dated Oct 13 2024 already discusses it; Oct 11 is the commonly cited day",
    confirmed: "yes",
    link: "https://www.darioamodei.com/essay/machines-of-loving-grace",
    estEngagement: "1M to a few M",
    engagementBasis: "~2M views of launch post on X (third-party analytics)",
    engagementEstimate: 2_000_000,
  },
  {
    date: "2025-01-28",
    precision: "day",
    scenario: "Gradual Disempowerment",
    event: "First published (arXiv v1)",
    authors: "Jan Kulveit, Raymond Douglas, Nora Ammann, Deger Turan, David Krueger, David Duvenaud",
    format: "Paper (preprint)",
    firstAppeared: "arXiv 2501.16946",
    source: "arXiv abstract page",
    confirmed: "yes",
    link: "https://arxiv.org/abs/2501.16946",
    estEngagement: "10K-100K",
    engagementBasis: "220 karma, 65 comments on LessWrong",
    engagementEstimate: 32_000,
    later: { text: "Later published as an ICML 2025 position paper (PMLR vol. 267)", link: "https://proceedings.mlr.press/v267/kulveit25a.html" },
  },
  {
    date: "2025-04-03",
    precision: "day",
    scenario: "AI 2027",
    event: "First published",
    authors: "Daniel Kokotajlo, Eli Lifland, Thomas Larsen, Romeo Dean, with Scott Alexander (AI Futures Project)",
    format: "Interactive website + PDF",
    firstAppeared: "ai-2027.com",
    source: "Site says Apr 2025; day from Scott Alexander's launch post on Astral Codex Ten",
    confirmed: "yes",
    link: "https://ai-2027.com/",
    estEngagement: "~1M readers (~10M incl. video)",
    engagementBasis: "1M+ readers in first weeks per EA Forum write-up of Kokotajlo interview",
    engagementEstimate: 3_000_000,
  },
  {
    date: "2025-04-15",
    precision: "day",
    scenario: "AI as Normal Technology",
    event: "First published",
    authors: "Arvind Narayanan, Sayash Kapoor",
    format: "Essay",
    firstAppeared: "Knight First Amendment Institute (Columbia)",
    source: "Knight Institute essay page",
    confirmed: "yes",
    link: "https://knightcolumbia.org/research/ai-as-normal-technology",
    estEngagement: "100K-1M",
    engagementBasis: "Authors' newsletter 94K+ subscribers; no view counts found",
    engagementEstimate: 316_000,
  },
  {
    date: "2025-04-28",
    precision: "day",
    scenario: "UK AI 2030 Scenarios",
    event: "AI 2030 Scenarios Report added as Annex C to the frontier AI discussion paper",
    authors: "UK government (DSIT publication)",
    format: "Government report",
    firstAppeared: "GOV.UK",
    source: "GOV.UK publication page change notes",
    confirmed: "yes",
    link: "https://www.gov.uk/government/publications/frontier-ai-capabilities-and-risks-discussion-paper/ai-2030-scenarios-report-html-annex-c",
    estEngagement: "Not estimated",
    engagementBasis: "Not covered by the reach estimate",
    engagementEstimate: null,
    later: { text: "Updated with a practical toolkit by the Government Office for Science, 15 Jun 2026", link: "https://www.gov.uk/government/publications/ai-scenarios-2030-helping-policymakers-plan-for-the-future-of-ai" },
  },
  {
    date: "2025-07-09",
    precision: "day",
    scenario: "AI 2027 Video",
    event: "Video adaptation “We’re Not Ready for Superintelligence” (8.9M views by Dec 2025)",
    authors: "Aric Floyd (AI in Context / 80,000 Hours)",
    format: "YouTube video",
    firstAppeared: "AI in Context channel",
    source: "80,000 Hours post and catalogue entry",
    confirmed: "yes",
    link: "https://80000hours.org/video/",
    estEngagement: "8.9M views",
    engagementBasis: "YouTube view count, Dec 2025",
    engagementEstimate: 8_900_000,
  },
  {
    date: "2026-01-27",
    precision: "day",
    scenario: "AI 2027 Update",
    event: "Authors' update: “Clarifying how our AI timelines forecasts have changed since AI 2027”",
    authors: "Eli Lifland, Daniel Kokotajlo, Brendan Halstead",
    format: "Blog post",
    firstAppeared: "LessWrong",
    source: "LessWrong post header",
    confirmed: "yes",
    link: "https://www.lesswrong.com/posts/qPco9BX5kmKCDzzW9/clarifying-how-our-ai-timelines-forecasts-have-changed-since",
    estEngagement: "1K-10K",
    engagementBasis: "72 karma, 12 comments on LessWrong (own estimate)",
    engagementEstimate: 3_200,
  },
  {
    date: "2026-02-22",
    precision: "day",
    scenario: "2028GIC (The 2028 Global Intelligence Crisis)",
    event: "First published",
    authors: "Citrini (Citrini Research), Alap Shah",
    format: "Newsletter essay (fictional macro memo dated June 2028)",
    firstAppeared: "Citrini Research Substack",
    source: "Substack post header; Bloomberg and Semafor say it appeared on a Sunday before the Feb 23 selloff",
    confirmed: "yes",
    link: "https://www.citriniresearch.com/p/2028gic",
    estEngagement: "~1M or more",
    engagementBasis:
      "9.5K likes, 1.9K restacks, 90 comments on Substack; Bloomberg, Fortune and Semafor tie it to a Feb 23 2026 stock selloff; no view counts (own estimate)",
    engagementEstimate: 1_500_000,
  },
  {
    date: "2026-06-11",
    precision: "day",
    scenario: "Europe 2031",
    event: "First published",
    authors:
      "Daan Juijn, Stan van Baarsen, Judith Dada, Maximilian Negele, Lily Stelling, Philip Fox, Alex Petropoulos, Michiel Bakker (editing by Tom Chivers; site funded in part by Arq Foundation)",
    format: "Interactive web scenario + PDF and audio, about 20 translations",
    firstAppeared: "europe2031.ai",
    source: "Date under the site byline; Semafor article dated Jun 11 2026 covers the launch",
    confirmed: "yes",
    link: "https://europe2031.ai/",
    estEngagement: "100K-1M",
    engagementBasis: "No view counts; press in Semafor, Parliament Magazine, Le Grand Continent and others, called viral (own estimate)",
    engagementEstimate: 316_000,
  },
  {
    date: "2026-12-09",
    precision: "day",
    scenario: "Who Wins AI? Four Futures for the AI Market and What They Mean for Europe",
    event: "First published (Version 1.0)",
    authors: "Maximilian Gahntz",
    format: "Web essay + PDF (four-scenario 2×2)",
    firstAppeared: "who-wins-ai.eu",
    source: "Site byline and footer; day confirmed by Bobbi",
    confirmed: "yes",
    link: "https://who-wins-ai.eu/",
    estEngagement: "Not estimated",
    engagementBasis: "Published Dec 9 2026, too recent to measure",
    engagementEstimate: null,
  },
];

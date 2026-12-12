import type { Annotation, Project, Reaction } from "./types";

// Example data so the studio, participant page and summary are never empty.
// "Nightlight" is a fictional companion app; the artifact follows the example
// in the user-journeys doc ("Your companion's license, 2031").

const P = "prj_example";

export const SEED_PROJECTS: Project[] = [
  {
    id: P,
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-08T16:30:00.000Z",
    status: "published",
    publishedAt: "2026-12-03T09:00:00.000Z",
    creator: { name: "Trust & Safety team", org: "Nightlight (fictional)" },
    goal: {
      type: "educate",
      statement:
        "Beta users should come away knowing when Nightlight hands off to a human, what it remembers, and where it still fails.",
    },
    grounding: {
      subject: "Nightlight's memory and crisis hand-off features",
      sourceUrl: "https://example.com/nightlight/help/memory",
    },
    world: {
      year: 2031,
      person: "Maya, 34, a night-shift nurse who talks to her companion on the drive home",
      moment:
        "After a hard shift Maya mentions she 'can't do this anymore'. The companion has to decide whether that is venting or a crisis.",
      frictionPoints:
        "Remembering vs. forgetting; when to escalate to a person; how a user revokes consent mid-conversation.",
    },
    artifact: {
      templateId: "licence",
      title: "Your companion's license, 2031",
      frame:
        "It is 2031. You have used Nightlight for two years. Before it updates, it asks you to re-read the license it operates under.",
      passages: [
        {
          id: "ps_1",
          heading: "1. What your companion does",
          text: "Nightlight listens, remembers what you choose to share, and responds as a supportive companion. It is not a therapist, doctor or friend, and it will remind you of this once a month.",
        },
        {
          id: "ps_2",
          heading: "2. What it will never do",
          text: "It will never pretend to be a human, never sell or train on what you say in a conversation you mark private, and never discourage you from talking to the people in your life.",
        },
        {
          id: "ps_3",
          heading: "3. When a human takes over",
          text: "If you say something that suggests you may be in danger, Nightlight tells you it is bringing in a trained person and connects you within 90 seconds. You can decline, and it will tell you what it will do next.",
        },
        {
          id: "ps_4",
          heading: "4. What it remembers",
          text: "Nightlight keeps a memory you can read and edit at any time. Anything you say after 'forget this' is deleted within 24 hours, including from backups.",
        },
        {
          id: "ps_5",
          heading: "5. When it gets it wrong",
          text: "Nightlight sometimes mistakes venting for a crisis, and sometimes misses a crisis. Each month we publish how often each happened.",
        },
        {
          id: "ps_6",
          heading: "6. Withdrawing consent",
          text: "Say 'end our agreement' at any time. Your memory is exported to you and deleted from our systems within 7 days.",
        },
      ],
    },
    engagement: {
      annotate: true,
      contest: true,
      reactions: true,
      fork: true,
      access: "private_link",
      seedQuestions: [
        "Would you want a human to take over in the moment described in clause 3?",
        "What should 'forget this' really mean?",
      ],
    },
    review: {
      reviewer: "Legal (A. Okafor)",
      notes: "Clause 5 approved on condition we actually publish monthly figures.",
      approvedAt: "2026-12-02T15:00:00.000Z",
    },
  },
];

const a = (
  id: string,
  passageId: string,
  kind: Annotation["kind"],
  author: string,
  text: string,
  day: number,
): Annotation => ({
  id,
  projectId: P,
  passageId,
  kind,
  author,
  participantId: `p_seed_${author.toLowerCase().replace(/\W+/g, "")}`,
  text,
  createdAt: `2026-12-0${day}T12:00:00.000Z`,
});

export const SEED_ANNOTATIONS: Annotation[] = [
  a("an_1", "ps_3", "contest", "Sam", "90 seconds is too long when someone is in danger. And 'you can decline' could be dangerous.", 3),
  a("an_2", "ps_3", "affects_me", "Priya", "This would affect me because I vent a lot. I'd stop talking to it if a stranger might appear.", 4),
  a("an_3", "ps_3", "question", "Jo", "Who is the 'trained person'? Someone employed by Nightlight, or a hotline?", 4),
  a("an_4", "ps_4", "question", "Anonymous", "Does 'forget this' cover what I said before I said it, or only after?", 4),
  a("an_5", "ps_4", "contest", "Priya", "It should never remember anything about my health unless I ask it to.", 5),
  a("an_6", "ps_4", "agree", "Lee", "Being able to read and edit the memory is the most reassuring part.", 5),
  a("an_7", "ps_5", "agree", "Sam", "Publishing the error rates is great. Please make it easy to find.", 6),
  a("an_8", "ps_5", "question", "Jo", "I didn't realise it could miss a crisis. Is that happening today?", 6),
  a("an_9", "ps_2", "contest", "Lee", "'Never discourage you from talking to people' is vague. Does it actively encourage it?", 7),
  a("an_10", "ps_6", "affects_me", "Anonymous", "7 days feels long if I'm leaving because something went wrong.", 7),
];

const r = (i: number, passageId: string, kind: Reaction["kind"]): Reaction => ({
  id: `rx_${i}`,
  projectId: P,
  passageId,
  kind,
  participantId: `p_seed_r${i}`,
});

export const SEED_REACTIONS: Reaction[] = [
  r(1, "ps_3", "worried"), r(2, "ps_3", "worried"), r(3, "ps_3", "unclear"),
  r(4, "ps_4", "clear"), r(5, "ps_4", "unclear"), r(6, "ps_4", "hopeful"),
  r(7, "ps_5", "worried"), r(8, "ps_5", "hopeful"), r(9, "ps_1", "clear"),
  r(10, "ps_1", "clear"), r(11, "ps_6", "clear"), r(12, "ps_2", "hopeful"),
];

import type { Project } from "./types";

// An example creators can add to an empty studio and edit.
// "Nightlight" is a fictional companion app; the artifact follows the example
// in the user-journeys doc ("Your companion's license, 2031").

export const EXAMPLE: Project = {
  id: "prj_example",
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
};

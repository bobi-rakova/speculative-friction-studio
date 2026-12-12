import type { Project } from "@/lib/types";

/**
 * Bobbi's two existing design fiction artifacts, featured on the public library page.
 * They ship with the site as static content, so they always appear, whatever is in a visitor's browser,
 * and they can't be edited or deleted from the studio. People can still annotate, contest and fork them.
 *
 * HISTORY CHECK: speculativefriction.org/designfictions could not be fetched when this was written.
 * Entries marked `needsReview: true` come from secondary sources (Bobbi's own docs, paper titles,
 * mailing-list posts). Check each against the designfictions page, fill in dates, and remove the flag.
 * The page shows a "history being confirmed" note while any flag remains.
 */

const BASE = {
  createdAt: "2026-12-12T00:00:00.000Z",
  updatedAt: "2026-12-12T00:00:00.000Z",
  status: "published" as const,
  publishedAt: "2026-12-12T00:00:00.000Z",
  featured: true,
  review: { reviewer: "", notes: "", approvedAt: "2026-12-12T00:00:00.000Z" },
  forkOf: null,
};

export const TERMS_WE_SERVE_WITH: Project = {
  ...BASE,
  id: "twsw",
  creator: { name: "Bogdana Rakova, Renee Shelby, Megan Ma", org: "Speculative Friction" },
  blurb:
    "A social, computational and legal contract for the relationship between people, communities and an AI system: co-written, open to refusal, and contestable.",
  goal: {
    type: "codesign",
    statement:
      "People affected by an AI system should be able to shape the terms it serves them by, refuse it on informed grounds, and contest it when it harms them.",
  },
  grounding: {
    subject: "Terms of service and user agreements for AI products today",
    sourceUrl:
      "https://www.researchgate.net/publication/361135153_Terms-we-Serve-with_a_feminist-inspired_social_imaginary_for_improved_transparency_and_engagement_in_AI",
  },
  world: {
    year: 2030,
    person: "A person using an AI-powered support service in a moment when trust matters",
    moment: "Before using the service, they read terms that the service and its community wrote together.",
    frictionPoints: "Consent, refusal, complaint, and who mediates when the system gets it wrong.",
  },
  artifact: {
    templateId: "licence",
    title: "Terms-we-Serve-with",
    frame:
      "It is 2030. Before you use an AI-powered service, you are not asked to click 'I agree'. You are shown the terms the service and its community serve with, and asked what you would change.",
    passages: [
      {
        id: "twsw-1",
        heading: "1. Co-constitution",
        text: "These terms were written with the people and communities this system serves, not only for them. They are revised with you, and every revision says who took part.",
      },
      {
        id: "twsw-2",
        heading: "2. Addressing friction",
        text: "Where this system could cause harm, we add deliberate pauses: moments to reflect, ask, or stop. We treat friction as a safeguard, not a flaw to remove.",
      },
      {
        id: "twsw-3",
        heading: "3. Informed refusal",
        text: "You can say no, at the start or at any point, and we will explain what refusing means for you. Refusing never costs you access to help that does not need this system.",
      },
      {
        id: "twsw-4",
        heading: "4. Contestability and complaint",
        text: "You can contest any decision or response, and raise a complaint about how the system treated you. We publish what complaints we received and what changed because of them.",
      },
      {
        id: "twsw-5",
        heading: "5. Disclosure-centered mediation",
        text: "When something goes wrong, we tell you what happened, and an independent mediator helps settle it. Disclosure comes first; blame is not the point.",
      },
    ],
  },
  engagement: {
    annotate: true,
    contest: true,
    reactions: true,
    fork: true,
    access: "public",
    seedQuestions: [
      "Which of these terms would you want from the AI tools you use today?",
      "What would make refusing an AI system a real choice rather than a formality?",
    ],
  },
  history: [
    {
      when: "2022",
      title: "A feminist-inspired social imaginary",
      body: "Bogdana Rakova, Megan Ma and Renee Shelby propose Terms-we-Serve-with as a social, computational and legal contract for restructuring power asymmetries between people and AI systems.",
      link: {
        label: "Paper",
        url: "https://www.researchgate.net/publication/361135153_Terms-we-Serve-with_a_feminist-inspired_social_imaginary_for_improved_transparency_and_engagement_in_AI",
      },
      needsReview: true,
    },
    {
      when: "2023",
      title: "Five dimensions",
      body: "The framework is set out as five dimensions for anchoring relationships between people, communities and algorithmic systems: co-constitution, addressing friction, informed refusal, contestability and complaint, and disclosure-centered mediation.",
      needsReview: true,
    },
    {
      when: "2023",
      title: "Mozilla Fellowship",
      body: "Terms-we-Serve-with is developed further during a Mozilla Fellowship focused on trustworthy AI futures.",
      link: {
        label: "Reflections",
        url: "https://bobi-rakova.medium.com/trustworthy-ai-futures-reflections-from-being-a-mozilla-fellow-in-2023-78d7df6cd11b",
      },
      needsReview: true,
    },
    {
      when: "",
      title: "From fiction to pilot with Kwanele (now GRIT)",
      body: "The agreement moves from speculation into practice in a pilot with Kwanele, now GRIT.",
      needsReview: true,
    },
  ],
};

export const AI_AGENT_SOCIAL_LICENSE: Project = {
  ...BASE,
  id: "social-license",
  creator: { name: "Bogdana Rakova", org: "Speculative Friction" },
  blurb:
    "A world where every AI agent needs a social license to operate: a card any patient can read, question and hold the agent to, bound to the specific agent in the room.",
  goal: {
    type: "debate",
    statement:
      "Clinicians, patients and the people who build AI agents should debate whether every agent in a clinic should carry a social license, and what it must disclose.",
  },
  grounding: {
    subject: "AI agents in healthcare, and agent identity frameworks such as the Accountable Agents Framework",
    sourceUrl: "https://speculativefriction.org/designfictions",
  },
  world: {
    year: 2048,
    person: "A patient in a clinic where an AI agent drafts the notes from their consultation",
    moment: "Before the consultation starts, the patient asks to see the agent's social license.",
    frictionPoints: "What the agent must announce, who vouches for it, and how a patient withdraws consent or seeks recourse.",
  },
  artifact: {
    templateId: "label",
    title: "AI agent social license",
    frame:
      "It is 2048. Every AI agent needs a social license to operate. You are in a clinic, and before the consultation begins you ask to see the license of the agent in the room.",
    passages: [
      { id: "sl-1", heading: "Purpose", text: "Drafts clinical notes from consultation audio. Does not diagnose." },
      { id: "sl-2", heading: "Genealogy", text: "Base model, fine-tunes, harness, tools, owner and modification history. Summary to all; full record on request." },
      { id: "sl-3", heading: "Data provenance", text: "Training and retrieval sources; where session data goes and for how long. Checked by an auditor." },
      { id: "sl-4", heading: "Humans in the loop", text: "The role of the person who reviews every output (not their name)." },
      { id: "sl-5", heading: "Constitution", text: "Follows one of three publicly selected constitutions, chosen by a citizen council." },
      { id: "sl-6", heading: "Class and endorsements", text: "Class H (health). Endorsed for documentation, not triage." },
      { id: "sl-7", heading: "Stage", text: "Probationary for 6 months, with human sign-off on every note." },
      { id: "sl-8", heading: "Conditions", text: "Must announce itself. Must offer a non-AI path without loss of care quality." },
      { id: "sl-9", heading: "Audit attestation", text: "Last accredited audit, its scope and expiry date. Report on request." },
      { id: "sl-10", heading: "Incident standing", text: "Clean, under review, or suspended." },
      { id: "sl-11", heading: "Cover", text: "A redress fund or liability insurer is attested." },
      { id: "sl-12", heading: "Consent terms", text: "What the agent may do with your data, and how to withdraw. You co-sign." },
      { id: "sl-13", heading: "Recourse", text: "An ombudsman you can reach, and the license ID to quote." },
    ],
  },
  engagement: {
    annotate: true,
    contest: true,
    reactions: true,
    fork: true,
    access: "public",
    seedQuestions: [
      "Should a social license be mandatory for every AI agent in a clinic?",
      "Which field would you check first, and which would you never read?",
    ],
  },
  history: [
    {
      when: "",
      title: "A design fiction workshop on AI in healthcare",
      body: "A Mozilla-hosted workshop imagines a world where every AI agent needs a social license in order to operate.",
      needsReview: true,
    },
    {
      when: "",
      title: "The 2048 clinic prototype",
      body: "The license becomes an AI-powered interface a patient could question: a form of independent ombudsman and a “living socio-technical contract” among the agent, its stakeholders and society.",
      needsReview: true,
    },
    {
      when: "December 2026",
      title: "License claims on the Accountable Agents Framework",
      body: "The license is rebuilt as signed claims that an agent carries and a counterparty can require, binding it cryptographically to the specific agent in the room. The anatomy above comes from this version.",
    },
  ],
};

export const FEATURED: Project[] = [TERMS_WE_SERVE_WITH, AI_AGENT_SOCIAL_LICENSE];
export const FEATURED_IDS = new Set(FEATURED.map((p) => p.id));

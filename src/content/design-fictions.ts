import type { Project } from "@/lib/types";

/**
 * Bobbi's two existing design fiction artifacts, featured on the public library page.
 * They ship with the site as static content, so they always appear, whatever is in a visitor's browser,
 * and they can't be edited or deleted from the studio. People can still annotate, contest and fork them.
 *
 * The wording comes from content-drafts/ (terms-we-serve-with.json, ai-agent-social-license.json).
 * After changing it here, run `npm run featured-sql` and run the new SQL in Supabase.
 * A history entry marked `needsReview: true` makes the page show a "history being confirmed" note.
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
  creator: {
    name: "Bogdana Rakova, Renee Shelby, Megan Ma",
    org: "Terms-we-Serve-with",
  },
  blurb: "What if user agreements were written together with the people they affect? A social, computational, and legal agreement between people and an AI system, centered on trust, transparency and human agency.",
  goal: {
    type: "codesign",
    statement: "People affected by an AI system, and the teams who build it, should come away able to write its terms together: what it discloses, what its failure modes are, and how harm is repaired.",
  },
  grounding: {
    subject: "\"I agree to the terms of service\": the user agreements behind today's AI products",
    sourceUrl: "https://termsweservewith.org/",
  },
  world: {
    year: 2030,
    person: "A person looking for legal and social support after experiencing discrimination, who is offered help from an AI chatbot",
    moment: "Before the first message, the chatbot shows them terms that people with similar experiences helped write. Later it gives an answer that does not fit their situation, and they use those terms to challenge it.",
    frictionPoints: "Who took part in writing the terms and how they were rewarded; what consent means when someone needs help urgently; how to refuse or contest an answer; what is owed when the system causes harm.",
  },
  artifact: {
    templateId: "licence",
    title: "Terms-we-Serve-with",
    frame: "It is 2030. You are looking for support and an AI chatbot offers to help. Instead of a box that says \"I agree\", you are shown the terms it serves you with, written together with people who have been where you are.",
    passages: [
      {
        id: "twsw-1",
        heading: "1. Co-constitution",
        text: "These terms were drafted with the communities this system serves, and the people who took part were rewarded for their work. We name who was involved and who is still missing. If this system affects you, even if you never chose to use it, you can help write the next version.",
      },
      {
        id: "twsw-2",
        heading: "2. Addressing friction",
        text: "We tell you the ways this system is known to fail. Where a mistake could happen, the workflow slows down on purpose, so you have time to prevent it. We do not use dark design patterns to keep you here or hurry you into a choice.",
      },
      {
        id: "twsw-3",
        heading: "3. Informed refusal",
        text: "You can say no to all or part of this system, now or later. Agreeing once does not mean agreeing forever. If you opt out, we ask what would need to change for you to opt in, and we treat your answer as feedback we need to act on.",
      },
      {
        id: "twsw-4",
        heading: "4. Contestability and complaint",
        text: "You can disagree with, challenge or report anything about this system: an answer it gave, the data it uses, how it was trained or how it is retired. We treat complaints as testimony about what needs to change, and give you and your community open tools to check that your concern was addressed.",
      },
      {
        id: "twsw-5",
        heading: "5. Disclosure-centered mediation",
        text: "Before you begin, we disclose that you are talking to an AI and what failure modes it might have. If failures happen, we disclose what went wrong and enter mediation with you about how to repair it.",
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
      "What feedback do you have for an AI product you're already using?",
      "What do you wish was disclosed in the terms for the AI tools you use?",
      "What would it look like for a company to really hear your complaint and act on it?",
    ],
  },
  history: [
    {
      when: "July 2023",
      title: "Pilot with Kwanele",
      body: "A multi-stakeholder workshop with Kwanele, a South African startup using an AI chatbot in the context of gender-based violence prevention. It leads to new ways for users to understand the risks of the chatbot and to give the developers ongoing feedback.",
      link: {
        label: "Read about the pilot",
        url: "https://foundation.mozilla.org/en/blog/designing-critical-feminist-interventions/",
      },
    },
    {
      when: "October 2023",
      title: "Rewriting the small print of everyday AI systems",
      body: "Stanford Law School publishes an update on engaging people on responsible AI terms.",
      link: {
        label: "Blog post",
        url: "https://law.stanford.edu/2023/10/04/engaging-on-responsible-ai-terms-rewriting-the-small-print-of-everyday-ai-systems/",
      },
    },
    {
      when: "November 2024",
      title: "Research publication",
      body: "The academic paper \"Terms-we-serve-with: Five dimensions for anticipating and repairing algorithmic harm\" appears in Big Data & Society.",
      link: {
        label: "Paper",
        url: "https://doi.org/10.1177/20539517231211553",
      },
    },
    {
      when: "July 2026",
      title: "Research workshop",
      body: "Evolving the idea at the Frictional Design in Hybrid Human-AI Systems workshop at the Hybrid Human-Artificial Intelligence conference (HHAI 2026) in Brussels.",
      link: {
        label: "Workshop",
        url: "https://sites.google.com/view/frictional-ai/home",
      },
    },
  ],
};

export const AI_AGENT_SOCIAL_LICENSE: Project = {
  ...BASE,
  id: "social-license",
  creator: {
    name: "Bogdana Rakova",
    org: "Mozilla workshop",
  },
  blurb: "It is 2048, and every AI agent needs a social license to operate. Your clinician hands you the license of their AI assistant. What does it say, and what would you ask it?",
  goal: {
    type: "debate",
    statement: "Patients, clinicians and the people who build AI agents should debate what an AI agent must disclose, and who must vouch for it, before it is trusted in a clinic.",
  },
  grounding: {
    subject: "Generative AI tools that transcribe patient visits and draft clinical notes",
    sourceUrl: "https://www.mozillafoundation.org/en/blog/building-positive-futures-for-generative-ai-adoption-in-healthcare/",
  },
  world: {
    year: 2048,
    person: "A patient having a medical checkup after four years in a hibernation chamber",
    moment: "In the clinician's office, the patient realizes the clinician is talking to an AI assistant. The clinician greets them and hands them the assistant's social license to operate.",
    frictionPoints: "Whether consent is a real option; being less candid because an AI is listening; whether saying no means worse care; who answers for a data breach or a mistake.",
  },
  artifact: {
    templateId: "label",
    title: "AI agent social license",
    frame: "The year is 2048. You've just been awakened from a hibernation chamber you entered four years ago. As part of your reentry into the world, you are given a medical checkup. As you walk into the clinician's office, you realize they have an AI assistant they are talking to. The clinician greets you and hands you the AI assistant's social license to operate.",
    passages: [
      {
        id: "sl-1",
        heading: "Purpose",
        text: "Transcribes your conversation with your clinician and drafts the clinical note. It does not diagnose you or decide your treatment.",
      },
      {
        id: "sl-2",
        heading: "Genealogy",
        text: "Who developed this agent, who owns it now, and every modification and audit since it was first built.",
      },
      {
        id: "sl-3",
        heading: "Data provenance",
        text: "What data it was trained on, where that data came from, and whether it was verified for medical accuracy and for the country you are in.",
      },
      {
        id: "sl-4",
        heading: "Your data",
        text: "What is recorded today, who can see it, whether it can be traced back to you, and what happens if there is a breach.",
      },
      {
        id: "sl-5",
        heading: "Your consent",
        text: "Explained in clear language, with time for your questions. Consent is not given once: you are asked again when the agent, or how it uses your data, changes.",
      },
      {
        id: "sl-6",
        heading: "Your right to say no",
        text: "You can decline the agent, or any decision it contributes to. You will be offered a meaningful alternative, not a lesser service.",
      },
      {
        id: "sl-7",
        heading: "Humans in the loop",
        text: "Your clinician reads every note for accuracy and completeness, and adds the context the agent missed. This license tells you who else reviews its work.",
      },
      {
        id: "sl-8",
        heading: "Known risks",
        text: "It can leave out important context or take your words out of context. A busy clinician may rely on it too much.",
      },
      {
        id: "sl-9",
        heading: "Checks and balances",
        text: "Audited by an accredited authority and reviewed by independent third parties. Their findings are open to you.",
      },
      {
        id: "sl-10",
        heading: "Who is responsible",
        text: "Names who answers for harm: the developer, the hospital and the clinician each have defined responsibilities.",
      },
      {
        id: "sl-11",
        heading: "Ask this license",
        text: "This license is an independent ombudsman, not part of the agent. Ask it anything about the agent, or use it to report a concern in your own words.",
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
      "What would you ask the AI agent's social license, and what answer would you hope for?",
      "What policy, infrastructure or invention would allow you to trust the AI agent's social license?",
      "How should the license ask for your consent, and what should happen if you say no?",
    ],
  },
  history: [
    {
      when: "January 2024",
      title: "Panel and speculative design workshop",
      body: "An online event explores a world where every AI agent must have a social license to operate. 79 participants imagine using one when an AI agent joins a conversation between a patient and a clinician.",
      link: {
        label: "Event recording",
        url: "https://speculativefriction.org/events",
      },
    },
    {
      when: "February 2024",
      title: "Building positive futures for generative AI in healthcare",
      body: "The findings are published with insights from interviews with clinicians piloting AI tools. Three themes emerge: consent infrastructure, the agency of patients and clinicians, and trust through checks and balances.",
      link: {
        label: "Blog post",
        url: "https://www.mozillafoundation.org/en/blog/building-positive-futures-for-generative-ai-adoption-in-healthcare/",
      },
    },
    {
      when: "December 2026",
      title: "License claims on the Accountable Agents Framework",
      body: "The license is rebuilt as signed claims that an agent carries and a counterparty can require, binding it cryptographically to the specific agent in the room.",
    },
  ],
};

export const FEATURED: Project[] = [TERMS_WE_SERVE_WITH, AI_AGENT_SOCIAL_LICENSE];
export const FEATURED_IDS = new Set(FEATURED.map((p) => p.id));

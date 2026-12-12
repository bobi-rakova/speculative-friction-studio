import type { AnnotationKind } from "./types";

export const KIND_META: Record<AnnotationKind, { label: string; prompt: string; tone: string }> = {
  agree: { label: "Agree", prompt: "What works here?", tone: "bg-agree-soft text-agree" },
  question: { label: "Question", prompt: "What's unclear?", tone: "bg-question-soft text-question" },
  affects_me: { label: "This would affect me", prompt: "This would affect me because…", tone: "bg-future-soft text-future" },
  contest: { label: "Contest", prompt: "Why should this change?", tone: "bg-friction-soft text-friction" },
};

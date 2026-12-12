"use client";

import { useSearchParams } from "next/navigation";
import { useDB } from "./store";

/** Reads ?id= and returns the project plus its engagement. Query params keep the site statically exportable. */
export function useProjectFromQuery() {
  const id = useSearchParams().get("id") ?? "";
  const db = useDB();
  const project = db.projects.find((p) => p.id === id) ?? null;
  return {
    id,
    project,
    annotations: db.annotations.filter((a) => a.projectId === id),
    reactions: db.reactions.filter((r) => r.projectId === id),
    db,
  };
}

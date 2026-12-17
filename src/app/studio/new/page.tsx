"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MembersOnly } from "@/components/sign-in";
import { Loading, Problem } from "@/components/ui";
import { createProject } from "@/lib/store";
import { TEMPLATES } from "@/lib/templates";
import type { TemplateId } from "@/lib/types";

function NewProject() {
  const router = useRouter();
  const params = useSearchParams();
  const done = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (done.current) return; // guard against double-run in dev Strict Mode
    done.current = true;
    const t = params.get("template");
    const templateId = TEMPLATES.some((x) => x.id === t) ? (t as TemplateId) : "licence";
    createProject(templateId).then(
      (id) => router.replace(`/studio/edit/?id=${id}`),
      (e: Error) => setError(e.message),
    );
  }, [params, router]);

  return error ? <Problem message={error} /> : <Loading />;
}

function Gate() {
  const query = useSearchParams().toString();
  return (
    <MembersOnly title="Sign in to build an artifact" next={`/studio/new/${query ? `?${query}` : ""}`}>
      <NewProject />
    </MembersOnly>
  );
}

export default function Page() {
  return <Suspense fallback={<Loading />}><Gate /></Suspense>;
}

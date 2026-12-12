"use client";

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loading } from "@/components/ui";
import { createProject } from "@/lib/store";
import { TEMPLATES } from "@/lib/templates";
import type { TemplateId } from "@/lib/types";

function NewProject() {
  const router = useRouter();
  const params = useSearchParams();
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return; // guard against double-run in dev Strict Mode
    done.current = true;
    const t = params.get("template");
    const templateId = TEMPLATES.some((x) => x.id === t) ? (t as TemplateId) : "licence";
    const p = createProject(templateId);
    router.replace(`/studio/edit/?id=${p.id}`);
  }, [params, router]);

  return <Loading />;
}

export default function Page() {
  return <Suspense fallback={<Loading />}><NewProject /></Suspense>;
}

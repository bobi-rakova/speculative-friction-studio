"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loading, NotFound } from "@/components/ui";
import { createFork } from "@/lib/store";

function Fork() {
  const router = useRouter();
  const from = useSearchParams().get("from") ?? "";
  const done = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const f = createFork(from);
    if (f) router.replace(`/studio/edit/?id=${f.id}&step=make`);
    else setFailed(true);
  }, [from, router]);

  return failed ? <NotFound /> : <Loading />;
}

export default function Page() {
  return <Suspense fallback={<Loading />}><Fork /></Suspense>;
}

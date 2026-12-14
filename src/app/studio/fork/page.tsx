"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MembersOnly } from "@/components/sign-in";
import { Loading, Problem } from "@/components/ui";
import { createFork } from "@/lib/store";

function Fork() {
  const router = useRouter();
  const from = useSearchParams().get("from") ?? "";
  const done = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    createFork(from).then(
      (id) => router.replace(`/studio/edit/?id=${id}&step=make`),
      (e: Error) => setError(e.message),
    );
  }, [from, router]);

  return error ? <Problem message={error} /> : <Loading />;
}

function Gate() {
  const from = useSearchParams().get("from") ?? "";
  return (
    <MembersOnly title="Sign in to make your own version" next={`/studio/fork/?from=${encodeURIComponent(from)}`}>
      <Fork />
    </MembersOnly>
  );
}

export default function Page() {
  return <Suspense fallback={<Loading />}><Gate /></Suspense>;
}

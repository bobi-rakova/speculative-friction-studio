"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SignInForm } from "@/components/sign-in";
import { Loading } from "@/components/ui";
import { safeNext, useAuth } from "@/lib/supabase";

/** Sign-in links land here, then continue to ?next=. */
function SignIn() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const auth = useAuth();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // Supabase reports an expired or used link in the address.
    if (/[#?&]error(_code|_description)?=/.test(window.location.href)) setFailed(true);
  }, []);
  useEffect(() => {
    if (auth.member) router.replace(next);
  }, [auth.member, next, router]);

  if (!auth.ready || auth.member) return <Loading />;
  return (
    <div className="mx-auto max-w-md px-5 py-20">
      <h1 className="text-3xl font-semibold">Sign in</h1>
      {failed && <p className="mt-4 rounded-lg bg-friction-soft p-4 text-friction" role="alert">That link has expired or was already used. Request a new one.</p>}
      <div className="mt-6"><SignInForm next={next} /></div>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<Loading />}><SignIn /></Suspense>;
}

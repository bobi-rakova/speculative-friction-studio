"use client";

import { useState } from "react";
import { Loading } from "@/components/ui";
import { sendSignInLink, useAuth } from "@/lib/supabase";

export function SignInForm({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setState("sending");
    try {
      await sendSignInLink(email.trim(), next);
      setState("sent");
    } catch (err) {
      setError((err as Error).message);
      setState("idle");
    }
  };

  if (state === "sent") {
    return (
      <p className="rounded-lg bg-agree-soft p-5 text-agree" role="status">
        Check your email. We sent a sign-in link to <strong>{email}</strong>. Open it in this browser.
      </p>
    );
  }
  return (
    <form onSubmit={submit} className="space-y-3 text-left">
      <label className="label" htmlFor="email">Email</label>
      <input id="email" type="email" required autoComplete="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
      <button className="btn-primary w-full" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Email me a sign-in link"}</button>
      <p className="hint">No password needed. If you&apos;re new, this creates your account.</p>
      {error && <p className="text-sm text-friction" role="alert">{error}</p>}
    </form>
  );
}

/** Shows its children to signed-in creators, and a sign-in form to everyone else. */
export function MembersOnly({ title, next, children }: { title: string; next: string; children: React.ReactNode }) {
  const auth = useAuth();
  if (!auth.ready) return <Loading />;
  if (auth.member) return <>{children}</>;
  return (
    <div className="mx-auto max-w-md px-5 py-20">
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="mb-6 mt-3 text-ink-soft">Your artifacts are saved to your account, so you can open them anywhere and share them.</p>
      <SignInForm next={next} />
    </div>
  );
}

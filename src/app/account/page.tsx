"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ProfileFields } from "@/components/profile-fields";
import { MembersOnly } from "@/components/sign-in";
import { Loading } from "@/components/ui";
import { MIN_PASSWORD, safeNext, saveAccountDetails, signOut, useAuth } from "@/lib/supabase";

function Account({ next }: { next: string | null }) {
  const router = useRouter();
  const auth = useAuth();
  const [name, setName] = useState(auth.name ?? "");
  const [password, setPassword] = useState("");
  const [profile, setProfile] = useState(auth.profile);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const upgrading = !auth.fullAccount;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaved(false);
    setBusy(true);
    try {
      await saveAccountDetails(name, password, profile, auth.profile);
      setPassword("");
      if (next) router.push(next);
      else setSaved(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <p className="eyebrow mb-3">Account</p>
      <h1 className="text-3xl font-semibold">{auth.name ?? "Your account"}</h1>
      <p className="mt-2 text-ink-soft">
        {auth.email} ·{" "}
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${auth.fullAccount ? "bg-agree-soft text-agree" : "bg-paper-deep text-ink-soft"}`}>
          {auth.fullAccount ? "Full account" : "Guest"}
        </span>
      </p>

      <form onSubmit={submit} className="mt-8 space-y-4 rounded-lg border border-rule bg-card p-5">
        <div>
          <h2 className="text-lg font-semibold">{upgrading ? "Make this a full account" : "Your details"}</h2>
          {upgrading && (
            <p className="mt-1 text-sm text-ink-soft">
              As a guest you can comment and build drafts. With a name and a password you can also publish, and sign in
              without waiting for an email.
            </p>
          )}
        </div>
        <div>
          <label className="label" htmlFor="account-name">Name</label>
          <input id="account-name" required maxLength={100} autoComplete="name" className="field" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="new-password">{upgrading ? "Password" : "New password"}</label>
          <input id="new-password" type="password" required={upgrading} minLength={MIN_PASSWORD} autoComplete="new-password"
            className="field" value={password} onChange={(e) => setPassword(e.target.value)} />
          <p className="hint">At least {MIN_PASSWORD} characters.{upgrading ? "" : " Leave it blank to keep your current password."}</p>
        </div>
        <ProfileFields value={profile} onChange={setProfile} />
        <button className="btn-primary" disabled={busy}>{busy ? "Saving…" : upgrading ? "Make it a full account" : "Save"}</button>
        {saved && <p className="text-sm text-agree" role="status">Saved.</p>}
        {error && <p className="text-sm text-friction" role="alert">{error}</p>}
      </form>

      <div className="mt-8 flex flex-wrap items-center gap-3 text-sm">
        <Link href="/studio/" className="btn-secondary">Your artifacts</Link>
        <button className="btn-ghost" onClick={() => signOut()}>Sign out</button>
        <button className="btn-ghost" onClick={() => signOut(true)}>Sign out on all devices</button>
      </div>
    </div>
  );
}

function Gate() {
  const raw = useSearchParams().get("next");
  const next = raw ? safeNext(raw) : null;
  const auth = useAuth();
  return (
    <MembersOnly title="Sign in to your account" next={`/account/${raw ? `?next=${encodeURIComponent(raw)}` : ""}`}>
      {/* Keyed so the form picks up the name once it's known. */}
      <Account key={auth.userId ?? ""} next={next} />
    </MembersOnly>
  );
}

export default function Page() {
  return <Suspense fallback={<Loading />}><Gate /></Suspense>;
}

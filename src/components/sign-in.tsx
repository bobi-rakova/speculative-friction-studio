"use client";

import Link from "next/link";
import { useState } from "react";
import { ProfileFields } from "@/components/profile-fields";
import { Loading } from "@/components/ui";
import { EMPTY_PROFILE, type Profile } from "@/lib/profile";
import { createAccount, MIN_PASSWORD, sendSignInLink, signInWithPassword, useAuth } from "@/lib/supabase";

type Mode = "link" | "password" | "create";
const MODES: { id: Mode; label: string }[] = [
  { id: "link", label: "Guest login" },
  { id: "password", label: "Log in" },
  { id: "create", label: "Create an account" },
];

export function SignInForm({ next, initialMode = "link" }: { next: string; initialMode?: Mode }) {
  const auth = useAuth();
  /** Signed in with no email, after commenting anonymously. */
  const anonymous = !!auth.userId && !auth.member;
  const [mode, setMode] = useState<Mode>(() =>
    // Lets a link (and a quick visual check) open straight on one tab: /signin/?mode=create
    typeof window !== "undefined" && MODES.some((m) => m.id === new URLSearchParams(window.location.search).get("mode"))
      ? (new URLSearchParams(window.location.search).get("mode") as Mode)
      : initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profile, setProfile] = useState<Profile>(EMPTY_PROFILE);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<"" | "link" | "confirm">("");
  const [error, setError] = useState("");

  const run = async (action: () => Promise<void>) => {
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const address = email.trim();
    void run(async () => {
      if (mode === "link") {
        await sendSignInLink(address, next);
        setSent("link");
      } else if (mode === "password") {
        await signInWithPassword(address, password);
        // Signed in: the page this form sits on moves on by itself.
      } else if ((await createAccount(name, address, password, profile, next)) === "confirm") {
        setSent("confirm");
      }
    });
  };

  /** "Forgot your password": an email link, then a new password on the account page. */
  const forgot = () =>
    run(async () => {
      if (!email.trim()) throw new Error("Enter your email first.");
      await sendSignInLink(email.trim(), `/account/?next=${encodeURIComponent(next)}`);
      setSent("link");
    });

  if (sent) {
    return (
      <div className="space-y-3 rounded-lg bg-agree-soft p-5 text-agree" role="status">
        <p>
          {sent === "confirm" ? "Confirm your email to finish creating your account. " : ""}
          We sent a link to <strong>{email.trim()}</strong>. It works once, for an hour. If it isn&apos;t there in a
          few minutes, check your spam folder.
        </p>
        <button className="text-sm underline underline-offset-4" onClick={() => setSent("")}>
          Use a different email, or send it again
        </button>
      </div>
    );
  }

  const choosingPassword = mode === "create" && !anonymous;
  return (
    <div className="text-left">
      <div className="font-sans mb-5 grid grid-cols-3 rounded-full border border-rule bg-card p-1 text-sm" role="group" aria-label="How to continue">
        {MODES.map((m) => (
          <button key={m.id} type="button" aria-pressed={mode === m.id}
            onClick={() => { setMode(m.id); setError(""); }}
            className={`rounded-full px-2 py-1.5 leading-tight transition ${mode === m.id ? "bg-ink text-paper" : "text-ink-soft hover:text-ink"}`}>
            {m.label}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="space-y-3">
        {mode === "create" && (
          <div>
            <label className="label" htmlFor="account-name">Name</label>
            <input id="account-name" required maxLength={100} autoComplete="name" className="field" value={name} onChange={(e) => setName(e.target.value)} />
            <p className="hint">The name on your account. It&apos;s suggested when you comment, and you can change it later.</p>
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required autoComplete="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        {(mode === "password" || choosingPassword) && (
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" required minLength={mode === "create" ? MIN_PASSWORD : undefined}
              autoComplete={mode === "create" ? "new-password" : "current-password"} className="field"
              value={password} onChange={(e) => setPassword(e.target.value)} />
            {mode === "create" && <p className="hint">At least {MIN_PASSWORD} characters.</p>}
          </div>
        )}
        {mode === "create" && <ProfileFields value={profile} onChange={setProfile} />}

        <button className="btn-primary w-full" disabled={busy}>
          {busy ? "One moment…" : mode === "link" ? "Email me a guest link" : mode === "password" ? "Log in" : "Create account"}
        </button>

        {mode === "link" && (
          <p className="hint">
            No password or account needed: we email you a link. As a guest you can comment and build drafts. To publish,
            create an account later. Your drafts come with you.
          </p>
        )}
        {mode === "password" && (
          <p className="hint">
            Forgot it, or never set one?{" "}
            <button type="button" className="underline underline-offset-4" disabled={busy} onClick={forgot}>Email me a link</button>
            , then choose a new password on your account page.
          </p>
        )}
        {mode === "create" && (
          <p className="hint">
            {anonymous
              ? "Your comments so far stay with you. We'll email you a link to confirm, then you'll choose a password."
              : "A full account can publish artifacts. We'll email you a link to confirm the address."}
          </p>
        )}
        {error && <p className="text-sm text-friction" role="alert">{error}</p>}
      </form>
    </div>
  );
}

/** Shows its children to people signed in with an email, and a sign-in form to everyone else. */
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

/** For guests: what publishing needs, and where to add it. */
export function FullAccountNeeded({ next, children = "Publishing needs a full account." }: { next: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-rule bg-card p-5">
      <p className="font-medium">{children}</p>
      <p className="mt-1 text-sm text-ink-soft">
        Add a name and a password to your account. It takes a minute, and your drafts stay as they are.
      </p>
      <Link href={`/account/?next=${encodeURIComponent(next)}`} className="btn-primary mt-4">Add a name and password</Link>
    </div>
  );
}

"use client";

import { useSyncExternalStore } from "react";
import { createClient, type AuthError, type SupabaseClient, type User } from "@supabase/supabase-js";
import { EMPTY_PROFILE, profileFrom, profileMetadata, type Profile } from "./profile";

/**
 * The publishable key is meant to be public: what it can do is limited by the access rules in
 * supabase/migrations. Never put a secret or service_role key in this project.
 * The env variables let a test database stand in for the real one.
 */
const PROJECT_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://dpizpolcoypyvlgjuefc.supabase.co";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_KEY || "sb_publishable_WuSTZ6LxpziYfzMLRtTMwg_Gvcxm5T7";
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

let client: SupabaseClient | null = null;
/** Created on first use in the browser, so static rendering never touches the network. */
export function supabase(): SupabaseClient {
  return (client ??= createClient(PROJECT_URL, KEY));
}

// ---------- Who is here ----------
//
// Four kinds of people:
//   visitor            not signed in: reads
//   anonymous visitor  a guest session with no email: comments and reacts
//   guest              signed in with an email link: also builds and saves drafts
//   full account       a guest who has set a name and password: also publishes
// The database enforces all of this (supabase/migrations); these flags only shape the pages.

export interface Auth {
  /** False until we know whether someone is signed in, and what kind of account they have. */
  ready: boolean;
  userId: string | null;
  email: string | null;
  /** Signed in with an email: a guest or a full account. Can build drafts. */
  member: boolean;
  /** Has set a name and password, so can publish. */
  fullAccount: boolean;
  /** The name on their account, if they've set one. */
  name: string | null;
  /** The optional details they shared about their work. */
  profile: Profile;
}

const UNKNOWN: Auth = { ready: false, userId: null, email: null, member: false, fullAccount: false, name: null, profile: EMPTY_PROFILE };
let auth = UNKNOWN;
let seen = "";
let checks = 0;
let started = false;
const listeners = new Set<() => void>();

const nameOf = (u?: User) => {
  const n = u?.user_metadata?.display_name;
  return typeof n === "string" && n.trim() ? n.trim() : null;
};

async function settle(u: User | undefined) {
  const check = ++checks;
  const member = !!u && !u.is_anonymous;
  let fullAccount = false;
  if (member) {
    const { data, error } = await supabase().rpc("account_status");
    // If the check fails, publishing stays locked here. The database decides either way.
    fullAccount = !error && !!data?.full_account;
  }
  if (check !== checks) return; // someone else signed in meanwhile
  auth = { ready: true, userId: u?.id ?? null, email: u?.email ?? null, member, fullAccount, name: nameOf(u), profile: profileFrom(u?.user_metadata) };
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!started) {
    started = true;
    supabase().auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      // Token refreshes fire this too: only look again when the person or their details changed.
      const key = u ? `${u.id}|${u.email}|${u.updated_at}|${u.is_anonymous}` : "none";
      if (key === seen) return;
      seen = key;
      // Calling Supabase from inside this callback can deadlock it, so check once it has returned.
      setTimeout(() => void settle(u), 0);
    });
  }
  return () => void listeners.delete(listener);
}

export function useAuth(): Auth {
  return useSyncExternalStore(subscribe, () => auth, () => UNKNOWN);
}

// ---------- Signing in ----------

/**
 * Only paths inside this site, so a crafted link can't send someone elsewhere after signing in.
 * Parsed the way the browser will parse it: it drops tabs and newlines, so "/<tab>/evil.example"
 * would otherwise slip past a check on the raw text and become "//evil.example".
 */
export function safeNext(next: string | null, fallback = "/studio/"): string {
  if (!next?.startsWith("/")) return fallback;
  const base = "https://this-site.invalid";
  try {
    const u = new URL(next, base);
    return u.origin === base ? u.pathname + u.search + u.hash : fallback;
  } catch {
    return fallback;
  }
}

const returnTo = (next: string) => `${window.location.origin}${BASE}/signin/?next=${encodeURIComponent(next)}`;

const tooMany = (error: AuthError) => error.status === 429 || error.code === "over_email_send_rate_limit";
const TOO_MANY = "Too many sign-in emails were sent recently. Wait a while, then try again.";

/** Guests and returning members alike: an email with a one-time link. */
export async function sendSignInLink(email: string, next: string) {
  const sb = supabase();
  const { data } = await sb.auth.getSession();
  if (data.session?.user.is_anonymous) {
    // Someone who commented anonymously keeps what they wrote: their account gets this email.
    const { error } = await sb.auth.updateUser({ email }, { emailRedirectTo: returnTo(next) });
    if (!error) return;
    if (tooMany(error)) throw new Error(TOO_MANY);
    // Most likely the email already has an account. Sign in to that one instead.
  }
  const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: returnTo(next) } });
  if (error) throw new Error(tooMany(error) ? TOO_MANY : `The email couldn't be sent: ${error.message}`);
}

export async function signInWithPassword(email: string, password: string) {
  const { error } = await supabase().auth.signInWithPassword({ email, password });
  if (!error) return;
  if (error.code === "invalid_credentials") {
    throw new Error("That email and password don't match. If you've only used guest logins so far, you don't have a password yet: use a guest login.");
  }
  if (error.code === "email_not_confirmed") throw new Error("Confirm your email first: open the link we sent when you created the account.");
  throw new Error(error.status === 429 ? "Too many attempts. Wait a few minutes, then try again." : `Couldn't sign in: ${error.message}`);
}

/** Resolves to what happens next: "signed-in" right away, or "confirm" when an email must be opened first. */
export async function createAccount(
  name: string, email: string, password: string, profile: Profile, next: string,
): Promise<"signed-in" | "confirm"> {
  const sb = supabase();
  const details = { display_name: name.trim(), ...profileMetadata(profile) };
  const { data: current } = await sb.auth.getSession();
  if (current.session?.user.is_anonymous) {
    // Keep their anonymous comments: give the same account an email and a name. Supabase lets a
    // password be set only once the email is confirmed, so that's the next step, on the account page.
    const { error } = await sb.auth.updateUser(
      { email, data: details },
      { emailRedirectTo: returnTo(`/account/?next=${encodeURIComponent(next)}`) },
    );
    if (!error) return "confirm";
    if (tooMany(error)) throw new Error(TOO_MANY);
    if (error.code !== "email_exists") throw new Error(`Couldn't create the account: ${error.message}`);
    throw new Error(EXISTS);
  }
  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: { data: details, emailRedirectTo: returnTo(next) },
  });
  if (error) {
    if (tooMany(error)) throw new Error(TOO_MANY);
    if (error.code === "weak_password") throw new Error(`Choose a stronger password. ${error.message}`);
    if (error.code === "user_already_exists" || error.code === "email_exists") throw new Error(EXISTS);
    throw new Error(`Couldn't create the account: ${error.message}`);
  }
  // Supabase answers an existing address with a user that has no identities, and sends nothing.
  if (data.user && data.user.identities?.length === 0) throw new Error(EXISTS);
  return data.session ? "signed-in" : "confirm";
}
const EXISTS =
  "This email already has an account. Log in with your password, or use a guest login and then add a password from your account page.";

/** Turns a guest into a full account, or changes a full account's name, password or details. */
export async function saveAccountDetails(name: string, password: string, profile: Profile, before: Profile) {
  const { error } = await supabase().auth.updateUser({
    data: { display_name: name.trim(), ...profileMetadata(profile, before) },
    ...(password ? { password } : {}),
  });
  if (!error) return;
  if (error.code === "same_password") throw new Error("That's already your password. Choose a different one, or leave it blank.");
  if (error.code === "weak_password") throw new Error(`Choose a stronger password. ${error.message}`);
  if (error.code === "reauthentication_needed") throw new Error("For your security, sign in again with an email link, then set your password.");
  throw new Error(`Couldn't save: ${error.message}`);
}

/** Supabase's minimum is set in the dashboard. Keep the two the same. */
export const MIN_PASSWORD = 8;

export const signOut = (everywhere = false) => supabase().auth.signOut({ scope: everywhere ? "global" : "local" });

export class SignInNeeded extends Error {}

/** Commenting and reacting need an identity. Visitors get an anonymous one if the project allows it. */
export async function ensureSomeone() {
  const { data } = await supabase().auth.getSession();
  if (data.session) return;
  const { error } = await supabase().auth.signInAnonymously();
  if (error) {
    if (error.code === "anonymous_provider_disabled") throw new SignInNeeded("Sign in to join the debate.");
    throw new Error(`Couldn't start an anonymous session: ${error.message}`);
  }
}

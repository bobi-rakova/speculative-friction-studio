"use client";

import { useSyncExternalStore } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * The publishable key is meant to be public: what it can do is limited by the access rules in
 * supabase/migrations. Never put a secret or service_role key in this project.
 * The env variables let a test database stand in for the real one.
 */
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://dpizpolcoypyvlgjuefc.supabase.co";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_KEY || "sb_publishable_WuSTZ6LxpziYfzMLRtTMwg_Gvcxm5T7";
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

let client: SupabaseClient | null = null;
/** Created on first use in the browser, so static rendering never touches the network. */
export function supabase(): SupabaseClient {
  return (client ??= createClient(URL, KEY));
}

// ---------- Who is here ----------

export interface Auth {
  /** False until we know whether someone is signed in. */
  ready: boolean;
  userId: string | null;
  email: string | null;
  /** Signed in with an email. Guests can comment but not create. */
  member: boolean;
}

const UNKNOWN: Auth = { ready: false, userId: null, email: null, member: false };
let auth = UNKNOWN;
let started = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!started) {
    started = true;
    supabase().auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      const next: Auth = { ready: true, userId: u?.id ?? null, email: u?.email ?? null, member: !!u && !u.is_anonymous };
      // Token refreshes fire this too: only re-render when the person changed.
      if (auth.ready && next.userId === auth.userId && next.email === auth.email && next.member === auth.member) return;
      auth = next;
      listeners.forEach((l) => l());
    });
  }
  return () => void listeners.delete(listener);
}

export function useAuth(): Auth {
  return useSyncExternalStore(subscribe, () => auth, () => UNKNOWN);
}

/** Only paths inside this site, so a crafted link can't send someone elsewhere after signing in. */
export const safeNext = (next: string | null) => (next && /^\/(?![/\\])/.test(next) ? next : "/studio/");

export async function sendSignInLink(email: string, next: string) {
  const { error } = await supabase().auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${window.location.origin}${BASE}/signin/?next=${encodeURIComponent(next)}` },
  });
  if (error) {
    throw new Error(
      error.status === 429
        ? "Too many sign-in emails were sent recently. Wait a while, then try again."
        : `The email couldn't be sent: ${error.message}`,
    );
  }
}

export const signOut = () => supabase().auth.signOut({ scope: "local" });

export class SignInNeeded extends Error {}

/** Commenting and reacting need an identity. Visitors get a guest one if the project allows guests. */
export async function ensureSomeone() {
  const { data } = await supabase().auth.getSession();
  if (data.session) return;
  const { error } = await supabase().auth.signInAnonymously();
  if (error) {
    if (error.code === "anonymous_provider_disabled") throw new SignInNeeded("Sign in to join the debate.");
    throw new Error(`Couldn't start a guest session: ${error.message}`);
  }
}

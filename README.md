# Speculative Friction Studio

A studio where people build and debate design fiction artifacts, building on
[Speculative Friction](https://speculativefriction.org). Planned home: **speculativefriction.tech** (not registered yet).

## What's in the MVP

**Solo studio.** One creator works through seven steps: set the goal, ground it in something real, worldbuild, make the
artifact, choose how others engage, an optional second read, and publish. There are three starter templates
(terms or license, product label, incident report) and a "preview as a participant" view.

**Public library** (`/library/`). Artifacts anyone can read, annotate, contest and fork. It opens with Bobbi's two
existing design fictions, each with a "How it was built" timeline:

- **Terms-we-Serve-with**, by Bogdana Rakova, Renee Shelby and Megan Ma
- **AI agent social license**, by Bogdana Rakova

These two live in `src/content/design-fictions.ts` and ship with the site, so they always appear. They can't be
edited or deleted from the studio. Below them, creators' artifacts published with "Public library" access are listed.

**Participant page** (`/a/?id=…`). Visitors land on the goal and the real thing it's about, step into the fiction,
then react to, annotate, contest or fork any passage. Contested passages are visible to everyone.

**Forks stay linked to the original creator's goal.** A fork copies the artifact, keeps the original's goal locked
(enforced in the database, not just hidden in the UI), and links back. Published forks are listed on the original's page.

**No moderation yet.** Annotations publish immediately. Creators can't remove other people's
comments. Until there are moderation tools, remove abusive ones in the Supabase dashboard (Table Editor, `comments`).

## Before it goes live

1. **Check the two histories.** speculativefriction.org/designfictions couldn't be read when these were written.
   Each entry marked `needsReview: true` in `src/content/design-fictions.ts` needs checking against that page: fill in
   dates, fix any wording, then remove the flag. While any flag remains, the page says "This history is being confirmed".
   The five Terms-we-Serve-with passages and the TwSw paper link also need a check.
2. **Email sending.** Supabase's built-in email is for testing only and sends a few messages an hour. Connect an email
   provider in the Supabase dashboard, or most creators won't receive their sign-in link.
3. **Register speculativefriction.tech** and point it at the host (see below).
4. **Moderation**, before or soon after the library takes public contributions from strangers.

## Accounts and storage

Artifacts, comments, reactions and forks are stored in [Supabase](https://supabase.com). Creators sign in with an email
link. Visitors can comment as guests if "Allow anonymous sign-ins" is on in Supabase; otherwise they're asked to sign in.

- `supabase/migrations/` creates the tables and the access rules. The rules are what protect people's work: the key in
  `src/lib/supabase.ts` is public by design. Never add a secret or `service_role` key to this repo.
- `supabase/featured.sql` adds the two featured artifacts so people can comment on and fork them. After changing
  `src/content/design-fictions.ts`, run `npm run featured-sql` and run the new file in the SQL Editor. Keep the ids of
  passages you only reword, or their comments will no longer show.
- Under Authentication, URL Configuration, list every address the site runs at (for example
  `http://localhost:3000/**`), or sign-in links won't return to it.
- To use another project, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_KEY`.

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build (a static site in `out/`):

```bash
npm run build
python3 -m http.server -d out 3000
```

## Deploy

**GitHub Pages:** `.github/workflows/deploy.yml` builds and publishes on every push to `main`.

1. In the repo, go to Settings → Pages → Source and choose "GitHub Actions".
2. Until the domain exists, the site is served at `https://<user>.github.io/<repo>/`. The workflow sets the sub-path
   automatically.
3. Once speculativefriction.tech is registered:
   - add it under Settings → Pages → Custom domain;
   - point its DNS at GitHub Pages;
   - set the repository variable `CUSTOM_DOMAIN=true`.

Vercel or Netlify also work with no configuration: build with `npm run build` and publish `out/`.

## How it's built

- Next.js (App Router), React, TypeScript, Tailwind CSS v4, exported as static files.
- Pages use query parameters (`/a/?id=…`) rather than dynamic routes, so the site stays static.
- `NEXT_PUBLIC_BASE_PATH` serves the build from a sub-path.

```
src/
  app/
    page.tsx              Landing
    library/              Public library (featured artifacts and community artifacts)
    method/               The method and its sources
    templates/            Template gallery
    signin/               Where sign-in links land
    studio/               Dashboard, /new, /fork, /edit (seven-step creator flow)
    a/                    Participant page
  content/
    design-fictions.ts    Terms-we-Serve-with and the AI agent social license, with their histories
  components/             Artifact renderer, page chrome, shared UI
  lib/
    types.ts              Domain model
    supabase.ts           Connection, sign-in, guests
    store.ts              Everything that loads or saves
    readiness.ts          Per-step completeness and publish gating
    templates.ts, seed.ts Starter templates; an editable example (a fictional product)
    site.ts               Name, domain, navigation
```

## Not in this version

**Debate summary.** An AI-drafted, team-edited summary of the annotations was built, then removed for now. The last
commit that includes it is `9ecb3f5` (`src/app/a/summary/`, `src/lib/summary.ts`, `src/lib/summary-draft.ts`).

Group rooms and facilitator tools, expert invites, voting, and classroom access. The data model leaves room for
them (`AccessMode`, `GoalType`). New creators can pick only the "educate" goal type for now. The featured artifacts
use "co-design" and "debate", and forks inherit those.

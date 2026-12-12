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
(enforced in `store.ts`, not just hidden in the UI), and links back. Published forks are listed on the original's page.

**Debate summary** (`/a/summary/?id=…`). The AI drafts it from the annotations, with each point linked to
the comments behind it, and the team edits it before using it:

1. Claude (`claude-opus-5-5`, structured output) drafts an overview and points in five groups: what people want
   changed, didn't understand, how it could fail them, what they want kept, and suggested next steps.
   Each point cites comment ids. Ids are checked against the real comments, and points with no valid citation are dropped.
2. The team rewrites, removes or adds points, and links or unlinks comments. Citations show as numbered chips that
   jump to the comment in the evidence list below.
3. Someone marks it reviewed. Any later edit sends it back to draft. The Markdown export says whether the summary
   was reviewed and lists the cited comments with the same numbers as the page.

If new comments arrive after a draft, the page says how many and offers a redraft. Without AI, "Start from an
outline" builds one cited point per passage and kind, for the team to write up. The code is in `src/lib/summary-draft.ts`.

**No moderation yet.** Annotations publish immediately. `addAnnotation` in `src/lib/store.ts` is where the
moderation layer will go.

## Before it goes live

1. **Check the two histories.** speculativefriction.org/designfictions couldn't be read when these were written.
   Each entry marked `needsReview: true` in `src/content/design-fictions.ts` needs checking against that page: fill in
   dates, fix any wording, then remove the flag. While any flag remains, the page says "This history is being confirmed".
   The five Terms-we-Serve-with passages and the TwSw paper link also need a check.
2. **Shared storage.** Everything is saved in the visitor's browser (`localStorage`). The two featured artifacts
   work for everyone, but:
   - annotations on them are visible only to the person who wrote them;
   - artifacts other people publish to the library appear only in their own browser.

   To make the library truly public, add a backend (accounts plus a database, for example Supabase) behind
   `src/lib/store.ts`. That's the only module that touches storage.
3. **Move the summary's Claude call to a server.** For now the team pastes its own Claude API key on the summary
   page. It's kept in their browser and sent only to Anthropic, which is fine for trying it out but not for a
   public launch. Put `draftWithClaude` in `src/lib/summary-draft.ts` behind a server route that holds the key.
   That fits naturally with the shared-storage backend.
4. **Register speculativefriction.tech** and point it at the host (see below).
5. **Moderation**, before or soon after the library takes public contributions from strangers.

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
    studio/               Dashboard, /new, /fork, /edit (seven-step creator flow)
    a/                    Participant page; a/summary/ is the debate summary
  content/
    design-fictions.ts    Terms-we-Serve-with and the AI agent social license, with their histories
  components/             Artifact renderer, page chrome, shared UI
  lib/
    types.ts              Domain model
    store.ts              Storage, forks, moderation hook. Swap for an API.
    readiness.ts          Per-step completeness and publish gating
    summary.ts            Summary building and Markdown export
    templates.ts, seed.ts Starter templates; the Nightlight example (a fictional product)
    site.ts               Name, domain, navigation
```

## Not in this version

Group rooms and facilitator tools, expert invites, voting, and classroom access. The data model leaves room for
them (`AccessMode`, `GoalType`). New creators can pick only the "educate" goal type for now. The featured artifacts
use "co-design" and "debate", and forks inherit those.

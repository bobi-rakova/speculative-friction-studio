# Friction Studio

A studio where people build and debate design fiction artifacts, building on
[Speculative Friction](https://speculativefriction.org). *Friction Studio* is a working name; change it in `src/lib/site.ts`.

The first version follows the **product team** path from the *Design fiction studio: user journeys* doc:

1. **Set the goal**: the "educate" goal type; one sentence on who should come away knowing what.
2. **Ground it**: one link to the real product page or help docs.
3. **Worldbuild**: one person, one moment 1–3 years out, friction points, and a hopeful-future prompt.
4. **Make the artifact**: three starter templates (terms or licence, product label, incident report), a "you are here" frame, a live participant preview.
5. **Choose how others engage**: annotate, contest, one-tap reactions, seed questions; private link.
6. **Team review**: legal or trust & safety sign-off. Editing earlier steps clears it.
7. **Publish**: a private link to share with users.

Participants land on the goal and the real thing first, step into the fiction, then react, annotate
(agree, question, "this would affect me") or contest any passage. Contested passages are visible to everyone.
The **team summary** groups contested clauses, misunderstood features, failure modes and endorsements.
Every item links back to its annotations and shows participant counts. It exports as Markdown.

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build (a fully static site in `out/`, deployable to GitHub Pages, Netlify, Vercel, or any file host):

```bash
npm run build
npx serve out      # or: python3 -m http.server -d out 3000
```

An example artifact ("Your companion's licence, 2031", for the fictional Nightlight app) is seeded on first load.
**Studio → Reset to example data** restores it.

## How it's built

- Next.js (App Router), React, TypeScript and Tailwind CSS v4, exported as static files.
- **Storage is browser-only for now** (`localStorage`). A published link only works in the browser that created it.
  All reads and writes go through `src/lib/store.ts`, so adding a backend means replacing that one module.
- Pages use query parameters (`/a/?id=…`) instead of dynamic routes, so the site stays statically exportable.

```
src/
  app/
    page.tsx              Landing
    method/               The method and its sources
    templates/            Template gallery
    studio/               Dashboard, /new, /edit (7-step creator flow)
    a/                    Participant page; a/summary/ is the team summary
  components/
    artifact-view.tsx     Renders an artifact in its template's style (shared by preview and participant page)
    chrome.tsx, ui.tsx    Header, footer, shared UI
  lib/
    types.ts              Domain model (Project, Passage, Annotation, Reaction…)
    templates.ts          Starter templates
    store.ts              Storage. Swap this for an API.
    readiness.ts          Per-step completeness and publish gating
    summary.ts            Summary building and Markdown export
    seed.ts               Example data
```

## Not in this version

These are deliberately left out of v1, per the journeys doc: group rooms and facilitator tools, expert invites,
forks, voting, the public commons, and the debate and co-design goal types. The data model already has room for them
(`GoalType`, `AccessMode`).

## Next steps

- A backend (accounts, shared storage, real share links). Supabase or a small Postgres API behind `store.ts`.
- Moderation for public pages.
- An optional AI-drafted summary narrative that cites the same traceable items.

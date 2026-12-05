# Examio — instructions for Claude

Examio is a Latvian exam-prep web app (CE / valsts eksāmeni). Live: https://examio-lv.lovable.app
Built with Lovable; this repo (`leobossman/examio-lv`) is two-way synced with the Lovable project.

The project's architecture rules live in AGENTS.md — follow them:

@AGENTS.md

## Working with the owner

- The owner writes in Latvian. Reply in Latvian, short and plain; explain technical terms in a few words.
- All UI text is Latvian with correct diacritics (ā, č, ē, ģ, ī, ķ, ļ, ņ, š, ū, ž). No English strings in the UI.

## Git and Lovable sync

- **Anything pushed to `main` appears in Lovable and the live app.** Keep `main` working.
- Do work on a feature branch (`feat/...`, `fix/...`). Push or merge to `main` only when the owner asks.
- Never force-push, rebase, amend or squash commits that are already pushed (it breaks Lovable's history).
- `git fetch` before starting work: the owner also edits in Lovable, so `origin/main` moves.
- Database schema changes go through Lovable, not new files in `supabase/migrations/` (see AGENTS.md).

## Commands

Bun is the package manager (`bun.lock`, `bunfig.toml`). Do not commit a `package-lock.json`.

| Task | Command |
|---|---|
| Install deps | `bun install` |
| Dev server | `bun run dev` |
| Tests (Vitest) | `bun run test` |
| Lint (ESLint + Prettier) | `bun run lint` |
| Type check | `bunx tsc --noEmit` |
| Production build | `bun run build` |

Before saying a change is done: type check, run tests, and lint the files you touched.

## Stack and layout

- TanStack Start (React 19, SSR) + TanStack Router (file routes in `src/routes/`, `routeTree.gen.ts` is generated — don't edit).
- Tailwind CSS v4; design tokens and shared utilities in `src/styles.css`; shadcn/ui in `src/components/ui/`.
- Supabase (project ref `sddcwvvkezpfjlakzqdb`) for auth + data; server logic in `src/lib/*.functions.ts`.
- Every signed-in page wraps itself in `AppShell` (`src/components/AppShell.tsx`), which owns the sidebar, phone tab bar and "Vairāk" sheet.
- Route slugs: `/` Sākums, `/macibas` Mācības (+ Kartītes via search params), `/mans-plans`, `/isie`, `/simulators`, `/dueli`, `/cinas` Klases cīņa, `/liga`, `/draugi`, `/personiba`, `/profils`, `/vecakiem`, `/cenas`.

## Checking UI changes

- Signed-in pages need a real Supabase session. Claude cannot sign in itself: ask the owner to sign in once in the browser pane on the local dev server, then reuse that session.
- Without a session, check presentational components with sample data (AGENTS.md lists which ones are presentational).

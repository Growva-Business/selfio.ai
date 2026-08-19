---
name: Unified Project Setup
overview: Rename legacy `src/` to `legacy-src/`, clone 6 template repos into `temp-repos/`, add missing dependencies to root `package.json`, and scaffold the full root-level TypeScript directory tree with placeholder components and API routes—without overwriting protected root config files.
todos:
  - id: rename-src
    content: Rename src/ to legacy-src/ and update jsconfig/tsconfig paths
    status: completed
  - id: clone-repos
    content: Create temp-repos/ and clone all 6 template repositories
    status: completed
  - id: update-deps
    content: Add missing npm dependencies and run npm install
    status: completed
  - id: scaffold-files
    content: Create root app/, components/, lib/, public/, middleware.ts placeholders
    status: completed
  - id: verify
    content: Verify directory tree and protected configs untouched
    status: completed
isProject: false
---

# Unified Selfio.ai Project Setup

## Strategy: Option B (confirmed)

Rename [`src/`](src/) → `legacy-src/` so root [`app/`](app/) becomes the active Next.js App Router directory. Preserve all royal-portrait boilerplate in `legacy-src/` for reference during Task 1+.

## Protected files (do not overwrite)

- [`package.json`](package.json) — merge deps only
- [`next.config.mjs`](next.config.mjs) — keep (target lists `.js` but `.mjs` exists)
- [`postcss.config.mjs`](postcss.config.mjs) — keep
- [`.gitignore`](.gitignore), [`.env.local`](.env.local) — keep
- [`prisma/schema.prisma`](prisma/schema.prisma) — keep

## Step 1: Rename legacy source

```powershell
Rename-Item src legacy-src
```

Update [`jsconfig.json`](jsconfig.json) alias: `"@/*": ["./*"]` (not protected).

Create [`tsconfig.json`](tsconfig.json) for TypeScript placeholders with `"@/*": ["./*"]`.

Add `typescript`, `@types/react`, `@types/node` as devDependencies (required for `.tsx`/`.ts` files).

## Step 2: Clone template repos

Create `temp-repos/` and clone (skip if folder already exists):

- `temp-repos/magicself-ai`
- `temp-repos/ai-wedding-photo`
- `temp-repos/ai-kid-to-adult-prediction`
- `temp-repos/ai-travel-studio`
- `temp-repos/ai-fitness-body-simulator`
- `temp-repos/ai-group-photo`

## Step 3: Update dependencies

Add to [`package.json`](package.json) only if missing:

| Package | Status |
|---------|--------|
| `@prisma/client` | already present |
| `prisma` | already present (devDeps) |
| `@upstash/ratelimit` | **add** |
| `@fingerprintjs/fingerprintjs` | **add** |
| `disposable-email-domains` | **add** |

Run `npm install` after edits.

## Step 4: Scaffold missing files

### Root docs
- `.clinerules`, `TASKS.md` — minimal project guidance stubs
- `tailwind.config.js` — minimal stub (Tailwind v4 also uses [`postcss.config.mjs`](postcss.config.mjs); stub satisfies target tree)

### Public assets
- `public/favicon.ico`, `public/logo.svg`, `public/watermarks/preview-overlay.svg` — minimal SVG/placeholder assets

### `prisma/dev.db`
- Skip binary creation (schema uses PostgreSQL). Add `prisma/.gitkeep` or note in TASKS.md if needed.

### App routes (TypeScript placeholders)
- Root: `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `app/favicon.ico`
- Auth: `app/(auth)/login/page.tsx`
- Dashboard layout + 9 feature pages under `app/(dashboard)/`
- 12 API route handlers under `app/api/`

### Shared code
- `components/` — 9 component placeholders (`checkout/`, `gallery/`, `modals/`, `ui/`)
- `lib/` — `fal.ts`, `fingerprint.ts`, `prisma.ts`, `ratelimit.ts`, `supabase.ts`
- `middleware.ts` — pass-through stub with matcher config

### Placeholder patterns

**Pages** — export default function with title heading.

**API routes** — export `GET`/`POST` returning `NextResponse.json({ status: "placeholder" })`.

**Lib modules** — export stub functions/constants.

## Step 5: Verify

- Confirm `legacy-src/` exists, root `app/` exists
- Confirm all 6 clones in `temp-repos/`
- Confirm protected configs unchanged
- Run `npm install` and quick lint/typecheck if available

```mermaid
flowchart TD
  subgraph before [Before]
    srcApp["src/app/ (JS, active)"]
  end
  subgraph after [After]
    legacy["legacy-src/ (archived)"]
    rootApp["app/ (TS, active)"]
    tempRepos["temp-repos/ (6 clones)"]
  end
  srcApp -->|"Rename"| legacy
  rootApp -->|"Scaffold placeholders"| Task1["Task 1 ready"]
  tempRepos --> Task1
```

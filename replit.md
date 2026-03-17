# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── bead-timeline/      # Vertical Bead Timeline React app (main app at /)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Artifacts

### `artifacts/bead-timeline` (Vertical Bead Timeline)

Frontend-only React + Vite app. No backend required.

- **Preview path**: `/` (root)
- **Stack**: React, Vite, Tailwind CSS, Framer Motion, lucide-react, date-fns
- **Data**: Static JSON embedded in `src/data/timeline-data.ts`
- **Key components**:
  - `src/lib/parseTimeline.ts` — parses raw JSON into timeline days, fills gaps with date-fns
  - `src/components/Timeline.tsx` — main scrollable timeline with sticky month headers
  - `src/components/Bead.tsx` — individual day node (active = colorful + clickable, empty = small grey dot)
  - `src/components/SubBead.tsx` — file branches that grow left (other files) and right (sys_email)
  - `src/components/FilePreview.tsx` — right-side panel for file content preview
  - `src/pages/home.tsx` — root page
- **Features**:
  - Vertical centerline with beads for each calendar day
  - Active beads expandable — branches animate left (other files) and right (email files)
  - Sticky month headers while scrolling (supports 2025 and 2026 data)
  - Side panel for .md, .txt, .eml, .pptx preview with mock content
  - Dark futuristic theme (deep navy + cyan/indigo accents)
  - Auto-scrolls to most recent active day on load

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/`.

- `pnpm --filter @workspace/api-server run dev` — run the dev server

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL.

### `lib/api-spec` (`@workspace/api-spec`)

OpenAPI spec + Orval codegen.
Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `scripts` (`@workspace/scripts`)

Utility scripts package.

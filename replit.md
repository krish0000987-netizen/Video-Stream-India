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
│   └── api-server/         # Express API server
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts, run via `pnpm --filter @workspace/scripts run <script>`
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`
- Routes: `src/routes/index.ts` mounts sub-routers; `src/routes/health.ts` exposes `GET /health` (full path: `/api/health`)
- Depends on: `@workspace/db`, `@workspace/api-zod`
- `pnpm --filter @workspace/api-server run dev` — run the dev server
- `pnpm --filter @workspace/api-server run build` — production esbuild bundle (`dist/index.cjs`)
- Build bundles an allowlist of deps (express, cors, pg, drizzle-orm, zod, etc.) and externalizes the rest

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports a Drizzle client instance and schema models.

- `src/index.ts` — creates a `Pool` + Drizzle instance, exports schema
- `src/schema/index.ts` — barrel re-export of all models
- `src/schema/<modelname>.ts` — table definitions with `drizzle-zod` insert schemas (no models definitions exist right now)
- `drizzle.config.ts` — Drizzle Kit config (requires `DATABASE_URL`, automatically provided by Replit)
- Exports: `.` (pool, db, schema), `./schema` (schema only)

Production migrations are handled by Replit when publishing. In development, we just use `pnpm --filter @workspace/db run push`, and we fallback to `pnpm --filter @workspace/db run push-force`.

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`). Running codegen produces output into two sibling packages:

1. `lib/api-client-react/src/generated/` — React Query hooks + fetch client
2. `lib/api-zod/src/generated/` — Zod schemas

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec (e.g. `HealthCheckResponse`). Used by `api-server` for response validation.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec (e.g. `useHealthCheck`, `healthCheck`).

### `scripts` (`@workspace/scripts`)

Utility scripts package. Each script is a `.ts` file in `src/` with a corresponding npm script in `package.json`. Run scripts via `pnpm --filter @workspace/scripts run <script>`. Scripts can import any workspace package (e.g., `@workspace/db`) by adding it as a dependency in `scripts/package.json`.

### `artifacts/india-video-player` (`@workspace/india-video-player`)

React Native + Expo mobile app — YouTube-style Indian video streaming platform.

- **Theme**: Dark mode (`#07090F` background), Indian tricolor accents (saffron `#FF9933`, white, green `#138808`)
- **Font**: Baloo 2 (Google Fonts) with 4-second timeout fallback
- **State**: Zustand stores with AsyncStorage persistence
- **Data**: Mock/sample data (Firebase-ready architecture)

**Screens (20+):**
- Auth: Login, Register
- Main tabs: Home (featured+trending+quick actions), Shorts (vertical scroll), Upload (3-step flow with store save), Library (history/saved/downloads), Profile
- Stack: Video Player (real expo-av Video playback with progress tracking), Search, Notifications, Edit Profile
- Channel page (`channel/[id]`): Works for both sample channels and user's own channel (`currentUser` ID). Shows banner, avatar, videos/shorts/about tabs. Own channel shows "Manage Channel" + "Upload" buttons instead of Subscribe.
- Your Videos/Studio (`your-videos`): Creator dashboard with stats, video/shorts/analytics tabs, delete functionality
- Additional: Trending, Subscriptions, Settings, Watch Later, Live Streams, Report/Feedback, History

**Video Player**: Uses `expo-av` `<Video>` component with `ResizeMode.CONTAIN`, `shouldPlay`, real progress tracking via `onPlaybackStatusUpdate`, play/pause overlay, error fallback UI. Searches `[...videos, ...shorts, ...userVideos]` with dedup Map to find video by ID.

**Upload Flow**: Videos saved via `addVideo()` in Zustand store, persisted to AsyncStorage, appear immediately on home feed. Uses actual selected video file URI as playback source. Thumbnails auto-generated via `expo-video-thumbnails` from the video, or user can upload a custom thumbnail image. Falls back to picsum placeholder if generation fails. Auto-navigates to home tab after publishing. Supports Video/Short toggle, public/private visibility, demo video option (Big Buck Bunny).

**Channel System**: Users can view their own channel via Profile > "Your Channel" (routes to `/channel/currentUser`). Shows all uploaded videos, manage/upload buttons, about section. Profile also has "Your Studio" link to the analytics dashboard.

**Store Features**: `addVideo`, `deleteUserVideo`, `toggleWatchLater`, `clearHistory`, `createPlaylist`, `addToPlaylist`, `removeFromPlaylist`, `getTrendingVideos`, `getSubscriptionVideos`, `getLiveVideos`, `getVideoById` (searches videos+shorts+userVideos), `getVideosByChannel` (includes userVideos), `userVideos`, `watchLaterVideos`, `playlists`

**Data Persistence**: User-uploaded videos are persisted to AsyncStorage and restored on app load. Videos are merged into the main `videos`/`shorts` arrays on startup so they appear in feed, search, trending, etc. Likes/views/dislikes are tracked across both sample and user video arrays.

**Key packages:** zustand, expo-av, expo-video-thumbnails, dayjs, react-native-toast-message, @expo-google-fonts/baloo-2, expo-haptics, expo-image-picker, expo-image

**Structure:**
```
app/
  (auth)/          Login, Register screens
  (main)/          5-tab layout (home, shorts, upload, library, profile)
  player/[id]      Video player with comments
  channel/[id]     Channel page
  search, notifications, edit-profile
  trending         Trending videos ranked by views
  subscriptions    Videos from subscribed channels
  settings         App settings (playback, notifications, privacy, appearance)
  watch-later      Watch later + playlists + liked videos
  your-videos      Creator studio/dashboard with analytics
  live             Live streams browser
  report           Report/feedback modal
  history          Watch history with search and clear
components/
  ui/              Avatar, Badge, CategoryPills, LoadingSpinner
  layout/          Header (with live icon), TricolorBar
  video/           VideoCard (featured/list/mini variants)
constants/         colors, typography, spacing, data (mock)
store/             useAuthStore, useVideoStore (Zustand with expanded methods)
utils/             formatTime, formatViews
```

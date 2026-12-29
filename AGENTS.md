<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

---

# GoodTogether Client — Repository Overview & Agent Guide

**GoodTogether** (*"Together We Care, Together We Change"*) is a community-driven social development and volunteer events platform focused on organizing, discovering, joining, and managing local service drives across Bangladesh (donations, cleanups, tree plantations, food drives, education, and healthcare).

---

## 1. Tech Stack & Configuration

| Area | Technology / Setting |
| --- | --- |
| **Framework** | Next.js `16.5.3` (App Router, Turbopack, `cacheComponents: true`, `partialPrefetching: true`, `reactCompiler: true`) |
| **UI & Language** | React `19.3.1`, TypeScript `5` (`strict: true`, path alias `@/*` -> `./src/*`) |
| **Styling & Components** | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), `shadcn/ui` (`base-nova` built on `@base-ui/react`), `lucide-react`, `next-themes`, `tw-animate-css` |
| **Forms, Dates & Validation** | `zod` v4 (`^4.6.7`), `date-fns` v4 (`^4.4.0`), `react-day-picker` v10 (`^10.0.3`) |
| **Typography** | `Plus Jakarta Sans` (`--font-heading`), `Geist` (`--font-sans`), `Geist Mono` (`--font-mono`) via `next/font/google` |
| **Database / Auth Status** | **Better Auth** (`better-auth`) + **MongoDB** (`mongodb` v7 via `mongodbAdapter`) mounted at `/api/auth/[...all]` (Email/Password + optional Google OAuth + `jwt()` RS256/JWKS + `nextCookies()`); **Events & Joins** are 100% MongoDB-backed via `NEXT_PUBLIC_API_URL` (`https://goodtogether-server.vercel.app` — public reads + JWT-protected `POST/PATCH/DELETE /events`, `POST/DELETE /events/:id/join`, `GET /joined-events`) with zero dummy seed data and zero `localStorage` event/join fallbacks |

### Common Commands
- `npm run dev` — Start local Next.js development server (Turbopack)
- `npm run build` — Production build (runs TypeScript check + Next.js 16 Cache Components / Partial Prerendering validation)
- `npm run start` — Serve production build
- `npm run lint` — Run ESLint (`eslint-config-next/core-web-vitals` + `typescript`)
- `npx tsc --noEmit` — Type-check without emitting files

---

## 2. Folder Structure

```text
goodtogether-client/
├── AGENTS.md                         # Next.js agent rules + repository guide
├── components.json                   # shadcn/ui config (base-nova, lucide icons, @/ aliases)
├── eslint.config.mjs                 # ESLint 10 flat config (next core-web-vitals + typescript)
├── next.config.ts                    # cacheComponents, partialPrefetching, reactCompiler, Tailwind Turbopack loader
├── package.json                      # Dependencies & scripts
├── tsconfig.json                     # Strict TypeScript config (@/* -> ./src/*)
├── public/                           # Static media organized by category (resolved via src/lib/files)
│   ├── audio/
│   ├── pdf/
│   ├── video/thumbnails/
│   └── images/
│       ├── avatars/
│       ├── banners/                  # hero-community.jpg, login-community.jpg, register-community.jpg
│       ├── events/                   # 6 bespoke local upcoming drive photos (Mirpur, Mohammadpur, Dhanmondi, Uttara, Old Dhaka, Sylhet)
│       ├── gallery/                  # 6 unique completed drive photos for PastEventsGallery
│       ├── icons/                    # favicon.ico
│       └── logo/                     # GetTogather Logo.png
└── src/
    ├── app/                          # Next.js App Router
    │   ├── globals.css               # Tailwind v4 theme tokens & OKLCH light/dark palettes
    │   ├── layout.tsx                # RootLayout: Google Fonts, metadataBase, AppProviders
    │   ├── not-found.tsx             # Branded Server Component 404 recovery page
    │   ├── api/auth/[...all]/
    │   │   └── route.ts              # Better Auth catch-all Route Handler (toNextJsHandler + /token + /jwks)
    │   ├── (auth)/                   # Route group: standalone auth shell (no site header/footer)
    │   │   ├── layout.tsx
    │   │   ├── login/page.tsx        # /login
    │   │   └── register/page.tsx     # /register
    │   └── (main)/                   # Route group: SiteHeader + main + SiteFooter
    │       ├── error.tsx             # Route error boundary with Next.js 16 retry()
    │       ├── layout.tsx
    │       ├── page.tsx              # / (Home)
    │       ├── upcoming-events/
    │       │   └── page.tsx          # /upcoming-events
    │       ├── events/[id]/
    │       │   └── page.tsx          # /events/[slug] (Partial Prerendered SEO dynamic route + generateMetadata)
    │       ├── create-event/
    │       │   └── page.tsx          # /create-event (Protected)
    │       ├── joined-events/
    │       │   └── page.tsx          # /joined-events (Protected)
    │       ├── manage-events/
    │       │   └── page.tsx          # /manage-events (Protected)
    │       └── profile/
    │           └── page.tsx          # /profile (Protected)
    ├── components/
    │   ├── auth/                     # Auth layout, forms, showcases, skeletons & route guard
    │   │   ├── auth-page-shell.tsx   # Standalone branded auth wrapper (logo, home link, theme toggle)
    │   │   ├── google-icon.tsx
    │   │   ├── login-form.tsx        # Email/password + Google OAuth login (Better Auth), callbackUrl redirect
    │   │   ├── login-showcase.tsx
    │   │   ├── login-skeleton.tsx
    │   │   ├── protected-route.tsx   # Hydration-safe client auth guard -> /login?callbackUrl=...
    │   │   ├── register-form.tsx     # Name/email/photoURL (live avatar preview)/password rules + Google
    │   │   ├── register-showcase.tsx
    │   │   └── register-skeleton.tsx
    │   ├── events/                   # Event discovery, details, joining, creation & management
    │   │   ├── create-event-skeleton.tsx
    │   │   ├── create-event-view.tsx # Protected 2-column Organizer Studio (EventForm + LiveEventPreview)
    │   │   ├── delete-event-dialog.tsx # AlertDialog confirmation calling DELETE /events/:id with creator ownership check
    │   │   ├── edit-event-dialog.tsx # Modal reusing EventForm in edit mode (PATCH /events/:id)
    │   │   ├── event-card.tsx        # 16:9 card with tear-off date tile, turnout & Joined badge
    │   │   ├── event-details-skeleton.tsx
    │   │   ├── event-details-view.tsx # Full detail view, creator Edit/Delete dialogs, role picker, auth-aware Join/Leave, related drives
    │   │   ├── event-form.tsx        # Reusable 3-step Zod-validated form (future-only date picker, presets)
    │   │   ├── joined-event-card.tsx # Joined drive card with role receipt, View Event & Leave actions
    │   │   ├── joined-events-skeleton.tsx
    │   │   ├── joined-events-view.tsx # Protected volunteer schedule (stats, search, status/sort filters)
    │   │   ├── leave-event-dialog.tsx # AlertDialog confirmation to cancel participation
    │   │   ├── live-event-preview.tsx # Sticky live EventCard preview + publish readiness meter
    │   │   ├── manage-event-card.tsx # Organizer card with View, Edit, Delete actions
    │   │   ├── manage-events-skeleton.tsx
    │   │   ├── manage-events-view.tsx # Protected organizer dashboard (stats, search, All/Upcoming/Past)
    │   │   ├── upcoming-events-skeleton.tsx
    │   │   └── upcoming-events-view.tsx # Public directory (search, calendar/timeframe filter, sort, category chips)
    │   ├── home/                     # Landing page modules
    │   │   ├── hero-achievements.tsx # 4-card community impact metrics strip
    │   │   ├── hero-search-bar.tsx   # Overlapping quick-finder bar routing to /upcoming-events or /create-event
    │   │   ├── hero-section.tsx      # Full-width hero banner, dual CTAs, floating action card
    │   │   ├── past-events-gallery.tsx # Hybrid photo mosaic & lightbox: live expired events + 6 static gallery photos (#gallery)
    │   │   ├── platform-features.tsx # Split-tone asymmetric bento Platform Features section (#features)
    │   │   └── recent-upcoming-events.tsx # Live 6-event 3-column grid backed by GET /events?upcoming=true&limit=6 with cause filters
    │   ├── layout/                   # Global site chrome
    │   │   ├── back-to-top-button.tsx # Smooth scroll-to-top pill button for SiteFooter
    │   │   ├── brand-logo.tsx        # Logo + GoodTogether wordmark (default & inverted variants)
    │   │   ├── footer-newsletter.tsx # Overlapping interactive weekly dispatch newsletter card (#newsletter)
    │   │   ├── header.tsx            # Sticky nav (Suspense-isolated active links), user menu, mobile Sheet
    │   │   ├── site-footer.tsx       # Deep forest-teal editorial footer with CTA ribbon, cause pills, HQ card & watermark
    │   │   ├── site-header.tsx       # TopHeader + Header wrapper
    │   │   ├── social-icons.tsx
    │   │   ├── theme-toggle.tsx      # Light/dark switcher (next-themes)
    │   │   └── top-header.tsx        # Trust metrics & contact phone strip
    │   ├── profile/                  # Member profile studio & skeleton
    │   │   ├── profile-skeleton.tsx
    │   │   └── profile-view.tsx      # Protected profile editor, live identity card, completeness & activity
    │   ├── providers/                # Global client context providers
    │   │   ├── app-providers.tsx     # ThemeProvider -> AuthProvider -> TooltipProvider -> Toaster
    │   │   └── auth-provider.tsx     # Better Auth React session context (authClient.useSession + signOut)
    │   └── ui/                       # shadcn/ui primitives (@base-ui/react + Tailwind)
    ├── config/                       # Static domain constants & navigation metadata
    │   ├── events.ts                 # EVENT_TYPES, EVENT_LOCATIONS, timeframes, thumbnail presets, join roles & highlights
    │   └── navigation.ts             # MAIN_NAV_ITEMS, USER_DROPDOWN_ITEMS, footer links & contact info
    ├── hooks/                        # Custom React hooks
    │   ├── use-event-details.ts      # useEventDetails() & useJoinedEventIds() reactive store hooks
    │   ├── use-highlighted-code.ts   # Shiki code highlight helper
    │   ├── use-joined-events.ts      # Reactive user-scoped joined events hook (date-sorted)
    │   ├── use-mobile.ts             # Responsive breakpoint hook (shadcn boilerplate)
    │   ├── use-my-events.ts          # Reactive creator-scoped events hook
    │   ├── use-past-events.ts        # Reactive date-expired past events hook (most recent first)
    │   ├── use-recent-upcoming-events.ts # Direct GET /events?upcoming=true&limit=6 MongoDB-limited home hook
    │   └── use-upcoming-events.ts    # Reactive future-dated upcoming events hook
    ├── lib/                          # Utilities, services & schemas
    │   ├── auth.ts                   # Better Auth server config (MongoDB adapter, Email/Password, Google OAuth, jwt() RS256, additionalFields, nextCookies)
    │   ├── auth-client.ts            # Better Auth React client (createAuthClient + jwtClient + inferAdditionalFields)
    │   ├── auth-toast.ts             # One-time sessionStorage flag for post-Google-OAuth welcome toast
    │   ├── auth-token.ts             # In-memory RS256 JWT cache & authorizedApiFetch (Bearer + 401 refresh retry)
    │   ├── highlighter.tsx           # Shiki highlighter setup
    │   ├── utils.ts                  # cn() class merging helper
    │   ├── db/
    │   │   └── mongodb.ts            # HMR-safe MongoClient/Db singleton & MONGODB_URI readiness guard
    │   ├── events/
    │   │   └── slug.ts               # Title-only SEO slug generator (-2 duplicate suffix) & legacy ObjectId/slug parser
    │   ├── files/                    # Public asset URL builder & upload validation (image/pdf/audio/video)
    │   │   ├── constants.ts
    │   │   ├── index.ts
    │   │   ├── types.ts
    │   │   └── utils.ts
    │   ├── services/
    │   │   ├── events-api.ts         # Express backend HTTP client (Events CRUD + Join/Leave/Participants/Joined-Events) via NEXT_PUBLIC_API_URL
    │   │   └── events-store.ts       # Reactive MongoDB-backed in-memory cache for events, user joined items & event rosters
    │   └── validators/
    │       ├── auth.ts               # loginSchema, registerSchema, password checks, safe callbackUrl helpers
    │       └── event.ts              # eventFormSchema (future-date enforcement), image URL check
    └── types/                        # Shared TypeScript interfaces
        ├── auth.ts                   # AuthUser
        └── event.ts                  # CommunityEvent, EventFormValues, CreateEventInput, UpdateEventInput, JoinedEventRecord, JoinEventInput
```

---

## 3. Routes & Current Coverage

### Implemented Routes
| Route | Group | Access | Prerender Mode | Purpose |
| --- | --- | --- | --- | --- |
| `/` | `(main)` | Public | Static (`○`) | Home page with `HeroSection`, `HeroSearchBar`, `HeroAchievements`, `PlatformFeatures` (`#features`), `RecentUpcomingEvents`, and `PastEventsGallery` (`#gallery`) |
| `/upcoming-events` | `(main)` | Public | Static (`○`) | Searchable/filterable/sortable directory of future-dated events (`?q`, `?location`, `?type`, `?when`, `?date`) |
| `/events/[id]` | `(main)` | Public (Join requires login) | Partial Prerender (`◐`) | Full event details, organizer/volunteer roster, role-based Join/Leave workflow, and related upcoming drives |
| `/create-event` | `(main)` | Protected | Static (`○`) | 2-column Organizer Studio with 3-step validated `EventForm` + sticky `LiveEventPreview` |
| `/joined-events` | `(main)` | Protected | Static (`○`) | Volunteer schedule showing all events joined by the signed-in user (date-sorted, searchable, leave confirmation) |
| `/manage-events` | `(main)` | Protected | Static (`○`) | Organizer dashboard showing only the signed-in user's events with stats, `EditEventDialog`, and `DeleteEventDialog` |
| `/profile` | `(main)` | Protected | Static (`○`) | Member profile studio with live identity preview card, completeness meter, validated profile editor, and live activity snapshot |
| `/login` | `(auth)` | Public | Static (`○`) | Standalone split-card login (Better Auth email/password + Google OAuth) preserving `callbackUrl` |
| `/register` | `(auth)` | Public | Static (`○`) | Standalone split-card registration with live avatar preview and live password checklist |

### Linked / Planned Features Not Yet Implemented
- Persisting newsletter subscriptions from `src/components/layout/footer-newsletter.tsx` to a backend endpoint (currently client-validated with instant toast & confirmation state).

---

## 4. State, Persistence & Validation Architecture

- **Authentication (Better Auth + MongoDB + RS256 JWT)**
  - Server config lives in `src/lib/auth.ts` (mounted at `src/app/api/auth/[...all]/route.ts`) backed by `mongodbAdapter` (`src/lib/db/mongodb.ts`) with `emailAndPassword` (`minPasswordLength: 6`), optional Google OAuth (`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`), custom profile `additionalFields` (`location`, `phone`, `bio`, `preferredCauses`), `jwt()` (`RS256`, `15m`, exposing `/api/auth/token` and `/api/auth/jwks`), and `nextCookies()`.
  - Client session state lives in `src/lib/auth-client.ts` + `src/components/providers/auth-provider.tsx` (`authClient.useSession()` + post-OAuth welcome toast via `src/lib/auth-toast.ts`).
  - `src/lib/auth-token.ts` caches short-lived `RS256` JWTs strictly in memory and attaches `Authorization: Bearer <jwt>` via `authorizedApiFetch` on all protected Express calls (`POST/PATCH/DELETE /events`, `POST/DELETE /events/:id/join`, `GET /joined-events`) with automatic pre-expiry and 401 refresh-retry.
  - `ProtectedRoute` waits for client hydration and session resolution (`isPending === false`) before redirecting unauthenticated users to `/login?callbackUrl=<pathname>`.
- **Events API & Store (`src/lib/services/events-api.ts` + `events-store.ts`)**
  - `CreateEventView` publishes directly to `POST ${NEXT_PUBLIC_API_URL}/events` (default `https://goodtogether-server.vercel.app/events`), displays inline server field validation errors on `400`, and upserts the created MongoDB event into the store.
  - `EditEventDialog` (used in `/manage-events` and `/events/[id]`) updates directly via `PATCH ${NEXT_PUBLIC_API_URL}/events/:id` with creator-email ownership verification (`403`), inline server validation errors (`400`), missing-event resync (`404`), and reactive store sync preserving local join counts.
  - `DeleteEventDialog` (used in `/manage-events` and `/events/[id]`) deletes directly via `DELETE ${NEXT_PUBLIC_API_URL}/events/:id` with creator-email ownership verification (`403`), missing-event resync (`404`), and `removeSyncedEvent()` cleanup that purges orphaned local join records.
  - Reactive hooks (`useUpcomingEvents`, `useMyEvents`, `usePastEvents`, `useRecentUpcomingEvents`, `useJoinedEvents`, `useEventDetails`, `useJoinedEventIds`) fetch strictly from MongoDB (`GET /events`, `GET /events?upcoming=true&limit=6`, `GET /events/:id`, `GET /events/:id/participants`, `GET /joined-events?userEmail=...`) with zero dummy seed data, automatically scrubbing any legacy `goodtogether_events_v*` and `goodtogether_joined_events_v1` keys from `localStorage`.
  - `EventDetailsView` and `LeaveEventDialog` call `POST /events/:id/join` and `DELETE /events/:id/join`, storing both event and user data in MongoDB's `joined_events` collection (enforcing a unique `(eventId, userEmail)` index, blocking closed events, and syncing authoritative `participantsCount` via `recordSyncedJoin` / `removeSyncedJoin`).
- **Validation (`src/lib/validators/`)**
  - Uses **Zod v4** idioms (`.check(z.email(...))`, `.check(z.url(...))`).
  - `eventFormSchema` strictly enforces future-only dates (tomorrow or later via `getTomorrowStart()`).
  - `getSafeCallbackUrl()` prevents open redirects and auth redirect loops.

---

## 5. Design System & UI Conventions

- **Brand Palette (`src/app/globals.css`)**: OKLCH emerald/forest-teal system supporting light and dark modes via `.dark`:
  - `--brand-deep`: Deep forest-teal used for `TopHeader`, `SiteFooter`, page hero bands, primary dark CTAs (`View Event`, `Publish Community Event`, `Join Event`), and active filter pills.
  - `--primary`: Vibrant emerald used for highlights, badges, icons, focus rings, and secondary brand CTAs.
  - Page canvas: `#f4f9f6` in light mode (`dark:bg-background`), with `rounded-3xl` cards overlapping the hero band (`-mt-14 sm:-mt-16`).
- **Component Composition (`@base-ui/react`)**:
  - `shadcn/ui` in this repo uses `@base-ui/react` (`base-nova`), NOT Radix `asChild`.
  - To render a `Button`, `DropdownMenuItem`, `TooltipTrigger`, `PopoverTrigger`, or `SheetClose` as a `next/link`, use the `render={<Link href="..." />}` prop (and `nativeButton={false}` on `Button` when rendering a non-`<button>` element).
- **Toasts**: Import `{ toast } from "@/components/ui/toast"` and call `toast.add({ title, description, type: "success" | "info" | "error" | "warning" })`.
- **Images**:
  - Local static assets under `public/` should be referenced through `getFileUrl(category, fileName, subFolder)` from `@/lib/files`.
  - User-supplied or external Unsplash URLs use `<Image fill unoptimized onError={...} />` with a graceful `ImageOff` fallback.

---

## 6. Critical Engineering Guardrails

1. **Next.js 16 Cache Components & Instant Navigations**
   - `cacheComponents: true` and `partialPrefetching: true` are active in `next.config.ts`.
   - Any dynamic route (`params`), `searchParams`, or Client Component calling `usePathname()`, `useSearchParams()`, or `useParams()` MUST be inside a `<Suspense>` boundary so the static shell prerenders without blocking.
   - Keep `usePathname()` isolated in leaf nav link components inside `src/components/layout/header.tsx` so shared layouts remain prerenderable on dynamic routes like `/events/[id]`.
   - Because Cache Components preserves visited routes with React `<Activity>`, clean up timers/effects properly and track failed image URLs by string (rather than stale boolean flags).
2. **`useSyncExternalStore` Referential Stability**
   - Snapshot readers (`getAllEventsSnapshot`, `getUserJoinedItemsSnapshot`, `getEventParticipantsSnapshot`) MUST return cached references (including module-level empty constants like `EMPTY_EVENTS` / `EMPTY_JOINED_RECORDS` / `EMPTY_JOINED_ITEMS`) on every branch—never allocate a fresh `[]` or `{}` per call, or React will throw *"The result of getSnapshot should be cached to avoid an infinite loop"*.
3. **Hydration-Safe Client Reads**
   - Never read `localStorage` directly during SSR render; use `useSyncExternalStore` with deterministic server snapshots and guard skeletons/redirects with `hydrated` / `isPending`.
4. **Lint Baseline**
   - Avoid modifying untouched `src/components/ui/*` primitives unless necessary. Note that `src/components/ui/carousel.tsx` and `src/hooks/use-mobile.ts` currently have 2 pre-existing `react-hooks/set-state-in-effect` ESLint errors from shadcn scaffolding; verify your own changed files with `npx eslint <files>` and confirm full project integrity with `npx tsc --noEmit` and `npm run build`.

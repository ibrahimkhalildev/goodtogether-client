<div align="center">

# GoodTogether

### *Together We Care, Together We Change*

**A community-driven social development and volunteer events platform for organizing, discovering, joining, and tracking local service drives across Bangladesh.**

[![Live Demo](https://img.shields.io/badge/Live_Site-goodtogether--uppercodes.vercel.app-0f766e?style=for-the-badge&logo=vercel&logoColor=white)](https://goodtogether-uppercodes.vercel.app)
[![API Server](https://img.shields.io/badge/API_Server-goodtogether--server.vercel.app-064e3b?style=for-the-badge&logo=express&logoColor=white)](https://goodtogether-server.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.3-149eca?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)
![Better Auth](https://img.shields.io/badge/Better_Auth-JWT_%2B_MongoDB-10b981?style=flat-square)
![MongoDB](https://img.shields.io/badge/MongoDB-7-47a248?style=flat-square&logo=mongodb&logoColor=white)

</div>

---

## Live Links

| Resource | URL |
| --- | --- |
| **Live Website (Client)** | https://goodtogether-uppercodes.vercel.app |
| **Backend API (Express + MongoDB)** | https://goodtogether-server.vercel.app |
| **Client Repository** | https://github.com/ibrahimkhalildev/goodtogether-client |

---

## About GoodTogether

**GoodTogether** empowers neighbors, youth groups, and local organizers across Bangladesh to turn compassion into measurable community action. Whether coordinating a **Winter Clothes Distribution in Mirpur 10**, a **Blanket Relief Drive in Mohammadpur**, a **Neighborhood Lakefront Cleanup**, or an **Urban Tree Plantation**, GoodTogether gives communities one transparent, mobile-ready home to launch drives, welcome volunteers, and track participation.

---

## Key Features

- **Community-Driven Event Discovery & Upcoming-Only Filtering:** Browse future-dated local service drives with instant keyword search, cause category chips (`Donation`, `Cleanup`, `Plantation`, `Food Drive`, `Education`, `Healthcare`), calendar & timeframe date filtering, and multi-criteria sorting — automatically hiding expired drives.
- **Live 6-Event MongoDB Showcase & Past Events Gallery:** The home page pairs an editorial community hero, platform feature bento grid, a live 3-column **Recent Upcoming Events** showcase powered directly by MongoDB's `.limit(6)` query, a hybrid **Past Events Gallery** with interactive lightbox viewer, and a weekly dispatch newsletter section.
- **Organizer Studio with Live Preview & Future-Date Enforcement:** Signed-in members can create social service drives through a 3-step Zod-validated studio featuring a future-only date picker, quick area & thumbnail presets, a sticky live card preview with publish-readiness checklist, and automatic creator email binding.
- **One-Click Role-Based Event Participation & Volunteer Schedule:** Public event detail pages let anyone inspect drive details, organizers, and volunteer rosters, while signed-in users can join as an **On-site Volunteer**, **Supply Donor**, or **Coordination Support** (persisted with full event + user snapshots in MongoDB) and track date-sorted drives on `/joined-events`.
- **Creator-Only Event Management Dashboard:** Organizers manage their own published drives on `/manage-events` with summary stats, status filters, a validated Edit modal (`PATCH /events/:id`), and safe Delete confirmation (`DELETE /events/:id`) strictly guarded by JWT ownership checks.
- **Better Auth + MongoDB Adapter + Asymmetric `RS256` JWT Security:** Supports Email/Password authentication (with live uppercase, lowercase, and 6+ character validation) alongside Google OAuth, reload-safe private routes, and short-lived `RS256` JWT Bearer tokens verified via JWKS on protected Express API routes.
- **Member Profile Studio & Light/Dark Theme Customization:** Authenticated members can view and update their display name, avatar URL (with live preview), neighborhood, bio, and preferred causes on `/profile`, while a full-system theme toggle switches smoothly between Light and Dark modes.
- **SEO-Friendly Event URLs & Complete Loading Skeletons:** Event pages use clean title-derived slugs (`/events/<event-title>` with deterministic `-2` deduplication and dynamic OpenGraph metadata), paired with custom loading skeletons across every view, non-blocking toast notifications, and branded 404/error recovery screens.

---

## Pages & Route Map

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Home page with Hero Banner, Quick Search Bar, Impact Achievements, Platform Features (`#features`), 6 Recent Upcoming Events, Past Events Gallery (`#gallery`), and Newsletter (`#newsletter`) |
| `/upcoming-events` | Public | Filterable, searchable, sortable 3-column directory of future-dated community drives |
| `/events/[id]` | Public (Join requires login) | SEO-friendly event detail page with organizer info, volunteer roster, role picker, Join/Leave controls, creator Edit/Delete actions, and related upcoming drives |
| `/create-event` | Private | 2-column Organizer Studio with 3-step validated form and live card preview |
| `/joined-events` | Private | Personal volunteer schedule displaying all events joined by the signed-in user, sorted by event date, with cancel confirmation |
| `/manage-events` | Private | Creator-only dashboard to filter, update, and delete events published by the signed-in organizer |
| `/profile` | Private | Member Profile Studio with live identity card, completeness meter, and persistent profile editor |
| `/login` | Public | Standalone split-layout sign-in page (Email/Password + Google OAuth) preserving `callbackUrl` |
| `/register` | Public | Standalone registration page with Name, Email, Photo URL (live avatar preview), Password rules checklist, and Google sign-up |

---

## Authentication & API Security Flow

GoodTogether separates user identity (Better Auth + MongoDB Adapter in Next.js) from event data operations (Express + MongoDB REST API) using signed `RS256` JWTs:

1. **Session & Identity:** Users sign in with Email/Password or Google OAuth through Better Auth (`/api/auth/[...all]`), persisted in MongoDB. Private routes wait for session hydration (`isPending === false`) so reloading a private route never redirects a logged-in user to `/login`.
2. **JWT Minting:** When a signed-in user calls a protected API action, the client requests a short-lived `RS256` JWT from `GET /api/auth/token`, caches it strictly in memory, refreshes proactively before expiry, and attaches `Authorization: Bearer <token>`.
3. **Express Verification:** The Express backend verifies the token signature, expiration, issuer, and audience against MongoDB's `jwks` collection (with automatic fallback to `${CLIENT_URL}/api/auth/jwks`) and enforces account ownership on mutations.

### Backend Endpoint Protection Summary

| Endpoint | Auth | Purpose |
| --- | --- | --- |
| `GET /events` | Public | List/search/filter events (`?upcoming=true&limit=6` uses MongoDB `.limit()`) |
| `GET /events/:id` | Public | Fetch single event details |
| `GET /events/:id/participants` | Public | Fetch volunteer roster (privacy-projected without exposing emails) |
| `POST /events` | **JWT Required** | Create a new future-dated event bound to authenticated creator email |
| `PUT` / `PATCH /events/:id` | **JWT + Creator Only** | Update creator's own event and sync embedded snapshots in `joined_events` |
| `DELETE /events/:id` | **JWT + Creator Only** | Delete creator's own event and clean up orphaned join records |
| `POST /events/:id/join` | **JWT Required** | Join an upcoming event (unique `(eventId, userEmail)` index + live count update) |
| `DELETE /events/:id/join` | **JWT Required** | Cancel authenticated user's own participation |
| `GET /joined-events` | **JWT Required** | Fetch authenticated user's joined events sorted by `eventDate` ascending |

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework** | Next.js `16.5.3` (App Router, Turbopack, Cache Components, React Compiler) |
| **UI & Language** | React `19.3.1`, TypeScript `5` (strict mode) |
| **Styling & Primitives** | Tailwind CSS `4.3.3`, `shadcn/ui` (`base-nova` / `@base-ui/react`), `lucide-react`, `next-themes` |
| **Validation & Dates** | `zod` `4.6.7`, `date-fns` `4.4.0`, `react-day-picker` `10.0.3` |
| **Authentication** | `better-auth` `1.7.32` (`mongodbAdapter`, `jwt` RS256/JWKS plugin, `nextCookies`), Google OAuth |
| **Database & Backend** | MongoDB `7`, Express.js REST API, `jose` JWT verification |
| **Typography** | `Plus Jakarta Sans` (headings), `Geist` (body), `Geist Mono` (mono) via `next/font/google` |

---

## Project Structure

```text
goodtogether-client/
├── public/                     # Brand logo, hero/auth banners & static gallery photography
└── src/
    ├── app/
    │   ├── api/auth/[...all]/  # Better Auth catch-all route handler (Auth + /token + /jwks)
    │   ├── (auth)/             # Standalone /login and /register pages
    │   ├── (main)/             # Public & protected pages wrapped with SiteHeader + SiteFooter
    │   ├── not-found.tsx       # Branded 404 recovery page
    │   └── layout.tsx          # Root fonts, metadata & AppProviders
    ├── components/
    │   ├── auth/               # Login/Register forms, showcases, skeletons & ProtectedRoute
    │   ├── events/             # Event cards, forms, live preview, details, join/edit/delete dialogs
    │   ├── home/               # Hero, search bar, achievements, features, recent events & gallery
    │   ├── layout/             # TopHeader, Header, ThemeToggle, FooterNewsletter, SiteFooter & X icon
    │   ├── profile/            # Member Profile Studio & skeleton
    │   ├── providers/          # ThemeProvider, AuthProvider, TooltipProvider & Toast
    │   └── ui/                 # Reusable shadcn/ui (@base-ui/react) primitives
    ├── config/                 # Domain constants (event categories, locations, navigation links)
    ├── hooks/                  # Reactive MongoDB-backed event, join & slug hooks
    ├── lib/
    │   ├── db/                 # HMR-safe MongoClient singleton
    │   ├── events/             # Title-only SEO slug builder & backward-compatible parser
    │   ├── services/           # Express API client & reactive in-memory store
    │   ├── validators/         # Zod v4 schemas for Auth, Profile, Create & Update Event forms
    │   ├── auth.ts             # Better Auth server configuration (MongoDB + Google + JWT)
    │   ├── auth-client.ts      # Better Auth React client (useSession + jwtClient)
    │   ├── auth-token.ts       # In-memory RS256 JWT manager & authorizedApiFetch helper
    │   └── auth-toast.ts       # One-time post-OAuth welcome toast helper
    └── types/                  # Shared TypeScript interfaces
```

---

## Local Development Setup

### 1. Prerequisites

- **Node.js** `20+` and **npm**
- A **MongoDB** cluster (Atlas or local)
- Running **GoodTogether Express API** (or use the deployed API URL)

### 2. Clone & Install

```bash
git clone https://github.com/ibrahimkhalildev/goodtogether-client.git
cd goodtogether-client
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root using the variables below:

```env
# Better Auth
BETTER_AUTH_SECRET="replace-with-a-strong-32-byte-random-secret"
BETTER_AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Express Backend API
NEXT_PUBLIC_API_URL="https://goodtogether-server.vercel.app"

# MongoDB (Better Auth Adapter & JWKS)
MONGODB_URI="mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority"
MONGODB_DB_NAME="goodtogether"
MONGODB_TRANSACTIONS="false"

# Google OAuth (Authorized redirect URI: http://localhost:3000/api/auth/callback/google)
GOOGLE_CLIENT_ID="your-google-oauth-client-id"
GOOGLE_CLIENT_SECRET="your-google-oauth-client-secret"
```

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js Turbopack development server |
| `npm run build` | Run production build & TypeScript / Cache Components validation |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint across the workspace |
| `npx tsc --noEmit` | Run strict TypeScript type checking |

---

## Deployment Checklist (Vercel)

1. Add all environment variables from `.env` to your Vercel Client project, setting `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` to `https://goodtogether-uppercodes.vercel.app`.
2. Add `https://goodtogether-uppercodes.vercel.app/api/auth/callback/google` under **Authorized redirect URIs** in Google Cloud Console.
3. On your Vercel Express Server project, ensure `MONGO_URI`, `DB_NAME=goodtogether`, `AUTH_DB_NAME=goodtogether`, and `CLIENT_URL=https://goodtogether-uppercodes.vercel.app` are configured.

---

<div align="center">
  Built with care for community-driven social impact across Bangladesh — <strong>GoodTogether</strong>.
</div>

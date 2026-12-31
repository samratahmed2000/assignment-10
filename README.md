# CaterPro

**CaterPro — Catering Service Management Platform**

> **Project status: planning stage.** This repository currently contains the requirement source
> (`Assignment-10.pdf`), the operating contract (`AGENTS.md`), seventeen approved planning documents
> including the design system (`docs/DESIGN.md`), the documentation audit report (`docs/`), and this
> README. **No application code, dependencies, tests, deployment or live URL exists yet.** Nothing
> described here is implemented, tested or deployed. See
> [Current Project Status](#current-project-status).

CaterPro is an online catering service management platform that connects customers planning events
with catering businesses and a platform administrator. It brings package discovery, booking
requests, event tracking and post-event payment into one shared system instead of scattered phone
calls, messages and spreadsheets.

The product's defining characteristic is its **pay-after-service-completion** model: the customer
pays the full amount in a single transaction only after the event has been delivered and the
catering manager has marked the booking `Completed`. The backend is the single source of truth for
prices, totals, statuses, permissions and identity; the browser only renders server facts and
collects input.

The requirement source is `Assignment-10.pdf` (Assignment-10_CAT_0015 — *CaterPro: Catering Service
Management Platform*). Every requirement is translated into approved documentation before code is
written, following the order of authority defined in [`AGENTS.md`](AGENTS.md) §1.

---

## Project Purpose

Booking catering for a wedding, birthday, corporate meeting or family gathering is fragmented and
manual: customers contact several businesses to compare packages and prices, while businesses track
inquiries across calls and chat apps with no organised view of pending requests, confirmed events,
completed work awaiting payment, or revenue. Neither side has a trustworthy shared record of the
booking amount, event status or payment outcome.

CaterPro addresses this by providing:

- **For customers** — one searchable catalogue of catering packages with fixed price per person,
  minimum guest count and complete embedded menus; a clear booking request flow; visible event
  progress; payment only after completion; and reviews for completed events.
- **For catering managers** — a dedicated dashboard to manage packages and menus, respond to
  booking requests, move confirmed events through preparation to completion, and track payments and
  revenue.
- **For the platform administrator** — governance of managers, customers, categories, packages,
  bookings and transactions, backed by real aggregated statistics.

Core objectives:

- Centralise discovery through a comparable, backend-driven package catalogue.
- Make the booking process legible with one explicit status lifecycle shared by customer and manager.
- Remove price ambiguity: fixed price per person, server-calculated total (`pricePerPerson ×
  guestCount`), no negotiation and no hidden variation.
- Protect customers financially through pay-after-completion.
- Enforce authentication, role-based authorization and ownership on the server for every protected
  route and API.
- Ground the AI assistant and all dashboard statistics in real platform data.

### Roles

Exactly three roles exist; no other role may be introduced.

| Role | Responsibility | Account creation |
|---|---|---|
| **Customer** | Browse packages, submit booking requests, track progress, pay after completion, review | Self-registration (always default `customer`) or Google sign-up |
| **Catering Manager** | Manage own packages and embedded menus, accept/reject requests, advance event progress, view payments and revenue | Only through the Admin's authorisation/approval process (mechanism **Pending #5**) |
| **Admin** | Manage managers, customers, categories, packages, all bookings and all transactions | Platform role assigned through admin management (first Admin bootstrap **Pending SG-6**) |

No user can grant themselves the Manager or Admin role.

---

## Key Features

> **Implementation status: not started.** The capabilities below are specified in the planning
> documents; **none is implemented or verified yet.**

### Public website and catalogue

- Home, All Catering Packages, Catering Package Details, About Us, Contact Us, Login, Register,
  a custom 404 page (NotFound), and a meaningful Unauthorized (access-denied) page.
- Responsive category-filterable package catalogue with backend-executed search by name, category
  and price-range filtering, price sorting and pagination, result count and clear-filters action.
- Package details showing complete embedded menu items (name, description, food category, optional
  image), price per person, minimum guests, additional information and catering business details.
- Home page sections including hero CTAs, dynamic featured packages (**selection rule Pending #11**),
  how-it-works steps, popular categories, testimonials sourced from real reviews, and a partner CTA
  — plus a site footer whose newsletter form is UI-only.

### Authentication and access control

- Email/password registration and login plus Google sign-in, backed by BetterAuth with the MongoDB
  adapter; persistent sessions across page reloads, including on private routes; secure logout.
- Registration always creates a `customer`; no self-service endpoint accepts a role.
- Role-based access control and object-level ownership checks enforced on the Express API, with
  matching route and dashboard guards in the Next.js client.

### Booking lifecycle and pay-after-completion

- Booking requests with event type, date, location, guest count and special requirements; the server
  calculates the total from the package price at request time.
- Lifecycle: `Pending → Confirmed | Rejected | Cancelled` (customer may cancel only while `Pending`);
  `Confirmed → Preparation → In Progress → Completed` (owning manager only). Stale, skipped or
  repeated transitions change nothing and return `409`.
- Payment becomes available only when the booking is `Completed`: full amount, single transaction,
  server-side initiation and gateway verification, unique transaction ID and duplicate-payment
  protection.
- Payment statuses: `pending`, `paid`, `failed`, `refunded`. Managers and Admins cannot mark a
  booking as paid; `Completed` bookings without a verified payment remain visibly **Awaiting
  Payment**.
- Payment provider is **SSLCommerz or Stripe — Pending Decision #1**; provider-specific details sit
  behind an adapter. Refunds are undefined (**Pending #8**) and have no endpoint or UI.

### Role dashboards

- **Customer dashboard** — overview, package browsing, bookings list, the Booking/Quotation Details
  page showing the system-calculated booking amount summary (no negotiation wording; terminology
  **Pending #3**), cancel while pending, pay when completed, payment history, reviews for completed
  bookings, and personal profile.
- **Catering Manager dashboard** — overview, package CRUD with embedded menu editing (no standalone
  menu page), incoming booking requests with accept/reject decisions, confirmed events with progress
  updates, payments and revenue overview, and business profile.
- **Admin dashboard** — platform overview, manager management (authorise, activate/deactivate),
  customer management with role changes, package oversight and visibility management, category CRUD,
  all bookings, and all transactions.

### AI Catering Assistant (mandatory)

- Read-only conversational assistant that recommends packages from real, visible, non-deleted
  package data loaded server-side on each request.
- Never invents prices, menu items or availability, cannot create bookings, take payments or modify
  records, and is never given tools or functions.
- Provider is **Gemini API or another suitable provider — Pending Decision #2**; called only from
  the Express backend through an adapter so the API key never reaches the browser.
- Guest access (**A5**), chat placement (**AI-5**) and rate-limit thresholds (**A3 / AI-1**) remain
  open decisions.

### Analytics and UI quality

- Dashboard statistics for Customer, Manager and Admin are computed with **MongoDB aggregation
  pipelines** in the Express backend; the frontend only renders returned values and charts (chart
  library **Pending #12**).
- Responsive, mobile-first UI for the public site and all three dashboards, with consistent loading,
  empty, success and error states, toast notifications, inline validation, skeleton loaders,
  confirmation dialogs, keyboard-accessible controls and reduced-motion support.
- Visual design is held to the assignment's "Impeccable" quality bar; the approved visual direction
  ("The Service Programme") and final design tokens are recorded in
  [`docs/DESIGN.md`](docs/DESIGN.md) (**D1** resolved 2026-12-17). No UI or theme implementation
  exists yet.

### Graded technical challenges

1. **Backend catalogue query** — search, category/price filtering, sorting and pagination executed in
   the MongoDB query, never over pre-loaded frontend arrays (`FR-075`–`FR-083`).
2. **JWT verification + RBAC** — BetterAuth-issued JWT verified locally on Express using JWKS, with
   role and ownership enforcement (`FR-001`–`FR-010`, `FR-025`–`FR-029`).
3. **MongoDB aggregation pipelines** — advanced analytics and statistics computed in the database
   (`FR-214`–`FR-220`).

### Out of scope

Excluded because the assignment forbids them or never describes them:

- Quotations, price negotiation or manager–customer price discussion (terminology **Pending #3**).
- Advance, partial or instalment payments; more than one successful payment per booking.
- A standalone menu management page, route, collection or entity — menus live inside packages.
- Self-assigned Manager/Admin roles; managers or admins marking a booking as paid; client-side
  authority over the booking amount.
- Multi-vendor carts, delivery logistics, inventory/stock management, staff rostering, subscriptions.
- Refund workflow (**Pending #8**), reported-booking-issue handling (**Pending #9**).
- Assignment optional features `OPT-001`–`OPT-004`: PDF quotation export, email notifications,
  wishlist, event calendar — not in current scope and not presented as delivered.

---

## Technology Stack

The stack is fixed by the project brief; substitutions and additional dependencies require a
recorded decision in `docs/`.

| Layer | Planned technology | Notes |
|---|---|---|
| **Frontend** | Next.js **App Router**, TypeScript, Tailwind CSS, shadcn/ui, Motion (Framer Motion) | Server Components by default; React Hook Form + Zod for forms; light theme only (**D2**) |
| **Backend** | Node.js + **Express.js**, JavaScript **ES Modules** | REST API under `/api/v1`; route → middleware → controller → service → model |
| **Database** | MongoDB with Mongoose | BetterAuth collections plus `categories`, `packages` (embedded `menuItems`), `bookings`, `transactions`, `reviews` |
| **Authentication** | **BetterAuth** + MongoDB adapter, email/password + Google sign-in, JWT plugin | Hosted in the Next.js client under `/api/auth/*` |
| **Authorization** | Role-Based Access Control on Express | `verifyToken` (JWKS) → `requireRole` → ownership/state checks in the service query |
| **Validation** | Zod on client **and** server | Strict schemas; server validation is authoritative; unknown/forbidden fields rejected with `400` |
| **Payments** | SSLCommerz **or** Stripe — **Pending Decision #1** | One provider, hidden behind an adapter; full amount only after `Completed` |
| **AI** | Gemini API or another suitable provider — **Pending Decision #2** | Backend-only adapter; grounded in real package data |
| **Charts** | Library not chosen — **Pending Decision #12** | Required for dashboard statistics |
| **Testing** | Tooling not chosen or installed — **Pending Decision T1** | Proposed only; see [Testing](#testing-instructions) |
| **Deployment** | Hosting not selected — **Pending DG-1** to **DG-6** | No deployment exists yet |

**npm packages used:** none yet. No `package.json` or lockfile exists in the repository, so no
dependencies are installed. The exact package list will be recorded here when roadmap phase PH-01
creates the `client/` and `server/` packages.

---

## Architecture Overview

CaterPro is designed as a **modular monolith with two deployables**:

- a **Next.js client** hosting the public site, the three role dashboards and the BetterAuth handler
  (`/api/auth/*`);
- an **Express REST API** providing all business behaviour under `/api/v1`;
- a **MongoDB database** shared by BetterAuth (identity collections) and the Express API (business
  collections).

```
Browser
   │
   ▼
Next.js client  ──  BetterAuth /api/auth/*  ──▶  MongoDB (user, session, account, verification, jwks)
   │
   │  HTTPS · JSON · Bearer JWT · /api/v1
   ▼
Express API  ──  verifyToken → requireRole → validate → controller → service → model
   │                                                        │              │
   ▼                                                        ▼              ▼
MongoDB (business collections)                      Payment gateway   AI provider
categories · packages · bookings ·                    adapter           adapter
transactions · reviews                               (Pending #1)      (Pending #2)
```

Key architectural rules (full detail in
[`docs/SYSTEM_ARCHITECTURE.md`](docs/SYSTEM_ARCHITECTURE.md)):

- **Backend is the single source of truth** for money, statuses, permissions and identity. Client
  code never computes authoritative totals, statuses or availability.
- **Request pipeline:** `express.json()` with size limit → CORS for the single configured origin →
  request logging without secrets → `verifyToken` → `requireRole` → strict Zod `validate` →
  controller → service → model → global `notFound` (JSON 404) → single global `errorHandler`.
- **Thin controllers, rule-owning services, schema-only models.** Business rules, totals, state
  transitions, aggregations and provider calls live in services, which never touch `req`/`res`.
- **Authentication split:** BetterAuth issues the session cookie (client origin only) and JWT.
  Express reads `Authorization: Bearer <JWT>`, verifies it locally against BetterAuth's JWKS public
  keys, then loads the user's current `role` and `isActive` from MongoDB — it never trusts a role
  claim in the token. The JWT is kept in browser memory only, never in `localStorage` or a readable
  cookie.
- **Explicit provider adapters:** payment gateway and AI provider are wrapped in small adapter
  modules (`services/payments/gateway.js`, `services/ai/provider.js`); provider SDKs are imported
  only there, so resolving **#1** or **#2** changes one file rather than business logic.
- **Server-side response envelope:** success `{ success: true, message, data }`; error
  `{ success: false, message, errors? }`; list responses include
  `data: { items, meta: { page, limit, total, totalPages } }`.
- **MongoDB aggregation pipelines** compute dashboard statistics (Challenge 3). A partial unique
  index on `transactions` (`status: "paid"`) guarantees at most one successful payment per booking.
- **Deliberately not used:** microservices, API gateway, message brokers/event buses,
  dependency-injection containers, repository-per-model over Mongoose, GraphQL, a global client
  state library, or generic base controllers.

---

## Project Folder Structure

### Current repository

Only documentation and design-skill tooling exist at present:

```
assignment-10/
├── .impeccable/              # Impeccable tooling: config.json, design.json sidecar, ignore-placeholder dirs
├── .opencode/                # OpenCode project tooling: Impeccable skill + command
├── AGENTS.md                 # operating contract: source-of-truth rules, conventions, pending decisions
├── Assignment-10.pdf         # requirement source (Assignment-10_CAT_0015)
├── PRODUCT.md                # Impeccable product truth (defers to the approved sources)
├── README.md                 # this planning-stage overview
└── docs/                     # 17 planning documents (including DESIGN.md) + audit report
```

There is **no** `client/`, `server/`, `package.json`, lockfile, `.gitignore`, `.env` or
`.env.example` in the repository. `PRODUCT.md`, `.impeccable/` and `.opencode/` are tooling files
only and do not change requirements or resolve any Pending Decision; `.impeccable/design.json` is
the Impeccable sidecar generated from `docs/DESIGN.md` for design-panel rendering.

### Planned target structure (not yet created)

The target layout is defined in
[`docs/SYSTEM_ARCHITECTURE.md`](docs/SYSTEM_ARCHITECTURE.md) §13 and summarised here. It will be
created from roadmap phase PH-01 onward.

```
client/                              # Next.js App Router + TypeScript
├── app/
│   ├── layout.tsx, not-found.tsx, unauthorized/page.tsx
│   ├── api/auth/[...all]/route.ts   # BetterAuth handler (client origin)
│   ├── (site)/                    # public layout + home, packages, packages/[id], about, contact
│   ├── (auth)/                      # login, register
│   └── dashboard/                   # shared shell/guard + customer | manager | admin
├── components/                      # ui/, layout/, home/, packages/, bookings/,
│                                    # payments/, ai/, dashboard/, shared/
├── lib/                             # api.ts, auth.ts, auth-client.ts, validators/, utils.ts
├── hooks/  types/  public/
└── next.config.*  tsconfig.json  package.json  .env.example

server/                              # Express + JavaScript ES Modules
├── src/
│   ├── server.js  app.js
│   ├── config/                      # env.js, db.js
│   ├── routes/  controllers/  models/  middleware/  validators/  constants/  utils/
│   └── services/                    # business services, payments/, ai/
├── package.json
└── .env.example

.gitignore                           # planned root file
```

---

## Prerequisites

### Working on this repository today

Nothing needs to be installed to read or edit the planning documentation: a Markdown editor/IDE
and a PDF reader for `Assignment-10.pdf` are sufficient. There is no application to run, build or
test yet.

### Required for the planned application (once implementation begins)

| Requirement | Purpose | Current status |
|---|---|---|
| **Node.js + npm** | Runs the Next.js client and the Express API; npm manages package dependencies | Exact runtime versions are **not pinned** — **Pending DG-3** |
| **MongoDB database** | Stores BetterAuth identity collections and CaterPro business collections | Provider not selected (MongoDB Atlas is a candidate, not chosen — **DG-1 / SG-8**); production indexes **Pending DG-4** |
| **Google OAuth client** | Enables planned Google social sign-in via BetterAuth | Credential variable names are working names (**SG-3**) |
| **Payment gateway account** | Sandbox/live gateway credentials for post-completion payment | Provider **Pending Decision #1** |
| **AI provider account / API key** | Backend-only access to the CaterPro Assistant provider | Provider **Pending Decision #2**; limits **Pending AI-2** |
| **Git and GitHub account** | Version control and the required client/server repository links (`SUB-003`, `SUB-004`) | Repository layout **Pending RM-1**; this directory is not yet a Git repository |
| **Modern web browser** | Manual responsive and usability verification once UI exists | Supported browser/device matrix **Pending T4** |

---

## Installation

**There is nothing to install yet.** The repository contains documentation only: there is no
`client/` or `server/` application, no `client/package.json` or `server/package.json`, and no
lockfile. No installation commands are published in this README until the application packages
exist and their commands have been verified.

Planned installation sequence once roadmap phase PH-01 creates the package manifests:

1. Resolve **RM-1** (one repository with `client/` and `server/`, or two repositories) and confirm
   the repository location to clone. No repository URL exists yet.
2. Create local environment files from the planned `.env.example` files and fill in your own local
   values (see [Environment Setup](#environment-setup-references)).
3. Install dependencies from the committed lockfiles for each application.
4. Use the build, start and development commands that are verified against the real
   `package.json` files and recorded in
   [`docs/DEPLOYMENT_GUIDE.md`](docs/DEPLOYMENT_GUIDE.md) §10.4 and this README.

Actual script names, runtime versions and lockfiles are **Pending DG-3**. No command will be
recorded here until it has been verified against the real package configuration.

---

## Environment Setup References

No `.env`, `.env.example`, `client/` or `server/` directory exists in the repository at present.
The complete variable inventory, public/secret classification, planned example files and open
decisions are documented in
[`docs/ENVIRONMENT_VARIABLES.md`](docs/ENVIRONMENT_VARIABLES.md) (and protected by the rules in
[`AGENTS.md`](AGENTS.md) §11.1).

### Planned environment files

| File | Committed to Git? | Planned purpose |
|---|---|---|
| `client/.env.local` | **No** — git-ignored | Local Next.js values, including BetterAuth server-side configuration |
| `client/.env.example` | Yes, once created | Variable names and placeholder formats only for the client/Next.js side |
| `server/.env` | **No** — git-ignored | Local Express runtime, database, BetterAuth URL, payment-gateway and AI-provider values |
| `server/.env.example` | Yes, once created | Variable names and placeholder formats only for the Express API |
| Hosting environment/secret settings | **No** — never in the repository | Production values are configured in the hosting platform's environment settings |

### Variable groups (working names — see the document for exact status)

| Group | Variables | Notes |
|---|---|---|
| Client public | `NEXT_PUBLIC_API_URL` | The only browser-exposed variable; its exact format is **Pending EV-1**. Never put secrets behind `NEXT_PUBLIC_*`. |
| Auth (Next.js server) | `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google names are working names; concrete BetterAuth settings are **Pending SG-3** |
| Database | `MONGODB_URI` | Working name (**Pending SG-8**); secret; used by both Next.js server (BetterAuth) and Express |
| Express runtime | `NODE_ENV`, `PORT`, `CLIENT_ORIGIN` | `NODE_ENV=production` keeps error responses generic; `CLIENT_ORIGIN` is the single exact CORS origin |
| AI (Express only) | `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, `AI_TIMEOUT_MS`, `AI_MAX_OUTPUT_TOKENS`, `AI_RATE_LIMIT_*` | Working names; provider **Pending #2**, timeout/cap **Pending AI-2**, limiter variables **Pending EV-2 / A3 / AI-1**; `AI_API_KEY` is a secret used only by the backend AI adapter |
| Payment gateway (Express only) | Credentials names **Pending Decision #1** | Secret; must never appear in client `.env.example` or the browser bundle |
| Deployment | Proxy/TLS/hosting configuration | **Pending EV-3 / DG-2 / SG-5**; see [`docs/ENVIRONMENT_VARIABLES.md`](docs/ENVIRONMENT_VARIABLES.md) §10 |

### Non-negotiable environment rules

- **Never commit real secrets** or values to the repository, `.env.example`, README, logs or
  screenshots. Use blank values or angle-bracket placeholders only (for example `<JWT>`,
  `https://<client-domain>`, `mongodb+srv://<db-user>:<db-password>@<cluster-host>/<db-name>`).
- `.env`, `.env.local` and `.env.*` are git-ignored when the `.gitignore` file is created; only
  `.env.example` files with names/placeholders are committed.
- **No default or committed Admin credentials.** First Admin creation is **Pending SG-6**; real
  Admin credentials belong only in the assignment submission channel (`SUB-001`).
- Payment gateway and AI provider variables belong only in the Express environment — never in the
  client environment.

---

## Development Commands

**Verified on 17 December 2026: no package scripts exist in this repository.** There is no
`package.json` at the repository root, in `client/`, or in `server/`, and there is no lockfile.
Consequently no development, build, install or test command can be verified or documented yet.

| Purpose | Documented command | Status |
|---|---|---|
| Install client dependencies | — | Not available — no `client/package.json` or lockfile exists |
| Run client development server | — | Not defined — awaiting PH-01 scaffold and DG-3 verification |
| Build / start client | — | Not defined — awaiting PH-01 scaffold and DG-3 verification |
| Install server dependencies | — | Not available — no `server/package.json` or lockfile exists |
| Run server development server | — | Not defined — awaiting PH-01 scaffold and DG-3 verification |
| Start API | — | Not defined — awaiting PH-01 scaffold and DG-3 verification |
| Run tests | — | Not defined — test tooling is **Pending T1** |
| Lint / format | — | Not defined — tooling decision not yet recorded |
| Seed test data / bootstrap first Admin | — | Not defined — **Pending T2 / SG-6** |

How commands will be added: PH-01 creates `client/package.json` and `server/package.json` with
pinned `engines` and lockfiles; the verification procedure in
[`docs/DEPLOYMENT_GUIDE.md`](docs/DEPLOYMENT_GUIDE.md) §10.3 is then executed against the real
packages; and only the verified install/build/start/development commands are recorded in §10.4 and
in this README. The "expected conventional commands" in §10.2 of that guide are explicitly
unverified placeholders (**Pending DG-3**) and are intentionally not published here as instructions.

---

## Documentation Index

The repository is documentation-first: approved files in `docs/` are the detailed specification under
[`AGENTS.md`](AGENTS.md), and `Assignment-10.pdf` outranks every other source. Start with
`PROJECT_OVERVIEW.md`, then read the documents mapped to your task in `AGENTS.md` §12.2.

| Document | What it covers | Key IDs / open items |
|---|---|---|
| [`AGENTS.md`](AGENTS.md) | Operating contract for contributors and AI agents: source-of-truth order, conflict protocol, business rules, conventions, definition of done | Platform pending decisions `#1`–`#15` (§13.1) and document-series registry (§13.2) |
| [`docs/PROJECT_OVERVIEW.md`](docs/PROJECT_OVERVIEW.md) | Product introduction, problem, vision, users, modules, stack responsibilities, scope and constraints | — |
| [`docs/REQUIREMENTS.md`](docs/REQUIREMENTS.md) | Normative requirement register extracted from the assignment: functional, non-functional, restrictions, submission deliverables and optional requirements | `FR-001`–`FR-220`, `NFR-001`–`NFR-048`, `RST-001`–`RST-014`, `SUB-001`–`SUB-007`, `OPT-001`–`OPT-004`; source ambiguities (§18) |
| [`docs/SYSTEM_ARCHITECTURE.md`](docs/SYSTEM_ARCHITECTURE.md) | Architecture principles, client/server layers, request pipeline, provider boundaries, folder structure, architecture decisions | `AD-01`–`AD-16`; pending `A1`–`A5` (§15) |
| [`docs/DATABASE_SCHEMA.md`](docs/DATABASE_SCHEMA.md) | Collections, fields, indexes, relationships, integrity rules, embedded menus, soft-delete and status decisions | Decisions `D1`–`D9` (§10); schema questions (§11) |
| [`docs/API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md) | Endpoint contracts under `/api/v1`, access levels, envelopes, pagination, search/filter/sort rules, validation, status values, endpoints deliberately not designed | Endpoint index (§3); pending `A6`–`A8` (§15) |
| [`docs/AUTHENTICATION.md`](docs/AUTHENTICATION.md) | BetterAuth configuration, registration/login/logout, session and JWT model, JWKS verification on Express, RBAC | Open auth decisions (§14) |
| [`docs/BUSINESS_LOGIC.md`](docs/BUSINESS_LOGIC.md) | Business rules `BR-###` for packages, bookings, events, payments, reviews, validation and edge cases | Pending `Q1`–`Q7` (§14) |
| [`docs/PAYMENT_WORKFLOW.md`](docs/PAYMENT_WORKFLOW.md) | Pay-after-completion lifecycle, initiation, verification steps, callback handling, duplicate prevention, refund gap | Pending `Q8`–`Q10` (§17) |
| [`docs/AI_INTEGRATION.md`](docs/AI_INTEGRATION.md) | Grounded CaterPro Assistant, context boundaries, provider adapter, API contract, errors, rate limiting, privacy | Pending `AI-1`–`AI-8` (§16) |
| [`docs/DESIGN.md`](docs/DESIGN.md) | Canonical visual direction ("The Service Programme") and final design tokens: colour palette, status and chart tokens, typography, layout, elevation, shapes, component rules, motion grammar, Do's/Don'ts | `UI_UX_GUIDELINES.md` `D1` (resolved 2026-12-17); token values |
| [`docs/UI_UX_GUIDELINES.md`](docs/UI_UX_GUIDELINES.md) | Design workflow, layout, typography/colour/spacing direction, components, pages, dashboards, forms, tables, states, responsive, accessibility, motion | `D1` resolved (tokens in `docs/DESIGN.md`); pending `D2`–`D3`, `U1`–`U2` (§20) |
| [`docs/TESTING_STRATEGY.md`](docs/TESTING_STRATEGY.md) | Test levels, scenario catalogue, environments, tooling proposal, blockers, acceptance journeys | Pending `T1`–`T4` (§22); journeys `ACC-01`–`ACC-16` |
| [`docs/SECURITY_GUIDELINES.md`](docs/SECURITY_GUIDELINES.md) | Security objectives, trust boundaries, validation, API protection, rate limiting, payment and AI security, logging, non-claims | Pending `SG-1`–`SG-10` (§20.2) |
| [`docs/DEVELOPMENT_ROADMAP.md`](docs/DEVELOPMENT_ROADMAP.md) | Twelve mandatory phases `PH-01`–`PH-12`, dependency gates, completion criteria, evidence and change control | Pending `RM-1`, `RM-2` (§3) |
| [`docs/ENVIRONMENT_VARIABLES.md`](docs/ENVIRONMENT_VARIABLES.md) | Variable inventory, public/server/secret classes, planned example files, deployment configuration, placeholders | Pending `EV-1`–`EV-4` (§13) |
| [`docs/DEPLOYMENT_GUIDE.md`](docs/DEPLOYMENT_GUIDE.md) | Production architecture options, hosting and configuration guidance, verification checklist, rollback and honest limitations | Pending `DG-1`–`DG-6` (§14) |
| [`docs/ACCEPTANCE_CRITERIA.md`](docs/ACCEPTANCE_CRITERIA.md) | Acceptance criteria `AC-<AREA>-NN` with Given/When/Then, verification methods, requirement traceability and evidence rules | Criteria status vocabulary and execution record (§1, §20); pending-decision impact (§19) |
| [`docs/DOCUMENTATION_AUDIT.md`](docs/DOCUMENTATION_AUDIT.md) | Cross-document audit report: requirement coverage, consistency findings, applied corrections and PDF source cross-check | Audit IDs `AUD-01`–`AUD-09`; no requirement ownership |

`docs/DESIGN.md` exists as the canonical design-system document and token source (`UI_UX_GUIDELINES.md`
**D1** resolved 2026-12-17). `docs/` documents use uppercase `NAME_WITH_UNDERSCORES.md` filenames;
new documents follow that convention. `.impeccable/design.json` is a generated tooling sidecar, not
a second source of token values.

---

## Testing Instructions

### Current status

- **Tests cannot be run yet.** No application code exists and **no test tooling is chosen or
  installed** — **Pending Decision T1**.
- **No tests have been executed.** Every planned scenario in `TESTING_STRATEGY.md` is **Not run**.
- **No acceptance criterion is passed.** All 169 criteria in `ACCEPTANCE_CRITERIA.md` are **Not
  verified** (some carry assertions marked **Blocked — Pending `<ref>`**).
- Proposed tooling in `TESTING_STRATEGY.md` §21 (for example Vitest or Jest + Supertest, React
  Testing Library, Playwright, optional axe/Bruno) is a proposal only and is not installed.
- **No test commands exist yet.** They will be documented here once T1 is resolved and real npm
  scripts exist.

### Planned testing approach

- **Levels:** unit tests for pure rules/helpers; integration tests against a dedicated test MongoDB
  with payment-gateway and AI-provider adapters mocked; API/contract tests with Supertest against the
  Express app; frontend component tests; E2E tests for critical journeys; manual
  responsive/usability/accessibility checks; deployment smoke checks.
- **Priorities:** P0 covers money, authentication/RBAC, ownership, state transitions, payment
  idempotency and secrets. Every P0 rule is planned at API/integration level and at E2E or manual
  level, with negative tests proving forbidden actions are rejected and change nothing.
- **Mandatory coverage areas:** backend catalogue search/filter/sort/pagination (Challenge 1), JWT
  and RBAC enforcement (Challenge 2), MongoDB aggregation analytics (Challenge 3), the full booking
  lifecycle, payment verification and duplicate prevention, AI grounding and error handling,
  validation, responsive UI, production readiness and the restrictions audit (`RST-001`–`RST-014`).
- **Test data:** a dedicated test database separate from development and production; deterministic
  fixtures with placeholder credentials; production data is never copied into tests; automated tests
  never trigger real payment charges or real AI quota.
- **Evidence and status rules:** results are recorded with environment, commit, date, executor and
  evidence path in `ACCEPTANCE_CRITERIA.md` §20.3. A criterion may be marked `Passed` only with
  recorded execution evidence; "no result" never equals "Passed"; `Blocked — pending decision`
  carries the blocking decision ID. S1/S2 defects block submission until fixed and retested.

References: [`docs/TESTING_STRATEGY.md`](docs/TESTING_STRATEGY.md) ·
[`docs/ACCEPTANCE_CRITERIA.md`](docs/ACCEPTANCE_CRITERIA.md).

---

## Deployment References

**Deployment status: not deployed.** No hosting provider, domain, live URL or production environment
exists yet. No live URL is published in this README because none exists.

| Item | Current status |
|---|---|
| Live URL | **Not available** — no deployment exists |
| Hosting providers (client, API, database) | Not selected — **Pending DG-1**; MongoDB Atlas is a candidate setup path only |
| Domains, DNS and TLS | Not selected — **Pending DG-2** |
| Verified install/build/start commands and runtime versions | Not available — **Pending DG-3** |
| Production database index provisioning | Not performed — **Pending DG-4** |
| Staging/preview isolation | Not configured — **Pending DG-5** |
| CI/CD and rollback | Not defined — **Pending DG-6** |
| First Admin bootstrap | Not performed — **Pending SG-6** |
| Payment gateway and AI provider in production | Blocked on **Pending Decisions #1 and #2** |
| Deployment verification checklist | **Not run** |

Deployment guidance lives in:

- [`docs/DEPLOYMENT_GUIDE.md`](docs/DEPLOYMENT_GUIDE.md) — production architecture options,
  frontend/backend/database setup guidance, verification checklist (§11), troubleshooting, rollback
  considerations and open decisions (§14);
- [`docs/ENVIRONMENT_VARIABLES.md`](docs/ENVIRONMENT_VARIABLES.md) §10 — deployment configuration
  and environment-variable handling;
- [`docs/SECURITY_GUIDELINES.md`](docs/SECURITY_GUIDELINES.md) — production security requirements
  and honest non-claims;
- [`AGENTS.md`](AGENTS.md) §15 — delivery requirements and submission deliverables (`SUB-001`–`SUB-007`);
- [`docs/DEVELOPMENT_ROADMAP.md`](docs/DEVELOPMENT_ROADMAP.md) §4 (PH-12) — deployment and final
  review phase.

When a deployment exists and passes verification, this README will be updated with the live URL,
verified setup/run commands, environment variable names (placeholders only), deployment notes and
Admin credential **placeholders** only (`NFR-048`, `SUB-005`). Real Admin credentials are shared
only through the assignment submission channel (`SUB-001`), never in this repository.

---

## Current Project Status

**Status as of 17 December 2026: planning stage — no implementation started.**

| Area | Status |
|---|---|
| Requirement source | `Assignment-10.pdf` (Assignment-10_CAT_0015) exists |
| Planning documentation | `AGENTS.md`, 17 planning documents (including `docs/DESIGN.md`) and the documentation audit report in `docs/`, and this README exist |
| Implementation phase | Planning only — roadmap phases **PH-01–PH-12** are all **Planned — not started** |
| Client application | Not started — no `client/` directory or code exists |
| Server API | Not started — no `server/` directory or code exists |
| Database | Design documented only — no database or collection created; no indexes provisioned |
| npm dependencies | None installed — no `package.json` or lockfile exists |
| Environment files | None created — no `.env` or `.env.example` exists |
| Tests | None executed; no test tooling installed (Pending T1); all planned scenarios **Not run** |
| Acceptance criteria | **0 of 169 passed** — all **Not verified** (some assertions blocked by pending decisions) |
| Graded challenges 1–3 | Specified in documentation only — not implemented |
| Deployment | None — no live URL, hosting or production environment exists |
| Optional features (`OPT-001`–`OPT-004`) | Out of scope — not planned or built |

### What exists today

- `AGENTS.md` — operating contract and source-of-truth hierarchy for contributors and AI agents.
- `docs/` — 17 approved planning documents covering overview, requirements, architecture, database
  schema, API contracts, authentication, business logic, payment workflow, AI integration, the design
  system (`DESIGN.md`), UI/UX guidelines, testing strategy, security guidelines, development roadmap,
  environment variables, deployment guide and acceptance criteria, plus `DOCUMENTATION_AUDIT.md`
  (audit report and PDF cross-check).
- `Assignment-10.pdf` — the original assignment requirement document.
- `PRODUCT.md` — Impeccable product-truth summary captured from the approved documents; it defers to
  `Assignment-10.pdf` → `AGENTS.md` → `docs/` → `README.md`, resolves no Pending Decision and defines
  no visual tokens of its own (the approved visual direction and tokens are in `docs/DESIGN.md`,
  **D1** resolved 2026-12-17).
- `.impeccable/` and `.opencode/` — Impeccable design-skill tooling installed for this project
  (project config with `buildPath: "code"`, the `.impeccable/design.json` sidecar generated from
  `docs/DESIGN.md`, empty tooling work directories, skill and command files); tooling only, not
  application code.
- `README.md` — this planning-stage overview.

### What does not exist yet

No application code, UI pages, API endpoints, database collections, package manifests, lockfiles,
npm dependencies, test suite, CI/CD pipeline, deployed environment, live URL, verified build/run
commands or production credentials exist. No feature, endpoint, page, test or security control may
be described as implemented, verified or complete until implementation and recorded verification
exist (see `AGENTS.md` §16).

### Open decisions gating implementation

Platform-level **Pending Decisions `#1`–`#15`** in `AGENTS.md` §13.1:

1. Payment provider (SSLCommerz or Stripe)
2. AI provider (Gemini or other)
3. "Quotation" terminology in the assignment
4. Price snapshot on booking
5. Manager onboarding mechanism
6. Admin profile page
7. Image storage
8. Refund workflow
9. Booking issue reporting
10. Event types list
11. Featured-package selection rule
12. Charts library
13. Package deletion strategy
14. Guest-count validation
15. Selection of optional features (currently out of scope)

Document-series decisions (`A1`–`A8`, `Q1`–`Q10`, `AI-1`–`AI-8`, `SG-1`–`SG-10`, `T1`–`T4`,
`U1`–`U2`, `EV-1`–`EV-4`, `RM-1`–`RM-2`, `DG-1`–`DG-6`, authentication items and the D-series)
are tracked in their owning documents and indexed in `AGENTS.md` §13.2. `UI_UX_GUIDELINES.md` **D1**
(design direction and final tokens) was resolved on 2026-12-17 and recorded in
[`docs/DESIGN.md`](docs/DESIGN.md); its D2–D3 and all other series items remain open. Unresolved
decisions block only the related work; they are never silently resolved in code.

---

## Working in This Repository

Before changing code or documentation, read [`AGENTS.md`](AGENTS.md) in full and the documents mapped
to your task in its §12.2 reading map. In summary:

- **Priority order when sources disagree:** `Assignment-10.pdf` → `AGENTS.md` → approved files in
  `docs/` → `README.md` → existing code (implementation detail only, never requirements).
- **Documentation first.** Do not silently change architecture, a business rule, an API shape, a
  field, a status, a role, a route, an environment variable name or a dependency; record the decision
  in `docs/` before or with the change.
- **No invented rules.** If the assignment is silent or ambiguous, record a Pending Decision and
  continue only with unaffected work. Report conflicts before implementing the conflicting part.
- **No unapproved dependencies or overengineering.** New dependencies require a documented decision
  with the requirement they serve and why approved tools cannot cover it.
- **Honest verification only.** Report what was actually executed and observed; label everything
  else **Not run / Not verified**. Never claim a test, build, deployment or acceptance criterion
  passed without recorded evidence.
- **No secrets in the repository.** Use placeholders only; never commit real credentials, tokens,
  connection strings or Admin passwords.
- **Correct next step for work:** follow the phase order and completion criteria in
  [`docs/DEVELOPMENT_ROADMAP.md`](docs/DEVELOPMENT_ROADMAP.md), which begins at PH-01 (project
  foundation and configuration) and ends at PH-12 (deployment and final review).

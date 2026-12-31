# CaterPro — System Architecture

**Scope of this document:** how the system is structured and how its parts cooperate — deployment
shape, frontend and backend layering, communication, auth flow, integration boundaries, error handling
and data movement.
**Derived from:** `Assignment-10.pdf`, `AGENTS.md`, `docs/REQUIREMENTS.md`.
**Not covered here:** endpoint-by-endpoint contracts (`docs/API_DOCUMENTATION.md`), field-level
schemas (`docs/DATABASE_SCHEMA.md`), permission tables in detail (see `AGENTS.md` §6 and
`docs/REQUIREMENTS.md` §1).
**Status of this document:** architecture design. Requirements are cited by ID where they drive a
decision; design choices are labelled **Architecture Decision** and must be confirmed before the
related code is written.

---

## 1. Architecture Principles

1. **Modular monolith, two deployables.** A Next.js client and an Express server. No microservices,
   no message queues, no event buses, no service registry.
2. **Routes → Controllers → Services → Models.** Every backend feature follows this one path.
   Business rules live only in services; controllers stay thin.
3. **The backend is the source of truth** for money, statuses, permissions and identity
   (`FR-167`, `FR-168`, `FR-196`).
4. **One job per module.** Packages, bookings, payments, AI and analytics are separate modules with
   explicit boundaries and almost no cross-imports except through services.
5. **Simple first.** Plain functions, plain Mongoose models, explicit dependencies. No dependency
   injection container, no CQRS, no generic repository layer over Mongoose.
6. **Secure by default.** Protected endpoints pass through token verification, role checks and
   ownership checks before reaching a service.
7. **Explicit boundaries for external providers** (payment gateway, AI provider) so either can be
   swapped without touching business logic.

---

## 2. High-Level Architecture

CaterPro is a three-tier web application: browser → Next.js client → Express REST API → MongoDB, with
three external services reached only from the backend except for user-facing auth and payment
redirects.

```mermaid
flowchart LR
    U["User browser (customer, manager, admin)"]

    subgraph CLIENT["Next.js client — App Router"]
        UI["Pages and components"]
        AUTH["BetterAuth handler /api/auth/*"]
        APIC["Typed API client lib/api.ts"]
    end

    subgraph SERVER["Express server — JavaScript ES Modules"]
        MW["Auth, role, validation middleware"]
        MOD["Feature modules: packages, bookings, payments, analytics, AI"]
        GW["Payment gateway adapter"]
    end

    DB[("MongoDB")]
    PG["Payment gateway (SSLCommerz or Stripe)"]
    AI["AI provider (Gemini or other)"]
    GOOG["Google OAuth"]

    U --> UI
    UI --> AUTH
    UI --> APIC
    AUTH -->|"MongoDB adapter"| DB
    APIC -->|"HTTPS REST + Bearer JWT, /api/v1"| MW
    MW --> MOD
    MOD -->|"Mongoose"| DB
    MOD --> GW
    GW -->|"initiate and verify"| PG
    PG -->|"callback / IPN to server"| MW
    MOD -->|"server-side call with real package data"| AI
    U -.->|"redirect"| PG
    U -.->|"OAuth redirect"| GOOG
    GOOG -.-> AUTH
```

### Component responsibilities

| Component | Owns | Never does |
|---|---|---|
| **Next.js client** | Rendering, routing, role-aware dashboards, forms and client-side Zod validation, session handling through BetterAuth, calling the API, presenting loading/empty/error states | Calculate book amounts, decide permissions, call payment or AI providers directly, hold secrets |
| **BetterAuth handler** (inside the client app) | Registration, login, Google sign-in, sessions, JWT issuance, MongoDB adapter access for identity collections | Business logic for packages, bookings or payments |
| **Express server** | Business rules, server-side validation, authorisation, amount calculation, status transitions, payment session creation and verification, AI orchestration, aggregation analytics | Render HTML, manage login sessions or BetterAuth cookies |
| **MongoDB** | Persistent storage of identity, packages (with embedded menus), categories, bookings, transactions, reviews | Application logic |
| **Payment gateway** | Collecting money; sending signed callbacks | Being trusted without server-side verification |
| **AI provider** | Generating assistant text from the grounded context it is given | Reading the database or inventing package facts |

**Architecture Decision (deployment):** two deployables — the Next.js app and the Express API — each
with its own environment variables and its own process manager in production.

---

## 3. Client–Server Communication

- **Protocol:** HTTPS, JSON only.
- **Base path:** `/api/v1` on the Express server (`AGENTS.md` §8).
- **Authentication of API calls:** `Authorization: Bearer <JWT>` issued by BetterAuth's JWT plugin
  (`FR-025`, `FR-026`). The BetterAuth session cookie stays on the client origin and is never sent to
  Express.
- **CORS:** the Express server allows only the configured client origin; credentials are not shared
  across origins. Production must show no CORS errors (`NFR-040`).
- **Fetching:** every request goes through the single typed API client `lib/api.ts`. Components never
  call `fetch` directly (`AGENTS.md` §10). The client attaches the token, serialises query parameters
  for search/filter/sort/pagination, and normalises errors.
- **Server Components vs Client Components:** static and public content is rendered by Server
  Components. Anything that requires the user's token (dashboards, booking forms, payment buttons)
  either runs in a Client Component through the API client, or the Server Component forwards the
  session's token. **Pending Decision A1** — confirm token forwarding strategy for Server Components.
- **No server-to-server calls from Next.js to Express for writes.** The browser is the only caller of
  the business API, which keeps the authorisation model single-source.

### Request lifecycle

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js client
    participant E as Express API
    participant D as MongoDB

    B->>N: Open a private page or trigger an action
    N->>N: Read BetterAuth session and obtain JWT
    N->>E: Request /api/v1/... with Bearer JWT
    E->>E: verifyToken using BetterAuth JWKS
    E->>D: Load current user for role and active status
    E->>E: requireRole, then Zod validation
    E->>D: Service reads or writes through Mongoose model
    D-->>E: Documents or aggregation result
    E->>E: Ownership check and response shaping
    E-->>N: success, message, data
    N-->>B: Update UI, toast, or redirect
```

All steps after the JWT check are mandatory for protected endpoints. Public read endpoints (package
catalogue, package details) skip the auth steps.

---

## 4. Frontend Architecture

Next.js **App Router** with TypeScript. Rendering is Server Components by default; a `"use client"`
boundary is placed at the smallest interactive unit (a form, a filter bar, a chat widget, a payment
button).

### Layers

| Layer | Location | Responsibility |
|---|---|---|
| Routes and layouts | `app/` | URL structure, route groups, page composition, loading and error boundaries |
| Auth handler | `app/api/auth/[...all]/route.ts` | Hosts BetterAuth endpoints (login, register, OAuth callback, session, JWT, JWKS) |
| Feature components | `components/<feature>/` | Package cards, booking tables, forms, AI chat, analytics widgets |
| Shared UI | `components/ui/`, `components/shared/` | shadcn/ui primitives, skeletons, empty states, confirmation dialog, stat cards |
| Layout | `components/layout/` | Responsive navbar with auth-aware menu, footer with UI-only newsletter |
| API client | `lib/api.ts` | One place for base URL, token attachment, query building, error normalisation, typed responses |
| Auth clients | `lib/auth.ts` (server config), `lib/auth-client.ts` (browser) | BetterAuth instance and hooks |
| Validators | `lib/validators/` | Zod schemas mirroring the server schemas for client-side feedback |
| Hooks and types | `hooks/`, `types/` | Reusable data-fetching hooks; shared TypeScript interfaces for API payloads |

### Route groups

| Group / path | Contents | Guard |
|---|---|---|
| `(site)/` | Home, `/packages`, `/packages/[id]`, `/about`, `/contact` | None |
| `(auth)/` | `/login`, `/register` | Redirects away if already signed in |
| `dashboard/customer/` | Overview, packages, bookings, booking details, profile (`FR-084`–`FR-100`) | Customer only |
| `dashboard/manager/` | Overview, packages, bookings, events, payments, profile (`FR-101`–`FR-133`) | Manager only |
| `dashboard/admin/` | Overview, managers, customers, packages, categories, bookings, transactions (`FR-134`–`FR-163`) | Admin only |
| `not-found.tsx`, `unauthorized/page.tsx` | Custom 404 and access-denied pages with a home button (`FR-043`–`FR-045`) | None |

### Dashboard shell

Every dashboard is a full-width layout with a responsive sidebar, header, profile section and main
content area (`NFR-019`–`NFR-027`). One shared `dashboard/layout.tsx` renders the shell and runs the
role guard; each role's sub-layout supplies its own navigation items. Guards wait for the session to
load before deciding, so a refresh on a private route never bounces a signed-in user to login
(`NFR-043`).

### State and data fetching

- Server data is fetched through the API client, with per-view loading and error state.
- Local state is React state. **No global state library** is introduced unless a recorded decision
  proves it necessary (`AGENTS.md` §3).
- Forms use controlled inputs with a Zod schema; server-side validation errors are mapped back to the
  relevant fields.
- Animations use Motion only where they carry meaning; `prefers-reduced-motion` is respected.

---

## 5. Backend Architecture

Express, JavaScript ES Modules, one feature module per business area. Every module follows the same
four-layer path:

```mermaid
flowchart TB
    R["Route — HTTP method + path + middleware list"] --> MW["Middleware — verifyToken, requireRole, validate Zod, ownership"]
    MW --> C["Controller — read request, call service, send response envelope"]
    C --> S["Service — business rules, status transitions, aggregation, gateway and AI calls"]
    S --> M["Model — Mongoose schema, indexes, no business logic"]
    M --> DB[("MongoDB")]
```

### Layer rules

| Layer | May do | Must not do |
|---|---|---|
| **Route** | Declare path, attach middleware and controller | Contain logic or touch models |
| **Middleware** | Verify token, check role, validate body/params/query with Zod, check ownership preconditions, wrap async errors | Query business collections beyond auth lookup |
| **Controller** | Extract request data, call one service function, return the standard envelope with an HTTP status | Contain business rules, calculate money, call Mongoose directly |
| **Service** | Enforce business rules, calculate totals, transition statuses, run aggregations, call gateway adapter or AI provider, coordinate multiple models | Know about `req` or `res` |
| **Model** | Define schema, defaults, indexes, embedding (`menuItems`), minimal helpers | Enforce authorisation or call other services |

A small number of cross-cutting helpers sit in `utils/`: `AppError`, `asyncHandler` and the response
envelope builder.

### Feature modules

| Module | Service responsibilities | Key requirement IDs |
|---|---|---|
| **Categories** | CRUD, uniqueness of name, list for filters and home | `FR-150`–`FR-152` |
| **Packages** | CRUD owned by manager, visibility/availability, search–filter–sort–paginate query builder, embedded menu handling, safe deletion | `FR-065`–`FR-083`, `FR-101`–`FR-114`, `FR-144`–`FR-149` |
| **Bookings** | Submit request, server-side total calculation, accept / reject, cancel pending, event progress transitions, ownership checks | `FR-164`–`FR-175` |
| **Reviews** | Create for completed bookings only, list testimonials | `FR-060`, `FR-178` |
| **Payments** | Payment session creation, gateway verification, transaction recording, duplicate protection, awaiting-payment queries | `FR-179`–`FR-199` |
| **Analytics** | MongoDB aggregation pipelines for customer, manager and admin statistics | `FR-214`–`FR-220` |
| **AI Assistant** | Build grounded package context, call provider, return answer, error handling | `FR-200`–`FR-213` |
| **Profiles** | Customer profile updates; manager business and personal profile updates | `FR-099`, `FR-100`, `FR-131`–`FR-133` |
| **Admin – users** | List managers and customers, authorise managers, activate/deactivate, change roles with role-assignment guards | `FR-135`–`FR-143` |
| **Admin – oversight** | Cross-platform bookings and transactions listings with filters and detail views | `FR-153`–`FR-163` |

### Request pipeline (applied in order)

1. `express.json()` body parsing with a size limit.
2. CORS with a single configured origin.
3. Request logging (no secrets or tokens logged). On serverless hosts that invoke the exported app
   directly, `ensureDatabase` then opens or reuses the cached MongoDB connection for `/api/v1`
   requests before route-matched middleware.
4. Route-matched middleware: `verifyToken` → `requireRole(...)` → Zod `validate` → controller.
5. Ownership check inside the service or a dedicated ownership middleware for `/:id` routes
   (`FR-009`).
6. Global `notFound` handler (unknown API paths → JSON 404).
7. Global `errorHandler` — the only place that formats error responses.

### AI and payment adapters

External providers are wrapped in small adapter modules inside their feature folders
(`services/payments/gateway.js` plus one provider file; `services/ai/provider.js`). Services call the
adapter with plain data and receive a normalised result. Business logic never imports a provider SDK
directly, so the **Pending Decisions #1 (payment provider)** and **#2 (AI provider)** change one file,
not the module.

---

## 6. Database Interaction

MongoDB with Mongoose. The same database is used by BetterAuth (its own collections) and by Express
(business collections). Neither application edits the other's collections directly.

### Collections at a glance

| Collection | Owner | Shape notes |
|---|---|---|
| BetterAuth collections (user, session, account, verification) | BetterAuth | Role and profile fields are read by Express; never written by business services directly except through an explicit user-admin service |
| `categories` | Express | Admin-managed; referenced by packages |
| `packages` | Express | Manager and category references; `menuItems` **embedded array** (`FR-104`–`FR-108`); price per person; minimum guests; availability and visibility fields |
| `bookings` | Express | Customer, manager and package references; event data; stored price per person and server-calculated total (`FR-167`); booking status |
| `transactions` | Express | Booking reference; unique transaction ID (`FR-188`); amount, method, status, gateway reference, timestamps |
| `reviews` | Express | Customer, package, booking reference; only for completed bookings |

Field-level definitions belong to `docs/DATABASE_SCHEMA.md`.

### Access rules

- **Models only inside services.** Controllers never import Mongoose models.
- **Embedded menu items.** Menu items are a subdocument array of the package and are replaced or
  edited through the package service. There is no Menu collection or route (`FR-109`).
- **References + targeted lookups.** Bookings store references plus a snapshot of the agreed price
  and total (recommended design — **Pending Decision #4**). Lists use `.populate()` with explicit
  field projections; no unbounded nested population.
- **Aggregation pipelines for statistics** (`FR-214`–`FR-220`) live in the analytics service and run
  on the database — never reduce over fetched arrays in the browser (`FR-220`).
- **Indexes** are declared on the fields used most for filtering and lookup: package name, category
  and price; booking customer, manager, package and status; transaction booking and status; the
  unique transaction ID.
- **Atomic guards for payment.** Marking a booking paid uses a conditional update
  (for example "only if no successful transaction exists for this booking") so two callbacks cannot
  both produce `Paid` (`FR-190`, `FR-199`). Whether a multi-document transaction is required is
  settled when the payment provider is chosen.
- **Package deletion.** Soft delete / archive keeps historical booking references intact
  (`FR-114`; strategy is **Pending Decision #13**).
- **No client-supplied money or status.** Services accept only allowed input fields from validated
  request bodies and load everything else — price, total, status, owner — from the database.

---

## 7. Authentication and Authorization Flow

```mermaid
sequenceDiagram
    participant U as Browser user
    participant N as Next.js plus BetterAuth
    participant G as Google OAuth
    participant D as MongoDB
    participant E as Express API

    U->>N: Register or login with email, password or Google
    N->>G: OAuth exchange when Google is chosen
    N->>D: Create or read user; default role customer
    N->>U: Set session cookie; return session
    N->>U: Issue JWT through BetterAuth JWT plugin
    U->>E: API request with Authorization Bearer JWT
    E->>E: Verify signature and claims using BetterAuth JWKS
    E->>D: Read current role and active status
    E->>E: requireRole check
    E->>E: Ownership check in the service
    E-->>U: Data or 401 / 403
```

### Rules

- **Registration always yields `customer`** (`FR-002`, `FR-004`). No endpoint accepts a role from the
  request body for self-service operations.
- **BetterAuth is the identity issuer.** Express does not create sessions or accept passwords. It
  verifies the JWT with BetterAuth's documented JWKS verification method (`FR-027`) and then reads
  the user's **current** role and `active` flag from the database, so a promotion or deactivation by
  an Admin takes effect on the next request rather than waiting for token expiry.
- **Two gates on every protected endpoint:** `requireRole` answers "may this role call this at all",
  the service's ownership check answers "may this user touch this record". A manager requesting
  another manager's package gets `403`/`404`, and cross-user access is prevented at the data layer,
  not the UI (`FR-009`, `FR-010`).
- **Private routes in the client** mirror the role gate for user experience only. Hiding a route or
  button is never treated as authorisation.
- **Logout** clears the BetterAuth session and the client's token (`FR-023`). Session persistence
  across reload is the default BetterAuth cookie behaviour (`FR-022`, `NFR-043`).
- **Manager onboarding** (`FR-136`) — promotion of an existing customer or an admin-created manager
  is **Pending Decision #5**; the guard "only Admin may assign manager/admin roles" holds either way.

---

## 8. API Communication

The API is REST/JSON, versioned under `/api/v1`. Full contracts belong in `docs/API_DOCUMENTATION.md`; the module
grouping is:

| Prefix | Access | Main resources |
|---|---|---|
| `/api/v1/categories` | Public GET; Admin writes | List categories; CRUD |
| `/api/v1/packages` | Public GET; Manager owns writes; Admin oversight | List with search, filters, sort, pagination; detail; create, update, delete; visibility |
| `/api/v1/bookings` | Customer, Manager, Admin with ownership | Create request; list own; detail; cancel; accept / reject; advance event status |
| `/api/v1/reviews` | Public GET; Customer POST | Testimonials; review a completed booking |
| `/api/v1/payments` | Customer; Manager read; Admin read | Initiate payment; gateway callback and verification; history; transaction detail |
| `/api/v1/profiles` | Customer, Manager | Update own profile or business details |
| `/api/v1/analytics` | Role-scoped | Customer, manager and admin dashboard statistics |
| `/api/v1/ai` | Customer — guest access is **Pending Decision A5** | Assistant chat endpoint |
| `/api/v1/admin` | Admin only | Managers, customers, role changes, deactivation, all bookings, all transactions |

Conventions (from `AGENTS.md` §8):

- **Success envelope:** `{ "success": true, "message": "...", "data": ... }`.
- **Error envelope:** `{ "success": false, "message": "...", "errors": [...] }` where `errors` lists
  field-level validation issues when applicable.
- **Query parameters** carry search, category, price range, sort and page for package listings and
  the filters for admin listings (`FR-083`, `FR-145`, `FR-155`).
- **Status codes:** `200`/`201` success, `400` validation failure, `401` unauthenticated, `403`
  forbidden or not owned, `404` missing, `409` conflict (duplicate payment attempt), `502` upstream
  gateway/provider failure, `500` unexpected.
- **Idempotency:** payment initiation and callback handling check existing state before acting
  (`FR-190`).
- **Version in path** so a future breaking change never breaks the deployed client.

---

## 9. Payment Integration Boundaries

Payment follows the **pay-after-completion** model (`FR-179`–`FR-199`). The gateway is an external
system with untrusted inputs; only the payments service may write payment state.

```mermaid
sequenceDiagram
    participant C as Customer browser
    participant E as Express payments module
    participant D as MongoDB
    participant P as Payment gateway

    C->>E: Request payment for booking id
    E->>D: Load booking and package
    E->>E: Check owner, status Completed, no successful payment
    E->>E: Compute amount from server-side booking total
    E->>D: Create transaction Pending with unique transaction ID
    E->>P: Initiate session with amount and transaction ID
    P-->>C: Hosted payment page
    C->>P: Pay full amount
    P->>E: Server callback or IPN with signed payload
    E->>P: Validate signature and confirm transaction server-side
    E->>D: Conditional update to Paid only if still unpaid
    E-->>C: Redirect to result page showing verified status from the API
```

### Boundary rules

- **Inbound to payments module:** only customer booking ID and the gateway's callback data. No amount,
  price or status from the client is accepted (`FR-168`, `FR-196`).
- **Outbound to gateway:** amount and transaction ID the server itself derived from the stored booking
  (`FR-180`, `FR-187`–`FR-188`).
- **Client result pages are presentation only.** They display whatever the API reports after
  verification; the redirect query string is never treated as proof of payment (`FR-191`, `FR-192`).
- **Only the verification path sets `Paid`.** No manager or admin endpoint can set it (`FR-198`).
- **Duplicate prevention** at three points: refuse initiation when a paid transaction exists; refuse a
  second initiation while a pending one is active; make the final update conditional so concurrent
  callbacks cannot both succeed (`FR-190`, `FR-199`).
- **Provider choice** (SSLCommerz or Stripe — **Pending Decision #1**) lives behind
  `services/payments/gateway.js`; credentials and sandbox/production URLs are environment variables.
- **Refunds** — the status exists (`FR-189`) but no process is specified (**Pending Decision #8**).
  No refund endpoint is designed yet.

---

## 10. AI Integration Boundaries

The CaterPro Assistant is mandatory (`FR-200`–`FR-213`). The AI provider is called **only** from the
Express AI module; the API key never reaches the browser (`FR-210`).

```mermaid
sequenceDiagram
    participant C as Customer chat widget
    participant E as Express AI module
    participant D as MongoDB
    participant A as AI provider

    C->>E: POST /api/v1/ai/chat with the customer message
    E->>E: verifyToken, validate message, apply rate limit
    E->>D: Load visible, non-deleted packages with prices and menu items
    E->>E: Build grounding context and instructions from real data
    E->>A: Chat request with context and message
    A-->>E: Generated answer
    E-->>C: Answer text, grounded in loaded packages
```

### Boundary rules

- **Read-only.** The AI module never writes to the database and cannot change booking, payment or
  package state.
- **Grounded context per request.** Package facts are loaded through the package service at request
  time, projected to the fields needed (name, category, price per person, minimum guests, short menu
  summary, availability). The assistant recommends only from that set (`FR-202`, `FR-207`).
- **System instructions forbid inventing prices or availability** and tell the assistant to say when
  no package fits the stated budget or requirements (`FR-208`).
- **The AI module owns:** provider adapter, prompt/context builder, timeouts, mapping provider
  failures to a friendly message (`FR-213`), rate limiting (suggested — see `AGENTS.md` §11).
- **The AI module does not own:** package data (reads through the package service), chat
  persistence, or customer identity beyond authentication.
- **Chat history persistence is not specified** in the assignment — **Pending Decision A2**. The
  default design keeps the conversation in the browser session for the current page.
- **Provider choice** (Gemini or another — **Pending Decision #2**) lives behind
  `services/ai/provider.js`.

---

## 11. Error-Handling Strategy

Three layers, each with one responsibility.

### Backend

| Failure | Produced by | Response |
|---|---|---|
| Zod validation failure | `validate` middleware | `400` with field errors |
| Invalid or expired JWT | `verifyToken` | `401` |
| Wrong role, or resource not owned | `requireRole` / service ownership check | `403` |
| Missing resource | Service (`AppError(404)`) | `404` |
| Duplicate or invalid state transition (e.g. paying twice) | Service | `409` |
| Mongoose validation or duplicate key | `errorHandler` mapping | `400` / `409` |
| Gateway or AI provider failure | Adapter, rethrown as `AppError(502)` | `502` with friendly message |
| Anything unexpected | `errorHandler` fallback | `500` generic message; details logged server-side only |

- All async controllers are wrapped so rejected promises reach the single global error handler.
- Errors share the envelope `{ success: false, message, errors? }`; stack traces appear only in
  development logs, never in responses (`NFR-032`, `NFR-033`).

### Frontend

| Source | Handling |
|---|---|
| API client receives `success: false` | Throws a typed `ApiError` carrying status and message |
| `401` | Prompt re-authentication; redirect to login only on explicit action |
| `403` | Render the unauthorized state or redirect to `/unauthorized` (`FR-044`) |
| `404` on a page resource | `not-found.tsx` (`FR-043`) |
| `400` with field errors | Inline messages on the matching form fields (`NFR-034`) |
| `5xx` / network failure | User-friendly message with retry where appropriate (`NFR-032`) plus a toast |
| Failed user action | Error toast (`NFR-035`) |
| Unexpected render error | Route-level `error.tsx` boundary with a return-home button (`FR-045`) |

---

## 12. Data Flow Between Major Modules

| Flow | Path | Requirement IDs |
|---|---|---|
| **Category → catalogue** | Admin creates a category → packages reference it → category dropdown in package form, catalogue filter, home page category cards | `FR-058`, `FR-076`, `FR-150`–`FR-152` |
| **Package → discovery** | Manager creates or updates a package with embedded menus → appears in `/packages`, search/filter results, featured section and package details | `FR-051`, `FR-065`–`FR-074`, `FR-101`–`FR-112` |
| **Booking request** | Customer submits event details and guest count → bookings service reads package price from the database → computes total → stores pending booking → appears in customer "My Bookings" and manager request queue | `FR-088`, `FR-117`, `FR-164`–`FR-169` |
| **Decision** | Manager accepts or rejects → booking becomes Confirmed or Rejected → customer sees updated status and notification | `FR-119`, `FR-170`, `FR-171`, `FR-175` |
| **Delivery** | Manager advances Confirmed → Preparation → In Progress → Completed → customer progress view updates → payment option unlocks | `FR-092`, `FR-125`, `FR-126`, `FR-174`, `FR-186` |
| **Payment** | Customer pays a Completed booking → payments service creates a transaction → gateway callback verified → payment becomes Paid → visible in customer history, manager payments, admin transactions; awaiting-payment list shrinks | `FR-183`–`FR-195` |
| **Analytics** | Bookings and transactions collections → aggregation pipelines → customer, manager and admin overview cards and charts | `FR-084`, `FR-115`, `FR-134`, `FR-214`–`FR-220` |
| **Review** | Customer reviews a completed booking → review stored → testimonials on home page if available | `FR-060`, `FR-178` |
| **AI Assistant** | Customer message → AI module loads real available packages → provider answer with recommendations → chat UI renders answer | `FR-200`–`FR-213` |

**Invariant across flows:** modules do not write each other's collections directly. Bookings owns
booking status, payments owns payment status, packages owns package data. Other modules read through
the owning service or via read-only queries.

---

## 13. Suggested Folder Structure

### Client

```
client/
├── app/
│   ├── layout.tsx                      # Root layout: providers, base styles
│   ├── not-found.tsx                   # Custom 404 (FR-043)
│   ├── unauthorized/page.tsx           # Access-denied page (FR-044)
│   ├── api/auth/[...all]/route.ts      # BetterAuth handler
│   ├── (site)/
│   │   ├── layout.tsx                  # Public layout (Navbar + Footer shell)
│   │   ├── page.tsx                    # Home
│   │   ├── packages/page.tsx           # All Catering Packages
│   │   ├── packages/[id]/page.tsx      # Package details
│   │   ├── about/page.tsx
│   │   └── contact/page.tsx
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   └── dashboard/
│       ├── layout.tsx                  # Shared shell and role-aware guard
│       ├── customer/
│       │   ├── page.tsx                # Overview
│       │   ├── packages/page.tsx
│       │   ├── bookings/page.tsx
│       │   ├── bookings/[id]/page.tsx
│       │   └── profile/page.tsx
│       ├── manager/
│       │   ├── page.tsx                # Overview
│       │   ├── packages/page.tsx
│       │   ├── bookings/page.tsx
│       │   ├── events/page.tsx
│       │   ├── payments/page.tsx
│       │   └── profile/page.tsx
│       └── admin/
│           ├── page.tsx                # Overview
│           ├── managers/page.tsx
│           ├── customers/page.tsx
│           ├── packages/page.tsx
│           ├── categories/page.tsx
│           ├── bookings/page.tsx
│           └── transactions/page.tsx
├── components/
│   ├── ui/                             # shadcn/ui primitives
│   ├── layout/                         # Navbar, mobile menu, footer
│   ├── home/                           # Hero, featured packages, how-it-works, categories, testimonials, CTA
│   ├── packages/                       # Package card, menu item, filter bar, package form with menu editor
│   ├── bookings/                       # Booking form, status badge, timeline, booking tables
│   ├── payments/                       # Pay button, payment result, payment history table
│   ├── ai/                             # Assistant chat launcher and conversation panel
│   ├── dashboard/                      # Sidebar, header, stat card, chart container, data table, profile form
│   └── shared/                         # Empty state, skeletons, confirm dialog, page header
├── lib/
│   ├── auth.ts                         # BetterAuth server configuration
│   ├── auth-client.ts                  # BetterAuth browser client
│   ├── api.ts                          # Typed API client and error normalisation
│   ├── validators/                     # Zod schemas mirroring the server
│   └── utils.ts
├── hooks/                              # Reusable data and UI hooks
├── types/                              # API entity and payload types
├── public/                             # Logo, illustrations, static assets
└── next.config.* / tsconfig.json / package.json
```

### Server

```
server/
├── src/
│   ├── server.js                       # Process-host entry: starts HTTP server after DB connection
│   ├── app.js                          # Default-exported Express app (shared by server.js and serverless hosts)
│   ├── config/
│   │   ├── env.js                      # Loads and validates environment variables
│   │   └── db.js                       # Mongoose connection, cached across requests/invocations
│   ├── routes/
│   │   ├── index.js                    # Mounts each router under /api/v1
│   │   ├── category.routes.js
│   │   ├── package.routes.js
│   │   ├── booking.routes.js
│   │   ├── review.routes.js
│   │   ├── payment.routes.js
│   │   ├── profile.routes.js
│   │   ├── analytics.routes.js
│   │   ├── ai.routes.js
│   │   └── admin.routes.js
│   ├── controllers/                    # One controller per resource; thin request/response adapters
│   ├── services/
│   │   ├── category.service.js
│   │   ├── package.service.js
│   │   ├── booking.service.js
│   │   ├── review.service.js
│   │   ├── profile.service.js
│   │   ├── analytics.service.js
│   │   ├── admin.service.js
│   │   ├── payments/
│   │   │   ├── payment.service.js
│   │   │   └── gateway.js              # Provider adapter, chosen in Pending Decision #1
│   │   └── ai/
│   │       ├── ai.service.js
│   │       ├── context.js              # Builds grounded package context
│   │       └── provider.js             # Provider adapter, chosen in Pending Decision #2
│   ├── models/                         # Mongoose schemas: category, package, booking, transaction, review
│   ├── middleware/
│   │   ├── verifyToken.js
│   │   ├── requireRole.js
│   │   ├── validate.js                 # Runs a Zod schema against body, query or params
│   │   ├── ensureDatabase.js           # Opens/reuses the cached DB connection before /api/v1 routes
│   │   ├── errorHandler.js
│   │   └── notFound.js
│   ├── validators/                     # Zod schemas per resource and action
│   ├── constants/                      # Status values and role names in one place
│   └── utils/
│       ├── AppError.js
│       ├── asyncHandler.js
│       └── apiResponse.js
├── package.json
└── .env.example
```

This structure extends the layout in `AGENTS.md` §4 with `constants/` and provider sub-folders; both
are consistent with the layer rules in §5.

---

## 14. Architecture Decisions and Rationale

Each decision is marked **Mandated** (driven by the assignment or `AGENTS.md`) or **Decision**
(ours to make).

| # | Decision | Type | Rationale | Trade-off accepted |
|---|---|---|---|---|
| AD-01 | Two deployables: Next.js client and Express server, one MongoDB database | Mandated by the assignment's stack and separate repository submission | Matches the required tech stack and lets each side deploy and scale independently | Two deployments and two environment configurations to maintain |
| AD-02 | Modular monolith with feature modules | Decision | One codebase, straightforward debugging, no distributed-system failure modes | Modules share a process; boundaries must be kept by discipline |
| AD-03 | Routes → Controllers → Services → Models | Decision | Predictable placement for every feature; business rules are testable without HTTP | A little boilerplate per module |
| AD-04 | BetterAuth hosted in the Next.js client with the MongoDB adapter; Express is a resource server verifying BetterAuth JWTs through JWKS | Decision | Follows the documented BetterAuth JWT plugin flow and the assignment's instruction to verify tokens on Express | Express depends on the client's JWKS endpoint being reachable |
| AD-05 | Middleware loads the user's current role and active status from the database on each protected request | Decision | Role changes and manager deactivation take effect immediately, not at token expiry | One extra lookup per authenticated request |
| AD-06 | Ownership checks in services, not only role checks | Mandated (`FR-009`, `FR-010`) | A manager can only touch own packages, bookings and events; customers only see own bookings | Every query must carry the owner filter |
| AD-07 | Menu items embedded in the package document | Mandated (`FR-104`–`FR-109`) | The assignment defines menus as part of a package with no separate route; one read returns the complete package | Editing a menu writes the parent package; menu items cannot be shared across packages |
| AD-08 | Server-side calculation and snapshot of booking price and total | Mandated to calculate server-side (`FR-167`); snapshot is **Pending Decision #4** | Customers see one stable amount; frontend manipulation is impossible | A later package price change does not alter existing bookings |
| AD-09 | Soft delete or archive for packages with booking history | Mandated constraint (`FR-114`); strategy **Pending Decision #13** | Historical bookings keep resolvable package references | Deleted packages need visibility rules in listings |
| AD-10 | Aggregation pipelines in the analytics service | Mandated (`FR-220`) | Statistics are computed close to the data and stay correct at scale | Pipeline logic is less familiar to junior contributors and needs clear comments |
| AD-11 | Payment gateway behind a single adapter; only the payments service writes payment status | Decision | Provider choice is still open; verification and duplicate protection live in one place | One more indirection file |
| AD-12 | AI provider behind an adapter; grounded package context built server-side per request | Mandated boundary (`FR-207`, `FR-208`, `FR-210`) | The assistant can never see a stale embedded price and the API key never ships to the browser | Each chat message costs one database read; no long-lived conversation memory by default |
| AD-13 | REST/JSON with a fixed response envelope under `/api/v1` | Decision (`AGENTS.md` §8) | Simple, cacheable reads, easy to test with any HTTP client; consistent client error handling | Less flexible than GraphQL for bespoke views — not needed here |
| AD-14 | Single typed API client in `lib/api.ts`; Server Components by default | Decision (`AGENTS.md` §10) | One place for auth header, query building and errors; less JavaScript shipped | Server Component token forwarding still to confirm (**Pending Decision A1**) |
| AD-15 | Zod schemas on both sides; server schema is authoritative | Mandated validation on both sides (`NFR-034`) | Immediate client feedback plus a non-bypassable server check | Schemas are maintained in two languages (TypeScript client, JavaScript server) |
| AD-16 | One global error handler and typed `ApiError` on the client | Decision (`AGENTS.md` §8, §11) | Every failure gets a consistent status, message and envelope; no stack traces leak | Controllers must route every failure through the handler |

### Client form dependencies (recorded dependency decision)

The approved stack requires **React Hook Form + Zod** for client forms (`AGENTS.md` §3, §10;
`UI_UX_GUIDELINES.md` §1, §12) and BetterAuth uses Zod-compatible Standard Schema validation. The
client therefore adds these direct runtime dependencies: `react-hook-form`, `@hookform/resolvers`
and `zod` (already present transitively; declared directly because application code imports it).
They serve `FR-013`–`FR-018`, `NFR-034` and `AC-AUTH-01`/`AC-AUTH-02`/`AC-VAL-01` by providing
accessible inline validation, error mapping and focus management on the registration form and all
later forms. The approved stack names them, so no alternative form/validation library was selected;
no state library or extra schema translator is added. Maintenance accepts the usual lockfile and
security-update obligation for these packages; no secrets or client bundle exposure are introduced.

### Deliberately not used

Microservices, an API gateway, message brokers or event buses, dependency-injection containers,
repository-per-model abstraction over Mongoose, GraphQL, a global client state library, and generic
"base controller" inheritance. Each adds concepts without serving a requirement in
`docs/REQUIREMENTS.md`.

---

## 15. Open Architectural Decisions

These items are owned by this document and tracked in `AGENTS.md` §13.2. They must be confirmed
before the related code is written.

| ID | Decision | Recommendation |
|---|---|---|
| A1 | How Server Components obtain the BetterAuth JWT to call Express | Keep authenticated data fetching in Client Components through `lib/api.ts`; revisit only if a Server Component needs protected data |
| A2 | Whether AI chat history is persisted | Not specified by the assignment; keep conversation in the browser session for now |
| A3 | Rate-limiting mechanism for the AI endpoint | Simple in-memory or middleware-based limiter keyed by user ID; record choice with the AI provider decision |
| A4 | Image upload path and storage | Blocked by `AGENTS.md` Pending Decision #7; the package/profile services should accept image URLs behind a single field convention until storage is chosen |
| A5 | Whether the CaterPro Assistant is available to guests or only to signed-in customers | The assignment does not restrict it; recommend signed-in customers only so the endpoint can be rate-limited by user ID and stays aligned with `FR-200`'s customer framing |

Decisions already tracked in `AGENTS.md` §13 that this architecture depends on: **#1** payment
provider, **#2** AI provider, **#4** price snapshot, **#5** manager onboarding, **#7** image storage,
**#8** refunds, **#13** package deletion strategy.

# AGENTS.md — AI Development Instructions for CaterPro

This file is the operating contract for any AI coding agent (OpenCode or another tool) and any human
contributor working in this repository. **Read it fully before writing code, documentation,
configuration or commit messages.**

> **Repository status (as of this revision): planning stage only.** The repository root currently
> contains `AGENTS.md`, `Assignment-10.pdf`, `README.md` (planning-stage project overview),
> `PRODUCT.md` (Impeccable product-truth summary that defers to the approved sources), `docs/`
> (17 planning documents including `DESIGN.md`, and the documentation audit report), and tooling
> directories `.impeccable/` and `.opencode/` (Impeccable design skill and design-system sidecar).
> No `client/`, `server/`, `.gitignore`, `package.json`,
> lockfile, `.env` or `.env.example` exists yet. **No feature is implemented, tested, deployed or
> accepted.**
> Nothing in this repository may be described as complete until implementation and recorded
> verification exist (§16).

**How to use this file:** §1 source of truth · §2 project overview · §3 technology stack · §4 project
structure and doc index · §5 business rules · §6 auth and access control · §7 routes · §8 API · §9
database · §10 frontend and UI/UX · §11 security · §12 documentation-first workflow · §13 pending
decisions · §14 scope · §15 delivery · §16 definition of done · §17 AI tool rules · §18 architecture
principles · §19 backend conventions · §20 validation and errors · §21 testing · §22 naming · §23
dependency and simplicity rules.

---

## 1. Source of Truth and Conflict Handling

Priority order when any two sources disagree:

1. `Assignment-10.pdf` (Assignment-10_CAT_0015 — *CaterPro: Catering Service Management Platform*)
2. This file (`AGENTS.md`)
3. Approved files under `docs/` (see the document index in §4.1)
4. `README.md` (planning-stage overview; completed with verified details as work progresses)
5. Existing code (only for *implementation* detail, never for *requirements*)

> The requirement PDF is the only authority on features, workflows, statuses, routes, roles and
> business rules. Everything else in this repo is a translation of it.

- **Approved documentation is the source of truth.** `docs/` is the detailed layer under this file;
  the documents in §4.1 are approved and must be followed.
- **Only files that actually exist may be linked or described as existing.** `README.md` exists as a
  planning-stage overview; `docs/DESIGN.md` exists and defines the approved visual direction and design
  tokens; `client/` and `server/` do not exist yet.
- **Do not silently change architecture or business rules.** Any change to architecture, a business
  rule, an API shape, a collection or field, a status value, a role, a route, an environment variable
  name or a dependency requires a recorded decision in `docs/` before (or in the same change set as)
  the code. If the change is not approved, report it instead of implementing it.
- **If the assignment is silent or ambiguous, do not invent a rule.** Record it as a **Pending
  Decision** (§13) and continue only with the unaffected work.

### 1.1 Conflict reporting protocol

When two approved sources conflict, or a requirement contradicts itself (the "quotation" wording in
§13 #3 is the known example):

1. **Stop before implementing the conflicting part.** Do not pick a resolution in code.
2. **Report the conflict explicitly:** quote both sources (document + section/ID), for example
   `REQUIREMENTS.md FR-176` versus `FR-122`/`RST-001`.
3. **State the priority outcome:** `Assignment-10.pdf` wins; otherwise the higher source in the list
   above wins. If the higher source is silent, the detailed document's documented **assumption** is a
   working assumption only, not a decision.
4. **Propose the options** and record the open item in the owning document's pending table and in §13
   (if it is platform-level) before coding depends on it.
5. **Never weaken a requirement, business rule, security rule or acceptance criterion** to resolve a
   conflict. Never silently resolve pending items in implementation.

---

## 2. Project Overview (What CaterPro Is)

An online catering service management platform. Customers discover catering packages, submit booking
requests for events, track event progress, and pay the full amount **after** the service is delivered.
Catering businesses manage packages, menus, requests, confirmed events and revenue from a dedicated
dashboard. An Admin governs the platform.

**Three stakeholders — no others:**

| Role | Purpose (from assignment) |
|---|---|
| **Admin** | Manages the platform: catering managers, customers, categories, packages, bookings, transactions. |
| **Catering Manager** | Manages their packages (with embedded menus), booking requests, confirmed events, payments/revenue. |
| **Customer** | Explores packages, submits booking requests, tracks progress, pays after completion, reviews. |

**Mandatory graded challenges:**

- **Challenge 1** — package search, category/price filtering, sorting and pagination executed in the
  backend query, not in the browser (`FR-075`–`FR-083`).
- **Challenge 2** — JWT verification on Express compatible with BetterAuth plus role-based access
  control (`FR-025`–`FR-029`, `FR-001`–`FR-010`).
- **Challenge 3** — advanced analytics and statistics computed with MongoDB aggregation pipelines
  (`FR-214`–`FR-220`).

**Explicitly out of scope** (assignment forbids or never mentions them — do not build):

- Quotations, price negotiation, or manager-to-customer price discussion.
- Advance payment, partial payment, or installment payment.
- A standalone Menu Management page or menu route (menus live *inside* a package).
- Self-assigned roles. Users can never grant themselves Manager or Admin.
- Managers marking a booking as Paid manually.
- Client-side calculation of the final booking amount as a source of truth.
- Multi-vendor carts, delivery logistics, inventory/stock management, staff rostering.

---

## 3. Approved Technology Stack

Fixed by the project brief; the assignment permits these choices. Do not substitute alternatives.

| Layer | Decision |
|---|---|
| Frontend | Next.js **App Router**, TypeScript, Tailwind CSS, shadcn/ui, Motion (Framer Motion); React Hook Form + Zod for forms |
| Backend | Node.js + **Express.js**, JavaScript **ES Modules** |
| Database | MongoDB with Mongoose |
| Auth | **BetterAuth** + MongoDB adapter, email/password + Google social sign-in, JWT plugin |
| Authorization | Role-Based Access Control (RBAC) with BetterAuth-compatible JWT verification on Express |
| Validation | Zod (client **and** server; server schema is authoritative) |
| Payment | SSLCommerz **or** Stripe — one provider, **Pending Decision #1**; hidden behind an adapter |
| AI | Gemini API or another suitable provider — **Pending Decision #2**; called only from the backend through an adapter |
| Charts | Library **not chosen** — **Pending Decision #12**; charts required by `NFR-022` |
| Testing | Tooling **not chosen or installed** — **Pending Decision T1**; see §21 |
| UI/UX | Tailwind + shadcn/ui, held to the "Impeccable" quality bar from the project brief; visual direction and tokens in `docs/DESIGN.md` |

**Dependency rule:** any new runtime or dev dependency is a **documented decision**, not an
implementation detail. Record what is added, which requirement it serves, and why an approved tool
cannot cover it — in `docs/` — before installing it. See §23 for the full dependency and simplicity
rules. No packages are installed during documentation-only work.

---

## 4. Root Project Structure

**Actual repository root today:**

```
assignment-10/
├── .impeccable/              # Impeccable tooling: config.json, design.json sidecar, ignore-placeholder dirs
├── .opencode/                # OpenCode project tooling: Impeccable skill + command
├── AGENTS.md                 # this operating contract
├── Assignment-10.pdf         # requirement source of truth
├── PRODUCT.md                # Impeccable product truth (defers to the approved sources)
├── README.md                 # planning-stage project overview (to be completed as work progresses)
└── docs/                     # 17 planning documents (including DESIGN.md) + audit report (§4.1)
```

`PRODUCT.md`, `.impeccable/` and `.opencode/` were created by `npx impeccable install` and the
Impeccable `init` flow. `.impeccable/design.json` is the Impeccable design-system sidecar generated
from `docs/DESIGN.md` (schema version 2; tooling only, not a second source of token values). They
are tooling files only, not application code, and they resolve no Pending Decision (`PRODUCT.md`
defers to the authority order in §1). `client/`, `server/`,
`.gitignore`, `.env` and `.env.example` are **planned** and do not exist yet.
The combined `client/` + `server/` layout is the working target; whether the two submission links
use one repository or two separate repositories is **Pending RM-1**.

### 4.1 Documentation index (all files exist; planning only)

| Document | Purpose | IDs / decisions owned |
|---|---|---|
| `docs/PROJECT_OVERVIEW.md` | Introduction, problem, vision, users, modules, stack responsibilities, scope, constraints | — |
| `docs/REQUIREMENTS.md` | Normative requirement register from the assignment: `FR-001`–`FR-220`, `NFR-001`–`NFR-048`, `RST-001`–`RST-014`, `SUB-001`–`SUB-007`; optional `OPT-001`–`OPT-004`; ambiguities (§18) | Requirement IDs, source ambiguities |
| `docs/SYSTEM_ARCHITECTURE.md` | Architecture principles, client/server layers, communication, folder structure, AD-01–AD-16, deliberately-not-used list | Pending A1–A5 |
| `docs/DATABASE_SCHEMA.md` | Collections, fields, indexes, relationships, integrity rules | Design decisions D1–D9; schema questions |
| `docs/API_DOCUMENTATION.md` | Endpoint contracts under `/api/v1`, access levels, envelope, validation, status values, endpoints deliberately not designed | Pending A6–A8 |
| `docs/AUTHENTICATION.md` | BetterAuth configuration, registration/login/logout, session, JWT/JWKS verification, RBAC | Auth open items (§14) |
| `docs/BUSINESS_LOGIC.md` | `BR-###` rules, package/booking/event/payment/review/AI rules, validation, edge cases | Pending Q1–Q7 |
| `docs/PAYMENT_WORKFLOW.md` | Pay-after-completion lifecycle, initiation, verification, callback handling, duplicate prevention, refund gap | Pending Q8–Q10 |
| `docs/AI_INTEGRATION.md` | Grounded CaterPro Assistant, grounding context, provider adapter, API design, errors, rate limiting, privacy | Pending AI-1–AI-8 |
| `docs/DESIGN.md` | Canonical visual direction ("The Service Programme") and final design tokens: colour palette with status/chart tokens, typography scale, layout, elevation, shapes, component rules, Do's/Don'ts, motion grammar | `UI_UX_GUIDELINES.md` D1 (resolved 2026-12-17); token values |
| `docs/UI_UX_GUIDELINES.md` | Design workflow, layout, typography/colour/spacing direction, components, pages, dashboards, forms, tables, states, responsive, accessibility, motion | Pending D2–D3, U1–U2 (§20); D1 resolved |
| `docs/TESTING_STRATEGY.md` | Test levels, scenario catalogue with IDs, environments, tooling proposal, blockers, acceptance journeys | Pending T1–T4; scenarios `ACC-01`–`ACC-16` |
| `docs/SECURITY_GUIDELINES.md` | Security objectives, auth/authz, validation, API protection, rate limiting, payment/AI security, logging, non-claims | Pending SG-1–SG-10 |
| `docs/DEVELOPMENT_ROADMAP.md` | Mandatory phases PH-01–PH-12, dependency chain, gating decisions, evidence and change control | Pending RM-1, RM-2 |
| `docs/ENVIRONMENT_VARIABLES.md` | Variable inventory, public/server/secret classes, file rules, placeholders | Pending EV-1–EV-4 |
| `docs/DEPLOYMENT_GUIDE.md` | Production architecture options, hosting/config guidance, verification checklist, rollback considerations | Pending DG-1–DG-6 |
| `docs/ACCEPTANCE_CRITERIA.md` | 169 acceptance criteria `AC-<AREA>-NN` with Given/When/Then, pass/fail verification methods, requirement traceability and evidence rules | Criteria statuses; §19 pending-decision impact |
| `docs/DOCUMENTATION_AUDIT.md` | Cross-document audit report: coverage, consistency findings, corrections applied and PDF source cross-check (report only; not a planning specification) | Audit findings `AUD-01`–`AUD-09` |

Notes:

- An earlier revision of this file listed lowercase planned names (`docs/requirements.md`,
  `docs/architecture.md`, etc.). Those files were never created; the approved documents are the
  uppercase files above. The uppercase naming convention continues for new `docs/` files.
- `docs/DOCUMENTATION_AUDIT.md` is a cross-document audit report, not a planning specification; it
  records findings, corrections applied and their resolution status without owning requirements.
- Root `PRODUCT.md` is an Impeccable tooling product-truth summary, not a planning specification; it
  defers to `Assignment-10.pdf`, this file and `docs/`, and defines no visual tokens.
- `docs/DESIGN.md` exists and is the canonical design-system document; it resolves
  `UI_UX_GUIDELINES.md` **D1** (2026-12-17). It is documentation only: no `client/` theme, Tailwind
  configuration, shadcn setup or UI component exists yet. Any later token change is recorded there
  first, with `.impeccable/design.json` regenerated to match.
- Each `docs/` document opens with its scope and the assignment sections it derives from.

### 4.2 Target code structure (not yet created)

Follow `SYSTEM_ARCHITECTURE.md` §13 for the full tree. Summary:

```
client/                              # Next.js App Router + TypeScript
├── app/
│   ├── layout.tsx, not-found.tsx, unauthorized/page.tsx
│   ├── api/auth/[...all]/route.ts   # BetterAuth handler (client origin)
│   ├── (site)/                    # public layout + home, packages, packages/[id], about, contact
│   ├── (auth)/                      # login, register
│   └── dashboard/                   # shared shell/guard + customer | manager | admin
├── components/                      # ui/ shadcn, layout/, home/, packages/, bookings/,
│                                    # payments/, ai/, dashboard/, shared/
├── lib/                             # auth.ts, auth-client.ts, api.ts, validators/, utils.ts
├── hooks/, types/, public/
└── next.config.*, tsconfig.json, package.json, .env.example

server/                              # Express + JavaScript ES Modules
├── src/
│   ├── server.js, app.js
│   ├── config/                      # env.js, db.js
│   ├── routes/                      # index.js + <resource>.routes.js mounted at /api/v1
│   ├── controllers/                 # thin request/response adapters
│   ├── services/                    # business rules + payments/ (adapter) + ai/ (context, adapter)
│   ├── models/                      # Mongoose schemas
│   ├── middleware/                  # verifyToken, requireRole, validate, errorHandler, notFound
│   ├── validators/                  # Zod schemas per resource/action
│   ├── constants/                   # status and role values in one place
│   └── utils/                       # AppError, asyncHandler, apiResponse
├── package.json
└── .env.example

# Planned root files: .gitignore (README.md exists as a planning-stage overview)
```

---

## 5. Non-Negotiable Business Rules

These are the invariants an AI agent most often breaks. Treat each as a hard requirement. Detail and
rule IDs (`BR-###`) live in `docs/BUSINESS_LOGIC.md`; authority is `Assignment-10.pdf` via
`docs/REQUIREMENTS.md`.

### 5.1 Booking lifecycle

```
Customer submits request  ──▶  Pending
Pending ──▶ Confirmed      (manager accepts; NO payment required)
Pending ──▶ Rejected       (manager rejects)
Pending ──▶ Cancelled      (customer cancels — only while Pending)
Confirmed ──▶ Preparation  (manager starts preparing)
Preparation ──▶ In Progress(service being delivered)
In Progress ──▶ Completed  (service delivered; unlocks payment)
```

- The manager-owned workflow steps are exactly: **Confirmed → Preparation → In Progress → Completed**.
- Only the owning Catering Manager may accept, reject, or advance a booking's progress.
- A customer may cancel **only** while the booking is `Pending`.
- `Completed` is the single trigger that enables customer payment.
- `Rejected`, `Cancelled` and `Completed` are terminal booking statuses; `Pending`, `Rejected`,
  `Cancelled` names are derived from the assignment's wording and stay stable once implemented.
- Every transition is a conditional update on the expected current status; a stale, skipped, repeated
  or backward attempt changes nothing and returns `409`.
- Booking status and payment status are independent: completion never sets `Paid`; a verified payment
  never changes `bookingStatus`. A booking is never deleted.
- Status payload values are lowercase strings (`pending`, `confirmed`, `rejected`, `cancelled`,
  `preparation`, `in_progress`, `completed`). Display labels are a frontend concern.

### 5.2 Total amount

```
totalAmount = package.pricePerPerson × booking.guestCount
```

- Computed on the **server**, from the package document read at booking time.
- The client never sends `pricePerPerson`, `totalAmount`, or any monetary value it controls.
- If the manager edits the package price later, an existing booking keeps the amount agreed at
  request time. **Pending Decision #4** — snapshot vs. recompute (see §13).

### 5.3 Payment (pay after service completion)

- Full amount, single transaction. No advance, partial, or negotiated amounts.
- Payment is available **only** when booking status is `Completed`.
- The backend initiates the gateway session and validates the gateway response server-side.
- Payment statuses: `Pending`, `Paid`, `Failed`, `Refunded` (stored lowercase).
- Every payment gets a **unique transaction ID**, stored in the database.
- Duplicate payment for the same booking must be impossible (idempotency, status guards and the
  database partial unique index on one `paid` transaction per booking).
- Managers and Admins cannot set `Paid`. Only verified server-side gateway confirmation may do so.
- A `Completed` booking without a `Paid` transaction must remain visibly **"Awaiting Payment"**.
- Refund process, actor and trigger are undefined (**Pending Decision #8**); only the `refunded`
  status value/display/filter exists in the design. Do not invent refund endpoints or buttons.

### 5.4 Packages and menus

- Each package has a **fixed price per person** and a **minimum guest count**.
- Menu items are **embedded in the package document** — created, edited and removed while creating or
  editing the package. There is no separate menu page, menu route, menu collection or menu entity.
- Menu item fields: name, optional image, short description, food category
  (Main Course / Appetizer / Dessert / Beverage as working examples; final list **Pending D6** in
  `DATABASE_SCHEMA.md` §10).
- Every package belongs to one Catering Manager and one Catering Category.
- A package tied to existing bookings must not be deleted in a way that destroys booking history
  (soft delete via `isDeleted`/`deletedAt` is the assumed mechanism — **Pending Decision #13**).
- Manager availability semantics (`isAvailable`) and toggle are unresolved (**Pending Q1 / A6 / U2**).

### 5.5 Roles

- Registration always produces a **Customer**.
- Manager accounts come only from the Admin's authorization/approval process (**mechanism Pending
  Decision #5**).
- Admin may promote a Customer to Manager or Admin, and may activate/deactivate managers.
- No API may accept a role from the request body on self-service endpoints.

### 5.6 Reviews, analytics and AI

- Reviews exist only for a Customer's own `Completed` booking; one review per booking
  (`rating` + `comment` per `DATABASE_SCHEMA.md` D3, shape to be confirmed).
- Dashboard statistics are computed with **MongoDB aggregation pipelines** in the Express backend
  (`FR-220`); the frontend only renders returned values and charts.
- The CaterPro Assistant is **read-only**, grounded in real visible, non-deleted package data, and
  never invents prices, menu items or availability. It cannot create bookings, take payments or
  change any record. The provider is called only from the Express backend.

---

## 6. Authentication, Authorization and Access Control Rules

### 6.1 Authentication rules

- BetterAuth is hosted in the **Next.js client** (`client/app/api/auth/[...all]/route.ts`,
  `client/lib/auth.ts`) with the MongoDB adapter, email/password, Google provider and JWT plugin.
  BetterAuth endpoints live under the client origin (`/api/auth/*`); they are not part of the
  Express `/api/v1` API.
- Express is a **resource server**: `verifyToken` reads `Authorization: Bearer <JWT>`, verifies the
  JWT locally using BetterAuth's JWKS public keys (`${BETTER_AUTH_URL}/api/auth/jwks`), then loads the
  current `role` and `isActive` from MongoDB. It **never trusts a role claim in the token** and never
  calls the token endpoint on every request.
- Missing/malformed token → `401 "Authentication required"`. Invalid/expired/bad-signature token or
  missing user → `401 "Invalid or expired token"`. Deactivated account → `403 "Account is
  deactivated"`. Wrong role → `403 "You do not have permission to perform this action"`.
- `requireRole(...roles)` runs after `verifyToken`; ownership and expected-status checks run inside
  the service (or dedicated ownership middleware).
- The BetterAuth session cookie is HttpOnly, scoped to the client origin, and is never sent to
  Express. The JWT is requested when needed and kept **in memory only** — never in `localStorage`,
  a readable cookie, a URL, a query string or logs.
- Every private route must survive a hard refresh without logging the user out: auth/dashboard guards
  wait for the session to load before deciding, and never flash Login or redirect prematurely.
- Registration always creates `role: "customer"`; no BetterAuth or Express endpoint accepts a
  self-assigned role. Role changes and manager activation/deactivation happen only through Admin
  endpoints. First Admin creation is **Pending SG-6** — no default or committed admin password.
- Logout deletes the BetterAuth session row and clears the cookie. A stateless JWT issued before
  logout remains valid until expiry unless signing configuration changes — a recorded limitation
  mitigated by short lifetimes (values **Pending SG-3**) and per-request DB role/active checks.
- Not designed and not to be invented: 2FA, passkeys, magic links, email verification flow, password
  reset, CAPTCHA, account lockout beyond BetterAuth's built-in rate limiting (and optional email
  delivery `OPT-002` is out of scope).
- An authenticated user who opens a route outside their role is redirected to `/unauthorized` (never
  rendered the protected page); a guest opening a private route is sent to `/login`.

### 6.2 Access control matrix

Mandatory. Enforce on the **server**; the frontend only mirrors it for UX.

| Capability | Customer | Manager | Admin |
|---|:--:|:--:|:--:|
| Browse packages, categories, package details | ✅ | ✅ | ✅ |
| Submit booking request | ✅ | ❌ | ❌ |
| Cancel own pending booking | ✅ | ❌ | ❌ |
| Pay own completed booking | ✅ | ❌ | ❌ |
| Review a completed booking | ✅ | ❌ | ❌ |
| Create/update/delete **own** packages + menus | ❌ | ✅ | ❌ |
| Accept / reject requests for own packages | ❌ | ✅ | ❌ |
| Advance event progress | ❌ | ✅ | ❌ |
| View own revenue and transactions | ❌ | ✅ | ❌ |
| Create/authorize managers, activate/deactivate | ❌ | ❌ | ✅ |
| Change customer roles | ❌ | ❌ | ✅ |
| CRUD categories | ❌ | ❌ | ✅ |
| View/update/remove any package, manage visibility | ❌ | ❌ | ✅ |
| View all bookings, all transactions, platform revenue | ❌ | ❌ | ✅ |
| Change any booking's price or mark it Paid | ❌ | ❌ | ❌ |

### 6.3 Ownership and state enforcement

- Ownership checks are mandatory: a manager may only touch **their own** packages, bookings, events
  and payments; a customer may only read, cancel or pay **their own** bookings; object-level
  authorization (not just role checks) is required on every `/:id` route.
- Owner filters and expected-status preconditions belong in the same query as the read/update, using
  the identity from `req.user.id` — never an owner id from the request body or query parameters.
- Admin oversight of bookings and transactions is **read-only**: no price edit, no manual `Paid`, no
  status/role change beyond the documented role and activation endpoints.
- Public endpoints skip auth and return only documented public fields (no private manager/customer
  data, no emails/phones of other users).
- Route hiding in the frontend is never authorization: every protected capability is enforced again
  on Express and covered by API tests (`AC-RBAC`, `AC-AUTH` in `ACCEPTANCE_CRITERIA.md`).

---

## 7. Route Map and Page Rules

Public, no auth (`app/(site)/`, `app/(auth)/`):

| Route | Page |
|---|---|
| `/` | Home |
| `/packages` | All Catering Packages |
| `/packages/[id]` | Catering Package Details |
| `/about` | About Us |
| `/contact` | Contact Us |
| `/login` | Login |
| `/register` | Register |
| `not-found` | Custom 404 |
| `/unauthorized` | Meaningful "access denied" page with a link home |

Customer (`/dashboard/customer`): `overview`, `packages`, `bookings`, `bookings/[id]`, `profile`.

Manager (`/dashboard/manager`): `overview`, `packages`, `bookings`, `events`, `payments`, `profile`.

Admin (`/dashboard/admin`): `overview`, `managers`, `customers`, `packages`, `categories`, `bookings`,
`transactions`.

Rules:

- `/dashboard/*` is private and role-gated. A Customer must never render a manager or admin route, and
  a Manager must never reach admin routes — and neither may reach the data behind them via API.
- Every private route must survive a hard refresh without logging the user out (session persistence is
  an explicit grading criterion).
- Navbar: Home, Catering Services (→ `/packages`), About Us, Contact. Login/Register when anonymous;
  profile image + dropdown, Dashboard link, Logout when authenticated. Responsive mobile menu.
- Footer: logo + description, quick links, About/Contact/Services, contact info, social links
  (use the **new X logo**, not the Twitter bird), copyright, and a newsletter form that is
  **UI-only** (no backend subscription logic).
- The "Booking/Quotation Details Page" is the customer booking details route showing the
  system-calculated booking amount summary — no negotiation wording (**Pending #3**; placement note in
  `UI_UX_GUIDELINES.md` §20 D3).
- Where the booking-request form lives (dedicated route, inline section or modal) is **Pending RM-2**.
  Do not build competing booking paths; if a new route is chosen, update §7, `UI_UX_GUIDELINES.md`
  and affected test scenarios in the same change set.
- Admin has no profile route (**Pending #6**); the avatar menu shows account info and logout.
- Contact page fields and whether a message backend exists are **Pending U1** — never fake delivery.
- No route exists for: standalone menu management, quotations, refunds, reported booking issues,
  wishlist, event calendar or other optional features (`OPT-001`–`OPT-004`).

---

## 8. API Development Conventions

The assignment mandates behaviour, not REST shape. These are the agreed conventions; changing them
requires a `docs/` update first (`docs/API_DOCUMENTATION.md` is the detailed contract).

- **Base path:** `/api/v1` on Express. BetterAuth routes are `/api/auth/*` on the client origin and
  are not part of this API.
- **JSON only. Consistent envelope:** success `{ "success": true, "message": "...", "data": ... }`;
  error `{ "success": false, "message": "...", "errors?": [{ "field": "...", "message": "..." }] }`.
  `errors[]` appears only on `400` validation failures.
- **Validation:** a strict Zod schema per endpoint, applied in `validate` middleware before the
  controller, for `body`, `query` and params. Unknown keys are rejected with `400`. Never trust
  `role`, `userId`, owner ids (`customer`, `manager`), `pricePerPerson`, `totalAmount`, `amount`,
  `paymentStatus`, `bookingStatus`, `status` or `transactionId` from the request body.
- **Auth middleware chain:** `verifyToken` → `requireRole(...roles)` → `validate` → controller;
  ownership/state checks in the service (or dedicated ownership middleware).
- **Documented endpoints only:** implement the methods, paths and access levels listed in
  `API_DOCUMENTATION.md` §3 (e.g. `PATCH /bookings/:id/decision`, `PATCH /bookings/:id/progress`,
  `PATCH /bookings/:id/cancel`, `POST /payments/initiate`, `POST /payments/callback`,
  `GET /analytics/customer|manager|admin`, `POST /ai/chat`, `/admin/*`). Do not add ad-hoc endpoints;
  a new endpoint requires updating `API_DOCUMENTATION.md` first. Endpoints listed there as
  deliberately not designed (quotations, refunds, manual paid, menus, etc.) must stay absent.
- **Pagination:** `page` (integer ≥ 1, default 1) and `limit` (1–50; default 12 for packages, 10 for
  other lists). List responses return `{ "items": [...], "meta": { "page", "limit", "total",
  "totalPages" } }` inside `data`.
- **Package catalogue queries run in the database** (`FR-075`–`FR-083`): `search` (trimmed 1–100
  chars, case-insensitive package name), `category` (valid ObjectId), `minPrice`/`maxPrice` (≥ 0,
  inclusive, `maxPrice ≥ minPrice`), `sort` (`price_asc` or `price_desc`; omitted = newest first),
  `page`, `limit`. Invalid values return `400`; never filter/sort/paginate loaded frontend arrays.
- **HTTP statuses:** `200`/`201` success, `400` validation/forbidden fields, `401` missing/invalid
  token, `403` wrong role/not owner/deactivated, `404` missing record or unknown API route, `409`
  invalid state transition/duplicate/conflict, `429` AI rate limit (or provider quota if **Pending
  AI-3** resolves that way), `502` upstream gateway/AI failure, `504` AI provider timeout, `500`
  unexpected error. Body-too-large `413` handling is **Pending SG-2**.
- **Errors:** explicit status codes and generic safe messages; no stack traces, file paths or
  internal identifiers in responses (`NODE_ENV=production`). The global `errorHandler` is the only
  place that formats errors; unknown API paths return a JSON `404` envelope via `notFound`.
- **Payment callback** is gateway-originated and public in the route table but must always be verified
  server-side before any status changes; browser redirects and query strings are untrusted.
- **Dashboard statistics** come from **MongoDB aggregation pipelines** in the analytics service
  (Challenge 3), never from client-side loops over fetched arrays.
- **Request pipeline order:** `express.json()` with size limit → CORS for the configured origin →
  request logging without secrets → route-matched `verifyToken` / `requireRole` / `validate` →
  controller → service → model → global `notFound` → global `errorHandler`.
- API reference lists the shared error shapes, field names and validation limits
  (`API_DOCUMENTATION.md` §2 and §14). Do not rename response keys or status values locally.

---

## 9. Database Conventions and Data Model Overview

MongoDB with Mongoose. Field-level detail and indexes are authoritative in
`docs/DATABASE_SCHEMA.md`.

| Collection | Owned by | Purpose | Notes |
|---|---|---|---|
| `user` | BetterAuth + additional fields | Identity, role, profile, manager business profile | One collection for all three roles; `role` is `customer` / `manager` / `admin`; `isActive` blocks protected APIs when `false` |
| `session`, `account`, `verification`, `jwks` | BetterAuth / JWT plugin | Sessions, credential and Google links, verification tokens, JWT signing keys | Created and managed by the adapter; never hand-edited |
| `categories` | Express | Catering categories | name, description, image or icon; Admin CRUD; hard delete blocked while referenced by a package |
| `packages` | Express | Catering packages with embedded `menuItems[]` | manager ref, category ref, `pricePerPerson`, `minGuests`, image, `additionalInfo`, `isAvailable`, `isVisible`, `isDeleted`, `deletedAt` |
| `bookings` | Express | Booking requests and event progress | customer ref, manager ref (copied from package), package ref, event type/date/location, `guestCount`, `specialRequirements`, server-calculated `pricePerPerson` + `totalAmount`, `bookingStatus`, `paymentStatus` |
| `transactions` | Express | Payment attempts and verified outcomes | booking ref, customer ref, manager ref, unique `transactionId`, `amount`, `currency`, `paymentMethod`, `status`, `gatewayReference`, sanitised `gatewayResponse`, `paidAt` |
| `reviews` | Express | Post-completion reviews | unique `booking`, `customer`, `package` copied from booking, `rating` 1–5, `comment` |

Conventions:

- **Models are schemas only:** fields, defaults, validation, indexes, embedding and minimal helpers.
  No business rules, authorization checks or calls to other services inside models.
- **BetterAuth-owned collections** (`user` identity/credential fields, `session`, `account`,
  `verification`, `jwks`) are created by the adapter; confirm their exact shape against the pinned
  BetterAuth version. Business code reads `user` and updates only documented additional fields
  (`role`, `isActive`, profile/business fields) through approved services.
- **Naming:** business collections lowercase plural (`categories`, `packages`, `bookings`,
  `transactions`, `reviews`); fields camelCase; enum values lowercase strings (`in_progress`,
  `price_asc`, roles); reference fields named after the referenced role/entity (`manager`,
  `category`, `customer`, `package`, `booking`).
- **Money:** stored as `Number` in BDT (Q10 to confirm BDT-only); never strings. `pricePerPerson`
  lives on the package; `totalAmount` lives on the booking and is computed only by the server. No
  duplicated price truth. Snapshotting `pricePerPerson`/`totalAmount` on the booking is assumed
  (**Pending #4**).
- **Timestamps:** every non-BetterAuth collection uses `timestamps: true` (`createdAt`,
  `updatedAt`). `paidAt` is set when a transaction becomes `paid`.
- **Embedding:** menu items live inside the package document as subdocuments (`menuItems` with item
  `name`, optional `image`, short `description`, `foodCategory`). No `menus`, `menuItems` or separate
  menu entity collection. A manager business profile is embedded as `user.business` (D1).
- **Bookings are never deleted;** rejection/cancellation are terminal statuses. Status transitions
  are conditional updates on the expected current status in the service query.
- **`booking.paymentStatus`** is a mirror of the latest verified transaction outcome written only by
  the payments service; "Awaiting Payment" is derived from it for completed bookings without a paid
  transaction.
- **Transactions:** `transactionId` is server-generated, unique and indexed. A **partial unique index**
  on `{ booking: 1 }` where `status: "paid"` enforces at most one successful payment per booking. A
  partial unique index on `gatewayReference` (string values) supports idempotent callbacks. Only the
  payments service writes payment fields after verification.
- **Reviews:** one per booking (unique index), only for that customer's completed booking; package is
  copied from the booking by the server.
- **Packages:** soft delete via `isDeleted` + `deletedAt`; `isVisible` is Admin-controlled; public
  catalogue filters on visible, non-deleted packages (whether `isAvailable` further restricts it is
  Pending Q1/A6); no `isFeatured` field exists (**Pending #11**).
- **No speculative data:** do not add fields, indexes, collections or denormalised copies "just in
  case". Deliberately rejected collections include `menus`, `businesses`, `quotations`, `payments`
  (separate from transactions), `notifications`, `featuredPackages`, `issues`/`reports`,
  `chatMessages`, `wishlists` and `calendarEvents`.
- **Indexes** follow `DATABASE_SCHEMA.md`; uniqueness, ObjectId validity (24-hex) and reference
  integrity are enforced server-side. Production index provisioning mechanism is **Pending DG-4** —
  the partial unique `paid` index must exist before production traffic.
- **Schema changes** require updating `DATABASE_SCHEMA.md` (and affected API, business logic, tests
  and acceptance criteria) in the same change set.

---

## 10. Frontend Coding Conventions and UI/UX Rules

Detailed design guidance lives in `docs/UI_UX_GUIDELINES.md`; frontend architecture lives in
`docs/SYSTEM_ARCHITECTURE.md` §4.

### 10.1 Frontend coding conventions

- Next.js **App Router** with TypeScript. **Server Components by default**; add `"use client"` only
  at the smallest interactive boundary (a form, filter bar, chat widget, payment button).
- Route groups and pages follow §7 and the target structure in §4.2: `app/(site)/`, `app/(auth)/`,
  `app/dashboard/{customer,manager,admin}/`, `app/not-found.tsx`, `app/unauthorized/page.tsx`, and
  `app/api/auth/[...all]/route.ts` for BetterAuth. One shared `dashboard/layout.tsx` renders the
  shell and role guard.
- **One typed API client** in `lib/api.ts`: base URL from `NEXT_PUBLIC_API_URL` (format **Pending
  EV-1**), JWT attachment, query building, error normalisation (`ApiError`), typed responses. No
  ad-hoc `fetch` scattered through components.
- Auth clients: `lib/auth.ts` (BetterAuth server configuration) and `lib/auth-client.ts` (browser
  hooks for sign-up, sign-in, social sign-in, sign-out, session, JWT). How Server Components obtain
  the JWT is **Pending A1** — current assumption: authenticated data fetching runs in Client
  Components through `lib/api.ts`. Never keep the JWT in `localStorage` or a readable cookie.
- Validators: Zod schemas in `lib/validators/` mirror server schemas for client feedback only. Server
  validation is authoritative. Forms use **React Hook Form + Zod**, show inline field messages
  (`aria-invalid`, `aria-describedby`), map server `400 errors[]` back to fields and preserve values
  on error.
- State and data fetching: local React state; server data via the API client with explicit loading
  and error states. **No global state library** unless a recorded decision proves it necessary.
- Organisation: feature components in `components/<feature>/`, shared UI in `components/ui/` and
  `components/shared/`, layout in `components/layout/`, reusable hooks in `hooks/`, shared types in
  `types/`. Build shared components rather than duplicating one-off styles.
- **Client code never computes payable amounts or package facts.** Prices, totals, statuses, menus
  and availability always come from server responses. Never show a payment as Paid until the backend
  confirms it; a browser redirect or query string is not confirmation.
- **Client bundle contains no secrets.** Only non-secret `NEXT_PUBLIC_*` configuration (such as
  `NEXT_PUBLIC_API_URL`) is exposed. Never import server env, provider SDKs or secrets into client
  code.
- Consume the approved tokens from `docs/DESIGN.md` ("The Service Programme"; **D1** resolved
  2026-12-17) through the single shared CSS-variable/Tailwind token layer; no component-level
  hard-coded one-off colours, sizes, radii or shadows. Respect remaining design/product items:
  chart library **Pending #12** (build a library-agnostic chart container and empty state first; use
  the `chart-1`–`chart-5` tokens); image uploads **Pending #7** (URL fields with preview and safe
  fallback; do not fake an upload widget); contact form delivery **Pending U1** (never fake sending);
  newsletter is UI-only; no refund UI (#8), reported-issues UI (#9), optional features (#15); guest
  access to chat **Pending A5**; chat placement **Pending AI-5** (use one reusable chat component).

### 10.2 UI/UX rules

- Hold the UI to the "Impeccable" quality bar. The visual identity must be warm, trustworthy and
  photography-led for a catering/food-service platform, distinctive and **original** — it must not
  resemble previous module/session/assignment projects (`NFR-001`–`NFR-003`, `NFR-010`).
- **One shared token set** (colour, spacing, radius, shadow, typography) and one button style.
  Typography, headings, navbar, cards, forms, tables and status badges are consistent across the
  public site and all three dashboards (`NFR-005`–`NFR-007`, `NFR-012`, `NFR-024`). Token values come
  from `docs/DESIGN.md` (**D1** resolved 2026-12-17); light theme only (**D2**: dark mode not
  required, not built).
- **Mobile-first, responsive everywhere:** design at 360 px first and verify mobile (~360–390 px),
  tablet (~768 px) and desktop (≥ 1280 px) (`NFR-015`–`NFR-018`). Tailwind default breakpoints apply
  (`sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536). Use fluid/mobile-first classes, no fixed
  pixel container widths, touch targets ≥ 44 px, no page-level horizontal scroll, tables manage
  their own overflow/stacked cards, and hover-only affordances need touch equivalents.
- **Cards, grids, imagery:** equal-height cards and equal image dimensions in package/menu grids
  (`NFR-008`, `NFR-009`); package grid 1/2/3 columns mobile/tablet/desktop; high-quality
  food/event imagery with meaningful alt text and a safe fallback for broken URLs; no placeholder
  text, lorem ipsum, broken images or console errors.
- **Restraint:** avoid excessive gradients, unnecessary animations and cluttered layouts
  (`NFR-011`). Motion (Framer Motion) only where it clarifies hierarchy, feedback or state; one
  shared motion config (`lib/motion.ts`) instead of scattered values; respect
  `prefers-reduced-motion`; no animation may block input or delay content; dashboards prioritise
  speed and clarity (`NFR-013`, `FR-062`).
- **Public website:** navbar and footer per §7 (new X logo; UI-only newsletter). Home page includes
  hero with primary/secondary CTAs, featured packages loaded dynamically from the backend (selection
  rule **Pending #11**; no client-side selection), "How CaterPro Works", popular categories from
  backend data, "Why Choose CaterPro?", real customer testimonials only (no fake testimonials), and
  a partner CTA. Required pages, custom 404 and `/unauthorized` page are mandatory.
- **Dashboards:** responsive sidebar + header shell, profile section, full-width content, consistent
  tables/cards, search/filter bars where lists need them, stat cards, analytics charts with
  labels/legends not relying on colour alone (library **Pending #12**), Admin has no profile route
  (**Pending #6**) and no manager availability toggle until **Q1/U2** is decided. Confirmation
  dialogs with explicit action labels are required for destructive actions (delete package, cancel
  booking) and must work by keyboard and on mobile.
- **States are part of every view** (`NFR-026`, `NFR-028`–`NFR-031`): skeleton/page loading matching
  the final layout with no blank page or layout shift; auth/session loading placeholder with no
  flashing Login and no premature redirect; action loading with spinner + disabled button and single
  request; explicit payment-processing feedback; AI typing indicator with disabled send; designed
  empty states with a helpful next action; success toast plus durable inline confirmation; inline
  field validation errors with focus on the first invalid field; friendly inline API error with
  Retry keeping the page shell intact; offline/network message. Toast notifications are required for
  both success and failure (`NFR-035`) and never replace field-level errors.
- **Copy and status wording:** plain, consistent labels. Use **"Awaiting Payment"** for completed
  bookings with no paid transaction (`FR-195`). Present booking amounts as the system-calculated
  summary; do not use quotation/negotiation wording (**Pending #3**). Status badges combine text and
  colour, never colour alone. Currency BDT unless Q10 changes; date/number formatting follows
  `docs/DESIGN.md` Formatting & Data Display (`BDT 1,250`; `18 Apr 2026`; `18 Apr 2026, 12:00 PM`).
- **Accessibility:** target WCAG 2.1 AA practices (not a formal audit requirement): semantic
  landmarks, one `h1` per page, keyboard-operable controls with visible focus ring (never bare
  `outline: none`), programmatic labels, error linkage, contrast body ≥ 4.5:1 (large text ≥ 3:1, UI
  boundaries/focus ≥ 3:1), alt text, accessible names for icon buttons, `aria-live` toasts/status
  without stealing focus, dialog focus management through Radix/shadcn primitives, usable at 200%
  zoom and 320 px width, reduced-motion support, accessible chart alternatives.
- **Security mirrors server rules, never replaces them:** hide actions the role cannot perform, but
  never rely on hidden UI as the security boundary.

---

## 11. Security Requirements

Detailed controls, rationale and non-claims live in `docs/SECURITY_GUIDELINES.md`; environment
variable classes and names live in `docs/ENVIRONMENT_VARIABLES.md`. This section states the
non-negotiable requirements.

### 11.1 Secrets and environment

- Secret values live in environment variables only: database credentials (`MONGODB_URI`,
  working name), `BETTER_AUTH_SECRET`, Google OAuth client secret, payment gateway credentials and
  `AI_API_KEY` (working name) — exact names per `ENVIRONMENT_VARIABLES.md`. Nothing sensitive in
  client bundles.
- Classify every value as **Public** (only `NEXT_PUBLIC_*`, e.g. `NEXT_PUBLIC_API_URL`),
  **Server-side config** (e.g. `BETTER_AUTH_URL`, `CLIENT_ORIGIN`, `PORT`, `NODE_ENV`, `AI_PROVIDER`,
  `AI_MODEL`) or **Secret** (never `NEXT_PUBLIC_`, never in code, logs, URLs or responses).
- Local files: `client/.env.local` and `server/.env` are git-ignored and never committed.
  `client/.env.example` and `server/.env.example` document required names with blank/angle-bracket
  placeholders only. Production values live in hosting secret/environment settings. `README.md` lists
  names/placeholders only.
- No real credentials, tokens, connection strings or API keys in code, docs, tests, screenshots, commit
  history or evidence. Use placeholders (`<JWT>`, `<admin-email>`, `https://<client-domain>`).
- Server config (`config/env.js`) validates required variables at startup and fails fast, naming the
  missing/invalid variable only — never logging values or whole env objects. The exact
  `MONGODB_URI` name is **Pending SG-8**; payment/AI variable names remain **Pending #1 / #2 / EV-4**.
- Never log passwords, JWTs, session cookies, `Authorization` headers, connection strings, gateway
  payload secrets or AI keys. Logging implementation/redaction/retention is **Pending SG-4**; no
  logger dependency is added without a recorded decision.

### 11.2 Authentication, authorization and data access

- Every protected API verifies the JWT on Express, checks the role, loads current role/active state
  from the database and performs object-level ownership and state checks (§6). Frontend route hiding
  is not authorization.
- Do not build custom crypto, custom JWT verification libraries, hand-written session stores or
  password hashing. Use BetterAuth and its documented JWKS verification approach.
- Every `body`, `query` and route parameter is validated by a strict Zod schema before reaching
  business logic, the database or an external provider. Reject unknown keys, invalid ObjectIds and
  malformed dates with `400`. Never trust client-supplied price, total, amount, status, role, owner
  ids or user ids.
- MongoDB query safety: never pass raw user input as query operators; reject operator payloads
  (`$gt`, `$ne`, `$where`, etc.); escape regex input for name search; use Mongoose schema casting and
  explicit projections; return only documented fields.
- **Deny by default:** a route is public only if `API_DOCUMENTATION.md` marks it public. Admin
  oversight is read-only where specified. Deactivated managers lose protected API access immediately
  (`403 "Account is deactivated"`).

### 11.3 Payments

- Payment amounts are read from the stored booking (`totalAmount`), never from the client; the
  gateway session amount must equal the stored amount. Only the full amount, single transaction, after
  `Completed` (`RST-001`, `RST-005`, `RST-006`).
- Gateway confirmation/verification is validated **server-side** (signature, transaction status,
  amount, currency, booking/transaction id, verification call — `PAYMENT_WORKFLOW.md` §7). Browser
  redirects and query strings are untrusted.
- Only the verified server-side callback path writes `paid`. Managers and Admins cannot mark Paid.
- Duplicate prevention: status guards plus idempotent callback handling plus the partial unique index
  guaranteeing at most one `paid` transaction per booking (`RST-007`).
- Never store card data or CVV; payment entry happens on the gateway's hosted page. CaterPro does not
  claim PCI DSS compliance. Refund workflow is **Pending #8** — no refund endpoint or manual status
  setter exists. Provider-specific details are **Pending #1** and hidden in the adapter.

### 11.4 AI assistant

- The AI provider is called from the Express backend only; the key never reaches the browser, logs or
  responses (`FR-210`, `RST-013`).
- Rate-limit and validate `POST /api/v1/ai/chat`; reject unknown fields (`model`, `systemPrompt`,
  `apiKey`, `packages`, `tools`, etc.) with `400`; limit message/history sizes and output tokens.
  Mechanism/thresholds are **Pending A3 / AI-1**; timeout/cap **Pending AI-2**.
- Never forward raw user input as a system instruction. The system instruction is server-owned;
  user text is passed only as conversation content; no tools/functions are exposed to the model, so
  prompt injection cannot trigger actions or change rules.
- Grounding uses only real visible, non-deleted packages loaded server-side per request; the assistant
  never invents prices/availability and never creates or modifies records. Do not send user identity,
  bookings or payment data to the provider; retention/logging choices are **Pending AI-4 / AI-8**.

### 11.5 Transport, platform and claims

- CORS allows only the single configured client origin (`CLIENT_ORIGIN`, exact origin) with the
  documented methods/headers; no wildcard with credentials. Origin checks and production URLs are
  **Pending DG-2 / SG-5**. Production must have no CORS errors, no 404/504 on valid routes and no mixed
  content (`NFR-040`).
- Security headers/CSP mechanism is **Pending SG-1**; JSON body size limit, `413` handling, query
  parser limits and general rate limiting are **Pending SG-2**; TLS/proxy/HSTS/edge protection is
  **Pending SG-5**. Do not claim these controls exist before they are configured and verified.
- Do not fetch arbitrary user-supplied image URLs server-side; images are external URL inputs until
  storage is decided (**Pending #7 / A4**).
- Error responses never include stack traces, file paths, internal identifiers, secrets or database
  errors. Logs contain safe diagnostic metadata only.
- **No inflated claims:** this project has no security audit, penetration test, SAST/DAST, compliance
  certification, WAF/DDoS protection, SIEM or 24/7 monitoring unless separately implemented and
  evidenced. **SG-9** records that no formal security verification is performed or planned. A control
  is "in place" only after implementation and a recorded executed test.

---

## 12. Documentation-First Development Rules

### 12.1 Core rules

- **Documentation comes first.** Approved documents in §4.1 are the specification. Understand and
  follow them before writing or modifying any code, configuration or schema.
- **Read the relevant documentation before modifying code.** Use the reading map in §12.2. Also read
  the exact requirement IDs in `REQUIREMENTS.md`, the applicable acceptance criteria in
  `ACCEPTANCE_CRITERIA.md`, and any pending decisions that gate the work (§13).
- **Documentation-only tasks must not change application code; code tasks must update affected
  documents in the same change set.** If a code change alters behaviour, a route, an endpoint, a field,
  a status, a validation rule, a dependency or a decision, update every document that states it
  before or with that change. Do not leave docs stale.
- **No silent divergence.** Never implement behaviour that contradicts an approved document, and never
  edit a document to match code without explicit approval for the rule change.
- **Change control:** if a requirement, endpoint, field, status, role, schema or security rule
  changes, update the owning documents (`REQUIREMENTS.md` where source-level, `API_DOCUMENTATION.md`,
  `DATABASE_SCHEMA.md`, `BUSINESS_LOGIC.md`, `SECURITY_GUIDELINES.md`, `UI_UX_GUIDELINES.md`,
  `TESTING_STRATEGY.md`, `ACCEPTANCE_CRITERIA.md` as affected) and record which phases/criteria
  re-open (`DEVELOPMENT_ROADMAP.md` §6.3). The assignment PDF remains the highest authority.

### 12.2 Reading map — read before modifying

| Task you are about to do | Read first |
|---|---|
| Any task | `AGENTS.md`; `PROJECT_OVERVIEW.md`; relevant `FR`/`NFR`/`RST`/`SUB` IDs in `REQUIREMENTS.md`; affected `AC-*` rows and status rules in `ACCEPTANCE_CRITERIA.md` |
| Scope, requirements, conflicts, ambiguities | `REQUIREMENTS.md` §17–§18; `ACCEPTANCE_CRITERIA.md` §18–§19; `Assignment-10.pdf` (source of truth) |
| Architecture, new module, folder layout | `SYSTEM_ARCHITECTURE.md` (principles, layers, AD table, §15); `DEVELOPMENT_ROADMAP.md` §3 |
| Schema, model, index, field, collection | `DATABASE_SCHEMA.md`; `BUSINESS_LOGIC.md` §5–§11; `API_DOCUMENTATION.md` §2 and affected endpoint |
| Endpoint, validation, error envelope | `API_DOCUMENTATION.md` (conventions + endpoint); `SECURITY_GUIDELINES.md` §5–§8, §16; `BUSINESS_LOGIC.md` §9 |
| Auth, roles, sessions, JWT, guards | `AUTHENTICATION.md`; `SECURITY_GUIDELINES.md` §3–§4, §9; `ACCEPTANCE_CRITERIA.md` AC-RBAC / AC-AUTH |
| Booking lifecycle or status changes | `BUSINESS_LOGIC.md` §5–§6, §10, §13; `ACCEPTANCE_CRITERIA.md` AC-BKG / AC-CUS / AC-MGR |
| Payments or transactions | `PAYMENT_WORKFLOW.md`; `BUSINESS_LOGIC.md` §7; `SECURITY_GUIDELINES.md` §13, §15; `ACCEPTANCE_CRITERIA.md` AC-PAY |
| AI assistant | `AI_INTEGRATION.md`; `SECURITY_GUIDELINES.md` §13–§14; `ACCEPTANCE_CRITERIA.md` AC-AI; `UI_UX_GUIDELINES.md` §14 |
| Frontend page, component, form, style | `UI_UX_GUIDELINES.md`; `SYSTEM_ARCHITECTURE.md` §4; `ACCEPTANCE_CRITERIA.md` AC-UI / AC-PUB and the module's criteria |
| Analytics or dashboard statistics | `DATABASE_SCHEMA.md` indexes; `API_DOCUMENTATION.md` §10; `ACCEPTANCE_CRITERIA.md` AC-ANL; `TESTING_STRATEGY.md` §15 |
| Environment variables or secrets | `ENVIRONMENT_VARIABLES.md`; `SECURITY_GUIDELINES.md` §10; `ACCEPTANCE_CRITERIA.md` AC-SEC |
| Tests, verification, acceptance | `TESTING_STRATEGY.md`; `ACCEPTANCE_CRITERIA.md`; `DEVELOPMENT_ROADMAP.md` §6.2 |
| Deployment, hosting, production | `DEPLOYMENT_GUIDE.md`; `ENVIRONMENT_VARIABLES.md` §10; `SECURITY_GUIDELINES.md` §20 |

### 12.3 Document writing rules

- `docs/` files use uppercase names (`ACCEPTANCE_CRITERIA.md`). Root files use conventional names
  (`AGENTS.md`, `README.md`). The earlier lowercase planned names in older revisions are superseded.
- Each document opens with its scope and the assignment section it derives from.
- Mandatory requirements and optional enhancements are always in separate sections/tables; optional
  features (`OPT-001`–`OPT-004`) are out of current scope and never presented as delivered.
- Unverifiable choices are written as a **Pending Decision** with a stable ID, the reason and the
  options — never silently resolved. Platform-level items live in §13; document-series IDs stay in
  their owning document (§13.2) and are referenced here.
- **No aspirational claims:** do not describe features, endpoints, fields, tests, deployments or files
  that do not exist. Only files that actually exist may be linked as existing. Do not claim a test
  ran, a criterion passed, a deployment works or a security control exists without recorded evidence.
- No delivery deadlines or date promises are made in planning documents; when a decision is resolved,
  record the decision date, owner and every document updated.
- Keep cross-document references consistent; if an ID is reused with different meanings across
  documents (the D-series collision between `UI_UX_GUIDELINES.md` §20 and `DATABASE_SCHEMA.md` §10),
  qualify it with the owning document and record the conflict rather than merging silently.
- When a rule changes, update **every** document that states it, plus the traceability tables in
  `ACCEPTANCE_CRITERIA.md` §18 and affected scenarios in `TESTING_STRATEGY.md`, in the same change set.

---

## 13. Pending Decisions

Unresolved items. **Each needs a recorded answer before the related code is written.** A documented
"assumption" in a planning document is a working assumption only — it is not a decision. Where work
is blocked, implement the unaffected part, keep the blocked criteria **Not verified / Blocked — Pending
`<ref>`**, and report the blocker. Never silently resolve a pending decision in code.

### 13.1 Platform-level pending decisions (#1–#15 — numbering is fixed)

| # | Decision | Why it is open |
|---|---|---|
| 1 | **Payment provider: SSLCommerz or Stripe** | Assignment allows either; affects env vars, gateway routes, sandbox credentials and testing. |
| 2 | **AI provider: Gemini or other** | Assignment says "Gemini API or another suitable AI provider"; affects SDK, prompt strategy, rate limits. |
| 3 | **"Quotation" terminology** | The assignment forbids quotations/negotiation, yet lists a "Booking/Quotation Details Page", a notification "when a quotation is submitted", and optional PDF quotation export. Assumed reading: "quotation" = the system-calculated booking amount summary, with no negotiation. |
| 4 | **Price snapshot on booking** | Not stated whether a later package price change affects existing bookings. Recommended: snapshot `pricePerPerson` and `totalAmount` on the booking. |
| 5 | **Manager onboarding mechanism** | "Created through the Admin's authorization or approval process" — invite flow, admin-created account, or promotion of an existing customer is unspecified. |
| 6 | **Admin profile page** | Manager and Customer profiles are specified; an Admin profile route is not. |
| 7 | **Image storage** | Images are required for packages, menus (optional), categories and profiles, but no storage service is named (e.g. Cloudinary vs. local vs. URL-only). |
| 8 | **Refund workflow** | `Refunded` is a required payment status, but no refund process, actor or trigger is defined. |
| 9 | **Booking issue reporting** | Admin "handle reported booking issues" — no reporting model, UI or status is specified. |
| 10 | **Event types** | Booking requests include "event type" and managers filter by it, but the allowed list is not enumerated (candidate: reuse categories). |
| 11 | **Featured packages** | Home page requires "Featured Catering Packages"; the selection rule (flag vs. newest vs. availability) is not defined. |
| 12 | **Charts library** | Dashboard charts are required; the library is unspecified (recharts, Chart.js, …). |
| 13 | **Package deletion strategy** | "Must not be deleted in a way that affects historical booking records" — soft delete vs. archive vs. visibility flag is unspecified. |
| 14 | **Guest count validation** | Assignment requires validating guest counts and each package has a minimum; whether a request below the minimum is blocked is an inference, not stated. |
| 15 | **Optional features** | PDF quotation, email notifications, wishlist and event calendar are optional — implement only if explicitly chosen. |

### 13.2 Document-series pending decisions (owned by their documents)

These IDs are tracked in the named document sections and are listed here for discoverability. They
are not yet promoted into the #1–#15 table; do not renumber them or merge different IDs silently.

| Series | Owned in | Topics / notes |
|---|---|---|
| A1–A5 | `SYSTEM_ARCHITECTURE.md` §15 | Server Component JWT retrieval (A1), AI history persistence (A2), AI rate-limit mechanism (A3), image upload path (A4), AI guest access (A5) |
| A6–A8 | `API_DOCUMENTATION.md` §15 | `isAvailable: false` effect (A6), "Total Revenue" vs "Total Revenue Received" and pending-payments definition (A7 = Q2), rejection reason field (A8 = Q6) |
| Q1–Q7 | `BUSINESS_LOGIC.md` §14 | Availability meaning/toggle (Q1), revenue labels (Q2), edit/delete reviews (Q3), event-date boundary and time zone (Q4), packages of deactivated manager (Q5), rejection reason (Q6), menu snapshot vs live menu (Q7) |
| Q8–Q10 | `PAYMENT_WORKFLOW.md` §17 | Expiry/reconciliation of stuck pending attempt (Q8), late verified success after failed (Q9), confirm BDT as only currency (Q10) |
| AI-1–AI-8 | `AI_INTEGRATION.md` §16 | Limiter threshold/window/multi-instance (AI-1), timeout/output cap/retry (AI-2), provider quota status code (AI-3), provider data-retention terms (AI-4), chat placement (AI-5), language support (AI-6), grounding exclusions (AI-7), conversation/incident logging (AI-8) |
| SG-1–SG-4 | `SECURITY_GUIDELINES.md` §20 | Security headers/CSP mechanism (SG-1), body-size/parser/general rate limits (SG-2), BetterAuth concrete config (SG-3), logging/redaction/retention/APM (SG-4) |
| SG-5–SG-10 | `SECURITY_GUIDELINES.md` §20 | TLS/proxy/HSTS/edge hardening (SG-5), first Admin bootstrap and credentials (SG-6), data retention/backups (SG-7), MongoDB provider hardening and `MONGODB_URI` name (SG-8), formal security verification — none performed or planned (SG-9), secret rotation ownership/emergency procedure (SG-10) |
| T1–T4 | `TESTING_STRATEGY.md` §22 | Testing stack/dev dependencies (T1), test database and seed/bootstrap procedure (T2), time zone for date validation and monthly revenue (T3), browser/device support matrix (T4) |
| U1–U2 | `UI_UX_GUIDELINES.md` §20 | Contact form fields and whether a backend endpoint exists (U1), manager package-availability toggle (U2, tied to Q1/A6) |
| EV-1–EV-4 | `ENVIRONMENT_VARIABLES.md` §13 | `NEXT_PUBLIC_API_URL` format (EV-1), final AI limiter variable names (EV-2), proxy/TLS settings as env vs hosting config (EV-3), payment callback/return/sandbox URL variables (EV-4) |
| RM-1–RM-2 | `DEVELOPMENT_ROADMAP.md` §3 | Repository layout for the two submission links (RM-1), location of the booking-request form (RM-2) |
| DG-1–DG-6 | `DEPLOYMENT_GUIDE.md` §14 | Hosting providers (DG-1), domains/DNS/TLS (DG-2), actual commands and runtimes (DG-3), production index provisioning (DG-4), staging/preview isolation (DG-5), CI/CD and rollback (DG-6) |
| Auth config items | `AUTHENTICATION.md` §14 | BetterAuth version, session/JWT lifetimes, issuer/audience, password minimum, cookie settings, email verification, first Admin (split into SG-3/SG-6), registration contact fields |
| D-series — UI document | `UI_UX_GUIDELINES.md` §20 | D1 final design tokens and `docs/DESIGN.md` (**resolved 2026-12-17** — tokens in `docs/DESIGN.md`), D2 dark mode (not built), D3 booking/quotation details page placement (open), plus cross-references to other series |
| D-series — database document | `DATABASE_SCHEMA.md` §10–§11 | D1 embedded business profile, D2 `paymentStatus` mirror, D3 review shape (`rating` + `comment`), D4 `isActive`, D5 category delete guard, D6 food-category enum, D7 soft delete, D8 refund status gap, D9 no `isFeatured` field |

**Resolved since the previous revision:** `UI_UX_GUIDELINES.md` **D1** (visual direction and final
design tokens) — resolved **2026-12-17**; answer recorded in `docs/DESIGN.md` ("The Service
Programme"); owning and referencing documents updated in the same change set. Typography families
were revised **2026-12-31** to **Fraunces** (display/headings) + **Manrope** (body/UI) per
project-owner direction, recorded in `docs/DESIGN.md` Typography (colour, spacing, radius, shadow,
motion and component tokens unchanged). This is a design documentation decision only: no acceptance
criterion is claimed passed, and every criterion remains **Not verified**.

**ID collision warning:** the D-series is used with **different meanings** in
`UI_UX_GUIDELINES.md` §20 (e.g. D1 = design tokens/`docs/DESIGN.md`, D3 = booking/quotation details
page placement) and `DATABASE_SCHEMA.md` §10 (e.g. D1 = embedded business profile, D3 = review field
shape). Always qualify a D-reference with its owning document (for example
`DATABASE_SCHEMA.md` D3 for review shape). Resolving the collision is a documentation decision and
must not be done silently.

### 13.3 Rules for pending decisions

- Unresolved decisions gate the related code, UI and tests. If work depends on one, stop the affected
  part, continue unaffected work, and report the blocker with its ID.
- When a decision is resolved: record the answer, the date of the decision (not a delivery deadline),
  the owner and **every document updated**; update the owning document and §13; update affected
  acceptance criteria and test scenarios in the same change set.
- New platform-level decisions get the next free number after `#15`; document-series decisions stay
  with their owning document. Do not renumber existing IDs — they are referenced throughout `docs/`.
- Blocked acceptance criteria keep the status **Blocked — Pending `<ref>`** and never count as passed
  (`ACCEPTANCE_CRITERIA.md` §1, §19).

---

## 14. Scope — Mandatory vs Optional

Mandatory scope is defined by `Assignment-10.pdf` as extracted in `docs/REQUIREMENTS.md`:
**`FR-001`–`FR-220`, `NFR-001`–`NFR-048`, `RST-001`–`RST-014`, `SUB-001`–`SUB-007`**, and the twelve
mandatory phases **PH-01–PH-12** in `DEVELOPMENT_ROADMAP.md`. This includes (non-exhaustively) the
public website, email/password + Google auth, three role dashboards, packages with embedded menus,
**backend** catalogue search/filter/sort/pagination (Challenge 1), JWT verification on Express with
RBAC (Challenge 2), the full booking/event lifecycle, pay-after-completion with server-side
verification, reviews, the **mandatory** CaterPro AI Assistant, MongoDB **aggregation-pipeline**
analytics (Challenge 3), UI quality/responsive/accessibility, security and production deployment. No
mandatory area may be skipped because it is hard or treated as "extra".

**Assignment optional requirements — out of current scope** (`REQUIREMENTS.md` §16):

| ID | Optional feature | Status |
|---|---|---|
| `OPT-001` | PDF Quotation Generation | Not in scope — do not build |
| `OPT-002` | Email Notifications | Not in scope — do not build |
| `OPT-003` | Wishlist | Not in scope — do not build |
| `OPT-004` | Event Calendar | Not in scope — do not build |

- No optional feature is started until all mandatory phases PH-01–PH-12 are complete, and then only
  if explicitly chosen by the project owner/instructor with a recorded scope decision in `docs/`
  (see `DEVELOPMENT_ROADMAP.md` §5). Never present optional work as delivered.
- **Forbidden regardless of optional choice** — the assignment restrictions `RST-001`–`RST-014`:
  no quotations/price negotiation, no advance/partial/installment payment, no self-assigned roles, no
  manual `Paid` by Manager/Admin, no client-controlled price/total/amount/status, no cancellation
  after `Pending`, no standalone menu entity/page, and no feature that weakens a mandatory rule.
- When scope is unclear, the assignment PDF wins; if still unclear, stop that part, record a Pending
  Decision (§13) and continue only with unaffected mandatory work.

---

## 15. Delivery Requirements

The submission deliverables are `SUB-001`–`SUB-007` (`REQUIREMENTS.md` §15; `DEPLOYMENT_GUIDE.md`
§11). They are delivered only when they actually exist and are verified.

- **Live production deployment** (`SUB-002`, `SUB-007`): a working deployed Next.js client and
  Express API with production MongoDB, HTTPS, configured origins, payment callback URLs and AI
  configuration. Auth, authorization, booking, payment and AI assistant must work in the deployed
  environment (`NFR-038`, `NFR-040`–`NFR-044`); no CORS errors, no 404/504 on valid routes, no
  mixed content, private routes survive hard refresh.
- **Admin credentials** (`SUB-001`): delivered only through the assignment submission channel —
  never committed, never placed in `README.md`, docs, screenshots or evidence. First Admin is
  bootstrapped by the **SG-6** procedure; no default or committed admin password.
- **Repository links** (`SUB-003`, `SUB-004`): one link for the server and one for the client.
  Whether this is one repository containing `client/` + `server/` or two repositories is **Pending
  RM-1**; keep the target layout in §4 compatible with either until decided.
- **`README.md`** (`SUB-005`, `NFR-048`) must contain: project name, purpose, live URL, key features,
  npm packages used, setup/run instructions, environment variable **names** (placeholders only, no
  values), tech stack, deployment notes and Admin credential **placeholders** only. Do not claim
  optional features or security certification.
- **Commit history** (`SUB-006`, `NFR-045`–`NFR-047`): at least **20 meaningful client-side** and
  **12 meaningful server-side** commits with descriptive messages — for example
  `feat(client): …`, `feat(server): …`, `fix(…): …`, `docs(…): …`, `chore(…): …`. No "update",
  "fix", "wip" or padded commits; if RM-1 uses two repositories, verify the counts and links in each.
  Commit hygiene starts with the first commit; the minimum is **not** claimed until audited.
- **Environment hygiene**: `.env` / `.env.local` are git-ignored and never committed; only the
  documented `.env.example` files (names and blank/angle-bracket placeholders) are committed.
  Production secrets live in hosting environment settings (`ENVIRONMENT_VARIABLES.md` §10).
- **Deployment**: hosting, domains, commands, index provisioning, staging and rollback are gated by
  **DG-1–DG-6** in `DEPLOYMENT_GUIDE.md` §14 and are not invented. Run the verification checklist in
  `DEPLOYMENT_GUIDE.md` §11 before calling any deployment complete.
- **Phase evidence**: each phase in `DEVELOPMENT_ROADMAP.md` is complete only when its completion
  criteria are checked with recorded evidence (commit range, API/test evidence, deployment check).
  No delivery deadlines or date promises are made.

---

## 16. Definition of Done

**Nothing in this repository is done yet.** `AGENTS.md`, `Assignment-10.pdf` and `docs/` are planning
documents only — zero features implemented, zero tests run, zero criteria passed.

### 16.1 Restrictions are enforced, not merely hidden

Every restriction in `RST-001`–`RST-014` must be **impossible** through the API, database rules and
UI — not merely absent from the interface (`AC-RST`; `TESTING_STRATEGY.md` §16, restriction tests,
`ACC-14`). A feature is not done if it creates a path to a forbidden capability (self-assigned role,
client-set money/status, manual `Paid`, advance payment, customer cancel after `Pending`, standalone
menu management, quotation/negotiation wording or flow, etc.).

### 16.2 Feature-level Definition of Done

A feature or endpoint is done only when **all** of the following hold (see also the security DoD in
`SECURITY_GUIDELINES.md` §19.2):

1. **Requirement + acceptance criteria identified:** the `FR`/`NFR`/`RST` IDs, `BR-###` rules and
   affected `AC-*` rows in `ACCEPTANCE_CRITERIA.md` are known, and the criterion status is updated
   only with recorded evidence (§16.4). Unresolved **Pending Decisions** affecting it are resolved
   and recorded, or the affected assertions are marked **Blocked — Pending `<ref>`**.
2. **Complete vertical slice:** server validation, auth/role/ownership/state checks, frontend UI
   states (loading, empty, error, success, validation), responsive behaviour, accessibility basics
   and error handling are all implemented. Backend-only or UI-only halves are not done
   (`DEVELOPMENT_ROADMAP.md` R-4).
3. **Rules in the right layer:** business rules, totals and status transitions live in services;
   money/status/identity are server-authoritative; ownership filters and expected-status
   preconditions are in the same database query; conditional updates return `409` when stale.
4. **Validation and safe errors:** strict Zod validation for params/query/body; forbidden fields
   rejected with `400`; responses use the standard envelope; unexpected errors return the generic
   `500` with no stack trace, file path, internal identifier or secret.
5. **UI quality:** all views are responsive at mobile (~360–390 px), tablet (~768 px) and desktop
   (≥ 1280 px), follow `UI_UX_GUIDELINES.md`, provide toasts + inline validation errors, and render
   user-generated content safely as plain text (no HTML/script injection). Tokens are defined in
   `docs/DESIGN.md` (**D1** resolved 2026-12-17); use them through the shared token layer and do not
   hard-code one-off design values.
6. **Security:** no secret in the client bundle, logs, responses or repository; no client-writable
   money/status/role; no cross-user data leak; no query-operator injection; no security control
   claimed without implementation and a recorded verification.
7. **Documentation updated in the same change set:** affected `API_DOCUMENTATION.md`,
   `DATABASE_SCHEMA.md`, `BUSINESS_LOGIC.md`, `UI_UX_GUIDELINES.md`, `TESTING_STRATEGY.md`,
   `ACCEPTANCE_CRITERIA.md`, `ENVIRONMENT_VARIABLES.md`, `DEVELOPMENT_ROADMAP.md` and §13 of this
   file as applicable.
8. **Verification recorded:** tests planned for the feature exist in `TESTING_STRATEGY.md`; whatever
   was actually executed has a recorded result; what was not executed stays **Not run**. Never
   report a feature as working, tested or complete without observed execution output.

### 16.3 Project-level Definition of Done

The project is complete only when:

- Phases **PH-01–PH-12** are complete with recorded evidence (`DEVELOPMENT_ROADMAP.md` §6.2).
- Every mandatory requirement (`FR-001`–`FR-220`, `NFR-001`–`NFR-048`, `RST-001`–`RST-014`,
  `SUB-001`–`SUB-007`) is covered by acceptance criteria that are **Passed** with implementation and
  execution evidence (`ACCEPTANCE_CRITERIA.md` §1.2, §18, §20.3) — or an honest, documented blocker
  is reported; blocked mandatory criteria cannot be claimed complete.
- The restrictions audit passes (`AC-RST`); no forbidden feature or invented workflow exists; optional
  scope (`OPT-001`–`OPT-004`) is absent and not presented as delivered.
- Production verification passes in the deployed environment (`NFR-038`, `NFR-040`–`NFR-044`),
  including live payment and AI assistant, with no open S1/S2 defects.
- `README.md`, live site, both repository links, working Admin credentials submitted through the
  proper channel, and the qualifying commit history (`SUB-001`–`SUB-007`) are in place.
- `AGENTS.md`, `docs/` and `README.md` are internally consistent; known limitations and unresolved
  pending decisions are stated honestly; no security audit, certification, penetration test,
  monitoring or compliance claim is made.

### 16.4 Status honesty

A criterion or test can be marked `Passed` only when the behaviour exists and an execution record
(environment, commit, date, executor, evidence path) exists. "No result" never equals "Passed".
Partial passes are recorded as partial, not passed. On this repository today the only valid
acceptance status is **Not verified** (or **Blocked — Pending `<ref>`**) and the only valid test
status is **Not run**.

---

## 17. Working Agreement for AI Coding Agents

This section is the behavioural contract for any AI agent (OpenCode or other) working here. It
applies to planning-only sessions, documentation edits and coding sessions alike.

1. **Read before acting.** Read this file fully, then the documents mapped to the task in §12.2 and
   the exact requirement/acceptance IDs involved. Never edit code or docs from memory without
   checking the current file content.
2. **Documentation is the source of truth and comes first.** Follow the approved docs; never
   silently change architecture, a business rule, an API shape, a field, a collection, a status, a
   role, a route, an environment variable name or a dependency. Such changes need a recorded
   decision in `docs/` before (or with) the code.
3. **Decide before coding.** If something depends on a Pending Decision (§13), do not pick an option
   in code. Implement only the unaffected part and report the blocker with its ID.
4. **Report conflicts before implementing the conflicting part.** Use §1.1: quote both sources
   (document + ID), state which source wins, propose options and record the open item — never
   weaken a requirement, security rule or acceptance criterion to resolve it.
5. **Stay in scope and keep changes focused.** Do exactly the requested task; do not opportunistically
   refactor, restyle, rename or delete files outside it. Preserve existing user work, comments and
   unrelated edits. Follow surrounding style and conventions (§22). Prefer the smallest coherent
   diff; one task, one file set.
6. **No unapproved dependencies and no overengineering.** Follow §23: no new runtime or dev package,
   abstraction, layer, library or speculative field without a recorded decision and a requirement it
   serves. Use the approved stack and existing helpers first.
7. **Be honest about verification.** Report only what you actually observed: state what you ran and
   its result, and label everything else **Not run / Not verified**. Never claim a build, test,
   deployment, security control or acceptance criterion passed without recorded evidence; never
   fabricate command output, files, APIs, versions, URLs or test results. Do not say "done" when a
   mandatory check is unrun.
8. **No secrets, no invented credentials.** Never write real credentials, tokens, connection
   strings, keys or personal data into any file, example, log, test, screenshot or commit. Use
   placeholders (`<JWT>`, `<admin-password>`, `https://<client-domain>`, `*.example` reserved hosts).
   Never invent an Admin password or seed credentials — first Admin creation is **Pending SG-6**.
9. **No fake features or data.** Do not build UI that fakes delivery (contact form submission,
   newsletter subscription, uploads, payments, testimonials, search results) or hard-code sample
   data where real backend data is required. If an endpoint/feature is not designed, do not create
   it; report what is missing.
10. **Report blockers and assumptions clearly.** If blocked, ambiguous or waiting on a decision, say
    so with the exact ID/requirement, what you did not do, and what can proceed safely. Ask before
    guessing when the answer changes behaviour.
11. **Keep documentation clean and current.** Update affected docs (and §13/`ACCEPTANCE_CRITERIA.md`
    where the rule is listed) in the same change set as any behaviour change; follow the document
    rules in §12.3 and uppercase naming in `docs/`. A documentation-only task must not change
    application code or install packages.
12. **Final report should be concise and accurate:** what changed, which files were touched, what was
    verified (versus not run), pending decisions/blockers, and any conflicts found. Do not repeat
    claims the evidence does not support.

---

## 18. Architecture Principles

Authority: `docs/SYSTEM_ARCHITECTURE.md` §1, §5, §14; change control: that document and §1 here.

- **Modular monolith, two deployables:** Next.js client + Express server. No microservices, message
  queues, event buses, API gateway, service registry or GraphQL.
- **One backend path:** Route → Middleware → Controller → Service → Model. Routes declare; middleware
  verifies token, role and validation; controllers are thin request/response adapters; services own
  business rules, calculations, status transitions, aggregations and provider calls; models are
  Mongoose schemas/indexes only. Services never know about `req`/`res`.
- **Backend is the source of truth** for money, statuses, permissions and identity (`FR-167`,
  `FR-168`, `FR-196`). The client renders server facts; it never computes them as authority.
- **One job per module:** categories, packages, bookings, reviews, payments, analytics, AI,
  profiles, admin users, admin oversight — explicit boundaries, no cross-imports except through
  services, no generic base-controller inheritance or repository-per-model abstraction.
- **Simple first:** plain functions, plain Mongoose models, explicit dependencies. No
  dependency-injection container, no CQRS, no generic repository layer over Mongoose.
- **Secure by default:** token verification → role check → ownership/state check before business
  logic or data access. Deny unless a route is documented public.
- **Explicit provider boundaries:** payment gateway and AI provider live behind small adapters
  (`services/payments/gateway.js` + provider file; `services/ai/provider.js`); provider SDKs are
  imported only inside their adapter, never in controllers, other services or the client. Pending
  decisions #1/#2 then change one file, not the module.
- **Client–server communication:** REST/JSON over HTTPS under `/api/v1`; BetterAuth on the client
  origin under `/api/auth/*`; one typed client `lib/api.ts`; session cookie scoped to the client
  origin; JWT kept in memory; Server Components by default with `"use client"` only at the smallest
  interactive boundary.
- **Deliberately not used** (`SYSTEM_ARCHITECTURE.md` §14): microservices, API gateway, message
  brokers/event buses, DI containers, repository-per-model over Mongoose, GraphQL, global client
  state library, generic base controllers, separate `menus`/`businesses`/`quotations`/`payments`/
  `notifications`/`chatMessages`/`wishlists`/`calendarEvents` collections.
- The folder structure in `SYSTEM_ARCHITECTURE.md` §13 and the summary in §4.2 are the target; any
  structural addition or deviation requires a recorded architecture decision first.

---

## 19. Backend Coding Conventions

Authority: `docs/SYSTEM_ARCHITECTURE.md` §5–§6, §13; `docs/API_DOCUMENTATION.md` §2; conventions in
§8, §9 and §20 of this file.

- **Stack:** Node.js + Express.js in **JavaScript ES Modules** (`import`/`export`; no CommonJS
  `require`, no TypeScript on the server). MongoDB via Mongoose.
- **Entry points:** `src/server.js` connects to MongoDB first and only then starts listening;
  `src/app.js` builds the Express app (middleware order per §8); `config/env.js` loads and validates
  environment variables at boot and fails fast naming only the missing/invalid variable (never
  logging values); `config/db.js` owns the Mongoose connection. Access environment configuration
  through this config layer, not scattered ad-hoc reads.
- **Routes:** `<resource>.routes.js` files mounted by `routes/index.js` under `/api/v1`; each route
  declares method, path, middleware list and controller. No logic, DB access or inline handlers in
  route files. Only the 45 documented endpoints in `API_DOCUMENTATION.md` §3 exist.
- **Controllers:** one per resource; extract validated request data, call **one** service function,
  return the standard envelope with the correct status via `apiResponse`. No business rules, no
  money calculations, no direct Mongoose calls, no provider calls.
- **Services:** all business rules, server-side calculations, ownership/status preconditions,
  conditional state transitions, aggregations and adapter calls. Accept plain data, never `req` or
  `res`. Apply ownership/check-and-update in a **single query** using `req.user.id` and the expected
  current status; stale/skipped/repeated transitions change nothing and raise `409`.
- **Middleware:** `verifyToken` (JWKS verification + current DB `role`/`isActive`), `requireRole`,
  `validate` (Zod for params/query/body), optional ownership preconditions, `notFound`, global
  `errorHandler`. Use `asyncHandler` for async controllers/services so rejections reach
  `errorHandler`; throw `AppError(status, message)` for operational failures.
- **Validators:** Zod schema per resource/action in `validators/`; use strict schemas and the parsed
  output downstream — never pass raw request objects to Mongoose. Reject forbidden/unknown fields
  with `400`; never accept role, owner ids, `pricePerPerson`, `totalAmount`, `amount`,
  `bookingStatus`, `paymentStatus`, `status` or `transactionId` from the client.
- **Models:** Mongoose schemas only — fields, defaults, schema validation, indexes, embedding
  (`menuItems[]`, `user.business`), minimal helpers. No business rules, authorization, service calls
  or cross-collection logic. Use `timestamps: true`, documented enums (lowercase) and the indexes in
  `DATABASE_SCHEMA.md` (including the partial unique index for one `paid` transaction per booking).
- **Constants:** statuses, roles, sort values and other enums live in `constants/` and are imported
  everywhere instead of repeating raw strings.
- **Aggregations:** dashboard statistics use MongoDB aggregation pipelines in
  `services/analytics.service.js` (`FR-214`–`FR-220`). Never compute statistics by loading documents
  into JavaScript, in controllers, or in the browser.
- **Payments boundary:** `services/payments/gateway.js` wraps the chosen provider; `payment.service.js`
  enforces pay-after-`Completed`, stored-amount, unique transaction ID, server-side verification and
  idempotent callback handling. Only this service writes payment fields after verification.
- **AI boundary:** `services/ai/ai.service.js` + `context.js` build grounded context from real
  visible, non-deleted packages per request; `provider.js` wraps the provider. Only the backend calls
  the provider; no tools/functions are exposed to the model; no record changes.
- **Writes and queries:** copy allowlisted fields explicitly; never spread request bodies into
  Mongoose; no user-controlled query operators, sort fields, projections or populate paths; escape
  regex input for package-name search; use explicit projections so internal/private fields never
  leak. Free-text user content is returned as plain data and rendered safely on the client.
- **Errors and logging:** `errorHandler` is the only error formatter; controllers/services never send
  raw error objects. Log safe diagnostic metadata only — never passwords, JWTs, cookies,
  `Authorization` headers, connection strings, provider payloads, card data or AI keys. Logging
  mechanism/redaction is **Pending SG-4**; add no logger dependency without a recorded decision.

---

## 20. Validation and Error-Handling Conventions

Authority: `docs/API_DOCUMENTATION.md` §2, §14; `docs/SECURITY_GUIDELINES.md` §5–§6, §16;
`docs/BUSINESS_LOGIC.md` §9.

### 20.1 Validation

- **Validate on both sides; the server is authoritative.** Client Zod schemas in `lib/validators/`
  give immediate feedback only; every request part (`params`, `query`, `body`) is validated again
  on Express with a strict Zod schema before reaching a service, database or external provider
  (`NFR-034`, `FR-166`, `NFR-039`).
- **Reject unknown keys** with `400`. Never trust client-supplied `role`, `userId`/owner ids
  (`customer`, `manager`), monetary values (`pricePerPerson`, `totalAmount`, `amount`), statuses
  (`bookingStatus`, `paymentStatus`, `status`) or `transactionId`. Visibility/availability flags are
  accepted only on the documented Admin/Manager endpoints and only as documented.
- **Value rules:** ObjectIds are 24-hex strings; dates are ISO-8601; enums come from `constants/`
  (`bookingStatus`: `pending`, `confirmed`, `rejected`, `cancelled`, `preparation`, `in_progress`,
  `completed`; payment/transaction status: `pending`, `paid`, `failed`, `refunded`; role: `customer`,
  `manager`, `admin`); numbers are finite with documented bounds (`guestCount` integer, `minPrice`/
  `maxPrice` ≥ 0, `maxPrice ≥ minPrice`); strings are trimmed with documented lengths; search is
  trimmed 1–100 characters. `eventType` allowed values (**#10**) and `foodCategory` enum (**D6** in
  `DATABASE_SCHEMA.md`) are pending — do not invent a final list; use the documented interim
  validation and keep the schema easy to update.
- **List/pagination rules:** `page` integer ≥ 1 (default 1); `limit` 1–50 (default 12 for packages,
  10 for other lists); package catalogue `search`, `category`, `minPrice`, `maxPrice`, `sort`
  (`price_asc` | `price_desc`, omitted = newest first) execute in the MongoDB query, not in the
  client or in memory (`FR-075`–`FR-083`). Invalid values return `400`.
- **Mass-assignment protection:** services build writes from explicitly allowlisted, schema-parsed
  fields only. Never pass `req.body`, `req.query` or spread request objects into Mongoose or service
  writes. Reject operator payloads (`$gt`, `$ne`, `$where`, dotted paths) and validate sort/
  projection keys against allowlists.
- **Reject, don't coerce silently:** invalid/missing fields return `400` rather than being guessed or
  defaulted into a rule violation. Field errors name the field and a plain-language message without
  leaking internals.

### 20.2 Response envelopes

- Success: `{ "success": true, "message": "...", "data": ... }` with an appropriate `200`/`201`.
- Error: `{ "success": false, "message": "...", "errors"?: [{ "field": "...", "message": "..." }] }`.
  `errors[]` appears **only** on `400` validation failures.
- Lists return `data: { items: [...], meta: { page, limit, total, totalPages } }`. Payload keys and
  status values are never renamed locally; follow `API_DOCUMENTATION.md` per endpoint.
- Do not add wrapper fields, debug info, stack traces, SQL/Mongo error text or internal identifiers
  to any response.

### 20.3 Error mapping

| Status | Use | Documented message examples |
|---|---|---|
| `400` | Zod validation failed; unknown/forbidden fields; malformed ObjectId/date/query values | `"Validation failed"` (+ `errors[]`) |
| `401` | Missing/malformed token; invalid, expired or bad-signature token; missing user | `"Authentication required"`, `"Invalid or expired token"` |
| `403` | Wrong role, resource not owned, deactivated account | `"You do not have permission to perform this action"`, `"Account is deactivated"` |
| `404` | Missing record; unknown API route (JSON 404 via `notFound`) | `"Resource not found"` |
| `409` | Invalid state transition, duplicate, conflict (e.g. cancel after `Pending`, pay before `Completed`, duplicate review/category/email) | Specific safe message, e.g. `"Only pending booking requests can be cancelled"` |
| `429` | AI rate limit | `"Too many requests. Please try again shortly."` |
| `502` | Upstream gateway or AI provider failure | `"Payment gateway is temporarily unavailable"` / `"AI service is temporarily unavailable"` |
| `504` | AI provider timeout | `"AI service took too long to respond"` |
| `500` | Unexpected server error — generic message, details only in safe server logs | `"Something went wrong on our side"` |

- Throw `AppError` with the documented status/message from services; let `asyncHandler` forward to
  the single global `errorHandler`. Unknown errors are logged safely and mapped to the generic `500`
  — never rethrown raw to Express's default handler, never sent with stack traces or file paths.
- **Payment callback** and gateway responses are verified server-side before any state change;
  browser redirects/query strings never update status and never justify skipping verification.
- **Frontend error handling:** `lib/api.ts` normalises non-2xx responses into a typed `ApiError`
  (status, message, field errors); forms map `errors[]` back to React Hook Form fields and focus the
  first invalid field; API failures show a friendly inline error with Retry and preserve the page
  shell; success and failure toasts are required (`NFR-035`) without replacing field-level errors.
  Never display raw server stack traces or internal error codes to users; never treat a failed or
  pending payment as paid.

---

## 21. Testing Expectations

Authority: `docs/TESTING_STRATEGY.md`; `docs/ACCEPTANCE_CRITERIA.md`.

### 21.1 Current status (honest baseline)

- **No test tooling is installed or chosen** — **Pending T1**. The proposed stack in
  `TESTING_STRATEGY.md` §21 (for example Vitest or Jest + Supertest, React Testing Library,
  Playwright, optional axe/Bruno) is a proposal only; do not install it before T1 is recorded.
- **No test has been executed, no feature implemented, and zero acceptance criteria are Passed.**
  Every planned scenario is **Not run**; every criterion in `ACCEPTANCE_CRITERIA.md` is **Not
  verified** (or **Blocked — Pending `<ref>`**). Planning checks are not results.
- Related open decisions: **T2** test database/seed (including first Admin via SG-6), **T3** time
  zone for date validation/monthly revenue, **T4** browser/device matrix, **EV-1** etc.

### 21.2 Levels, priorities and coverage

- **Levels:** unit (pure rules/helpers), integration (service + real test MongoDB with gateway/AI
  adapters mocked), API/contract (Supertest against the Express app), frontend component, E2E
  (critical journeys), manual responsive/usability/accessibility and deployment smoke checks. Use
  the lowest level that can prove a rule, and the highest where integration behaviour is the rule.
- **Priorities:** P0 (money, auth/RBAC, ownership, status transitions, payment idempotency, secrets),
  P1 (core feature behaviour, validation, UI states), P2 (polish/boundaries). Every P0 rule is
  covered at API/integration level and at E2E or manual level; negative tests are mandatory (a
  forbidden action returns the documented `4xx` and changes nothing; route hiding alone never
  counts as proof).
- **Must-cover areas:** all mandatory `FR-001`–`FR-220`; backend catalogue search/filter/sort/
  pagination (Challenge 1); JWT verification, role and ownership checks (Challenge 2); MongoDB
  aggregation analytics (Challenge 3); the full booking lifecycle including stale/skipped/repeated
  transitions → `409`; payment only after `Completed`, amount equality, signature/verification,
  duplicate callback and partial-unique-index race protection, "Awaiting Payment"; reviews only on
  own `Completed` booking, once; AI grounded answers, key protection, refusal of invented prices,
  rate limit/error mapping and prompt-injection resistance; validation, mass-assignment rejection,
  no secrets in client bundle/responses/logs, CORS rejection of other origins, refresh/deep-link
  persistence, responsive checks and the restrictions audit (`RST-001`–`RST-014`).
- **Traceability:** every test cites its requirement/rule IDs; maintain the requirement → scenario →
  level → status traceability. Add or update scenarios in `TESTING_STRATEGY.md` (and affected
  criteria in `ACCEPTANCE_CRITERIA.md`) in the same change set as a behaviour change.

### 21.3 Environments, data and record-keeping

- Use a **dedicated test database** separate from development and production (T2); never copy
  production data into tests and never run destructive tests against development/production
  databases. Seed deterministic fixtures (roles, packages, completed bookings, transactions) with
  placeholder credentials only; tests clean up or use isolated databases so no shared state creates
  false passes.
- Integration tests exercise real Mongoose queries/indexes with only the **external gateway/AI
  adapters mocked** through their adapter boundaries; never call real payment charges or real AI
  quota in automated tests.
- **Status vocabulary:** default `Not run`; `Pass` / `Fail` / `Blocked` only after execution. Record
  scenario/criterion ID, environment (local / seeded test / deployed), commit SHA, executor, date,
  result, evidence path/URL and notes — redacting tokens, passwords, connection strings and payment
  payload secrets (`<JWT>` etc.). Tied to an unresolved decision → **`Blocked — pending decision`**
  with the ID; partial pass is recorded as partial, not Passed.
- **Defect handling:** classify S1/S2/S3/S4 as in `TESTING_STRATEGY.md` §20.4; S1/S2 defects block
  submission until fixed and retested; after fixes re-run the affected suites plus the P0 regression
  set.
- **No inflated claims:** nothing may state or imply tests passed, a security audit/penetration
  test/certification occurred, or a control exists without recorded execution evidence. **SG-9**
  records that no formal security verification is performed or planned.

---

## 22. Naming Conventions

Authority: `API_DOCUMENTATION.md` §2 (including §2.7 status values), §3, `DATABASE_SCHEMA.md` §1–§2,
`SYSTEM_ARCHITECTURE.md` §13. Once a name is implemented it is stable; renaming a payload key,
status value, collection, field or env var requires updating the owning doc and all consumers first.

- **Requirement and traceability IDs:** `FR-###`, `NFR-###`, `RST-###`, `SUB-###`, `OPT-###`
  (`REQUIREMENTS.md`); `AC-<AREA>-NN` (`ACCEPTANCE_CRITERIA.md`); `ACC-NN` E2E journeys, scenario
  prefixes `AUTH-`, `BKG-`, `PAY-`, `AI-`, `SEC-`, `ERR-`, etc. (`TESTING_STRATEGY.md`); `BR-###`
  (`BUSINESS_LOGIC.md`); `PH-NN` phases and `AD-NN` architecture decisions; pending IDs as in §13.
  Published IDs are never renumbered; withdrawn items are marked withdrawn.
- **Documentation files:** `docs/` uses uppercase `UPPERCASE_SNAKE.md` names (e.g.
  `ACCEPTANCE_CRITERIA.md`, `SYSTEM_ARCHITECTURE.md`, `DESIGN.md`). Root files use conventional
  names (`AGENTS.md`, `README.md`, `.gitignore`). The earlier lowercase planned names are superseded.
- **Collections and fields (MongoDB):** business collections lowercase plural (`categories`,
  `packages`, `bookings`, `transactions`, `reviews`); BetterAuth-owned collections keep their exact
  adapter names (`user`, `session`, `account`, `verification`, `jwks`); fields camelCase
  (`pricePerPerson`, `minGuests`, `guestCount`, `totalAmount`, `bookingStatus`, `paymentStatus`,
  `foodCategory`, `menuItems`, `isVisible`, `isDeleted`, `deletedAt`, `paidAt`, `gatewayReference`);
  reference fields are singular names of the referenced entity/role (`manager`, `category`,
  `customer`, `package`, `booking`); no `_id`-suffixed duplicates.
- **Enum and status values:** lowercase strings exactly as documented — `bookingStatus`:
  `pending`, `confirmed`, `rejected`, `cancelled`, `preparation`, `in_progress`, `completed`;
  payment/transaction status: `pending`, `paid`, `failed`, `refunded`; role: `customer`, `manager`,
  `admin`; sort: `price_asc`, `price_desc`. Display labels (`Pending`, `In Progress`,
  `Awaiting Payment`, …) are frontend-only and never sent as payload values.
- **API paths and keys:** base `/api/v1`; plural lowercase resource paths (`/packages`, `/bookings`,
  `/categories`, `/reviews`, `/payments`, `/profiles`, `/analytics`, `/ai`, `/admin/...`); action
  subroutes use documented lowercase verbs (`PATCH /bookings/:id/decision`, `/progress`, `/cancel`);
  JSON keys camelCase matching the schema and status values; query params camelCase (`search`,
  `category`, `minPrice`, `maxPrice`, `sort`, `page`, `limit`). Never rename keys per endpoint.
- **Client files and identifiers:** Next.js reserved files lowercase (`page.tsx`, `layout.tsx`,
  `route.ts`, `not-found.tsx`); route paths lowercase kebab-case where multi-word; route groups
  `(site)`, `(auth)`; dynamic segments `[id]`; React component files PascalCase `.tsx` (e.g.
  `PackageCard.tsx`), components PascalCase, hooks `useSomething` in `hooks/`; `lib/` modules
  lowercase (`api.ts`, `auth.ts`, `auth-client.ts`, `utils.ts`); feature folders lowercase under
  `components/<feature>/`, primitives in `components/ui/`, shared in `components/shared/`.
- **Server files and identifiers:** JavaScript ES Modules in `server/src/`; `<resource>.routes.js`,
  one controller per resource in `controllers/`, `<resource>.service.js` in `services/` (plus
  `services/payments/payment.service.js`, `gateway.js`, `services/ai/ai.service.js`, `context.js`,
  `provider.js`), Mongoose schemas in `models/` named for their resource (`category`, `package`,
  `booking`, `transaction`, `review`), middleware in `middleware/` (`verifyToken.js`,
  `requireRole.js`, `validate.js`, `errorHandler.js`, `notFound.js`), Zod schemas in `validators/`,
  constants in `constants/` (`utils/` helpers: `AppError.js`, `asyncHandler.js`, `apiResponse.js`).
- **Environment variables:** `UPPER_SNAKE_CASE`; only non-secret values prefixed `NEXT_PUBLIC_`
  (`NEXT_PUBLIC_API_URL`); server-side and secret names follow `ENVIRONMENT_VARIABLES.md` —
  concrete BetterAuth/payment/AI names remain pending decisions (SG-3, #1, #2, EV-4).
- **Placeholders:** angle-bracket values (`<JWT>`, `<booking-id>`, `<admin-email>`,
  `https://<client-domain>`, `https://<api-host>/api/v1`) and `*.example` reserved hosts only.
- **Commits:** conventional descriptive messages — `feat(client): …`, `feat(server): …`,
  `fix(scope): …`, `docs(scope): …`, `chore(scope): …`; never vague or padded messages.

---

## 23. Dependency and Simplicity Rules

- **A new runtime or dev dependency is a documented decision, not an implementation detail**
  (`SYSTEM_ARCHITECTURE.md` §14; `DEVELOPMENT_ROADMAP.md` §1.1 R-5/R-9). Before installing any
  package, record in `docs/` (architecture decisions and/or the relevant environment/tooling doc):
  what is added, which requirement it serves, why the approved tools cannot cover it, alternatives
  considered, and any security/maintenance consideration. No package is installed during
  documentation-only work.
- **Use the approved stack first:** Next.js App Router + TypeScript, Tailwind CSS, shadcn/ui
  (Radix primitives), Motion (Framer Motion — purposeful only), React Hook Form + Zod, Express
  ESM, Mongoose, BetterAuth. Do not substitute alternatives, add a second library for the same job
  (another form/validation/HTTP/state library, a custom JWT/crypto/session library) or bring in a
  framework for a solved problem.
- **Provider and tooling decisions stay pending until resolved:** payment provider **#1**, AI
  provider **#2**, chart library **#12**, testing tooling **T1**, image storage **#7 / A4**, and
  other items in §13. Do not pre-install one provider's SDK or pick a chart/test library; build
  behind the documented adapter boundaries (payment gateway, AI provider, library-agnostic chart
  container) so the decision changes one file.
- **No overengineering:** follow the architecture principles in §18. Do not add dependency-injection
  containers, CQRS, repository-per-model over Mongoose, generic base controllers, GraphQL,
  microservices, queues/event buses, global client state libraries, extra abstraction layers,
  speculative interfaces, feature-flag frameworks, custom utility libraries or "just in case"
  collections/fields/indexes/denormalised copies. Plain functions, plain Mongoose models and
  explicit dependencies are preferred (`SYSTEM_ARCHITECTURE.md` §1; `DATABASE_SCHEMA.md` §1).
- **No speculative data or endpoints:** do not add fields, indexes, collections, endpoints, routes,
  pages, statuses or env variables that no approved requirement or recorded decision needs.
  Deliberately rejected collections and unimplemented endpoints stay absent (`DATABASE_SCHEMA.md`
  §10; `API_DOCUMENTATION.md` §13).
- **Reuse before creating:** use existing shared components (`components/ui/`, `components/shared/`),
  the single API client `lib/api.ts`, `AppError`, `asyncHandler`, `apiResponse`, `errorHandler`,
  constants and the shared design tokens/validators. Add a helper or abstraction only when it is
  reused or a requirement demands it; do not copy-paste logic or reimplement standard behaviour.
- **Keep it small and verify necessity:** every dependency must be actively used, committed with the
  lockfile once client/server exist, and listed in the `README.md` npm packages section. If a task
  appears to need a dependency or architectural change, stop, report the options and record the
  decision before installing or restructuring.
- **Do not game the metrics:** no padded/dummy commits, no fake tests, no placeholder pages or
  mock data presented as delivered features, no unreviewed third-party snippets that conflict with
  the approved stack or security rules. Uiverse/Codecanyon/Themeforest and similar sites are
  inspiration only (`REQUIREMENTS.md` §15).


# CaterPro — Development Roadmap

**Scope of this document:** the phased implementation plan for CaterPro — what gets built in what
order, why each phase exists, what it delivers, what must be finished before the next phase can
complete, and how a phase is judged done. It covers the Next.js client, the Express/ESM API, MongoDB,
BetterAuth authentication, the payment integration, the AI assistant, testing and deployment.
**Derived from:** `Assignment-10.pdf`, `AGENTS.md` (§3–§17), and the approved planning documents in
`docs/`: `PROJECT_OVERVIEW.md`, `REQUIREMENTS.md`, `SYSTEM_ARCHITECTURE.md`, `DATABASE_SCHEMA.md`,
`API_DOCUMENTATION.md`, `AUTHENTICATION.md`, `BUSINESS_LOGIC.md`, `PAYMENT_WORKFLOW.md`,
`AI_INTEGRATION.md`, `UI_UX_GUIDELINES.md`, `SECURITY_GUIDELINES.md` and `TESTING_STRATEGY.md`.
Optional features and post-submission improvements are deliberately kept in a separate future
roadmap (§5).

> **Status: planned work — nothing in this roadmap has been started.**
> The repository currently contains documentation only: no application code, no `package.json`, no
> database, no tests executed and no deployment. Every phase below is in status **Planned — not
> started**. The completion criteria are conditions that must be met later, not descriptions of a
> running system.
>
> **No deadlines are assigned.** This roadmap sets an order and dependency gates, not calendar dates,
> durations or sprint commitments. A phase is complete when its completion criteria are met with
> evidence — not when a date arrives. Estimates and staffing are intentionally omitted because the
> project has no measured implementation velocity yet.

---

## 1. How to Use This Roadmap

### 1.1 Planning rules

| # | Rule | Practical meaning |
|---|---|---|
| R-1 | **Mandatory first** | `AGENTS.md` §14, `REQUIREMENTS.md` and `Assignment-10.pdf` define the mandatory scope. No optional feature (§5) is started until all mandatory phases (PH-01 to PH-12) are complete. |
| R-2 | **Follow the dependency gates** | A phase may not start before its prerequisites are met. Work inside a phase may be reordered freely. Phases that share no dependency may overlap only if their shared files and documents are coordinated. |
| R-3 | **Decide before coding** | Any **Pending Decision** that affects a field, endpoint, status, price rule, provider or UI route is resolved and recorded before the affected code is written (`AGENTS.md` §13, `AGENTS.md` §17). Never silently pick an option. |
| R-4 | **One feature, all layers** | A feature is complete only when its server validation, auth/ownership checks, UI states (loading, empty, error, success), responsive behaviour and documentation are all done (`AGENTS.md` §16). Backend-only or UI-only halves are not "done". |
| R-5 | **The documents stay the source of truth** | If implementation reveals a missing rule or a conflict, update the relevant approved document (and the decision log) in the same change set instead of diverging from it. `Assignment-10.pdf` outranks every other source. |
| R-6 | **Commits are part of delivery, not an afterthought** | Use meaningful commits per coherent change — `feat(client): …`, `feat(server): …`, `fix(…): …`, `docs(…): …`, `chore(…): …` — from the very first commit. The mandatory minimum is **20 meaningful client-side** and **12 meaningful server-side** commits (`FR`/`NFR-045`–`NFR-047`, `SUB-006`); do not pad with trivial commits. |
| R-7 | **Test as you build, verify formally at the end** | Each phase includes local checks for its own deliverables. The full scenario catalogue in `docs/TESTING_STRATEGY.md` is executed and recorded in PH-11. Until a scenario has actually been run and passed, it is **Not run** — never reported as passed. |
| R-8 | **Security is a gate in every phase** | The controls in `docs/SECURITY_GUIDELINES.md` are applied while building each phase, not retrofitted at deployment. No security certification, audit pass or guarantee is implied at any point. |
| R-9 | **No undocumented additions** | Do not add endpoints, fields, statuses, pages, roles, menus, quotations, advance payments or integrations that are not in the requirements or a recorded decision. |

### 1.2 What "complete" means for a phase

A phase is complete only when:

1. Every item under **Expected deliverables** exists in the working tree (code, config, tests or
   documentation as applicable).
2. Every checkbox under **Completion criteria** can be demonstrated with a command output, an HTTP
   response, a UI walkthrough or a recorded test result.
3. Any Pending Decision that was needed for the phase is recorded as resolved in the decision log;
   decisions that belong to a later phase remain explicitly open.
4. Documentation that states behaviour changed by the phase is updated in the same change set.
5. Mandatory work from an earlier phase has not regressed.

### 1.3 Scope baseline (what the roadmap is building)

- **Stack:** Next.js App Router + TypeScript + Tailwind CSS + shadcn/ui + Motion on the client;
  Node.js + Express (ESM) on the server; MongoDB with Mongoose; BetterAuth with the MongoDB adapter,
  Google sign-in and the JWT plugin; Zod validation on both sides; a payment gateway (SSLCommerz or
  Stripe — **Pending #1**); an AI provider (Gemini or other — **Pending #2**).
- **Deployables:** a Next.js client (including the BetterAuth handler at `/api/auth/*`) and an
  Express API under `/api/v1` (AD-01). The exact repository layout for submission is **Pending RM-1**
  (§3).
- **Data:** BetterAuth identity collections plus `categories`, `packages` (with embedded
  `menuItems[]`), `bookings`, `transactions` and `reviews` (`DATABASE_SCHEMA.md`).
- **Users:** exactly `customer`, `manager` and `admin`; only Admin creates/authorises managers and
  changes roles (`AUTHENTICATION.md`, `BUSINESS_LOGIC.md`).
- **API surface:** the 45 endpoints in `API_DOCUMENTATION.md` — no more, no fewer (unless the API
  document is deliberately updated first).

---

## 2. Phase Overview and Dependency Chain

### 2.1 Phase map

All twelve phases are **mandatory**. The "Primary anchors" column cites representative
requirements/rules, not an exhaustive list.

| Phase | Focus | Primary anchors | Must come after | Main gate decisions |
|---|---|---|---|---|
| **PH-01** | Project foundation and configuration | `NFR-036`, `NFR-045`–`NFR-047`, `AGENTS.md` §3, §15 | — | **RM-1** repository layout; **T1** tooling direction; `UI_UX_GUIDELINES.md` D1 **resolved 2026-12-17** (tokens in `docs/DESIGN.md`) |
| **PH-02** | Database and backend foundation | `NFR-032`, `NFR-033`, `NFR-036`, `NFR-037`, `NFR-040`; `DATABASE_SCHEMA.md`; `SYSTEM_ARCHITECTURE.md` §5, §6 | PH-01 | **SG-1**, **SG-2**, **SG-4**, **SG-8**; #4, #10, #13, `DATABASE_SCHEMA.md` D6 |
| **PH-03** | Authentication and authorization | `FR-001`–`FR-029`, `NFR-038`, `RST-003`; `AUTHENTICATION.md`; `SECURITY_GUIDELINES.md` §3, §4, §9 | PH-02 | `AUTHENTICATION.md` §14; **SG-3**, **SG-6**; #5 direction for role model only |
| **PH-04** | Core backend modules | `FR-042`–`FR-199` except payment gateway/AI; `FR-214`–`FR-220`; all `BR-*` business rules; `API_DOCUMENTATION.md` endpoints other than 19, 20, 29 | PH-02, PH-03 | #4, #5, #10, #11, #13, #14, `DATABASE_SCHEMA.md` D5, `DATABASE_SCHEMA.md` D6, Q1–Q7 |
| **PH-05** | Public frontend | `FR-030`–`FR-074`, `NFR-001`–`NFR-035`; `UI_UX_GUIDELINES.md` §9, §10, §14–§19 | PH-01 (design tokens wired), PH-03, PH-04 | `docs/DESIGN.md` tokens (D1 resolved 2026-12-17), #11, #12 (early choice), **U1**, **RM-2** (route decision) |
| **PH-06** | Customer dashboard | `FR-084`–`FR-100`; `UI_UX_GUIDELINES.md` §11.1; `BOOKING_WORKFLOW` rules in `BUSINESS_LOGIC.md` §5 | PH-03, PH-04, PH-05 | **RM-2**, #10, #14, Q4, Q6, `DATABASE_SCHEMA.md` D3; #8/#9 no UI |
| **PH-07** | Manager dashboard | `FR-101`–`FR-133`; `UI_UX_GUIDELINES.md` §11.2 | PH-03, PH-04, PH-05, PH-06 (shared shell) | #12, #13, `DATABASE_SCHEMA.md` D6, Q1/Q2/Q6, #7 (URL fields) |
| **PH-08** | Admin dashboard | `FR-134`–`FR-163`; `UI_UX_GUIDELINES.md` §11.3 | PH-03, PH-04, PH-05, PH-06 | #5, #6, #8, #9, #12, `DATABASE_SCHEMA.md` D5, #13 |
| **PH-09** | Payment integration | `FR-179`–`FR-199`, `NFR-031`, `NFR-044`, `RST-001`, `RST-004`–`RST-008`; `PAYMENT_WORKFLOW.md` | PH-02, PH-03, PH-04, PH-06 | **#1**, Q8, Q9, Q10, #4, **SG-3** timeout-related config |
| **PH-10** | AI assistant integration | `FR-200`–`FR-213`, `RST-010`, `RST-013`; `AI_INTEGRATION.md` | PH-03, PH-04, PH-05, PH-06 | **#2**, A2, A3, **A5**, AI-1–AI-8 |
| **PH-11** | Testing and bug fixing | All mandatory `FR`, `NFR-001`–`NFR-044`, `RST-001`–`RST-014`; `TESTING_STRATEGY.md` | PH-01–PH-10 | **T1**–**T4**; remaining requirement decisions; #1 sandbox, #2 live key |
| **PH-12** | Deployment and final assignment review | `NFR-036`–`NFR-044`, `NFR-045`–`NFR-048`, `SUB-001`–`SUB-007`; `SECURITY_GUIDELINES.md` §10, §11, §15, §20 | PH-11 | **RM-1**, **SG-5**, **SG-6**, **SG-8**, **SG-10**; #1 production config, #2 production key |

### 2.2 Dependency flow

```mermaid
flowchart LR
    P1["PH-01<br/>Foundation"] --> P2["PH-02<br/>DB + API foundation"]
    P2 --> P3["PH-03<br/>Auth + RBAC"]
    P3 --> P4["PH-04<br/>Core backend"]
    P4 --> P5["PH-05<br/>Public frontend"]
    P5 --> P6["PH-06<br/>Customer dashboard"]
    P6 --> P7["PH-07<br/>Manager dashboard"]
    P7 --> P8["PH-08<br/>Admin dashboard"]
    P6 --> P9["PH-09<br/>Payments"]
    P4 --> P9
    P6 --> P10["PH-10<br/>AI assistant"]
    P4 --> P10
    P8 --> P11["PH-11<br/>Testing + fixes"]
    P9 --> P11
    P10 --> P11
    P11 --> P12["PH-12<br/>Deployment + review"]
```

**Recommended working order:** PH-01 → PH-02 → PH-03 → PH-04 → PH-05 → PH-06 → PH-07 → PH-08 →
PH-09 → PH-10 → PH-11 → PH-12. The diagram shows the strict prerequisites only. For example, if the
shared dashboard shell exists after PH-06, the manager and admin dashboards can be built in either
order; PH-09 and PH-10 can be developed after their backend/UI prerequisites without waiting for
unrelated dashboard pages. Deployment preparation and documentation updates happen continuously,
but the formal production verification is PH-12.

**Why this order:** every later phase consumes the contract established earlier — models and error
envelopes (PH-02), verified identity and roles (PH-03), validated business endpoints (PH-04), shared
design and layout (PH-05), role dashboards (PH-06–PH-08), money movement (PH-09), grounded AI
(PH-10), then evidence and release (PH-11–PH-12). Building UI before the backend contract would
force rework and weaken security; building payment or AI before auth/ownership exists would risk
unauthenticated money or key exposure.

### 2.3 Mandatory vs. optional

- **Mandatory (this document, §4):** everything required by `Assignment-10.pdf`, `AGENTS.md` §14 and
  `REQUIREMENTS.md`. The suggested title "AI assistant integration, if required" does **not** make
  the assistant optional: the assignment requires the **CaterPro Assistant** (`FR-200`–`FR-213`,
  `AGENTS.md` §14), so PH-10 is a mandatory phase.
- **Optional / future (§5):** assignment optional features `OPT-001`–`OPT-004` (PDF quotation,
  e-mail notifications, wishlist, manager event calendar) and post-submission quality improvements.
  None of them blocks PH-12, and none is claimed as delivered.

---

## 3. Decisions That Gate the Roadmap

### 3.1 New roadmap-level decisions

| ID | Decision still open | Why it matters | Needed before | Options / notes |
|---|---|---|---|---|
| **RM-1** | **Repository layout for the two required submission links** — one repository containing `client/` and `server/`, or two separate repositories (client and server) | `SUB-003`/`SUB-004` require a GitHub link for the server and one for the client; `AGENTS.md` §4 and `SYSTEM_ARCHITECTURE.md` §13 show a combined `client/` + `server/` layout, while AD-01 describes separate repository submission. The commit-count requirement (`NFR-045`, `NFR-046`) must also be measurable per side | PH-01, before initialising repositories/commits | Decide and record the structure. If two repositories are used, document how shared docs/decision records are kept in sync. Either way, commits must be meaningful and countable per side |
| **RM-2** | **Where the booking-request form lives** — a dedicated customer route (e.g. `/dashboard/customer/bookings/new`, which is not in the `AGENTS.md` §7 route list), an inline form on the package details page, or a modal/drawer launched from package details and the customer packages page | `FR-074`, `FR-087` and `FR-164` require a customer path from package details/customer packages to submitting a request; `UI_UX_GUIDELINES.md` §10.3 leaves the form route unfixed; choosing a new route affects the route map and tests | PH-06 (design can be chosen during PH-05) | Keep one chosen flow, do not build competing paths. If a new route is added, update `AGENTS.md` §7, `UI_UX_GUIDELINES.md` and the test scenarios in the same change set |

These two items are owned by this roadmap and tracked in `AGENTS.md` §13.2. They must be resolved
before the affected work; nothing in this roadmap silently chooses between them.

### 3.2 Existing decisions grouped by the phase that needs them

| Decision area | IDs / references | Needed by | Effect if unresolved |
|---|---|---|---|
| Repository, tooling and design direction | **RM-1**, **T1**, `UI_UX_GUIDELINES.md` D2 (dark mode — not built); **D1 resolved 2026-12-17** — tokens in [`docs/DESIGN.md`](DESIGN.md) | PH-01, PH-05 | Repository/commit structure and tooling cannot be finalised until RM-1/T1 are recorded; design tokens are fixed in `docs/DESIGN.md` and must be wired into the single Tailwind/shadcn token layer, never hard-coded one-off |
| Schema and validation values | #4 price snapshot, #10 event-type values, #13 soft delete, `DATABASE_SCHEMA.md` D6 food-category list, `DATABASE_SCHEMA.md` D7, #7 image handling | PH-02, PH-04 | Fields/enums cannot be frozen; implement only what the current document states and mark the rest pending |
| Auth and security configuration | `AUTHENTICATION.md` §14 (BetterAuth version, session/JWT lifetimes, issuer/audience, password minimum, cookie settings, e-mail verification, first Admin), **SG-3**, **SG-6** | PH-03 | Auth code and first-Admin path blocked; defaults must not be invented |
| Backend security baseline | **SG-1** headers/CSP, **SG-2** body limit/parser/general limits, **SG-4** logging/redaction, **SG-8** database provider settings | PH-02, PH-12 | Hardening cannot be verified; record decisions before claiming the controls |
| Business rules | #5 manager onboarding, #11 featured packages, #12 charts library, #14/Q4 date and guest boundaries, `DATABASE_SCHEMA.md` D3 review shape, `DATABASE_SCHEMA.md` D5 category delete, Q1–Q7, A1, A4 | PH-04–PH-08 | Affected endpoint or UI scenario blocked; see `BUSINESS_LOGIC.md` §14, `TESTING_STRATEGY.md` §22 |
| Payment | #1 provider, Q8 stuck-pending, Q9 late success, Q10 BDT-only, #4 snapshot, #8 refunds | PH-09 | Provider-specific initiate/callback code and sandbox end-to-end (`PAY-29`) blocked; refunds must not be invented |
| AI | #2 provider, A2 history persistence, A3/AI-1 limiter, A5 guest access, AI-1–AI-8 | PH-10 | Provider adapter, rate-limit mechanism, placement and live evaluation blocked; AI is mandatory, so these must be settled before PH-10 completes |
| Testing and release | **T1**–**T4**, **SG-5**, **SG-7**, **SG-9**, **SG-10**, remaining requirement decisions | PH-11, PH-12 | Test execution, deployment transport, retention, ops and submission checks blocked or explicitly limited; SAST/DAST/pen-test are not claimed |

---

## 4. Phased Implementation Plan

Each phase below lists the five required elements — **Objectives**, **Tasks**, **Dependencies**,
**Expected deliverables** and **Completion criteria** — plus its status and requirement anchors. All
phases are currently **Planned — not started**.

### PH-01 — Project Foundation and Configuration

**Status:** Planned — not started · **Priority:** Mandatory foundation

**Objectives**
- Turn the documentation baseline into a clean, reproducible project workspace that follows the
  fixed stack and repository conventions.
- Establish security and commit hygiene from the first file so later phases do not need to undo bad
  defaults.
- Settle the repository-layout question (RM-1) and start the design-tooling groundwork needed before
  any UI is built.

**Tasks**
1. Resolve **RM-1** and create the repository arrangement accordingly (single workspace with
   `client/` and `server/`, or two repositories with the shared docs/decisions kept in sync).
2. Add root-level hygiene: `.gitignore` covering `node_modules`, build output and all `.env*` files
   except `.env.example`; README skeleton (to be completed in PH-12); commit-message convention
   (`feat(client):`, `feat(server):`, `fix(...)`, `docs(...)`, `chore(...)`).
3. Scaffold `client/` with Next.js App Router, TypeScript (strict), Tailwind CSS and shadcn/ui
   according to `SYSTEM_ARCHITECTURE.md` §13; add the planned folder skeleton without business
   features.
4. Scaffold `server/` with Node.js + Express in ESM according to `AGENTS.md` §3 and
   `SYSTEM_ARCHITECTURE.md` §13; add npm scripts, Node version pin/engines and lockfiles for both
   packages.
5. Create `.env.example` files in client and server listing only variable **names** with empty or
   clearly placeholder values, covering the inventory in `SECURITY_GUIDELINES.md` §10.2 without
   committing real secrets. Confirm the planned names where already fixed (`BETTER_AUTH_SECRET`,
   `BETTER_AUTH_URL`, `NEXT_PUBLIC_API_URL`, `AI_*`, etc.) and leave placeholder names for the
   database connection string and CORS origin until the environment decisions are recorded.
6. Record tooling decisions (linting/formatting, and the test-tooling direction **T1**) as documented
   decisions before adding those dev dependencies; do not add a state manager, ORM, extra CSS
   framework, chart library or other package outside the fixed stack without a recorded decision
   (`AGENTS.md` §3).
7. Use the approved design system (`docs/DESIGN.md`, `UI_UX_GUIDELINES.md` D1 resolved 2026-12-17)
   as the token source for the client baseline: wire its colour, typography, spacing, radius, shadow
   and motion tokens into the Tailwind/shadcn theme once, and do not hard-code one-off values in
   code.
8. Run the first minimal smoke checks: both scaffolds install/start locally (client dev server
   responds; server process starts and reports its intended entry point), and verify no secret or
   `.env` file is staged.
9. Make the first meaningful commits when each scaffold step is complete — no placeholder "update"
   messages.

**Dependencies**
- Approved planning documents in `docs/` and `AGENTS.md` (existing).
- **Decisions to resolve:** **RM-1** before repository creation; **T1** before installing test tools;
  #12 (charts library) before dashboard chart work begins in PH-06–PH-08.
- **Already resolved:** `UI_UX_GUIDELINES.md` **D1** (2026-12-17) — direction and tokens are in
  [`docs/DESIGN.md`](DESIGN.md) and must be wired into the client baseline.
- No earlier phase.

**Expected deliverables**
- Repository/workspace layout with `client/` and `server/` scaffolds and lockfiles (layout shaped by
  RM-1).
- `.gitignore`, README skeleton, `.env.example` files (names only).
- Next.js + TypeScript + Tailwind + shadcn/ui client baseline; Express ESM server baseline; npm
  scripts and engines.
- Documented tooling decisions and commit convention.
- Client baseline wired to the approved design tokens in [`docs/DESIGN.md`](DESIGN.md) (`UI_UX_GUIDELINES.md` D1 resolved 2026-12-17) through one shared token layer.
- Initial meaningful commits in each repository/side as applicable.

**Completion criteria**
- [ ] RM-1 is recorded and the repository structure matches the decision; both client and server
      sides can be identified for submission.
- [ ] Client scaffold builds/starts locally with TypeScript strict and Tailwind/shadcn/ui configured;
      server scaffold starts locally as ESM.
- [ ] No `.env` file, credential, API key or real secret is committed; `.env.example` contains names
      only; `.gitignore` excludes env files and build artifacts.
- [ ] No dependency beyond the fixed stack is present without a recorded decision; T1 status is
      documented.
- [ ] Initial commits are descriptive and follow the convention; the 20/12 minimum is **not** claimed
      yet — this phase only establishes the habit.
- [ ] No business endpoint, model or page has been invented in this phase.

**Primary anchors:** `AGENTS.md` §3, §4, §15; `NFR-036`, `NFR-037`, `NFR-045`–`NFR-047`;
`SYSTEM_ARCHITECTURE.md` §13, AD-01; `SECURITY_GUIDELINES.md` §10.

---

### PH-02 — Database and Backend Foundation

**Status:** Planned — not started · **Priority:** Mandatory foundation

**Objectives**
- Stand up the Express application skeleton, configuration validation, MongoDB connection and the
  complete data model with indexes so every later module shares one contract.
- Establish the single error path, response envelope, security baseline and logging rules required
  by `SYSTEM_ARCHITECTURE.md` §5, §11 and `SECURITY_GUIDELINES.md` §7, §8, §16, §17.

**Tasks**
1. Confirm the decisions that shape the schema before freezing models: **#4** (price snapshot),
   **#10** (event-type values or the documented temporary 1–50 character rule), **#13/`DATABASE_SCHEMA.md` D7** (soft
   delete mechanism), **`DATABASE_SCHEMA.md` D6** (food-category enum), plus **SG-8** connection-string variable name and
   database provider settings for local development.
2. Implement `server/src/config/env.js` to load and validate required server environment variables
   at startup and fail fast naming only the missing/invalid variable — never printing values.
   Implement `server/src/config/db.js` for the Mongoose connection (one connection per process) using
   the env variable; never log the connection string.
3. Implement the Express app pipeline in the order in `SYSTEM_ARCHITECTURE.md` §5:
   `express.json({ limit })` (limit value from **SG-2**) → CORS configured for the single client
   origin (`CLIENT_ORIGIN`-style env name, exact name recorded) → request-logging middleware designed
   to exclude headers/bodies/secrets → route mounting under `/api/v1` → `notFound` → global
   `errorHandler`. Add the baseline security headers from `SECURITY_GUIDELINES.md` §7.4 according to
   **SG-1** (only if the implementation mechanism is decided/recorded).
4. Add shared utilities and constants from the architecture plan: `AppError`, `asyncHandler`,
   `apiResponse` and the server `constants/` module holding roles, booking statuses, payment/transaction
   statuses, sort keys and food categories (`DATABASE_SCHEMA.md` D6) in one place.
5. Implement error mapping in `errorHandler`: Zod → `400` validation envelope, `AppError` → its
   status/message, Mongoose validation/duplicate-key (`11000`) → safe `400`/`409`, malformed JSON →
   `400`, payload-too-large → `413`/documented `4xx` per SG-2, unknown → `500 "Something went wrong
   on our side"`. Stack traces go to server logs only, never to responses.
6. Define Mongoose models and indexes exactly as `DATABASE_SCHEMA.md` specifies:
   - `categories` (name 2–60 unique, description 1–500);
   - `packages` (manager, category, pricePerPerson > 0 with ≤ 2 decimals, minGuests, image,
     `menuItems[]` embedded, additionalInfo, `isVisible`, `isAvailable`, `isDeleted`, `deletedAt`,
     timestamps);
   - `bookings` (customer, manager, package, event fields, guestCount, price/total snapshot fields per
     #4, booking status, payment status mirror, timestamps);
   - `transactions` (booking, transactionId unique, amount, currency, method, status, gateway fields,
     timestamps, **partial unique index `{ booking: 1 }` where `status: 'paid'`**, and the
     gateway-reference partial unique index as documented);
   - `reviews` (booking unique, customer, package, manager, rating, comment, timestamps; public
     projection fields).
   Do not hand-edit or duplicate BetterAuth-owned collections; the auth phase configures the adapter
   and additional user fields.
7. Verify indexes are actually created in the local/test database — especially the unique email /
   category / transaction ID indexes, the one-review-per-booking index and the partial paid index —
   and record the index-sync approach for development and production.
8. Add a database seeding strategy for development/test fixtures. Do **not** seed an Admin account
   with a default password; account fixture creation waits for the PH-03 bootstrap decision
   (**SG-6**/**T2**).
9. Confirm the HTTP surface has no invented endpoints (no `/health` endpoint unless the API document
   is updated); readiness can be observed with an existing route or process/database check.
10. Manual smoke checks from an HTTP client: unknown route → JSON 404; malformed JSON → JSON 400;
    CORS from the allowed origin works and another origin is not granted access; oversized body
    rejected; no secret in logs. Automated tests depend on **T1** and are completed in PH-11.

**Dependencies**
- **PH-01** complete (scaffolds, git hygiene, env example, dependency decisions).
- **Decisions to resolve:** **SG-1**, **SG-2**, **SG-4**, **SG-8**; **#4**, **#10**, **#13/`DATABASE_SCHEMA.md` D7**,
  **`DATABASE_SCHEMA.md` D6** before freezing the affected schema fields. **SG-3** (auth config) can wait for PH-03;
  **#1** (payment provider) only affects the gateway adapter in PH-09, not the transaction schema
  contract.

**Expected deliverables**
- Working Express app skeleton with validated env config and MongoDB connection.
- Middleware pipeline: body limit, single-origin CORS, redacted request logging, `notFound`,
  `errorHandler`, baseline security headers per SG-1.
- `constants/`, `utils/AppError`, `utils/asyncHandler`, `utils/apiResponse`.
- Mongoose models for `categories`, `packages`, `bookings`, `transactions`, `reviews` with all
  documented indexes and validations.
- Index verification notes, seeding strategy and `.env.example` server variable names updated.

**Completion criteria**
- [ ] The server refuses to start when a required env variable is missing/invalid, naming the
      variable without printing its value; it starts and connects when configuration is valid.
- [ ] Models and indexes match `DATABASE_SCHEMA.md`; unique indexes and the partial `paid` index are
      confirmed present in the database; no BetterAuth collection is manually altered.
- [ ] Unknown routes return the JSON error envelope; malformed JSON and duplicate-key/validation
      errors map to safe `400`/`409` responses; unexpected errors return the generic `500` with no
      stack trace or internal detail.
- [ ] CORS allows only the configured client origin; body size limit is enforced; logging never
      includes `Authorization`, cookies, bodies, secrets or connection strings.
- [ ] No business endpoints, controllers or services beyond the documented foundation exist; no
      undocumented health endpoint has been added.
- [ ] `.env` files remain untracked; `.env.example` lists names only; meaningful server commits
      cover each significant foundation step.

**Primary anchors:** `NFR-032`, `NFR-033`, `NFR-036`, `NFR-037`, `NFR-040`; `SYSTEM_ARCHITECTURE.md`
§5, §6, §11, §13; `DATABASE_SCHEMA.md` §3–§10; `SECURITY_GUIDELINES.md` §7, §8, §10, §16, §17;
`BUSINESS_LOGIC.md` `BR-008`–`BR-011`, `BR-038`, `BR-039`.

### PH-03 — Authentication and Authorization

**Status:** Planned — not started · **Priority:** Mandatory

**Objectives**
- Implement the complete BetterAuth identity system in the Next.js client and the Express
  verification/authorization chain so every protected API and route has a trustworthy caller
  identity and current role.
- Prove that self-registration always creates a `customer`, that Admin-managed roles work, and that
  tokens, sessions and secrets never reach unsafe storage.

**Tasks**
1. Resolve and record the auth configuration decisions in `AUTHENTICATION.md` §14 and
   `SECURITY_GUIDELINES.md` **SG-3**: pinned BetterAuth version and verified option names, session
   lifetime, JWT lifetime, issuer/audience, password minimum/policy, cookie flags
   (`HttpOnly`/`Secure`/`SameSite`), auth rate-limit settings, and the BetterAuth CSRF/origin
   behaviour for that version. Resolve **SG-6** (first Admin bootstrap) before creating the Admin
   account.
2. Configure BetterAuth in `client/lib/auth.ts` with the MongoDB adapter, email/password provider,
   Google provider, JWT plugin and additional user fields as planned in `AUTHENTICATION.md`:
   `role` default `customer` with input disabled, `isActive` default `true`, and the profile/business
   fields documented in `DATABASE_SCHEMA.md` / `AUTHENTICATION.md` §14. Confirm changes the adapter
   creates on BetterAuth collections rather than writing them by hand.
3. Expose the BetterAuth route handler at `client/app/api/auth/[...all]/route.ts` and the browser
   client in `client/lib/auth-client.ts`. Configure `trustedOrigins` to the client origin, Google
   OAuth redirect URIs for local development, and server-side secrets via env only.
4. Implement the functional auth pages `/login` and `/register` with React Hook Form + Zod mirrors:
   email/password registration, Google buttons, loading states, field and form errors, duplicate
   e-mail handling, and the uniform `"Invalid email or password"` login failure message. Use the
   existing footer/polish pass in PH-05 for final visual refinement if needed.
5. Implement `client/lib/api.ts` as the single typed API client: base URL from `NEXT_PUBLIC_API_URL`,
   envelope parsing, typed error normalisation (`400` field errors, `401`, `403`, `404`, `409`, etc.),
   in-memory JWT retrieval from BetterAuth's JWT plugin, `Authorization: Bearer` header, and **one**
   retry after a token refresh on `401` with no infinite loop. Never store tokens in
   `localStorage`/`sessionStorage`, non-HttpOnly cookies or URLs.
6. Implement the Express auth middleware:
   - `verifyToken`: require `Authorization: Bearer`, verify JWT via cached JWKS from
     `${BETTER_AUTH_URL}/api/auth/jwks` (signature, expected algorithm, issuer, audience, expiry),
     load the user by `sub` from MongoDB, reject missing user, reject `isActive !== true` with
     `403 "Account is deactivated"`, and attach only `{ id, role }` from the database document.
   - `requireRole(...roles)`: reject any role not in the allowed list with the documented `403`
     message.
   Express must expose no register/login/logout/password endpoints and must not accept identity from
   headers or request bodies.
7. Implement frontend route protection: `dashboard/layout.tsx` reads the BetterAuth session, waits
   for the loading state before redirecting (so hard refresh does not bounce a signed-in user),
   redirects unauthenticated users to `/login` and role-mismatched users to `/unauthorized`; role
   sub-layouts render only their own navigation skeleton. Create the `/unauthorized` page and ensure
   the custom `not-found` page exist (visual polish in PH-05); do not rely on Next.js middleware for
   authorization.
8. Implement logout (`FR-023`, `FR-035`): BetterAuth sign-out deletes the session and clears the
   cookie; clear the in-memory token and cached user state and return to the anonymous UI. Document
   the stateless-JWT-until-expiry caveat as in `SECURITY_GUIDELINES.md` §3.3 — do not invent a
   revocation list.
9. Bootstrap the first Admin account using the **SG-6** decision (no default/committed password);
   verify that promoting/creating an Admin works with the chosen mechanism and that the credentials
   can be used for later submission. Do not add public role self-assignment.
10. Verify auth flows manually end to end: e-mail/password register → customer; Google sign-up/login
    in a local test with configured redirect URI; duplicate e-mail; weak/invalid input; login/logout;
    hard refresh on a protected route; role-guard redirects; tampered/expired/missing token; `role:
    admin` claim injection; deactivated manager rejection. Record what passed; automated AUTH tests
    are implemented/executed in PH-11 once T1 is chosen.

**Dependencies**
- **PH-02** complete (DB connection, env validation, error handling, CORS); **PH-01** (client
  scaffold, `.env.example`, dependency decisions).
- **External inputs:** MongoDB URI, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, Google OAuth client ID
  and secret configured for the local redirect URI.
- **Decisions to resolve:** `AUTHENTICATION.md` §14 (BetterAuth version/options, lifetimes, password
  policy, issuer/audience, cookie config, e-mail verification assumption, first Admin), **SG-3**,
  **SG-6**. **#5** is not required for the baseline role model; it is needed for Admin manager
  creation in PH-04/PH-08.

**Expected deliverables**
- BetterAuth server configuration, route handler and browser client; Google provider configured for
  local development; JWT plugin and JWKS endpoint working.
- Additional user fields (`role`, `isActive`, profile/business fields) with server-controlled
  defaults and inputs.
- Functional `/login`, `/register`, logout, session persistence and role-aware guards; `/unauthorized`
  and custom `not-found` pages present.
- `client/lib/api.ts` with in-memory JWT and typed error handling.
- Express `verifyToken` and `requireRole` middleware, JWKS verification helper/cache and middleware
  tests hooks.
- First Admin bootstrap procedure/script per SG-6; updated `.env.example` names (no values).

**Completion criteria**
- [ ] Email/password registration and Google sign-up create only `customer` accounts with `isActive:
      true`; a visitor-supplied `role`/`isActive` cannot be persisted. Duplicate e-mail and invalid
      credentials produce the documented safe errors.
- [ ] Login with valid credentials works; invalid credentials use the uniform message; logout ends
      the session and clears client auth state; refreshing a private page keeps a signed-in user
      signed in without a login bounce.
- [ ] `/dashboard/customer/*`, `/dashboard/manager/*` and `/dashboard/admin/*` guards redirect
      unauthenticated users to `/login` and wrong-role users to `/unauthorized`; the UI hides what the
      role cannot use, while Express enforces the real boundary.
- [ ] Express rejects missing/malformed, invalid/expired, wrong-role and deactivated-user requests
      with the documented `401`/`403` envelopes; role is read from MongoDB on every request, so a
      database role change or deactivation takes effect on the next request regardless of token
      claims.
- [ ] No JWT, session token, password or BetterAuth secret is stored in `localStorage`,
      `sessionStorage`, URLs or logs; the session cookie is HttpOnly on the client origin; no auth
      secret exists in the client bundle; Express verifies via JWKS only.
- [ ] The first Admin account exists through the recorded SG-6 procedure; no default admin password
      is committed; no Express auth endpoints or public role-assignment path exist.
- [ ] Absence of a documented auth endpoint (e.g. password reset, e-mail verification flow) is
      preserved — none is invented.

**Primary anchors:** `FR-001`–`FR-029`, `FR-006`–`FR-010`, `FR-022`–`FR-029`, `NFR-038`, `NFR-043`,
`RST-003`; `AUTHENTICATION.md` §4–§14; `SYSTEM_ARCHITECTURE.md` §7; `SECURITY_GUIDELINES.md` §3, §4,
§9, §11.

---

### PH-04 — Core Backend Modules

**Status:** Planned — not started · **Priority:** Mandatory

**Objectives**
- Deliver the complete validated business API — **42 of the 45 endpoints** in
  `API_DOCUMENTATION.md` (all except `POST /payments/initiate` [#19], `POST /payments/callback` [#20]
  in PH-09 and `POST /ai/chat` [#29] in PH-10) — with server-authoritative pricing, statuses,
  ownership and aggregation-based analytics.
- Ensure every forbidden field, role bypass, ownership bypass and invalid transition is rejected
  before any UI depends on the API.

**Tasks**
1. Confirm the business-rule decisions affecting these modules: **#4** price snapshot, **#5** manager
   onboarding, **#10** event-type list, **#11** featured selection, **#13** soft delete, **#14/Q4**
   guest/date boundary, **`DATABASE_SCHEMA.md` D5** category delete guard, **`DATABASE_SCHEMA.md` D6** food categories, **Q1/A6** availability
   behaviour, **Q2/A7** revenue definitions, **Q3**, **Q6**, **Q7**. Apply the documented current
   behaviour where a decision is not yet required, and never guess silently.
2. Build the validation layer: strict Zod schemas per endpoint target (`params`, `query`, `body`) in
   `server/src/validators/`, shared primitives (`objectId`, pagination defaults 12 for packages / 10
   for others with max 50, ISO dates, search strings, enums from `constants/`), and the `validate`
   middleware that replaces request parts with parsed data and returns the standard `400` envelope
   with `errors[{ field, message }]`. Reject unknown keys and all forbidden fields (§4.5 of
   `SECURITY_GUIDELINES.md`).
3. Implement the **Categories** module (endpoints 1–4): public list; Admin create/update/delete with
   duplicate-name handling and the blocked-delete guard when packages reference the category (safe
   `409`, never a raw error).
4. Implement the **Packages** module (endpoints 5–10 and Admin endpoints 39–43):
   - public catalogue `GET /packages` with backend-executed `search` (name, escaped literal,
     ≤ 100 chars), `category`, `minPrice`/`maxPrice`, `sort` (`price_asc`, `price_desc`, default
     newest), `page`/`limit`, always filtered to `isVisible: true, isDeleted: false`; `GET
     /packages/:id` with public projection + manager business profile; hidden/deleted → public `404`;
   - manager `GET /packages/mine`, `POST /packages`, `PATCH /packages/:id`, `DELETE /packages/:id`
     (soft delete) with ownership inside the query and embedded `menuItems[]` validated and replaced
     atomically with the package; package deletion never destroys booking history;
   - admin all-package listing with `includeDeleted`/visibility filters, detail, edit, visibility
     toggle and soft delete; admin cannot set `manager`, `isDeleted`, `_id` or other forbidden fields
     through body overrides; isAvailable toggle only if Q1/A6 is resolved.
5. Implement the **Bookings** module (endpoints 11–16 and Admin endpoints 44–45 for bookings):
   - `POST /bookings` (customer only): validates event date/location/guests/eventType/special
     requirements; reads the package server-side; rejects hidden/deleted/unknown packages; enforces
     guest minimum/date rules per **#14**; computes `pricePerPerson` snapshot (per **#4**) and
     `totalAmount = pricePerPerson × guestCount`; sets initial status `pending` and payment status
     `pending`; never accepts client price/total/status/ownership fields;
   - scoped lists (`GET /bookings` customer/manager, manager own packages, customer own bookings),
     shared detail `GET /bookings/:id` readable by owning customer, owning manager or Admin;
   - customer `PATCH /bookings/:id/cancel` only while `pending` and only own booking;
   - manager `PATCH /bookings/:id/decision` (`accept`/`reject`) and `PATCH /bookings/:id/progress`
     (`preparation`, `in_progress`, `completed`) only on own bookings and only the valid next
     transition, implemented as conditional single-document updates on the expected current status;
     stale/conflicting attempts return `409` and modify nothing;
   - Admin all-bookings list read-only via `GET /admin/bookings` (endpoint 44, including the
     `awaitingPayment` filter); single-booking detail for Admin uses the shared `GET /bookings/:id`
     (endpoint 13). No endpoint may change a booking price, mark paid or skip statuses (`RST-004`,
     `RST-008`).
6. Implement the **Reviews** module (endpoints 17–18): public list with public projection only
   (reviewer name/image, package, rating, comment per `BR-065`/`DATABASE_SCHEMA.md` D3 — no e-mail/phone/address);
   `POST /reviews` customer-only for the caller's own `completed` booking, one review per booking
   (unique index), validation `rating` 1–5 and comment 5–1000 chars; no edit/delete endpoint (Q3).
7. Implement the **Profiles** module (endpoints 23–25): `GET`/`PATCH /profiles/me` for the caller's
   own customer/manager profile fields only (no `role`, `isActive`, `business` injection);
   `PATCH /profiles/business` manager-only; customers receive `403`; no admin profile route (#6);
   image fields are URL strings pending **#7**.
8. Implement the **Payment read endpoints** that depend on the transaction model only (endpoints
   21, 22, 45): `GET /payments` scoped for customer/manager, `GET /payments/:id` for owning customer,
   owning manager or Admin; Admin all-transactions list via `GET /admin/transactions` (endpoint 45)
   with its status/manager/customer filters and pagination, while Admin transaction detail reuses
   `GET /payments/:id`
   (endpoint 22, which permits Admin); explicit
   projections with sanitised `gatewayResponse` fields only; read-only — no manual status mutation,
   no refund action (#8), no card data. Initiation and callback remain unimplemented until PH-09.
9. Implement the **Analytics** module (endpoints 26–28) using MongoDB aggregation pipelines in
   `services/analytics.service.js` — never client-side loops over fetched arrays:
   `/analytics/customer` (own summary), `/analytics/manager` (own packages/bookings/transactions
   only), `/analytics/admin` (platform metrics), matching `FR-214`–`FR-220` and the defined
   revenue/pending metrics (Q2/A7). Bind only typed validated values (e.g. `manager: req.user.id`)
   into `$match`; pipelines never write.
10. Implement the **Admin users** endpoints (endpoints 30–38): list/detail managers and customers
    with search/pagination and safe projections; `POST /admin/managers` exactly per resolved **#5**;
    `PATCH /admin/managers/:id/status` boolean `isActive` (managers only, never deletes data);
    `PATCH /admin/customers/:id/role` with `role` strictly `admin` or `manager` and target currently
    `customer` (otherwise documented `409`); all admin routes under `/api/v1/admin/*` with
    `requireRole('admin')`. No self-assignment or profile-based role changes.
11. Wire routing in the documented order (literal routes such as `/packages/mine` before
    parameterised `/:id`), with every route using `verifyToken` → `requireRole` (where applicable) →
    `validate` → controller → service. Ensure every `/:id` service query includes ownership/state
    conditions in the filter.
12. Run manual/HTTP-client verification against a local database for all role and ownership cases:
    positive path per endpoint, wrong role, wrong owner, forbidden fields, unknown keys, invalid ids,
    invalid transitions, duplicate records, pagination/search/filter/sort, aggregation totals, public
    projections. Add service/API tests if **T1** tooling is already chosen; otherwise record them for
    PH-11. Verify no secret or raw document is logged or returned.

**Dependencies**
- **PH-02** complete (models, indexes, error handler, constants, validation middleware base);
  **PH-03** complete (`verifyToken`, `requireRole`, DB role/active lookup, `lib/api.ts` not required
  for server tests).
- **Decisions to resolve before affected endpoints:** #4, #5, #10, #11, #13, #14, `DATABASE_SCHEMA.md` D5, `DATABASE_SCHEMA.md` D6, Q1–Q7,
  #7 (URL fields only), A1 not relevant server-side.
- **T1** needed only to automate tests in this phase; otherwise tests run in PH-11. **#1** is not
  needed for payment read endpoints; **#8** and **#9** mean no refund or reported-issue behaviour is
  built.

**Expected deliverables**
- Strict Zod schemas and `validate` middleware for all 42 endpoints' params/query/body.
- Controllers, services and routes for categories, packages, bookings, reviews, profiles, analytics,
  admin users, admin oversight, payment read queries and public package catalogue.
- Aggregation pipelines for the three analytics endpoints.
- Payment read projections and transaction listing/detail routes (no initiation/callback yet).
- Verification notes and planned/recorded test coverage updates; seed/dev data notes (account
  fixtures only via the SG-6 bootstrap).

**Completion criteria**
- [ ] All 42 endpoints listed in `API_DOCUMENTATION.md` (all except endpoints 19, 20 and 29) respond
      locally with the exact envelope, status codes, access levels and validation rules in the API
      document; endpoints 19, 20 and 29 are absent until their phases.
- [ ] Every protected route rejects missing/invalid token, wrong role and wrong owner; ownership is
      part of the service query; an authenticated user cannot read or change another user's booking,
      package, transaction, profile or analytics.
- [ ] Booking creation computes the total on the server from the stored package price snapshot and
      guest count; client-supplied `pricePerPerson`, `totalAmount`, `amount`, status, role or
      ownership fields are rejected with `400`; no endpoint can mark a payment `paid` or change a
      booking price (`RST-004`, `RST-005`, `RST-008`).
- [ ] Booking transitions work only in the permitted sequence; invalid or stale transitions return
      `409` and leave records unchanged; cancellation is allowed only for own `pending` bookings;
      completed bookings show payment status as derived/documented and remain unpaid until PH-09.
- [ ] Package search/filter/sort/pagination execute in backend queries with strict bounds; public
      responses exclude hidden/soft-deleted packages and never reveal customer e-mail/phone/address
      or manager personal e-mail; menu items exist only inside packages (no menu route/collection).
- [ ] Category CRUD enforces uniqueness and blocks deletion when referenced; admin user/role/status
      rules match the documented guards; manager deletion never exists (deactivation only).
- [ ] Analytics endpoints are powered by MongoDB aggregation pipelines and scope manager data
      correctly; customer/manager/admin rankings/totals match seeded fixtures.
- [ ] No endpoints exist for forbidden features: no quotations/negotiation/partial pay, no manual
      `paid`, no booking price change, no manager onboarding outside #5, no refund flow (#8), no
      reported-booking-issues flow (#9).
- [ ] Logs contain no passwords, JWTs, secrets or raw provider payloads; error responses contain no
      stack traces or internal details.

**Primary anchors:** `FR-042`–`FR-199` (except endpoints in PH-09/PH-10), `FR-214`–`FR-220`;
`AGENTS.md` §5, §6, §8, §11; `BUSINESS_LOGIC.md` `BR-001`–`BR-097`; `API_DOCUMENTATION.md` §3–§14;
`DATABASE_SCHEMA.md` §9; `SECURITY_GUIDELINES.md` §4, §5, §6, §8, §16.

---

### PH-05 — Public Frontend

**Status:** Planned — not started · **Priority:** Mandatory

**Objectives**
- Build the complete public-facing CaterPro experience — shared design system/layout, navbar and
  footer, home, package catalogue, package details, About, Contact, auth page polish, and the custom
  404/unauthorized pages — against the real backend APIs.
- Establish the shared UI components (loading skeletons, empty states, error boundaries, toast,
  confirmation dialogs) that all three dashboards reuse.

**Tasks**
1. Implement the approved design foundation from [`docs/DESIGN.md`](DESIGN.md) (`UI_UX_GUIDELINES.md`
   **D1** resolved 2026-12-17): colour palette, typography families/scale, spacing/radius/shadow
   values, motion durations/easing, container widths, currency/date formatting; configure
   Tailwind/global tokens and the shadcn/ui theme once, with no one-off values scattered across
   pages. Do not re-decide or alter tokens silently; any change follows the `docs/DESIGN.md` change
   rule first. Confirm charting library **#12** before any chart work (used in PH-06+).
2. Build the shared layout: root layout with providers (toast, auth), responsive Navbar
   (`FR-030`–`FR-036`) with brand, Home, Catering Services → `/packages`, About Us, Contact; guest
   Login/Register buttons; authenticated profile image + dropdown with Dashboard link and Logout;
   functional mobile menu; Footer (`FR-037`–`FR-041`) with logo/description, quick links,
   About/Contact/Services/? — only links that exist; contact info, social links including the new X
   logo, copyright, and a **UI-only newsletter form** that sends no network request (`RST-011`).
3. Build shared UI primitives: buttons/inputs/cards/badges per the design system, `EmptyState`,
   skeletons/spinners, error/retry component, route-level `error.tsx` boundaries, PageHeader,
   ConfirmDialog, toast integration, image fallback states, accessible focus styles; respect
   `prefers-reduced-motion` and keep motion purposeful (`UI_UX_GUIDELINES.md` §17).
4. Build the Home page `/`: hero, dynamic featured packages from the backend (selection rule per
   **#11** once resolved; never hard-coded package data), categories display from `/categories`,
   how-it-works steps, testimonials from public reviews only when available, pay-after-completion
   trust messaging, CTAs to `/packages` and register; designed loading/empty/error states.
5. Build All Catering Packages `/packages`: package cards in equal-height responsive grid with image
   (consistent dimensions), name, short description, category, price per person, min guests and
   details link; search box, category filter (from category API), price range, sort
   (price low/high; default newest), clear-filters action, result count, pagination — all powered by
   backend query parameters (`FR-075`–`FR-083`), never client-side filtering of a full dataset;
   loading skeletons, empty state and error retry.
6. Build Catering Package Details `/packages/[id]`: name/H1, description, images/gallery, category,
   price per person, minimum guest count, availability status if the API returns it (behaviour per
   Q1/A6), complete embedded menu items with name, description, food category and optional image,
   additional information, manager/business info, and the **Book This Package** CTA (`FR-074`):
   customer → chosen booking-request flow (**RM-2**); guest → login/register prompt with return to
   package where possible; manager/admin → hidden or disabled with explanation. Hidden/soft-deleted/
   unknown id → not-found experience. Add the pay-after-completion note.
7. Build About Us `/about` and Contact Us `/contact` honestly: platform story, how-it-works, roles,
   contact details; contact form only with supported behaviour per **U1** — no fake e-mail delivery
   and no invented backend endpoint; newsletter remains UI-only.
8. Polish `/login` and `/register` visuals built in PH-03, including loading states during auth
   submission and friendly error display; add `/unauthorized` and custom `not-found` pages per
   `FR-043`–`FR-045` with a button back home.
9. Add client validators in `client/lib/validators/` mirroring server rules for the forms owned by
   public pages (auth, contact if applicable) and ensure all data fetching goes through
   `client/lib/api.ts` on the client (or the approved server-fetch pattern per **A1**); no ad-hoc
   `fetch` in components, no secrets or server-only config imported into Client Components.
10. Verify responsive layouts at mobile/tablet/desktop (test matrix T4 as working baseline),
    keyboard navigation, visible focus, labelled inputs, alt text, colour contrast and reduced
    motion. Run manual browser checks for empty/error/loading states and real API data. Update
    planned UI/UX test notes for PH-11.

**Dependencies**
- **PH-01** (client scaffold and approved design tokens wired), **PH-03** (auth state, session, navbar auth
  UI, `lib/api.ts`), **PH-04** (categories, packages list/detail, public reviews endpoints).
- **Decisions to resolve:** **#11** before finalising featured packages selection; **#12** early
  enough for planned chart components; **U1** before Contact form behaviour; **RM-2** before wiring
  the booking CTA (or provide the decided target). **`UI_UX_GUIDELINES.md` D2** dark mode is not
  built; **#7** image fields remain URLs.
- **Already resolved:** `UI_UX_GUIDELINES.md` **D1** (2026-12-17) — tokens are in
  [`docs/DESIGN.md`](DESIGN.md) and are implemented as-is.

**Expected deliverables**
- Approved design tokens from [`docs/DESIGN.md`](DESIGN.md) configured in the Tailwind/shadcn theme and shared component layer.
- Shared layout: responsive Navbar, mobile menu, Footer (newsletter UI-only), providers, shared
  UI/layout/state components.
- Public pages: `/`, `/packages`, `/packages/[id]`, `/about`, `/contact`, polished `/login` and
  `/register`, `/unauthorized`, `not-found`.
- Package card/list/filter/sort/pagination components and package-detail sections with embedded menu.
- Loading/empty/error/404 states and basic accessibility/responsive verification notes.
- Client-side validators for public forms and updated UI test notes for PH-11.

**Completion criteria**
- [ ] All public routes render without console errors and use live backend data through the API
      client: dynamic packages/categories/testimonials and backend-driven search/filter/sort/
      pagination (no hard-coded package data, no browser-side filtering of an unfiltered array).
- [ ] Navbar and footer satisfy `FR-030`–`FR-041`: responsive mobile menu, guest vs authenticated
      state, Dashboard link/logout, new X logo, copyright, and newsletter that triggers **no**
      backend/network request.
- [ ] Home shows dynamic featured packages per the resolved #11 rule and categories; package details
      show every documented field and menu item plus role-aware Book CTA; hidden/deleted/unknown
      packages render the not-found experience.
- [ ] Auth pages are visually complete with loading states; `/unauthorized` and custom 404 exist with
      a home button; unauthenticated access to dashboard routes redirects properly.
- [ ] Loading skeletons/spinners, empty states, friendly error/retry states and toasts exist for
      every data-bound section; no blank flash on slow responses; no raw API errors displayed.
- [ ] About and Contact are honest (no fake message sending; newsletter UI-only); no password reset
      or other unrequested feature is introduced.
- [ ] Pages are usable and non-overflowing at mobile/tablet/desktop widths; keyboard reachable with
      visible focus, labelled inputs and alt text; motion respects reduced-motion; contrast checks
      are recorded.
- [ ] No auth token is stored insecurely; no client component imports server env/config; no
      `dangerouslySetInnerHTML` is used for API/user/AI content.
- [ ] Meaningful client commits are made for the layout, shared components, each page/feature and
      fixes; planned UI/UX test scenarios are documented for PH-11.

**Primary anchors:** `FR-030`–`FR-083`, `FR-043`–`FR-045`, `FR-041`, `RST-011`; `NFR-001`–`NFR-035`;
`UI_UX_GUIDELINES.md` §2–§19; `SYSTEM_ARCHITECTURE.md` §4, §8; `SECURITY_GUIDELINES.md` §15, §18.

### PH-06 — Customer Dashboard

**Status:** Planned — not started · **Priority:** Mandatory

**Objectives**
- Build the shared dashboard shell and the complete customer dashboard: overview, packages, booking
  request form, booking list/details with progress tracking, cancellation, completed-service review,
  payment history and profile management.
- Prove the core customer journey against the real backend — browse a package, submit a request with
  a server-calculated total, track it and manage the profile — while payment initiation remains
  correctly handed off to PH-09.

**Tasks**
1. Build the reusable responsive dashboard frame in `components/dashboard/` and `dashboard/layout.tsx`
   (guard already from PH-03): sidebar, top header with profile menu, role-specific navigation,
   responsive mobile drawer/compact nav, page header, content container, loading boundaries. The
   frame must be reusable by manager (PH-07) and admin (PH-08) dashboards without duplicating layout
   code.
2. Build Customer Overview `/dashboard/customer`: five stat cards using `/analytics/customer`
   (`Total Bookings`, `Pending Requests`, `Confirmed Bookings`, `Completed Events`, `Total Amount
   Paid` — `FR-084`), recent bookings list with package, event date, total, status badges and link
   to details (`FR-085`), quick link to browse packages, skeleton/empty/error states.
3. Build Customer Packages `/dashboard/customer/packages`: reuse the public catalogue grid/details
   in the dashboard context with a **Book** action (`FR-086`, `FR-087`) that opens the chosen
   booking-request flow (**RM-2**); include loading/empty/error states.
4. Build the booking request form in the location decided by **RM-2** (e.g. a dedicated step/page
   or modal/drawer with the package preselected; if a new route is chosen, update the route map and
   docs first): fields event date, event location, guest count, event type (values per **#10**) and
   special requirements; show package minimum guests; display an informational estimated total that
   is **never submitted as data**. Use React Hook Form + Zod matching the server schema (past-date
   rule per #14/Q4, guest minimum, lengths), disable double submission, send only the documented
   fields to `POST /bookings`, show server validation `400` / conflict errors, then redirect to the
   new booking detail with a success toast. Never send `pricePerPerson`, `totalAmount`, status,
   ownership or payment fields.
5. Build My Bookings `/dashboard/customer/bookings`: the customer's own bookings in a responsive
   table/card presentation (package name, event date, guest count, total, booking status, payment
   status per `FR-089`), status filters, pagination/search if supported by the endpoint, empty state
   with "Explore Packages" CTA, loading/error states.
6. Build Booking Details `/dashboard/customer/bookings/[id]`: package info, included menu items, event
   date/location, guest count, event type, special instructions, price per person, server-calculated
   total, booking status and payment information (`FR-095`); a progress tracker showing `Pending →
   Confirmed → Preparation → In Progress → Completed` (and terminal `Rejected`/`Cancelled` states);
   customer **Cancel** action only while `Pending` (confirmation dialog → `PATCH
   /bookings/:id/cancel`, handle `409` by refreshing and showing the safe message); **Awaiting
   Payment** state for completed unpaid bookings (`FR-195`); payment history section from
   `GET /payments` (read endpoint from PH-04). The live **Pay** initiation button, redirect and
   result screen are completed in PH-09 — in this phase, do not present a non-working button as
   functional; show the payment status/history read-only and leave the Pay action for the PH-09
   handoff. Handle `403`/`404` per contract.
7. Add the review submission flow for eligible completed bookings (`FR-178`, `DATABASE_SCHEMA.md` D3): rating (1–5) and
   comment (5–1000 chars) form with React Hook Form + Zod on the appropriate completed-booking view;
   one review per booking, duplicate/conflict handling, success toast and refreshed state; no edit or
   delete action (Q3).
8. Build Payment History for the customer (`FR-094`) using `GET /payments` from PH-04: transaction
   reference, amount, currency, status (`pending`/`paid`/`failed`/`refunded` display only), method
   when available, date and linked booking; no card data or raw gateway payload; loading/empty/error
   states. Do not invent refund actions (#8).
9. Build Profile `/dashboard/customer/profile`: display and update name, profile image URL,
   phone/address/contact fields supported by `PATCH /profiles/me` (`FR-099`, `FR-100`); email
   read-only; client validation mirroring server bounds; loading, saving spinner, success/error
   feedback, toast; refresh the displayed user data after save.
10. Create/update client validators in `client/lib/validators/` for booking, review and profile forms;
    keep all fetches in `client/lib/api.ts`; render all user content as text (no
    `dangerouslySetInnerHTML`); handle loading, empty, error and success states consistently with
    `UI_UX_GUIDELINES.md` §12–§16.
11. Verify manually on local data: form validation boundaries, server rejection of tampered
    price/amount fields, ownership (another customer's booking id returns the documented error),
    cancel only pending, progress tracker reflects manager-side status changes, completed booking
    shows Awaiting Payment, review eligibility, profile persistence and hard-refresh session. Record
    screens/states and update planned test notes for PH-11.

**Dependencies**
- **PH-03** (session/guards, `lib/api.ts`), **PH-04** (bookings, packages, reviews, profiles,
  analytics/customer, payments read endpoints), **PH-05** (design tokens, shared UI components,
  catalogue grid, loading/empty/error patterns).
- **Decisions to resolve:** **RM-2** before building the booking-request form flow; **#10** event-type
  values; **#14/Q4** guest/date boundaries; **#4** snapshot rule (shows stored total); **`DATABASE_SCHEMA.md` D3** review
  shape; **#8** refund display only; **#9** reported issues — no customer UI. **#1** is only needed
  to exercise live payment in PH-09; PH-06 uses payment read endpoints and seeded/pending fixtures.

**Expected deliverables**
- Reusable responsive dashboard shell/components (sidebar, header, mobile nav, stat cards, tables,
  status badges, timeline/progress tracker, confirm dialog integration).
- Customer pages: overview, packages, bookings list, booking details, profile, plus review form and
  payment history section.
- Booking request form per RM-2 with mirrored Zod validation and server error mapping.
- Client validators for booking/review/profile; loading/empty/error/success states; responsive and
  accessibility checks for the customer dashboard.
- Verification notes for the customer journey and PH-11 test notes.

**Completion criteria**
- [ ] All customer dashboard routes from `AGENTS.md` §7 exist, are role-gated for `customer`, and
      render with no console errors on mobile/tablet/desktop; wrong-role users are redirected and
      backend scoping is enforced by PH-04 APIs.
- [ ] Overview shows the five required statistics from the customer analytics API and recent
      bookings with links; packages page leads to package details and the booking-request flow.
- [ ] A customer can submit a valid booking request; the created booking's total equals the server
      calculation; invalid fields, forbidden injected fields, past dates/below-minimum guests (per
      the resolved boundary) and unknown packages are rejected with friendly field errors; double
      submission is prevented.
- [ ] My Bookings shows only the caller's bookings with all required columns/statuses, filters, empty
      state and error/loading states; detail view shows every `FR-095` field and the progress tracker
      in the correct state.
- [ ] Cancel is offered only while `Pending`, confirms first, works only on own bookings and handles
      `409` cleanly; completed unpaid bookings visibly show **Awaiting Payment**; reviews can be
      submitted only for the customer's own `completed` booking and only once; no review edit/delete
      control exists.
- [ ] Payment history reads from the real payment read API with correct statuses/amounts and no
      gateway internals; no refund control or manual status control exists; the Pay action's live
      initiation/redirect is explicitly deferred to PH-09 (no misleading dead button).
- [ ] Profile displays and updates only allowed fields, email is read-only, and saving gives
      loading/success/error feedback; forbidden fields (`role`, `isActive`, etc.) are never sent.
- [ ] Every data-bound section has a designed loading state, empty state and friendly error/retry
      state; toasts appear for success/failure; keyboard focus, labels and table responsiveness are
      checked.
- [ ] No auth token is stored outside memory; all requests use `lib/api.ts`; no raw HTML from user
      content is rendered; client content is escaped by default.
- [ ] Meaningful client commits cover the shell, each page and each major form/flow; PH-11 test
      notes are updated.

**Primary anchors:** `FR-084`–`FR-100`, `FR-178`, `FR-195`; `BUSINESS_LOGIC.md` §5, §8, §9, §10;
`UI_UX_GUIDELINES.md` §11.1, §12–§16; `SECURITY_GUIDELINES.md` §4, §5, §15.

---

### PH-07 — Manager Dashboard

**Status:** Planned — not started · **Priority:** Mandatory

**Objectives**
- Build the full Catering Manager dashboard: overview and revenue analytics, own-package CRUD with
  embedded menu item editing, booking request decisions, confirmed-event progress, read-only
  payments/revenue view and business/personal profile management.
- Ensure a manager can operate only their own packages, bookings, events and transactions through
  both UI and API enforcement.

**Tasks**
1. Build the Manager navigation and pages on the shared dashboard shell from PH-06: `/dashboard/manager`
   overview, `/packages`, `/bookings`, `/events`, `/payments`, `/profile`; role guard already in place.
2. Build Manager Overview: stat cards and charts fed by `/analytics/manager` (aggregation results
   from PH-04), including revenue/booking/event indicators defined in `REQUIREMENTS.md` §7.1 and the
   resolved definitions in Q2/A7; recent requests/events lists; loading/empty/error states. Use the
   charting library chosen under **#12**; charts must have accessible summaries/labels, not colour-only
   meaning.
3. Build Manage Packages `/dashboard/manager/packages`: own package list with visibility/status
   indicators and actions; **Package form** for create/edit with fields name, description, category
   dropdown (from `/categories`), image URL, price per person, minimum guests, additional info, and
   an **embedded menu editor** to add/edit/remove menu items (name, description, food category `DATABASE_SCHEMA.md` D6,
   optional image URL) inside the package form (`FR-101`–`FR-114`; `FR-104`–`FR-109`). Validate with
   RHF + Zod mirroring the server (price ≤ 2 decimals > 0, minGuests, 1–50 menu items, string
   bounds); never send `manager`, `isVisible`, `isDeleted` or `_id`; submit to the documented
   create/update endpoints; delete uses a confirmation dialog → soft delete and preserves booking
   history. Do **not** create a standalone menu page/route/entity (`RST-002`); do not add a visibility
   toggle (Admin only) or an availability toggle unless Q1/A6 is resolved.
4. Build Manage Booking Requests `/dashboard/manager/bookings`: list of bookings for the manager's
   own packages with package, customer/event info allowed by the API, event date, guest count, total,
   booking status and payment status; filters by status/event date/search per API; detail view showing
   special instructions and package info; **Accept** and **Reject** actions on `pending` requests
   only (`PATCH /bookings/:id/decision`, confirmation dialog, loading state, `409` conflict handling).
   If Q6 (rejection reason) is resolved and documented in the API, include it; otherwise do not
   invent a reason field.
5. Build Confirmed Events `/dashboard/manager/events`: list/table of confirmed and in-progress events
   for the manager's own bookings with event date, location, guest count, customer contact permitted
   by the API and current progress; actions to advance along `Confirmed → Preparation → In Progress →
   Completed` only (`PATCH /bookings/:id/progress`), showing only valid next steps, with confirmation
   for the step and disabled/absent actions for stale states; handle `409` by refreshing. Make clear
   that `Completed` unlocks customer payment (the manager does not collect or mark payment). The
   optional event calendar (`OPT-004`) is **not** part of this phase.
6. Build Payments & Revenue `/dashboard/manager/payments`: transaction history for the manager's own
   bookings from `GET /payments` (read-only), with transaction reference, amount, status, method,
   date and linked booking; status filters; revenue summary from analytics; empty/loading/error
   states. No manual "mark as paid" button, no refund action (#8), no per-booking price change
   (`RST-004`, `RST-008`).
7. Build Manager Profile `/dashboard/manager/profile`: personal profile fields via
   `PATCH /profiles/me` and business information (business name, description, contact, address,
   image URL and documented fields) via `PATCH /profiles/business`; image inputs are URL fields
   pending **#7**; validation mirrors server; saving feedback and refreshed visible state; no role
   or active-status self-editing.
8. Add client validators for package, menu item, decision/progress actions and profile forms; use
   only explicit mapped payload fields; all data through `lib/api.ts`; all user/manager text escaped
   by React; no `dangerouslySetInnerHTML`; handle `401`/`403`/`409` per the shared error mapping.
9. Verify manually: manager cannot see/edit another manager's packages or bookings (API returns
   documented error and UI does not expose them); package create/edit with menu items persists
   atomically; soft delete keeps booking history; accept/reject only pending; progress only the next
   valid status; completed booking becomes payable from the customer account after PH-09; payments
   read-only; deactivated manager gets the expected blocked state. Check loading/empty/error states
   and responsive tables/forms. Update PH-11 test notes.

**Dependencies**
- **PH-03** (auth/roles), **PH-04** (manager package, booking, profile, analytics/manager, payments
  read endpoints; categories; packages), **PH-05** (design system/shared UI), **PH-06** (shared
  dashboard shell/components).
- **Decisions to resolve:** **#12** charting library before charts; **#13/`DATABASE_SCHEMA.md` D7** soft delete; **`DATABASE_SCHEMA.md` D6**
  food-category enum; **Q1/A6** availability display/toggle; **Q2/A7** manager revenue metrics;
  **Q6** rejection reason; **#14/Q4** event boundaries; **#7** URL-only images; **#8/#9/#15** no
  refund, reported-issues or optional-feature UI.

**Expected deliverables**
- Manager dashboard pages: overview with analytics/charts, packages, bookings, events, payments,
  profile.
- Package management form with embedded menu editor (add/edit/remove) and soft-delete
  confirmation.
- Booking accept/reject controls, event progress controls, read-only payments/revenue view.
- Business/personal profile forms and client validators for manager forms.
- Loading/empty/error/success states, responsive/accessibility verification notes and PH-11 test
  notes.

**Completion criteria**
- [ ] All manager routes from `AGENTS.md` §7 exist and are role-gated for `manager`; wrong-role users
      cannot open them; every manager API call is scoped to the caller's own packages/bookings.
- [ ] Overview displays the required manager metrics with charts fed by the manager analytics API
      (aggregation-backed), not client-side aggregation; definitions match resolved Q2/A7; charts are
      labelled/accessible.
- [ ] Manager can create and edit an own package with multiple menu items in one form flow; validation
      messages work; forbidden fields (`manager`, `isVisible`, `isDeleted`, `_id`) are never accepted;
      deleting a package requires confirmation, performs a soft delete and historical bookings still
      resolve the package; no menu page/route/entity exists and no availability toggle exists unless
      decided.
- [ ] Manager sees requests for own packages only; accept/reject works only on `pending` requests and
      only on own bookings with `409` conflict handling; rejected requests never become confirmed.
- [ ] Confirmed Events shows the correct events and advances only one valid next step at a time
      (including `Completed`), persists status, and handles stale/conflicting clicks cleanly; the UI
      explains that completing the event unlocks customer payment (no manual `paid` action).
- [ ] Payments page is read-only, shows only the manager's own transactions/revenue, handles
      empty/loading/error states, and contains no mark-as-paid, refund or price-override controls.
- [ ] Business and personal profile updates persist, display the saved values and never expose
      role/active-status self-editing; forms use URL fields for images until #7 is decided.
- [ ] Loading, empty, error and success states exist for every list/form section; toasts and
      confirmation dialogs are used consistently; responsive layout and keyboard focus are verified.
- [ ] No raw HTML from user content is rendered; no token is kept in insecure storage; API calls go
      through `lib/api.ts`; meaningful client commits exist for each manager feature.

**Primary anchors:** `FR-101`–`FR-133`, `RST-002`, `RST-004`, `RST-008`, `RST-009`;
`BUSINESS_LOGIC.md` §4, §6, §7, §11; `UI_UX_GUIDELINES.md` §11.2, §12–§16;
`SECURITY_GUIDELINES.md` §4, §8, §13.

---

### PH-08 — Admin Dashboard

**Status:** Planned — not started · **Priority:** Mandatory

**Objectives**
- Build the complete Admin dashboard: platform overview analytics, manager and customer management,
  category CRUD, package oversight, and read-only views of all bookings and transactions.
- Enforce the assignment's governance limits: Admin can manage users/categories/packages/visibility,
  but cannot change a booking's price, mark a payment paid, refund money, or invent workflows for
  unresolved rules (#8, #9).

**Tasks**
1. Build Admin navigation and pages on the shared dashboard shell: `/dashboard/admin` overview,
   `/managers`, `/customers`, `/packages`, `/categories`, `/bookings`, `/transactions`; role guard
   from PH-03; no admin profile page (#6). Do not add sidebar links to routes that do not exist.
2. Build Admin Overview: platform-level stat cards and charts using `/analytics/admin` aggregation
   results (users, packages, bookings, revenue/transactions as documented in `REQUIREMENTS.md` §8.1
   and Q2/A7), recent activity lists, chart library **#12**, accessible chart descriptions,
   loading/empty/error states.
3. Build Manage Managers `/dashboard/admin/managers`: searchable/paginated table (name, email,
   business, packages count/bookings count if returned, active status badge) with detail view
   showing manager details, associated packages and bookings (`GET /admin/managers`,
   `GET /admin/managers/:id`, `GET /admin/managers/:id/packages`, `GET /admin/managers/:id/bookings`);
   **Add/Authorise Manager** flow exactly per the resolved **#5** decision (do not invent invite or
   account-creation behaviour beyond the documented endpoint); **activate/deactivate** control
   (`PATCH /admin/managers/:id/status` with boolean `isActive`) with a confirmation dialog explaining
   that deactivation blocks access but keeps data; handle `409`/`403` correctly.
4. Build Manage Customers `/dashboard/admin/customers`: list/search/pagination, detail view; role
   change action (`PATCH /admin/customers/:id/role`) offering only `manager` or `admin` for accounts
   currently `customer`, with a clear confirmation/warning dialog; show the documented `409` message
   if the target is no longer a customer; never expose role editing on customer profile/register
   screens or allow self-assignment. Show no password hashes, OAuth tokens or session data.
5. Build Manage Categories `/dashboard/admin/categories`: list/create/edit/delete categories
   (name 2–60 chars, description bounds) with React Hook Form + Zod; delete uses confirmation and
   handles the blocked-delete `409` when packages reference the category (`DATABASE_SCHEMA.md` D5); loading/empty/error
   states and toasts.
6. Build Manage Packages `/dashboard/admin/packages`: all packages including hidden and
   (optionally) soft-deleted packages with filters/search/pagination (`GET /admin/packages`); detail
   view; admin edit form using the documented admin update endpoint/validation; **visibility toggle**
   (`PATCH /admin/packages/:id/visibility`) with immediate effect; soft delete
   (`DELETE /admin/packages/:id`) with confirmation and preservation of historical bookings; never
   allow changing ownership via body fields, changing booking prices, or marking payments paid.
7. Build Admin Bookings `/dashboard/admin/bookings`: all-platform bookings list with customer-name
   search, manager/status/payment-status/awaiting-payment filters, pagination (`GET /admin/bookings`,
   endpoint 44) and a detail view using the shared
   `GET /bookings/:id` (endpoint 13, Admin allowed); strictly read-only — no
   status, price or payment controls. Do not build any UI for reported booking issues (#9) because
   no model/endpoint/workflow exists; do not add actions for it.
8. Build Admin Transactions `/dashboard/admin/transactions`: all transactions list with filters
   (status incl. `refunded` display, manager, customer — the filters supported by endpoint 45),
   pagination (`GET /admin/transactions`, endpoint 45) and a detail view using the shared
   `GET /payments/:id` (endpoint 22, Admin allowed); show sanitised transaction fields and gateway
   reference only as documented; strictly read-only — no
   "mark paid", no refund approval/action (#8), no amount editing. The live transaction data becomes
   complete after PH-09; verify these screens now with seeded/read-model fixtures and re-verify with
   real payments in PH-11.
9. Reuse shared loading/empty/error/toast/confirm components; add client validators for category and
   admin forms; ensure admin pages preserve responsive tables/cards, keyboard accessibility and
   correct role visibility; no client-side aggregation of full lists for charts.
10. Verify manually across seeded data: non-admin cannot open admin routes or call admin APIs;
    manager/customer onboarding and activation/deactivation work; role change guard rejects
    non-customer targets; category delete guard works; admin package visibility/edit/soft delete work
    while historical bookings stay valid; bookings/transactions expose no mutation control; no
    forbidden endpoints/fields exist. Record results and update PH-11 test notes.

**Dependencies**
- **PH-03** (admin role guard), **PH-04** (admin endpoints, categories, packages, bookings,
  transactions read endpoints, analytics/admin users), **PH-05** (UI system/shared components),
  **PH-06** (dashboard shell).
- **Decisions to resolve:** **#5** manager onboarding mechanism; **#6** no admin profile route;
  **#8** refund workflow not built (display/filter only); **#9** reported booking issues not built;
  **#12** charts library; **`DATABASE_SCHEMA.md` D5** category delete guard; **#13/`DATABASE_SCHEMA.md` D7** soft delete; **#7** image URL
  fields; Q2/A7 revenue definitions. Real payment transactions require PH-09, which follows this
  phase in the recommended sequence; PH-08 completes the read-only screens against fixtures.

**Expected deliverables**
- Admin dashboard pages: overview, managers, customers, packages, categories, bookings, transactions,
  on the shared responsive shell.
- Manager onboarding/status flows per #5, customer role-change flow with guard, category CRUD,
  package edit/visibility/soft-delete flows.
- Read-only all-bookings and all-transactions views with filters/details and approved projections.
- Admin analytics charts, client validators, loading/empty/error/toast/confirm states, responsive/
  accessibility checks and PH-11 test notes.

**Completion criteria**
- [ ] All seven admin routes exist, are role-gated for `admin`, render on mobile/tablet/desktop and
      contain no dead navigation links; no admin profile route is added (#6).
- [ ] Overview metrics/charts come from `/analytics/admin` aggregation results and match seeded
      fixtures; no client-side loop over fetched arrays produces statistics.
- [ ] Manager list/detail shows associated packages/bookings; onboarding works exactly per resolved
      #5; activation/deactivation works with confirmation and never deletes packages/bookings; status
      changes take effect on the manager's next request via PH-03 DB checks.
- [ ] Customer management allows role change only to `manager`/`admin` for current `customer`
      accounts with confirmation and safe `409` handling; no self-service or profile-based role
      assignment exists anywhere.
- [ ] Categories can be created, edited and deleted with validation; deletion is blocked with the
      documented safe message when packages reference the category.
- [ ] Admin packages list includes documented hidden/soft-deleted states, visibility toggles work,
      admin edit respects validation/forbidden fields, and soft delete preserves booking history.
- [ ] Admin bookings and transactions are strictly read-only; there are no controls to edit prices,
      change booking status, mark payments `paid`, or issue refunds; no reported-issues UI/API exists;
      transaction amounts/statuses/references display from the read API without raw gateway secrets
      or card data.
- [ ] Every list/form has loading, empty, error and success feedback; confirmation dialogs exist for
      destructive/role/status actions; tables and forms are responsive and keyboard accessible.
- [ ] No raw HTML injection, no token stored insecurely, no server env/config imported in client
      components; meaningful client commits exist for each admin feature.

**Primary anchors:** `FR-134`–`FR-163`, `RST-004`, `RST-008`; `AGENTS.md` §6; `REQUIREMENTS.md` §8;
`UI_UX_GUIDELINES.md` §11.3, §12–§16; `SECURITY_GUIDELINES.md` §4, §8, §13, §15.

### PH-09 — Payment Integration

**Status:** Planned — not started · **Priority:** Mandatory

**Objectives**
- Implement the assignment's pay-after-service-completion model end to end with the chosen gateway:
  a server-created full-amount payment session after the booking is `Completed`, server-side
  verification of every callback, idempotent status transitions, duplicate-payment prevention, and
  a customer payment UI that never trusts redirects or client amounts.
- Deliver `POST /api/v1/payments/initiate` and `POST /api/v1/payments/callback` (the remaining two
  payment endpoints) and complete the customer Pay flow that PH-06 deliberately left for this phase.

**Tasks**
1. Resolve and record **#1** (SSLCommerz or Stripe) and the provider-specific items in
   `PAYMENT_WORKFLOW.md` §6.3/§17: credential variable names, sandbox credentials, session-creation
   call, callback/return URL configuration, signature/raw-body requirement, verification call,
   timeout, acknowledgement format, and sandbox/live flags. Also record answers to **Q8** (pending
   attempt expiry/reconciliation), **Q9** (late verified success after `failed`) and **Q10** (BDT as
   the only currency) before implementing affected behaviour. Update `PAYMENT_WORKFLOW.md` and the
   environment variable documentation with the chosen provider's details (names/values policy only —
   no secrets).
2. Implement the provider-neutral payment gateway adapter (`server/src/services/payments/gateway.js`
   plus the chosen provider implementation, AD-11): create hosted payment session using server-side
   credentials and server-built success/failure/cancel/callback URLs; verify a callback/notification;
   return normalised results and safe error classes. The adapter alone imports the provider SDK/HTTP
   details; business logic stays provider-neutral. Add the required timeout; never log credentials,
   raw payloads or card data.
3. Implement `payment.service.js` initiation (`POST /api/v1/payments/initiate`, endpoint 19) exactly
   per `PAYMENT_WORKFLOW.md` §5.1–§5.2:
   - authenticate customer + active account (`verifyToken` → `requireRole('customer')`);
   - load booking and check ownership; booking must be `completed`; no `paid` transaction and
     `paymentStatus !== 'paid'`; no active `pending` transaction for the booking (in-flight guard);
     stored amount/currency positive;
   - strict Zod body accepting only `{ booking }`; any amount/price/total/currency/status/
     transactionId/other field → `400`;
   - generate a unique server-authored `transactionId` (`FR-188`); insert the `pending` transaction
     with `amount = booking.totalAmount`, `currency = 'BDT'` (Q10), customer/manager/booking refs
     **before** calling the gateway; create the hosted session with the stored amount; store the
     gateway reference on the pending transaction;
   - return `201` with the documented fields (`transactionId`, `booking`, `amount`, `currency`,
     `status: 'pending'`, `gatewayUrl`);
   - if the gateway session creation fails/times out: conditionally mark the transaction `failed`
     from `pending`, leave booking payment status unchanged, return `502 "Payment gateway is
     temporarily unavailable"`; retry creates a new transaction.
4. Implement the callback route (`POST /api/v1/payments/callback`, endpoint 20) as a public,
   gateway-originated route verified **server-side before any change** (`PAYMENT_WORKFLOW.md` §7–§8,
   `FR-191`):
   - preserve the raw request body where the provider requires it for signature validation (adapter
     handles parsing/verification) before JSON parsing on that route;
   - validate signature/authenticity where offered and perform the provider's server-to-server
     verification call; never trust callback body fields alone; never follow a URL supplied by the
     callback;
   - implement verification conditions **V1–V9**: transaction exists; transaction still `pending`;
     gateway confirms success for this transaction/reference; gateway amount = stored transaction
     amount = stored `booking.totalAmount`; currency matches (`BDT`); booking still `completed`; no
     other paid transaction; conditional update `transactions.findOneAndUpdate({ _id, status:
     'pending' }, { $set: { status: 'paid', paidAt, paymentMethod, gatewayReference, gatewayResponse:
     sanitised } })` affects exactly one document; **only if that update modified the document** set
     `bookings.paymentStatus = 'paid'` (single writer; `FR-192`, `FR-198`);
   - handle all documented cases: valid success/failure, already `paid` (idempotent 200, no write),
     already `failed` (no pending-guard write; reconcile only per Q9), unknown `transactionId` (404 or
     provider-required 200 without processing), invalid/forged signature (no change, `400`/`401`),
     gateway verification unreachable (transaction stays `pending`, booking unchanged, error/502 so
     gateway may retry), verified amount/currency mismatch (never `paid`; transaction becomes
     `failed`; booking unchanged; incident flagged), concurrent duplicate callbacks and two pending
     transactions racing (conditional guard + partial unique index leave exactly one `paid`);
   - record incidents with safe reason codes only — never raw callback bodies, signatures, secrets or
     gateway payloads in logs;
   - no route in the system may set payment status to `paid` from a request body or an Admin/Manager
     action; no refund endpoint (#8) until decided; `GET /payments` and `GET /payments/:id` continue
     to expose only sanitised `gatewayResponse` fields and no card data.
5. Update the customer payment UI handed over from PH-06: show **Pay Now** only for the customer's own
   `completed` booking that is not `paid` and has no in-flight `pending` transaction; show a clear
   processing/loading state (`NFR-031`); call `POST /payments/initiate` through `lib/api.ts`, handle
   `409` (not completed/already paid/already pending), `400`, `502` and network failures with safe
   messages/retry, then redirect the browser to the returned `gatewayUrl`; disable double-clicks while
   in flight. Never render card/payment credential fields in CaterPro and never send amounts.
6. Build the payment return/result experience: success/failure/cancel pages must **fetch the true
   status** from `GET /bookings/:id` or `GET /payments/:id` and display it — never trust redirect query
   parameters or claim success from the return alone (`FR-191`, `PAYMENT_WORKFLOW.md` §8.3). Show
   pending/processing messaging if verification has not completed yet, a clear failure/cancel state
   with a "Try again" path when the booking is still `completed` and unpaid (new transaction/new
   transactionId), and updated status in booking details and payment history. Editing the return URL
   must change nothing.
7. Verify admin/manager payment and revenue screens (PH-07/PH-08) with sandbox transactions: paid
   transactions update revenue analytics; manager sees only own transactions; admin sees all and
   still has no manual paid/refund/price controls; a completed unpaid booking shows "Awaiting
   Payment". Check the partial unique index exists and rejects a second `paid` document.
8. Run provider sandbox verification (the future `PAY-29` scenario class): successful full payment
   end to end; failed/cancelled attempt followed by retry; double-click/two-tab double initiation;
   repeated/delayed callback; forged callback; amount mismatch; unknown transaction; verification
   unavailable; concurrency where feasible. Record evidence with sandbox data only (no live card
   details). Where the provider sandbox cannot exercise a case, test the provider-neutral service
   with a fake adapter at the documented contract and record the limitation for PH-11.
9. Update planned test notes for PH-11 (`PAY-*`, `SEC-27`, `RST-004`–`RST-008`) and ensure no
   `console.log`/log line exposes tokens, secrets, raw callbacks or card data.

**Dependencies**
- **PH-02** (transactions model/indexes, error handling, env validation), **PH-03** (customer auth),
  **PH-04** (booking lifecycle, payment read endpoints, profiles/projections), **PH-05** (shared UI,
  toast/error components), **PH-06** (customer booking details, payment history UI).
- **Decisions to resolve before provider code:** **#1** provider, **#4** price snapshot (stored
  `booking.totalAmount` is treated as the payable snapshot), **Q8**, **Q9**, **Q10**; **#8** refunds
  remain out of scope. **SG-3** auth/session config from PH-03 is already in place. Provider sandbox
  credentials and callback URL configuration are external prerequisites.

**Expected deliverables**
- Chosen provider decision recorded with provider-specific configuration names documented; server
  env `.env.example` updated with names only.
- Provider adapter + payment service implementing initiation, verification V1–V9, callback handling,
  idempotency and duplicate prevention.
- `POST /api/v1/payments/initiate` and `POST /api/v1/payments/callback` working locally against the
  sandbox or documented fake adapter; unique transaction IDs; partial unique index verified.
- Customer Pay button (conditional eligibility + loading state), gateway redirect, truthful success/
  failure/cancel return pages, retry path, updated payment history/booking details.
- Sandbox verification notes and updated planned test cases for PH-11.

**Completion criteria**
- [ ] `POST /payments/initiate` accepts only `{ booking }`; any client amount/price/total/currency/
      status/transactionId field is rejected `400`; a booking not owned by the caller, not `completed`,
      already paid, or with an active pending transaction returns the documented `403`/`409`; no
      transaction is created for a rejected request.
- [ ] Every initiation creates a unique server-generated `transactionId` and stores a `pending`
      transaction before the gateway call; the amount sent to the gateway is `booking.totalAmount` and
      currency is BDT; gateway failure leaves the booking payable and marks the attempt `failed` with
      a `502` response; a retry creates a new transaction.
- [ ] The callback never marks a transaction `paid` without successful server-side verification
      (signature where offered + verification call) matching the stored transaction and booking
      amount/currency; forged callbacks and redirect manipulation change nothing; repeat callbacks
      are idempotent (`200`, no second write); unknown transactions and unreachable verification
      follow the documented safe responses.
- [ ] At most one `paid` transaction exists per booking under every tested path, including concurrent
      callbacks and two pending attempts; the partial unique index is present and exercised;
      `booking.paymentStatus` becomes `paid` only after the winning conditional transaction update;
      a failed attempt leaves the booking `completed` and payable again.
- [ ] No manager/admin endpoint or request body can set `paid`, change an amount or issue a refund;
      reconciliation/expiry behaviour exists only if Q8/Q9 were recorded, otherwise those paths remain
      explicitly pending and do not produce invented writes.
- [ ] Customer UI shows Pay only when eligible; displays processing feedback; redirects to the
      gateway; never collects card data inside CaterPro; success/failure/cancel pages read status
      from the API, never from the URL; a customer editing the return URL cannot change payment state;
      payment history and Awaiting Payment states update correctly.
- [ ] Sandbox end-to-end payment succeeds and the corresponding transaction appears in customer,
      manager and admin views and revenue analytics; no secret, raw gateway payload, signature or
      card data appears in client bundles, responses or logs.
- [ ] Planned payment/security test cases are updated for PH-11; meaningful server and client commits
      cover adapter, service, routes, UI and fixes.

**Primary anchors:** `FR-179`–`FR-199`, `NFR-031`, `NFR-044`, `RST-001`, `RST-004`–`RST-008`;
`PAYMENT_WORKFLOW.md` §1–§17; `DATABASE_SCHEMA.md` §6, §9; `SECURITY_GUIDELINES.md` §13;
`AGENTS.md` §5.3, §11.

---

### PH-10 — AI Assistant Integration

**Status:** Planned — not started · **Priority:** Mandatory (the assignment requires the CaterPro
Assistant; this phase is not optional)

**Objectives**
- Implement the mandatory **CaterPro Assistant** end to end: a server-only provider adapter with the
  API key protected, server-built grounding from currently visible packages, a server-owned system
  instruction, strict input validation, per-user rate limiting, mapped errors and an accessible
  chat interface in the client.
- Ensure answers recommend only real, currently visible packages and prices, never invent
  availability, never expose secrets/private data and never perform writes.

**Tasks**
1. Resolve and record **#2** (AI provider/model) and the AI-specific decisions: **A2** (history
   persistence — current assumption: browser-held only), **A3/AI-1** (rate-limit mechanism,
   threshold, window), **A5** (guest vs customer-only — current assumption: authenticated customer
   only), **AI-2** (timeout, output token cap, retry policy), **AI-3** (provider quota status
   mapping, 502 vs 429), **AI-4** (provider data-retention/training terms), **AI-5** (chat placement),
   **AI-6** (language), **AI-7** (hidden/deactivated package grounding), **AI-8** (conversation/
   incident logging and retention). Confirm config env names (`AI_PROVIDER`, `AI_API_KEY`,
   `AI_MODEL`, `AI_TIMEOUT_MS`, `AI_MAX_OUTPUT_TOKENS`, `AI_RATE_LIMIT_*`) in server `.env.example`
   (names only) and document them; never expose any `AI_*` secret to the client.
2. Implement the server-side grounding context builder (`server/src/services/ai/context.js`): on
   every request, load packages through the package service filtered to `isVisible: true` and
   `isDeleted: false`, projected to the public grounding fields in `AI_INTEGRATION.md` §6.1 plus the
   static platform rules §6.2. Exclude hidden/deleted packages, customer/manager personal data,
   bookings, payments, user ids, emails, phones, JWTs and secrets (§6.3). Never accept package data
   or grounding from the client.
3. Implement the provider adapter (`server/src/services/ai/provider.js`) for the chosen provider:
   server-only SDK/HTTP calls using `AI_API_KEY` from env; configurable timeout `AI_TIMEOUT_MS` and
   output cap; normalised success/error results; no provider details leaked to the client; no
   logging of key, Authorization headers, full prompts or raw provider payloads. Missing/invalid
   provider configuration fails at startup or returns the documented safe `502`.
4. Implement `ai.service.js` with the **server-owned system instruction constant**: assistant
   identity/purpose, answer only from supplied platform rules and package data, never state a price/
   package/availability not present in groundings, refuse policy overrides, decline booking/payment/
   account changes and "book for me" requests (`BR-094`), stay read-only with **no tools/functions/
   write operations**. User `message` and `history` are passed only as conversation content — never
   concatenated into or substituted into the system instruction (`AGENTS.md` §11). Return the reply
   as plain text; do not store conversations unless A2 is decided otherwise.
5. Implement `POST /api/v1/ai/chat` (endpoint 29): middleware order `verifyToken` →
   `requireRole('customer')` (unless A5 explicitly approves guest access with a revised documented
   design) → strict Zod `validate` → per-user rate limiter `rateLimitAi` → controller/service. Strict
   body schema accepts only `{ message, history? }`: `message` trimmed 1–1000 characters; optional
   `history` max 20 entries, each `{ role: 'user' | 'assistant', content: string 1–2000 chars }`;
   reject `model`, `systemPrompt`, `apiKey`, `packages`, `tools` and all unknown keys with `400`.
6. Implement the per-user rate limiter keyed by verified `req.user.id` (never a body field or raw IP),
   configurable via `AI_RATE_LIMIT_*`; exceeding it returns `429 "Too many requests. Please try again
   shortly."` in the standard envelope; limiters do not block other endpoints; do not reveal
   thresholds/internal keys. Map provider errors to the documented responses: `400` validation,
   `401`/`403` auth, `429` own limit, `502 "AI service is temporarily unavailable"` for provider
   failure/unavailable/invalid output, `504 "AI service took too long to respond"` for timeout
   (AI-3/AI-2 per recorded decisions), `500` unexpected — no raw provider messages, keys or payloads.
7. Build the client chat interface (location per resolved A5/AI-5 — e.g. reusable floating launcher/
   docked panel available in the customer context): message list, text input, send button, typing/
   loading indicator while awaiting the reply, disabled duplicate send while in flight, inline
   friendly error plus retry for `429`/`502`/`504`/network failure, plain-text rendering of replies
   (escaped by React; no `dangerouslySetInnerHTML`/Markdown-to-HTML), empty/helper state, keyboard
   support/focus management and reduced-motion respect. Client keeps history only as decided in A2
   (max 20 entries × 2000 chars as documented), sends only `{ message, history }`, never caches the
   API key or calls the provider directly, and never shows internal prompts/errors.
8. Run the grounding and security evaluations in `AI_INTEGRATION.md` §15.4 / `TESTING_STRATEGY.md`
   §12: budget/guest-count fit, visible-package-only recommendations, hidden/soft-deleted package
   traps, injected-instruction attempts, invented-price/availability refusal, read-only refusal of
   booking/payment actions, missing-fit fallback, rate-limit 429, timeout 504, provider outage 502,
   invalid output handling, and key absence from the client bundle/network/logs. Run a live provider
   smoke test (future `AI-16` class) once #2 and a key are configured; record limitations honestly.
9. Update documentation/test notes for PH-11 (`AI-01`–`AI-16`, `SEC-29`, `SEC-10`, `RST-010`,
   `RST-013`) with the chosen provider/model, rate-limit/expiry/placement decisions and evidence.

**Dependencies**
- **PH-03** (customer auth + role guard), **PH-04** (package service and public projections, error
  handling, constants), **PH-05** (design tokens, shared UI/loading/error components), **PH-06**
  (customer dashboard context); **PH-02** env/logging. PH-10 can be developed after these without
  waiting for unrelated PH-07/PH-08 UI pages.
- **Decisions to resolve before/during implementation:** **#2** provider, **A2**, **A3/AI-1**,
  **A5**, **AI-2**–**AI-8**; **A5** default assumption is signed-in customers only. A valid provider
  API key/config and (if applicable) provider terms check (AI-4) are external prerequisites.

**Expected deliverables**
- Chosen AI provider decision recorded; server env `.env.example` names updated (no secrets);
  provider adapter and configuration.
- Grounding context builder, ai service with server-owned system instruction, strict schema, rate
  limiter and `POST /api/v1/ai/chat` route/controller.
- Accessible chat UI integrated where decided (A5/AI-5) with loading/typing/error/retry/empty
  states and safe plain-text rendering.
- Grounding/security evaluation notes and live smoke evidence if provider available; updated PH-11
  test notes (`AI-*`, `SEC-29`, `RST-010`, `RST-013`).

**Completion criteria**
- [ ] `POST /api/v1/ai/chat` requires a valid customer JWT and active account (or the recorded A5
      policy); deactivated/invalid users are rejected; unknown roles cannot use it.
- [ ] Strict schema accepts only `{ message, history? }` and rejects forbidden fields/oversized
      message/invalid history roles or lengths with `400`; the rate limiter is keyed by the verified
      user id and returns the standard `429` envelope above the configured threshold; other endpoints
      are unaffected.
- [ ] Grounding is built fresh on the server each request from visible, non-deleted packages with
      only public grounding fields and static platform rules; hidden/deleted packages and all
      customer/manager PII, bookings, payments, user ids, tokens and secrets are absent from the
      provider context.
- [ ] The system instruction is a server-side constant; user text and history are passed only as
      conversation content; no client-supplied model/system prompt/package data/tools are used; the
      assistant has no tools or write capability and declines booking/payment/account actions.
- [ ] The API key exists only in the Express server environment/adapter; it is absent from the
      client bundle, browser network requests, responses and server logs; provider SDK/endpoint
      details never reach the browser; error responses use the documented safe messages.
- [ ] Evaluation confirms the assistant recommends only real visible packages/prices and says when
      nothing fits; budget/guest fit, hidden-package trap, prompt-injection attempts and invented-
      price refusal behave as documented; timeout (`504`), provider failure (`502`) and own rate limit
      (`429`) are handled gracefully.
- [ ] The chat UI renders messages as plain text (no raw HTML), shows a typing/loading indicator,
      disables duplicate sends, offers retry on failure, is keyboard accessible/responsive and works
      with reduced motion; conversation history persists only per the recorded A2 decision and
      respects the size limits.
- [ ] Provider/model, AI-4 terms check and AI-8 logging decision are documented; live smoke evidence
      is recorded if available, with any blocker documented honestly; no claim of perfect
      prompt-injection immunity is made.
- [ ] Meaningful server and client commits cover configuration, adapter, grounding, endpoint,
      limiter, UI and fixes; PH-11 test notes are updated.

**Primary anchors:** `FR-200`–`FR-213`, `RST-010`, `RST-013`, `AGENTS.md` §11, §14;
`AI_INTEGRATION.md` §1–§17; `BUSINESS_LOGIC.md` §12; `SECURITY_GUIDELINES.md` §12, §14, §15, §18;
`SYSTEM_ARCHITECTURE.md` §10.

### PH-11 — Testing and Bug Fixing

**Status:** Planned — not started · **Priority:** Mandatory

**Objectives**
- Execute the planned verification in `docs/TESTING_STRATEGY.md` against the implemented system,
  rather than assuming features work because they were built.
- Find, record and fix defects — especially wrong money/status, authorization bypasses and mandatory
  flows — and produce honest evidence that the mandatory requirements are met.

**Tasks**
1. Resolve and record the testing decisions **T1** (test runner/framework and dev dependencies),
   **T2** (test database and seed/bootstrap including the first Admin), **T3** (event-date/monthly-
   revenue time zone) and **T4** (browser/device support baseline). Install test tooling only after
   the dependency decision is recorded (`AGENTS.md` §3).
2. Set up the environments in `TESTING_STRATEGY.md` §20: a dedicated ephemeral/test MongoDB database
   reset per suite, local manual/dev with seed data, optional staging/preview if available, and
   production only for smoke/acceptance. Build the documented seed fixture set (Admin via the SG-6
   procedure, two managers with one deactivated, three customers, five categories, six packages
   including hidden/soft-deleted, bookings in every status, transactions in every status including a
   seeded `refunded` for display/filter tests, reviews for completed bookings, and empty-state cases).
   Never copy production data into test environments.
3. Implement/run the unit and integration suites from `TESTING_STRATEGY.md` §5–§6, §15:
   pricing (`pricePerPerson × guestCount`, snapshot behaviour), status transition guards, validation
   primitives, ownership filters, analytics aggregation correctness, adapter contract behaviour with
   fake payment/AI providers.
4. Execute the API/contract, authentication/authorization, validation, booking workflow, payment,
   AI, UI/UX, analytics and module scenario catalogues in `TESTING_STRATEGY.md` §7–§19:
   - every endpoint's positive path, validation failures, forbidden fields, wrong role, wrong owner,
     missing resources and conflicts (`API-*`, `VAL-*`, `AUTH-*`, `BKG-*`, `CAT-*`, `PKG-*`,
     `REV-*`, `PRF-*`, `ADM-*`, `ANL-*`, `AI-*`, `UI-*`, `UX-*`);
   - all restriction tests `SEC-01`–`SEC-14` proving `RST-001`–`RST-014` are impossible;
   - security controls `SEC-20`–`SEC-34` (secrets/repo/bundle, token handling, JWT attacks, mass
     assignment, NoSQL injection, XSS, payment tampering, IDOR sweep, rate limiting, logging hygiene,
     error disclosure, public privacy, production transport/config, dependency review);
   - error/edge cases `ERR-*` and acceptance scenarios `ACC-01`–`ACC-16` on seeded local/staging data.
5. Run the critical end-to-end journeys on the supported viewports: register/login (email and
   Google where configured) → browse/search/filter → package details → submit booking → manager
   accept/reject → progress through preparation/in-progress/completed → customer pays after
   completion (sandbox) → payment history/status → review; plus manager package/menu management,
   admin role/status/category/package oversight, AI grounding/refusal behaviour, hard refresh on
   private routes, and 404/unauthorized paths.
6. Execute responsive/browser checks per T4, keyboard/accessibility checks (focus, labels, contrast,
   chart summaries, dialogs), reduced-motion checks, and visual consistency against
   `UI_UX_GUIDELINES.md`. Record screenshots/evidence for the tested widths.
7. Triage every defect using the severity model in `TESTING_STRATEGY.md` §20.4 (S1 critical, S2 major,
   S3 minor, S4 cosmetic); log scenario ID, requirement ID, environment, steps, expected vs actual,
   evidence, severity and status. Fix S1/S2 before submission; fix or explicitly triage S3/S4.
   Re-run the affected suite after each fix and the P0 regression set listed in §20.3
   (`AUTH-20`–`AUTH-28`, `BKG-07`–`BKG-19`, `PAY-01`–`PAY-16`, `API-01`–`API-18`, `AI-01`–`AI-04`,
   `AI-08`, `AI-10`, `AI-13`, `AI-14`).
8. For blocked scenarios (provider decision, missing key, unresolved requirement), record the block
   and the decision needed — never mark them passed or silently omit them. Mandatory blockers must be
   resolved before PH-12 can claim completion.
9. Update the test traceability record and any documents whose stated behaviour changed during fixes.
   Do not claim a test passed without a recorded run; keep the honest statuses ("Not run", "Passed",
   "Failed", "Blocked") for every executed scenario.
10. Perform a final manual review of loading/empty/error/success states, toasts, confirmation dialogs
    and responsive layouts on the seeded data before handing over to deployment.

**Dependencies**
- **PH-01–PH-10** complete for the mandatory scope being tested. PH-11 is the formal execution gate;
    individual tests may be written/run earlier as features land, but the full suite and acceptance
    evidence belong here.
- **Decisions to resolve:** **T1**–**T4**; remaining requirement decisions affecting expected
  outcomes (#4/Q7, #5, #10, #14/Q4, #8, #9, #11, #12, Q1–Q10, A2/A3/A5, AI-1–AI-8). **#1** sandbox
  credentials for `PAY-29`; **#2** key for AI live smoke. **SG-9** is not a blocker but must be
  reflected honestly: no formal penetration test, audit or certification is part of this phase.

**Expected deliverables**
- Recorded testing-stack/seed/browser/time-zone decisions; test configuration, scripts and
  environment setup.
- Seed fixtures covering all documented states (accounts created via SG-6/T2).
- Executed unit/integration/API/auth/validation/workflow/payment/AI/UI/UX/security/error/acceptance
  suites with per-scenario results and evidence.
- Defect log with severity, fixes, retests and regression evidence; no open S1/S2.
- Responsive/accessibility/browser verification record; security-check record; updated traceability
  sheet and test notes; documentation updates for any behaviour corrected.
- A clear list of any blocked scenarios with the decision required, never presented as passed.

**Completion criteria**
- [ ] T1–T4 are resolved/recorded; test tooling, environments, seed data and browser matrix are in
      place; no production data is used for testing.
- [ ] Every mandatory scenario in `TESTING_STRATEGY.md` §5–§19 has a recorded status; P0/P1 scenarios
      pass, or a blocked scenario is tied to a documented unresolved decision and cannot be silently
      counted as complete.
- [ ] All restriction checks `SEC-01`–`SEC-14` pass (`RST-001`–`RST-014`); security checks
      `SEC-20`–`SEC-34` pass or have no unresolved critical/high finding; the absence of a formal
      penetration test/audit is documented.
- [ ] Critical end-to-end journeys pass for customer, manager and admin roles, including the payment
      sandbox flow after completion and the AI assistant; no auth bypass, wrong-owner access, manual
      `paid`, duplicate paid transaction, invented AI price or broken booking transition is found.
- [ ] Responsive checks pass at the chosen mobile/tablet/desktop widths; keyboard focus, labels,
      contrast, dialog focus and reduced-motion behaviour are verified; no blank/loading/error-state
      regressions remain.
- [ ] Defect log is complete and no S1 or S2 defects remain open; S3/S4 are fixed or explicitly
      accepted with rationale; regression tests pass after fixes.
- [ ] Acceptance scenarios `ACC-01`–`ACC-16` pass on local/staging seeded data (with provider-blocked
      items explicitly recorded), and the results are traceable to requirement IDs.
- [ ] Test results are recorded honestly; no test is claimed as passed without a run; documentation
      and planned/actual statuses are consistent.
- [ ] The implementation is ready for production deployment without known mandatory-scope defects.

**Primary anchors:** `TESTING_STRATEGY.md` §1–§23; all mandatory `FR`, `NFR-001`–`NFR-044`,
`RST-001`–`RST-014`; `AGENTS.md` §16; `SECURITY_GUIDELINES.md` §18, §20.

---

### PH-12 — Deployment and Final Assignment Review

**Status:** Planned — not started · **Priority:** Mandatory (submission gate)

**Objectives**
- Deploy the client, Express API and database to a working production environment, with production
  configuration, secrets, CORS, OAuth and payment callbacks correct, and verify the mandatory
  acceptance checklist on the live URL.
- Complete the assignment deliverables honestly: README, commit history, repository links, live
  site link and working Admin credentials — with no optional feature presented as delivered.

**Tasks**
1. Resolve and record **RM-1** (repository/submission layout), **SG-5** (HTTPS/HSTS/proxy),
   **SG-8** (database provider/user/network/backups), **SG-10** (secret rotation/ownership) and the
   production configuration for **#1** (gateway live/sandbox credentials and callback URLs) and
   **#2** (AI production key/quota). Select hosting for the Next.js client, Express API and MongoDB;
   record the choices and environment variable names (no values) in the project documentation.
2. Configure production secrets in the hosting platforms' secret/environment settings — never in the
   repository: BetterAuth secret/URL, Google OAuth client ID/secret with the exact deployed redirect
   URI, MongoDB URI with a least-privilege database user, CORS client origin, gateway credentials/
   webhook secret, AI key/config. Confirm `.env` files are untracked and `.env.example` contains only
   names/placeholders.
3. Configure production origins and URLs: BetterAuth `BETTER_AUTH_URL`/`trustedOrigins`, Google
   OAuth redirect URIs, `NEXT_PUBLIC_API_URL` for the deployed API, CORS allowlist with exactly the
   deployed client origin, gateway return/callback URLs pointing at the deployed API, HTTPS-only
   endpoints and Secure cookies. Ensure no wildcard CORS/redirect URI is used.
4. Prepare and deploy the database: create the production database and indexes (including the
   partial unique paid index and other unique constraints), use a dedicated least-privilege user,
   restrict network access where the provider allows, configure backups, and seed/bootstrap the first
   Admin through the SG-6 procedure — never with a default or committed password.
5. Build and deploy the client and server for production: `NODE_ENV=production` on the API, production
   Next.js build, lockfiles, environment validation at startup, API start command, static/image
   configuration (image URL allowlist per #7/SG-1), security headers/HSTS per SG-1/SG-5. Verify
   deployment logs contain no secrets and that the server starts only with valid configuration.
6. Run the production acceptance checklist (`ACC-15` and `ACC-16`; `NFR-038`, `NFR-040`–`NFR-044`,
   `SUB-007`) from a clean/incognito browser and from the deployed client origin:
   - live site loads with no CORS/404/504/console errors; every public route works; 404/unauthorized
     pages render correctly;
   - refresh/deep-link on private routes keeps a signed-in user signed in; unauthenticated and
     wrong-role access redirects correctly;
   - email/password and Google sign-in work with production redirect URIs; logout works; session
     cookies are `Secure`/HttpOnly and no auth data is in insecure storage;
   - customer browse → booking → tracking; manager accept/reject/progress; admin governance; all
     dashboards load real data and role-scoped APIs enforce authorization in production;
   - payment completes end to end in the deployed environment using the chosen provider configuration
     (controlled sandbox/live test per #1; no unauthorized real charges), status updates only after
     verification, and the customer sees the verified result;
   - AI assistant responds from live visible package data, refuses invented prices and does not expose
     the key; rate limiting/error states work in production;
   - no secrets appear in the client bundle, network responses or production logs; HTTPS/mixed-content
     checks pass.
7. Complete `README.md` per `NFR-048`, `SUB-005` and `AGENTS.md` §15: project name, purpose, live URL,
   key features, npm packages used, setup/run instructions, environment variable names (no values),
   tech stack, deployment notes and Admin credential **placeholders** (actual credentials go in the
   submission form, not the repo). Do not claim optional features (`OPT-001`–`OPT-004`) as delivered.
8. Audit commit history: at least **20 meaningful client-side** and **12 meaningful server-side**
   commits with descriptive messages (`NFR-045`–`NFR-047`, `SUB-006`); no "update", "fix", "wip" or
   padded commits; if RM-1 uses two repositories, verify the counts in each submitted repository and
   that both links resolve.
9. Assemble the submission deliverables `SUB-001`–`SUB-007`: working Admin email/password for the
   deployed application, live site link, GitHub repository link for the server, GitHub repository
   link for the client, README, qualifying commit history and a functioning production deployment.
   Verify the submitted Admin credentials actually log in to the live site with the expected role.
10. Perform the final assignment review against `Assignment-10.pdf`, `REQUIREMENTS.md` (all mandatory
    `FR`, `NFR`, `RST`, `SUB`), `AGENTS.md` §14–§16 and the acceptance checklist: every mandatory page,
    flow, security rule, validation, analytics, AI requirement and submission deliverable is present;
    no forbidden feature exists; optional scope is clearly excluded; known limitations and pending
    decisions are documented honestly. Fix any deployment or documentation defect and redeploy, then
    re-run the production smoke/P0 regression.
11. Clean up: remove debug artifacts/test-only routes or data that should not be public; confirm test
    accounts/demo data do not expose real personal data; keep the repository history and docs
    consistent; record the final live URL and evidence.

**Dependencies**
- **PH-11** complete (no open S1/S2; mandatory acceptance evidence recorded).
- **Decisions to resolve:** **RM-1**, **SG-5**, **SG-6**, **SG-8**, **SG-10**, production
  configuration for **#1** and **#2**; remaining decisions affecting mandatory deployed behaviour.
  External prerequisites: hosting accounts, domain/HTTPS, production MongoDB, Google OAuth
  production redirect, payment provider production/sandbox account and callback configuration, AI
  provider key/quota. No optional feature may be started before this phase completes.

**Expected deliverables**
- Deployed Next.js client and Express API with production MongoDB, HTTPS, configured environment
  variables/secrets and database indexes.
- Correct production CORS, BetterAuth/Google OAuth redirects, payment callback URLs and AI
  configuration; first Admin bootstrapped securely.
- Completed `README.md` with required project information, setup instructions, env names and
  credential placeholders; no secrets.
- Production acceptance evidence for `ACC-15`/`ACC-16`, auth/RBAC, dashboards, booking/payment/AI
  journeys, refresh/deep links, CORS and security headers.
- Submission package: live URL, server repository URL, client repository URL, working Admin
  credentials and qualifying commit history (`SUB-001`–`SUB-007`).
- Final requirements/RST review and a documented list of any known limitations or unresolved items.

**Completion criteria**
- [ ] The live site loads from a clean/incognito browser without CORS, 404, 504, mixed-content or
      console errors; all public and private routes survive hard refresh and deep links; signed-in
      users are not bounced to login on private-route refresh.
- [ ] Production email/password and Google authentication work with the deployed origins; logout
      works; role guards and Express authorization work live for customer, manager and admin; a
      customer/manager cannot reach another role's pages or APIs by editing URLs or requests.
- [ ] The customer browse → booking → tracking journey, manager accept/reject/progress journey, admin
      governance journeys and all three dashboards work against production data; payment completes
      end to end in the deployed environment with server-side verification and no duplicate `paid`;
      the AI assistant answers from live package data without exposing the key.
- [ ] Production security checks pass: HTTPS, Secure/HttpOnly session cookie, exact CORS origin,
      no secrets in repository/client bundle/responses/logs, no raw provider/card data, and the
      deployed environment fails safely on errors.
- [ ] The README contains project name, purpose, live URL, key features, npm packages, setup steps and
      environment variable names/placeholders, and does not claim optional features or security
      certification.
- [ ] Commit history meets the 20 client / 12 server meaningful-commit minimum with descriptive
      messages; repository links resolve; the Admin credentials in the submission actually log in to
      the live site; live site and both repository links are ready in the submission form
      (`SUB-001`–`SUB-007`).
- [ ] The final review confirms every mandatory requirement, restriction and acceptance item is met
      or has a documented, honest blocker that prevents submission; no forbidden feature or invented
      workflow exists; optional scope is excluded.
- [ ] No open S1/S2 defects; production smoke/P0 regression passes after the final fix; evidence and
      known limitations are recorded.

**Primary anchors:** `NFR-036`–`NFR-048`, `SUB-001`–`SUB-007`, `NFR-038`, `NFR-040`–`NFR-044`;
`AGENTS.md` §11, §15, §16; `SECURITY_GUIDELINES.md` §10, §11, §15, §20;
`TESTING_STRATEGY.md` §19, §20, §23.

---

## 5. Future Roadmap (Optional and Post-Submission)

**Nothing in this section is required for submission and nothing here may delay PH-01–PH-12.**
Assignment optional features are listed in `REQUIREMENTS.md` §16 and are marked **out of current
scope**; they are built only if explicitly chosen and documented after the mandatory scope is
complete (`AGENTS.md` §13 #15). No optional feature is claimed as delivered unless it is actually
working and documented.

### 5.1 Assignment optional features

| ID | Feature | What it would add | Prerequisites / notes | Status |
|---|---|---|---|---|
| `OPT-001` | **PDF quotation generation** | Customer downloads the booking amount summary as a PDF | Requires a PDF library decision and dependency record; data must come from the stored booking amount; ownership/auth checks; the word "quotation" remains the system-calculated amount, not negotiation (`AGENTS.md` §13 #3); no new pricing workflow | Not started — out of scope |
| `OPT-002` | **Email notifications** | Booking submission/decision/progress/payment notifications | Requires an e-mail provider decision, env vars/secrets, templates, retry/bounce handling, privacy/retention decisions and tests. The footer newsletter remains **UI-only** (`RST-011`) and must not be wired as a side effect | Not started — out of scope |
| `OPT-003` | **Wishlist** | Customers save favourite packages | Requires a schema/API/UI design and documented decision; ownership/authorization, empty states and tests; not part of the 45-endpoint contract | Not started — out of scope |
| `OPT-004` | **Manager event calendar** | Calendar view of confirmed events/schedules | Requires a calendar/chart library decision (possibly related to #12), manager-owned data scoping, time-zone rule (T3), responsive/accessibility work; the `events` list already satisfies the mandatory manager requirement | Not started — out of scope |

### 5.2 Post-submission quality improvements (not assignment features)

These are engineering-quality opportunities for after the assignment is accepted; they are not
mandatory, not promised, and do not belong in the submission claims.

| Improvement | Why it could help | Relationship to current plans |
|---|---|---|
| CI pipeline running install, lint, build, unit/API/component tests and optionally E2E on push | Catches regressions earlier than manual PH-11 runs | T1 tooling decision; CI is optional per `TESTING_STRATEGY.md` §21 |
| Automated dependency and secret scanning | Improves supply-chain hygiene; surfaces vulnerable/leaked dependencies | `SEC-20`/`SEC-34`; no audit has run yet |
| Structured monitoring, alerting and an error-tracking service | Faster incident detection for production | **SG-4**, **SG-5**; requires privacy/redaction configuration |
| Backup/restore drills and documented recovery objectives | Confirms production data can actually be restored | **SG-8**, **SG-7** |
| Performance profiling and image/font optimisation | Better Core Web Vitals on public pages | After UI is stable; no performance requirement is currently measured |
| Expanded automated accessibility coverage (e.g. axe in CI) | Complements the mandatory manual accessibility checks | `TESTING_STRATEGY.md` §14; no tool is installed yet |
| Staging/preview environment with production-like OAuth/gateway configuration | Safer release rehearsal | Optional environment in `TESTING_STRATEGY.md` §20.1 |
| Automated secret-rotation reminders/workflow | Reduces exposure window | **SG-10**; rotation ownership still open |
| Formal security review / penetration test | Independent assurance | **SG-9**; none performed and none claimed |
| Optional UI enhancements (e.g. dark mode, richer animation) | Product polish only | **`UI_UX_GUIDELINES.md` D2** says dark mode is not required and not built; avoid unrequested scope |

### 5.3 Deferred items that need a requirements decision (not optional features)

These are **not** backlog items that can simply be added; the assignment/requirements do not define
their behaviour. They stay unbuilt until the decision is recorded and the relevant documents
(`REQUIREMENTS.md`, `API_DOCUMENTATION.md`, `DATABASE_SCHEMA.md`, tests) are updated.

| Item | Why it is deferred | Rule |
|---|---|---|
| Refund workflow (#8) | `Refunded` is a payment status, but no actor, trigger or process is defined | Display/filter only; no refund endpoint/button/transition |
| Reported booking issues (#9) | No reporting model, status, UI or API is specified | No UI or endpoint |
| Admin profile page (#6) | Manager/customer profiles are specified; Admin profile is not | No route/page |
| Manager availability toggle (Q1/A6) | `isAvailable` meaning and manager control are unresolved | Display only if returned; no toggle until decided |
| Guest access to AI (A5) | Assignment frames the assistant for customers; limiter design depends on it | Signed-in customer assumption until decided |
| Optional features `OPT-001`–`OPT-004` | Out of mandatory scope | Build only if explicitly selected and documented after PH-12 |

---

## 6. Traceability, Progress Tracking and Maintenance

### 6.1 Requirement areas to phases

| Requirement area | Primary phase(s) |
|---|---|
| Roles, authentication, JWT, RBAC (`FR-001`–`FR-029`) | PH-03 |
| Public website, navbar/footer, home, packages, details, About/Contact, 404/unauthorized (`FR-030`–`FR-074`) | PH-05 |
| Search/filter/sort/pagination (`FR-075`–`FR-083`) | PH-04 (backend), PH-05 (UI) |
| Customer dashboard and booking lifecycle (`FR-084`–`FR-100`, `FR-164`–`FR-178`) | PH-04 (API), PH-06 (UI) |
| Package management with embedded menus (`FR-101`–`FR-114`) | PH-04 (API), PH-07 (manager UI) |
| Manager dashboard (`FR-115`–`FR-133`) | PH-04 (API), PH-07 (UI) |
| Admin dashboard and governance (`FR-134`–`FR-163`) | PH-04 (API), PH-08 (UI) |
| Payment (`FR-179`–`FR-199`) | PH-04 (read models), PH-09 (initiation/callback/UI) |
| AI Catering Assistant (`FR-200`–`FR-213`) | PH-10 |
| Analytics/aggregations (`FR-214`–`FR-220`) | PH-04 (pipelines), PH-06–PH-08 (charts) |
| Non-functional UI, responsive, loading/error/empty (`NFR-001`–`NFR-035`) | PH-05–PH-08, verified PH-11 |
| Security, environment, production (`NFR-036`–`NFR-044`, `RST-001`–`RST-014`) | PH-02, PH-03, PH-09, PH-10, PH-11, PH-12 |
| Repository, commits, README, submission (`NFR-045`–`NFR-048`, `SUB-001`–`SUB-007`) | PH-01, PH-12 |
| Optional scope (`OPT-001`–`OPT-004`) | §5 — not part of PH-01–PH-12 |

### 6.2 Progress tracking

- Track each phase with one status: **Planned — not started**, **In progress**, **Blocked**, or
  **Complete**. Do not mark a phase complete until every completion criterion has evidence.
- Record evidence next to the phase: commit SHAs/ranges, relevant API responses or test result IDs,
  screenshots/paths for UI states, and the live URL for PH-12.
- Keep a single decision log for **RM-1**, **RM-2** and the existing Pending Decisions. When one is
  resolved, record the answer, the date of the decision (not a delivery deadline), and every document
  updated.
- Report blockers honestly: a missing provider decision, credential, test tool or requirement answer
  is a blocker, not a reason to guess or to mark work done.

### 6.3 Change control

- If a requirement, endpoint, field, status, role or security rule changes, update the source
  documents (`REQUIREMENTS.md`, `API_DOCUMENTATION.md`, `DATABASE_SCHEMA.md`, `BUSINESS_LOGIC.md`,
  `SECURITY_GUIDELINES.md`, `TESTING_STRATEGY.md`) in the same change set and re-open the affected
  phase criteria.
- Do not move optional work into PH-01–PH-12 to "fill time" or because it looks easy; optional work
  waits until mandatory acceptance and submission are complete.
- If the implementation cannot meet a criterion, record the gap and its impact rather than weakening
  the criterion silently. The assignment PDF remains the highest authority.
- This roadmap is a plan, not a certification. It does not claim that any phase has been completed,
  that any test has run, that the system is secure, or that the deployment exists until those facts
  are true and evidenced.

---

*End of `docs/DEVELOPMENT_ROADMAP.md`. Status: planning only — no phase started, no code written,
no tests executed and no deployment performed.*

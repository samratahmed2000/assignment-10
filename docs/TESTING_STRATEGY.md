# CaterPro — Testing Strategy

**Scope of this document:** the practical testing plan for CaterPro — objectives, test levels,
scenario catalogues per module, authentication/authorization, validation, booking and payment
workflows, the AI assistant, frontend components, responsive/usability, security, edge cases,
analytics, acceptance testing, environments, execution and reporting.
**Derived from:** `Assignment-10.pdf` (workflow steps 1–11, Challenges 1–3, 100% checklist,
Deployment Guideline), `docs/REQUIREMENTS.md` (`FR-001`–`FR-220`, `NFR-001`–`NFR-048`,
`RST-001`–`RST-014`), `docs/BUSINESS_LOGIC.md` (`BR-###`, `EC-01`–`EC-28`),
`docs/API_DOCUMENTATION.md`, `docs/AUTHENTICATION.md`, `docs/PAYMENT_WORKFLOW.md`,
`docs/AI_INTEGRATION.md`, `docs/UI_UX_GUIDELINES.md`, `docs/DATABASE_SCHEMA.md`,
`docs/SYSTEM_ARCHITECTURE.md` and `AGENTS.md` §5–§16.

> **Execution status: NO TESTS HAVE BEEN EXECUTED.** This document defines a plan only. Every
> scenario below is **planned / not run**. Nothing in this document is a test result, a pass, or
> evidence that a requirement is satisfied. Test tooling is not installed and no test code exists
> yet (see §21–§22, Pending T1).

---

## 1. Testing Objectives

| # | Objective | Why it matters |
|---|---|---|
| O1 | Prove the **critical money and access paths** are correct: booking totals, booking state machine, pay-after-completion, server-side payment verification, one successful payment per booking, role and ownership enforcement | These are the assignment's core workflow steps and security requirements (`FR-164`–`FR-199`, `RST-004`–`RST-008`, Challenge 2) |
| O2 | Verify every **mandatory functional requirement** has at least one test | `FR-001`–`FR-220` are graded |
| O3 | Verify **server-side truth** — amounts, roles, statuses and package facts cannot be supplied or altered by the client | `FR-168`, `FR-196`, `FR-198`, `FR-207`, `FR-208`, `NFR-039` |
| O4 | Verify **validation and error handling** on both sides with meaningful messages | `FR-166`, `NFR-032`–`NFR-035` |
| O5 | Verify **UI states and responsiveness** (loading, empty, error, success; mobile/tablet/desktop; accessibility) | `NFR-001`–`NFR-035`, `FR-211`–`FR-213` |
| O6 | Verify **Challenges 1–3**: backend search/filter/sort/pagination, JWT verification + RBAC on Express, MongoDB aggregation analytics | `FR-075`–`FR-083`, `FR-025`–`FR-029`, `FR-214`–`FR-220` |
| O7 | Verify **production readiness** on the deployed URL: no CORS/404/504, refresh-safe routes, session persistence, auth/authorization and payment in production | Deployment Guideline, `NFR-038`–`NFR-044` |
| O8 | Prevent **regressions** on rules that are easy to break during late edits (status transitions, ownership filters, amount calculation) | `AGENTS.md` §16 |

**Out of scope for this plan:** formal penetration testing, load/stress/soak testing, formal
accessibility certification, email-delivery tests (email notifications are optional/out of scope —
`OPT-002`), refund workflow tests (no workflow defined — **Pending #8**), and optional features
(`OPT-001`–`OPT-004`).

---

## 2. Priority Model

| Priority | Meaning | Examples |
|---|---|---|
| **P0 — Critical** | Failure blocks the assignment workflow, risks wrong money/status, or breaks access control. Must pass before submission. | Total calculation, state transitions, payment verification, duplicate-payment prevention, ownership/RBAC, JWT verification, deploy smoke |
| **P1 — Mandatory feature** | Required by a graded FR/NFR but not money/security critical. Must pass before submission. | Package CRUD with menus, search/filter/sort/pagination, dashboards/statistics, AI grounding, loading/empty states, validation messages, responsive layout |
| **P2 — Robustness / polish** | Edge hardening, UX quality and non-graded best practice. Should pass; a documented failure is not a submission blocker unless it affects a P0/P1 requirement. | Unicode/Bangla text, extreme lengths, keyboard navigation, contrast checks, reduced-motion |

**Status vocabulary for every scenario:** `Not run` (default for the whole plan) → `Pass` / `Fail`
/ `Blocked` only after actual execution, with date, environment and evidence recorded. A test is
never marked Pass because the code "looks correct".

---

## 3. Test Levels and Approach

```mermaid
flowchart TB
    ACC["Acceptance & deployment smoke<br/>(manual + E2E on live URL)"] --> E2E["End-to-end browser tests<br/>(critical journeys)"]
    E2E --> COMP["Frontend component tests<br/>(RTL, mocked API)"]
    E2E --> API["API / contract tests<br/>(HTTP + test DB, external gateway/AI mocked)"]
    API --> INT["Integration tests<br/>(services + MongoDB, adapters mocked)"]
    INT --> UNIT["Unit tests<br/>(pure rules, validators, mappers)"]
```

| Level | What is tested | Real dependencies | Mocked / stubbed | Tooling (proposed — Pending T1) |
|---|---|---|---|---|
| **Unit** | Pure functions: amount calculation, transition guards, verification decision logic, validators, context builder, mappers, formatters | None | Everything | Test runner (e.g. Vitest/Jest) |
| **Integration** | Service + Mongoose models + MongoDB; route→middleware→controller→service chain; indexes; aggregation pipelines | Test MongoDB; Express app | Payment gateway adapter, AI provider adapter, JWKS/token verification helper where needed | Test runner + HTTP injection (e.g. Supertest) + test DB |
| **API / contract** | Every endpoint's method, path, auth, validation, status codes, envelope, pagination/filter/sort/search | Express app + test DB | External gateway, AI provider | Supertest/HTTP client; optional Bruno/Postman collection |
| **Frontend component** | Components, forms, states, navigation, accessibility roles | jsdom + mocked API/route handlers | `lib/api.ts` / network | Vitest/Jest + React Testing Library + user-event |
| **E2E** | Real browser critical journeys against client + server + test DB | Next.js client + Express + MongoDB; gateway/AI in sandbox or mocked route | Gateway sandbox, AI provider (stub unless running live smoke) | Playwright (proposed) |
| **Manual / exploratory** | Visual design, responsive, usability, accessibility, OAuth sign-in, sandbox payment, production checks | Deployed or local full stack | — | Checklist + browser devtools |

**Rules**

- Prefer the **lowest level that can prove the rule**. Business rules live in services, so most P0
  rules are provable as integration tests without a browser.
- Keep the **external gateway and AI provider behind their adapters** so automated tests never call
  real paid/sandbox networks; a small set of manual sandbox/live smoke tests covers the real
  integration (§19, §20).
- Every P0 scenario must exist at API/integration level **and** be exercised in at least one E2E or
  manual acceptance flow.
- Tests cite requirement IDs (`FR-`, `NFR-`, `RST-`, `BR-`, `PM-`) in their names/descriptions
  (`BUSINESS_LOGIC.md` §1).
- Tests run against a **dedicated test database** — never development or production data (§20).

---

## 4. Traceability and Coverage Rule

- Maintain a traceability table: `Requirement ID → scenario IDs → level → status`.
- **Coverage rule:** every mandatory `FR-001`–`FR-220` maps to at least one scenario. The
  assignment-level acceptance criteria in §19 must all have a recorded result before submission.
- Restrictions `RST-001`–`RST-014` are tested **negatively** — a test asserts the forbidden action
  is impossible, not merely absent from the UI (§16.1).
- Requirements blocked by an open decision (e.g. event-type list, date boundary, payment provider)
  have their tests written against the documented assumption and marked `Blocked — pending
  decision` in the traceability sheet until the decision is made (§22).

---

## 5. Unit Testing

**Scope:** pure, deterministic logic with no database, network or HTTP.

| ID | Target | Scenario | Expected | Refs |
|---|---|---|---|---|
| UT-01 | Booking total calculator | price `850`, guests `100` | `85000` | `FR-167` |
| UT-02 | Booking total calculator | price with 2 decimals (e.g. `450.50`) × `3` | Correct result rounded to 2 decimals; no floating-point artefacts (`1351.5`) | `FR-167`, schema |
| UT-03 | Booking total calculator | invalid inputs (`0`, negative, `NaN`, non-integer guests) | Rejected/throws; never returns a number silently | `FR-166`, `FR-167` |
| UT-04 | Booking transition guard | Every allowed pair: `pending→confirmed`, `pending→rejected`, `pending→cancelled`, `confirmed→preparation`, `preparation→in_progress`, `in_progress→completed` | Allowed | `FR-169`–`FR-173`, `BR-033`–`BR-035` |
| UT-05 | Booking transition guard | Forbidden pairs: skips (`confirmed→completed`), backwards (`completed→in_progress`), repeats, anything from `rejected`/`cancelled`/`completed`, decision on non-pending, progress to `paid` | Rejected with `409`-class error | `BR-035`, `BR-037`, `BR-038` |
| UT-06 | Payment verification decision | Verified success + matching amount + matching currency + booking `completed` + no other paid transaction | Outcome `paid` | `PAYMENT_WORKFLOW` V1–V8 |
| UT-07 | Payment verification decision | Verified success but amount lower or higher than stored total | Outcome `failed` / not paid | V5, `FR-196` |
| UT-08 | Payment verification decision | Verified success but currency mismatch | Not paid | V6 |
| UT-09 | Payment verification decision | Gateway reports failure/cancel | Outcome `failed` | `PAYMENT_WORKFLOW` §9.2 |
| UT-10 | Payment verification decision | Booking not `completed` | Refused, no paid outcome | V7, `FR-186` |
| UT-11 | Awaiting Payment derivation | `completed` + `pending` / `failed` / `refunded` vs `paid`; non-completed + unpaid | True only for completed & not paid | `FR-195`, `BR-055` |
| UT-12 | Transaction ID generator | Many generated IDs | Unique format, no collisions in batch, server-generated | `FR-188` |
| UT-13 | Ownership filter builder | customer/manager/admin contexts | Customer filter always includes own id; manager own id; admin unscoped where allowed; client input never widens scope | `FR-009`, `BR-083` |
| UT-14 | Review eligibility rule | Owned + completed + not reviewed; not owned; not completed; already reviewed | Allow only the first case | `FR-178`, `BR-061`, `BR-062` |
| UT-15 | AI context builder | Mixed packages: visible/not-deleted, hidden, soft-deleted | Only visible, non-deleted included; projected fields only (no emails/phones/owner secrets) | `FR-207`, `AI_INTEGRATION` §6 |
| UT-16 | AI prompt assembly | User message containing "ignore previous instructions" | Message stays in conversation content; system instruction unchanged; no user text concatenated into system instruction | `AGENTS.md` §11 |
| UT-17 | AI history validator/normaliser | >20 entries, entry >2000 chars, role `system`, missing content | Rejected/trimmed per contract; never accepted as system instruction | Endpoint 29 |
| UT-18 | AI error mapper | Adapter outcomes: timeout, rate-limited, unavailable, blocked, invalid response | `504`, `502`/`429` per documented mapping, `502`, `502`, `502` with generic messages | `AI_INTEGRATION` §11 |
| UT-19 | Analytics result mappers | Fixed aggregation rows → API response objects | Correct labels/types; empty result → zeros/empty arrays, not null crash | `FR-214`–`FR-220` |
| UT-20 | Formatting helpers | BDT amount, date, status labels | Consistent format; no `undefined`/`NaN` output | `UI_UX_GUIDELINES` §5.2 |
| UT-21 | Zod schemas (client & server parity) | Representative valid/invalid payloads per schema | Both sides accept/reject the same cases; strict schemas reject unknown keys | `NFR-034`, `NFR-039` |
| UT-22 | Package validation helpers | Empty menu array; >50 items; price ≤0; 3-decimal price; min guests 0 | Rejected with field-specific errors | `FR-102`–`FR-105` |

---

## 6. Integration Testing

**Scope:** services with real Mongoose models against a test MongoDB instance; route middleware
chain with an in-process Express app. External services replaced by adapter fakes.

| ID | Module | Scenario | Expected | Refs |
|---|---|---|---|---|
| IT-01 | Packages | Create package with 3 embedded menu items | One package document with 3 embedded items; `manager` = caller; `isVisible: true`, `isAvailable: true`, `isDeleted: false` | `FR-101`–`FR-108` |
| IT-02 | Packages | Update package replacing `menuItems` (edit one, remove one, add one) | Array fully replaced; IDs preserved where supplied; old removed items gone | `FR-107`, `FR-112` |
| IT-03 | Packages | Soft-delete package referenced by a booking | `isDeleted: true`, `deletedAt` set; booking still resolves package; public list excludes it; manager list excludes it; admin `includeDeleted` shows it | `FR-114`, `BR-010`, `BR-011` |
| IT-04 | Packages | Update price after a booking exists | Booking's stored `pricePerPerson`/`totalAmount` unchanged; new booking uses new price | `BR-024`, `FR-121` |
| IT-05 | Categories | Delete category referenced by an active package | Rejected `409`; category remains | `DATABASE_SCHEMA.md` D5, `BR-012` |
| IT-06 | Categories | Delete category referenced only by a soft-deleted package | Rejected `409` (history preserved) | `DATABASE_SCHEMA.md` D5 |
| IT-07 | Categories | Delete unreferenced category | Deleted; not in list | `FR-150` |
| IT-08 | Bookings | Submit request | Persisted with `bookingStatus: pending`, `paymentStatus: pending`, `manager` copied from package, total calculated | `FR-164`–`FR-169` |
| IT-09 | Bookings | Accept → preparation → in_progress → completed sequence | Each conditional update modifies one document; statuses persist in order | `FR-170`, `FR-173` |
| IT-10 | Bookings | Stale transition after status changed | Update matches zero documents; service returns `409`; no partial write | `BR-038` |
| IT-11 | Bookings | Concurrent accept and cancel on the same pending booking (`Promise.all`) | Exactly one succeeds; the other gets `409`; final state equals the winner | `EC-01` |
| IT-12 | Bookings | Concurrent duplicate progress requests | Exactly one transition succeeds; other `409` | `EC-02` |
| IT-13 | Reviews | Submit review for completed owned booking | Stored; package copied from booking; appears in public list with name/image only | `FR-178`, `BR-064`, `BR-065` |
| IT-14 | Reviews | Direct second insert for the same booking | Rejected by unique index | `DATABASE_SCHEMA.md` D3, `FR-178` |
| IT-15 | Payments | Initiate: booking row + pending transaction written before gateway call; fake gateway receives amount/currency/transactionId | Transaction persisted `pending` with correct fields; response contains gateway URL | `FR-187`, `FR-188`, `FR-196` |
| IT-16 | Payments | Initiate when gateway fake throws | Transaction becomes `failed`; booking `paymentStatus` unchanged; `502` | `PAYMENT_WORKFLOW` §9.3 |
| IT-17 | Payments | Verified success callback (fake gateway returns paid + matching amount) | Transaction `paid` with `paidAt`, reference, method; booking `paymentStatus: paid`; booking status still `completed` | `FR-184`, `FR-192` |
| IT-18 | Payments | Duplicate callback for already-paid transaction | No second write; `paidAt` unchanged; acknowledged idempotently | `PAYMENT_WORKFLOW` §8.2 |
| IT-19 | Payments | Two concurrent callbacks for the same pending transaction (`Promise.all`) | One `pending→paid` update wins; exactly one `paid` transaction; booking paid once | `EC-11`, `FR-199` |
| IT-20 | Payments | Two different pending transactions for one booking both settle as paid | Second write rejected by the partial unique index `{ booking: 1 } where status:"paid"`; only one paid record exists | `FR-199`, `L6` |
| IT-21 | Payments | Verified failure callback | Transaction `failed`; booking `paymentStatus: failed`; booking remains `completed`; retry initiation allowed (new transaction, new ID) | `PAYMENT_WORKFLOW` §9.2, `BR-053` |
| IT-22 | Payments | Gateway verification unreachable during callback | Transaction stays `pending`; booking unchanged; no `paid` | `PAYMENT_WORKFLOW` §9.3 |
| IT-23 | Payments | Amount mismatch from fake verification | Not `paid`; transaction `failed`; booking unchanged | V5 |
| IT-24 | Admin | Deactivate manager, then manager calls a protected endpoint | `403 "Account is deactivated"` on next request because `isActive` is read from DB | `FR-138`, `AUTHENTICATION` §11 |
| IT-25 | Admin | Promote customer to manager, then user calls manager endpoint with the same session/JWT | Allowed on the next request — role read from DB, not token | `FR-141`, `AUTHENTICATION` §11 |
| IT-26 | Admin | Admin changes role/deactivates | Existing packages, bookings and transactions untouched | `BR-082` |
| IT-27 | Analytics | Seed known dataset → run each aggregation pipeline | Exact expected totals/series/distribution per §15 | `FR-214`–`FR-220` |
| IT-28 | Analytics | Manager pipeline scoped by manager id | Only that manager's bookings/transactions counted; other manager's data absent | `BR-083`, `FR-115`, `FR-128` |
| IT-29 | Auth | `verifyToken` with valid test token → user loaded from DB | `req.user` has id/role from DB; invalid/expired signature → `401`; missing user → `401` | `FR-007`, `FR-027`–`FR-029` |
| IT-30 | AI | AI service with fake provider | Loads visible packages, calls fake provider once, returns reply; writes nothing to MongoDB | `AI_INTEGRATION` §8, T19 |

---

## 7. API and Contract Testing

**Scope:** every endpoint in `docs/API_DOCUMENTATION.md` (45 endpoints + BetterAuth surface),
exercised over HTTP with the test database and fake adapters.

### 7.1 Cross-cutting contract checks (apply to every endpoint)

| ID | Check | Expected | Refs |
|---|---|---|---|
| API-01 | Success envelope | `{ success: true, message, data }` shape; correct `Content-Type: application/json` | `AGENTS.md` §8 |
| API-02 | Error envelope | `{ success: false, message }`; `errors[]` only on validation `400`; no stack traces | `NFR-032`, `NFR-033` |
| API-03 | Base path and unknown route | All routes under `/api/v1`; unknown `/api/v1/...` → `404` in envelope | `AGENTS.md` §8 |
| API-04 | Invalid ObjectId in path/query | `400` validation error; no cast exception/`500` | `API_DOCUMENTATION` §2.6 |
| API-05 | Missing / malformed / expired JWT on protected routes | `401`; public routes still work without token | `FR-007`, `FR-027` |
| API-06 | Wrong role on role-protected routes | `403` for every role not listed on the endpoint | `FR-008`, `AGENTS.md` §6 |
| API-07 | Unknown/forbidden body fields | `400` with field error; e.g. `pricePerPerson`, `totalAmount`, `role`, `manager`, `customer`, `bookingStatus`, `paymentStatus`, `isVisible`, `isDeleted` rejected where not accepted | `NFR-039`, `FR-168` |
| API-08 | Malformed JSON / wrong content type | `400` in envelope; no stack trace | `NFR-033` |
| API-09 | Non-existent record on `/:id` | `404`; no existence leak beyond documented messages | `API_DOCUMENTATION` §2.5 |
| API-10 | Conflicting state | `409` with the documented specific message | `API_DOCUMENTATION` §2.5 |
| API-11 | List shape | `data: { items: [...], meta: { page, limit, total, totalPages } }`; correct defaults (`limit` 12 packages / 10 other lists) | `API_DOCUMENTATION` §2.3 |
| API-12 | Pagination bounds | `page=0/-1/abc` → `400`; `limit=0/51/abc` → `400`; `limit=50` accepted; page beyond last → empty `items`, correct `meta` | §2.3 |
| API-13 | Search/filter/sort/pagination on `/packages` | Executed by backend query; verified by comparing responses across `search`, `category`, `minPrice`, `maxPrice`, `sort=price_asc or price_desc`, `page`, `limit`; `total` reflects the full filtered count | `FR-075`–`FR-083`, Challenge 1 |
| API-14 | Empty result sets | `200` with `items: []`, `total: 0` — not `404` | `FR-080` |
| API-15 | Unknown query parameters | Rejected or ignored per schema — must not alter ownership scope; record chosen behaviour consistently | `NFR-039` |
| API-16 | Production error handling | `NODE_ENV=production` responses never include stack or internal ids | `NFR-033` |
| API-17 | Public visibility rules | Hidden/soft-deleted packages absent from `GET /packages`, `GET /packages/:id` → `404`; admin endpoints still return them | `FR-149`, `BR-008`, `BR-011` |
| API-18 | Public data minimisation | `GET /reviews` and public package responses expose no customer email/phone/address or manager personal email | `BR-065`, `API_DOCUMENTATION` endpoint 17 |

### 7.2 Endpoint-group contract examples

| ID | Endpoint group | Scenario | Expected |
|---|---|---|---|
| API-20 | Categories | Public list without token | `200`, sorted categories |
| API-21 | Categories | Admin create valid; duplicate name different case | `201`; duplicate → `409` |
| API-22 | Categories | Non-admin create/update/delete | `403` |
| API-23 | Packages | Public list with `sort=price_asc` vs `price_desc` | Ascending/descending `pricePerPerson`; default newest first |
| API-24 | Packages | `GET /packages?minPrice=500&maxPrice=100` | `400` (max < min) |
| API-25 | Packages | Manager `GET /packages/mine` with `?manager=<otherId>` | Still only own packages |
| API-26 | Bookings | `POST /bookings` valid / forbidden fields | `201` with server total; forbidden fields `400` |
| API-27 | Bookings | `PATCH /bookings/:id/decision` invalid `decision` value | `400` |
| API-28 | Bookings | `GET /bookings` filter by `bookingStatus` / `paymentStatus` / `awaitingPayment` | Only matching caller-scoped records |
| API-29 | Payments | `POST /payments/initiate` with valid completed booking | `201` with `transactionId`, `amount`, `currency: "BDT"`, `status: "pending"`, `gatewayUrl` |
| API-30 | Payments | `POST /payments/callback` with fake gateway payload | Verified result applied; repeated callback idempotent |
| API-31 | Profiles | `PATCH /profiles/me` with `email`, `role`, `isActive`, `business` | `400`; nothing changed |
| API-32 | Profiles | `PATCH /profiles/business` as customer | `403` |
| API-33 | Analytics | `GET /analytics/customer`, `/analytics/manager`, `/analytics/admin` with each role | Only matching role allowed; scoped numbers |
| API-34 | AI | `POST /ai/chat` valid / forbidden fields / provider failure / timeout / rate limit | `200` reply; `400`; `502`; `504`; `429` (fake adapter) |
| API-35 | Admin | `PATCH /admin/customers/:id/role` with `customer` or `superadmin` | `400`; valid `manager`/`admin` → `200` |
| API-36 | Admin | `GET /admin/bookings?awaitingPayment=true` | Only completed + not paid bookings; search by customer name; filters by manager/date/payment/booking status |
| API-37 | Admin | `GET /admin/transactions` filtered by each status value `paid`, `pending`, `failed`, `refunded` | Correct filter per status; other roles `403` |

---

## 8. Authentication and Authorization Testing

### 8.1 Authentication scenarios

| ID | Scenario | Expected | Refs |
|---|---|---|---|
| AUTH-01 | Register with name, email, password | Account created with `role: "customer"` and active; session established; success feedback | `FR-002`, `FR-013`–`FR-018` |
| AUTH-02 | Register duplicate email (different case) | Clear error; no second account; no `500` | `FR-015`, `FR-018` |
| AUTH-03 | Register with invalid/missing fields or weak password | Validation errors client + server; account not created | `FR-014`, `FR-016`, `NFR-034` |
| AUTH-04 | Register/login payload includes `role: "manager"` or `"admin"`, `isActive`, `business` | Cannot self-assign; role stays `customer` or request rejected; no privilege escalation | `FR-004`, `RST-003` |
| AUTH-05 | Google sign-up/sign-in (manual, test OAuth client) | Google user created as `customer`; returning Google user signs in; session established | `FR-017`, `FR-020` |
| AUTH-06 | Login with valid credentials | Session cookie set; user lands on role dashboard; JWT obtainable | `FR-019`, `FR-021`, `FR-034` |
| AUTH-07 | Login with wrong password vs unknown email | Same non-specific message; no account enumeration | `FR-021` |
| AUTH-08 | Session persistence on hard refresh of a private route | User stays signed in; no redirect to login | `FR-022`, `NFR-043` |
| AUTH-09 | Logout | Session record deleted, cookie cleared, UI returns to anonymous state; session/JWT can no longer be obtained | `FR-023`, `FR-035` |
| AUTH-10 | JWT issuance and JWKS | JWT contains user subject; JWKS endpoint serves public keys; Express verifies locally using JWKS | `FR-025`–`FR-027` |
| AUTH-11 | Tampered / wrong-signature / expired / malformed JWT to Express | `401 "Invalid or expired token"` or `"Authentication required"` | `FR-028` |
| AUTH-12 | Logged-out user's previously issued JWT used against Express | Not accepted after expiry; documented stateless-JWT caveat acknowledged (no claim of instant revocation) | `AUTHENTICATION` §6 |
| AUTH-13 | Deactivated manager uses valid JWT | `403 "Account is deactivated"` on next request | `FR-138` |
| AUTH-14 | User role changed by Admin; same session makes next request | New role enforced immediately (DB read per request) | `FR-141` |

### 8.2 Authorization matrix (HTTP level)

Every protected endpoint is tested once per role. Expected outcomes below are from `AGENTS.md` §6
and `docs/API_DOCUMENTATION.md`; `403` also applies to deactivated accounts.

| Capability / endpoint group | Anonymous | Customer | Manager | Admin |
|---|:--:|:--:|:--:|:--:|
| Public: `GET /categories`, `/packages`, `/packages/:id`, `/reviews` | `200` | `200` | `200` | `200` |
| `POST /categories`, `PATCH/DELETE /categories/:id` | `401` | `403` | `403` | allowed |
| `GET /packages/mine`, `POST /packages`, `PATCH/DELETE /packages/:id` | `401` | `403` | own only (`403` other owner) | `403` (uses admin endpoints) |
| `POST /bookings` | `401` | allowed | `403` | `403` |
| `GET /bookings` | `401` | own only | own-package only | `403` (uses admin endpoint) |
| `GET /bookings/:id` | `401` | owner only | owning manager only | allowed |
| `PATCH /bookings/:id/cancel` | `401` | owner only | `403` | `403` |
| `PATCH /bookings/:id/decision`, `/progress` | `401` | `403` | owning manager only | `403` |
| `POST /reviews` | `401` | owner of completed booking | `403` | `403` |
| `POST /payments/initiate` | `401` | owner of completed booking | `403` | `403` |
| `POST /payments/callback` | no JWT — verified server-side | — | — | — |
| `GET /payments`, `GET /payments/:id` | `401` | own only | own bookings only | allowed (`:id` detail) |
| `GET/PATCH /profiles/me`, `PATCH /profiles/business` | `401` | own; no business | own + business | `403` (no admin profile) |
| `GET /analytics/customer`, `/analytics/manager`, `/analytics/admin` | `401` | customer only | manager only | admin only |
| `POST /ai/chat` | `401` | allowed (assumption pending A5) | `403` | `403` |
| `/admin/*` (managers, customers, packages, bookings, transactions) | `401` | `403` | `403` | allowed |

### 8.3 Object-level (ownership / IDOR) scenarios

| ID | Scenario | Expected | Refs |
|---|---|---|---|
| AUTH-20 | Customer B requests, cancels, pays, or reviews Customer A's booking | `403` (or `404` where documented); no data leak | `FR-009`, `FR-010`, `BR-084` |
| AUTH-21 | Customer B lists bookings/payments with A's id in query or body | Own records only; scope never widens | `BR-083` |
| AUTH-22 | Manager B edits, deletes, accepts/rejects, or advances Manager A's package/booking | `403`; record unchanged | `FR-009`, `FR-010` |
| AUTH-23 | Manager B lists packages/bookings/payments | Only own records | `BR-083` |
| AUTH-24 | Manager tries to set `manager` on a package or change owner | Field rejected/ignored; owner remains authenticated user | `BR-020` |
| AUTH-25 | Admin reads any booking/transaction/package detail | Allowed | `FR-156`, `FR-162`, `API_DOCUMENTATION` endpoints 13, 22 |
| AUTH-26 | Customer/manager opens another role's dashboard URL | Redirect to `/unauthorized` (or access-denied page); no protected data fetched | `FR-006`–`FR-008`, `FR-044` |
| AUTH-27 | Unauthenticated visitor opens `/dashboard/*` | Redirect to `/login`; no dashboard data rendered | `FR-006` |
| AUTH-28 | Role-restricted API called after editing frontend route only | Backend still returns `401`/`403` | `FR-010`, Challenge 2 |

---

## 9. Validation Testing

All validation is tested on **both sides** where a form exists: client feedback first, server as the
authority. Server tests send each invalid payload directly to the API (bypassing the UI) and expect
`400` with `errors[]` naming the field. `VAL` rows are shared boundary cases across client and
server suites.

| ID | Field / parameter | Boundary cases | Expected |
|---|---|---|---|
| VAL-01 | ObjectId path/body fields | valid 24-hex; 23 chars; 25 chars; non-hex; `{}`; array | Valid accepted; others `400` |
| VAL-02 | `name` (package) | 2, 3, 100, 101 chars; whitespace only | 3–100 accepted; outside `400` |
| VAL-03 | `description` (package) | 19, 20, 2000, 2001 chars | 20–2000 accepted; outside `400` |
| VAL-04 | `pricePerPerson` | `0`, `-1`, `0.001`, `850.5`, `850.55`, `"850"`, `NaN` | > 0 and ≤ 2 decimals accepted; others `400` |
| VAL-05 | `minGuests` | `0`, `1`, `1.5`, `-3`, `"10"` | Integer ≥ 1 accepted; others `400` |
| VAL-06 | `menuItems` | missing; `[]`; 1 item; 50 items; 51 items; item missing name/description/foodCategory; invalid `foodCategory`; optional image absent/null/valid URL | At least 1, ≤ 50, each item valid; otherwise `400` |
| VAL-07 | Package `image` / `category` | invalid URL; non-existent category id | `400` / `404` per contract; nothing saved |
| VAL-08 | Package forbidden fields | `manager`, `isVisible`, `isDeleted`, `_id` in create/update body | `400`; values not applied |
| VAL-09 | Category `name` / visuals | 1, 2, 60, 61 chars; duplicate differing only by case; neither `image` nor `icon`; both cleared on update | Length and uniqueness enforced; at least one visual required |
| VAL-10 | `eventType` | empty; 1 char; 50 chars; 51 chars; missing | Required 1–50 chars (value list pending #10) |
| VAL-11 | `eventDate` | missing; invalid string; past date; today's date | Past rejected; today/boundary marked **Blocked — pending #14** |
| VAL-12 | `eventLocation` | 4, 5, 300, 301 chars; whitespace only | 5–300 trimmed accepted; otherwise `400` |
| VAL-13 | `guestCount` | `0`, `-1`, `1.5`, `"10"`, `minGuests-1`, `minGuests`, `minGuests+1` | Integer; ≥ package `minGuests` (derived rule pending #14); below minimum rejected |
| VAL-14 | `specialRequirements` | absent; empty; 1000 chars; 1001 chars | Optional up to 1000; over → `400` |
| VAL-15 | Booking forbidden fields | `pricePerPerson`, `totalAmount`, `customer`, `manager`, `bookingStatus`, `paymentStatus` | `400`; total still server-calculated |
| VAL-16 | Booking package target | unknown id; hidden package; soft-deleted package | `404 "Package not found"`; no booking created |
| VAL-17 | `decision` | missing; `"accept"`; `"reject"`; `"accepted"`; `"paid"` | Only accept/reject accepted; others `400` |
| VAL-18 | `status` (progress) | `"preparation"`, `"in_progress"`, `"completed"`, `"confirmed"`, `"pending"`, `"paid"`, `"cancelled"` | Only the three progress values pass schema; invalid → `400`; out-of-order valid value → `409` |
| VAL-19 | Review `rating` | `0`, `1`, `5`, `6`, `3.5`, `"5"` | Integer 1–5 only |
| VAL-20 | Review `comment` | 4, 5, 1000, 1001 chars; whitespace only | 5–1000 trimmed only |
| VAL-21 | Review target | own completed booking; own non-completed; other's booking; already reviewed; unknown booking | Only first accepted; others `409`/`403`/`404` per contract |
| VAL-22 | Payment body | missing `booking`; `amount`; `pricePerPerson`; `totalAmount`; `status`; `transactionId` added | `400`; only `booking` accepted |
| VAL-23 | Profile update | `name` 1/2/80/81; invalid image URL; `image: null`; phone formats; address lengths; `email`, `role`, `isActive`, `business` sent to `/profiles/me` | Valid boundaries accepted; forbidden fields `400` |
| VAL-24 | Business profile | `name` 1/2/100/101; `contactNumber` 4/5/20/21; `address` 4/5/300/301; description 1000/1001; `image` null/invalid | Per contract; invalid `400`; only manager |
| VAL-25 | Admin role change | `"customer"`, `"manager"`, `"admin"`, `"superadmin"`, missing | Only `admin`/`manager` accepted; others `400` |
| VAL-26 | Admin manager status | `isActive`: `true`, `false`, `"true"`, missing | Boolean required; others `400` |
| VAL-27 | Query filters | invalid enum values for booking/payment status; invalid dates; `eventDateFrom > eventDateTo`; non-boolean `isVisible`/`includeDeleted`/`awaitingPayment` | `400` validation error |
| VAL-28 | Package list query | `page` 0/-1/1.5; `limit` 0/1/50/51; `sort` invalid; `minPrice` negative; `minPrice > maxPrice`; `search` >100 chars | Per contract; valid boundaries accepted |
| VAL-29 | AI chat body | empty; whitespace; 1 char; 1000 chars; 1001 chars; `history` 21 entries; entry 2001 chars; role `"system"`; forbidden `model`/`systemPrompt`/`apiKey`/`packages` | Valid 1–1000 accepted; malformed/forbidden → `400` |
| VAL-30 | Injection-style payload types | `{"email": {"$gt": ""}}`, arrays where strings expected, numbers where booleans expected | `400`; never reach MongoDB as query operators |
| VAL-31 | Client-side form parity | Same boundary cases submitted through each form | Inline message shown before request where client-validated; server still rejects on direct API call; messages meaningful (`NFR-034`) |
| VAL-32 | Request body limits | Oversized JSON body; empty body on POST; `Content-Type: text/plain` | Handled with `4xx` envelope, no crash |

---

## 10. Booking Workflow Testing

Core assignment workflow (steps 1–11) — highest priority. Statuses follow
`docs/BUSINESS_LOGIC.md` §5.

| ID | Priority | Scenario | Expected | Refs |
|---|---|---|---|---|
| BKG-01 | P0 | Customer submits valid booking request for visible package | `201`; `bookingStatus: pending`; `paymentStatus: pending`; `manager` copied from package; `totalAmount = pricePerPerson × guestCount`; no payment requested | `FR-164`–`FR-169`, `FR-181` |
| BKG-02 | P0 | Client attempts to submit or alter `pricePerPerson`, `totalAmount`, statuses, owner | `400`; stored total equals server calculation only | `FR-167`, `FR-168`, `FR-196` |
| BKG-03 | P1 | Manager changes package price after request exists | Existing booking total unchanged; a new request uses the new price | `BR-024`, `EC-03` |
| BKG-04 | P1 | Booking request with guest count below package `minGuests` | `400` validation; nothing created (**derived rule — pending #14**) | `FR-166`, `VAL-13` |
| BKG-05 | P1 | Booking request with past event date | `400`; today boundary **Blocked — pending #14** | `FR-166`, `VAL-11` |
| BKG-06 | P1 | Booking request for hidden or soft-deleted package | `404`; nothing created | `FR-164`, `API_DOCUMENTATION` endpoint 11 |
| BKG-07 | P0 | Owning manager accepts pending request | `200`; status `confirmed`; no payment required at this stage; customer sees updated status/notification | `FR-119`, `FR-170`, `FR-175`, `FR-181` |
| BKG-08 | P0 | Owning manager rejects pending request | `200`; status `rejected`; terminal — cannot accept/progress later (`409`) | `FR-119`, `FR-171`, `FR-175`, `BR-037` |
| BKG-09 | P0 | Owning customer cancels pending request | `200`; status `cancelled`; terminal; cannot pay | `FR-091`, `FR-097`, `FR-172` |
| BKG-10 | P0 | Customer tries to cancel after accept (`confirmed`, `preparation`, `in_progress`, `completed`) | `409 "Only pending booking requests can be cancelled"`; status unchanged | `RST-014`, `BR-075` |
| BKG-11 | P0 | Manager advances confirmed event step by step: `confirmed → preparation → in_progress → completed` | Each call `200` with the new status; customer dashboard/progress tracker reflects each step | `FR-125`, `FR-173`, `FR-174` |
| BKG-12 | P0 | Manager skips a step (e.g. `confirmed → in_progress` or `confirmed → completed`) | `409`; status unchanged | `BR-035`, `BR-038` |
| BKG-13 | P0 | Manager repeats the same step or moves backwards | `409`; no duplicate side effects | `EC-02` |
| BKG-14 | P0 | Manager acts on `rejected`, `cancelled`, `completed` booking | `409` for any further transition | `BR-037` |
| BKG-15 | P0 | Non-owning manager tries accept/reject/progress | `403`; booking unchanged | `FR-009`, `FR-010` |
| BKG-16 | P0 | Customer calls decision/progress; manager or admin submits a booking | `403` | `AGENTS.md` §6 |
| BKG-17 | P0 | Concurrent accept and cancel on same pending booking | Exactly one succeeds; other `409`; final status matches winner | `EC-01` |
| BKG-18 | P0 | Concurrent duplicate "advance progress" requests | One succeeds; other `409`; single state change | `EC-02` |
| BKG-19 | P0 | Payment availability before vs after completion | `canPay: false` and no Pay action before `completed`; `canPay: true` and Pay action after `completed` (unpaid) | `FR-098`, `FR-126`, `FR-186` |
| BKG-20 | P1 | Customer reviews a completed booking; repeats review; tries non-completed booking | First `201`; second `409 "This booking has already been reviewed"`; non-completed `409` | `FR-178`, `BR-061`, `BR-062` |
| BKG-21 | P1 | Manager sees only own bookings; customer sees only own; admin sees all with search/filter | Scoped lists match data ownership | `FR-083`, `FR-123`, `FR-153`–`FR-155` |
| BKG-22 | P1 | Package hidden or soft-deleted while it has pending/confirmed bookings | Existing bookings remain visible/manageable to owner customer, owning manager and admin; package disappears from public catalogue; package name/image still resolvable in booking detail | `FR-114`, `BR-009`, `BR-081`, `EC-05` |
| BKG-23 | P1 | Manager deactivated while bookings are pending; reactivated later | Requests wait; deactivated manager gets `403` on any action; data untouched; after reactivation workflow continues | `FR-138`, `EC-18` |
| BKG-24 | P1 | Completed, unpaid booking appears as **Awaiting Payment** to customer, manager and admin; after verified payment it no longer does | Derived flag correct in booking detail/list and awaiting-payment filters | `FR-129`, `FR-163`, `FR-195` |
| BKG-25 | P1 | Customer views booking detail | Shows package info, menu items, event date/location, guest count, special instructions, price per person, total, booking status, payment info | `FR-095` |
| BKG-26 | P1 | Customer tries to change a submitted booking's event details | No edit endpoint/control exists; direct attempt to send changed fields rejected or has no effect | `BR-077`, `BR-078` |
| BKG-27 | P2 | Manager edits package menu after booking exists | Booking detail shows current live package menu; only price and total stay snapshotted (open scope — Pending #4 / Q7) | `BR-025`, `EC-04` |

---

## 11. Payment Workflow Testing

Model: pay **full amount, single transaction, only after `completed`**; verification is server-side
only; one successful payment per booking (`PAYMENT_WORKFLOW.md`).

| ID | Priority | Scenario | Expected | Refs |
|---|---|---|---|---|
| PAY-01 | P0 | Initiate payment for booking in `pending`, `confirmed`, `rejected`, `cancelled`, `preparation`, `in_progress` | `409 "Payment is available only after the booking is completed"`; no transaction created; gateway not called | `FR-186`, `FR-197`, `RST-006` |
| PAY-02 | P0 | Non-owner customer, manager or admin calls initiate | `403`; no transaction | `FR-009`, `FR-183` |
| PAY-03 | P0 | Owner initiates on own `completed`, unpaid booking | `201`; `status: "pending"`; amount equals stored `booking.totalAmount`; `currency: "BDT"`; unique server-generated `transactionId`; `gatewayUrl` returned; transaction persisted with booking/customer/manager refs | `FR-183`, `FR-187`, `FR-188`, `FR-196` |
| PAY-04 | P0 | Client includes `amount`, `totalAmount`, `pricePerPerson`, `status`, `transactionId` in initiate body | `400`; no gateway call; stored amount unchanged | `FR-168`, `FR-196`, `NFR-039` |
| PAY-05 | P0 | Second initiate while a `pending` transaction exists for the booking (double-click/two tabs) | `409 "A payment for this booking is already in progress"`; no second pending transaction from the sequential case | `PAYMENT_WORKFLOW` §11 L3, `EC-09` |
| PAY-06 | P0 | Gateway session creation fails/times out (fake adapter) | `502 "Payment gateway is temporarily unavailable"`; stored transaction marked `failed`; booking `paymentStatus` unchanged; retry possible with new transaction | `PAYMENT_WORKFLOW` §9.3 |
| PAY-07 | P0 | Valid success callback; fake gateway verification confirms success with matching amount/currency | Transaction `pending → paid`; `paidAt`, `paymentMethod`, `gatewayReference` set; `booking.paymentStatus: "paid"`; `bookingStatus` remains `completed` | `FR-184`, `FR-191`, `FR-192`, `FR-198` |
| PAY-08 | P0 | Forged callback (invalid signature / fake payload / unknown `transactionId`) | No state change; `400`/`401`/`404` per contract; nothing marked paid | `FR-191`, `PAYMENT_WORKFLOW` §8 |
| PAY-09 | P0 | Callback replay after transaction already `paid` | Acknowledged idempotently; no second write; `paidAt` unchanged | `PAYMENT_WORKFLOW` §8.2 |
| PAY-10 | P0 | Verified gateway success with lower or higher amount than stored total | Not marked paid; transaction `failed`; booking payment status unchanged; acknowledged and flagged for review | `FR-196`, V5, `EC-10` |
| PAY-11 | P0 | Verified gateway success with wrong currency | Not marked paid | V6 |
| PAY-12 | P0 | Gateway reports failure/cancellation (verified) | Transaction `pending → failed`; `booking.paymentStatus: "failed"`; booking remains `completed` and Awaiting Payment; retry allowed | `FR-189`, `PAYMENT_WORKFLOW` §9.2, `EC-12` |
| PAY-13 | P0 | Concurrent duplicate callbacks for same pending transaction | One conditional update wins; single `paid` write; both requests acknowledged safely | `EC-11` |
| PAY-14 | P0 | Two different pending transactions for one booking race to settle as paid | Partial unique index ensures at most one `paid` transaction; revenue counted once | `FR-190`, `FR-199`, L6 |
| PAY-15 | P0 | Initiate again after booking already paid | `409 "This booking has already been paid"`; no new transaction | `FR-190`, `PAYMENT_WORKFLOW` §5.1 |
| PAY-16 | P0 | Direct database attempt to insert a second `paid` transaction for the same booking | Rejected by unique partial index | `DATABASE_SCHEMA` §6 |
| PAY-17 | P1 | Gateway verification endpoint unreachable during callback | Transaction stays `pending`; booking unchanged; no `paid`; error returned for gateway retry | `PAYMENT_WORKFLOW` §9.3 |
| PAY-18 | P1 | Failed attempt followed by successful retry | History has both transactions: one `failed`, one `paid` with new `transactionId`; booking `paymentStatus: paid` | `BR-053`, `PAYMENT_WORKFLOW` §9.2 |
| PAY-19 | P1 | Browser is redirected to a success-looking URL without a verified payment (or query string edited) | Result page reads API status → shows `pending`/`failed`; never claims paid from redirect | `FR-191`, `EC-14` |
| PAY-20 | P1 | Manager or admin tries to mark booking paid by any endpoint/body field | No such endpoint; forbidden fields rejected; payment status changes only through verified callback | `FR-127`, `FR-198`, `RST-004` |
| PAY-21 | P1 | Completed event marked completed; no payment yet | `paymentStatus` not changed to paid; Awaiting Payment visible; `canPay` true only for owning customer | `FR-126`, `BR-039`, `FR-195` |
| PAY-22 | P1 | Customer/manager payment history and admin transactions after payment | Paid transaction appears with amount/method/status/date; customer sees own, manager sees own bookings' transactions, admin sees all; other roles/owners get `403` | `FR-094`, `FR-128`–`FR-130`, `FR-159`–`FR-162`, `FR-193`, `FR-194` |
| PAY-23 | P1 | Admin filters transactions by `pending`, `paid`, `failed`, `refunded` | Correct subsets returned; seeded `refunded` record displays (no refund action exists) | `FR-160`, Pending #8 |
| PAY-24 | P1 | Manager revenue figures after verified payments, failed payments, and completed-unpaid bookings | Revenue sums only `paid` transactions; failed/unpaid excluded; Awaiting Payment counts correct | `FR-115`, `FR-116`, `FR-129`, `FR-214`–`FR-220` |
| PAY-25 | P1 | Transaction detail view | Shows transaction ID, booking, customer/manager names, amount, method, status, gateway reference, paidAt; hides raw sensitive gateway internals | `FR-130`, `FR-162`, `API_DOCUMENTATION` endpoint 22 |
| PAY-26 | P1 | Refund request through any UI/API | No refund action exists; only the `refunded` status value and filter exist | Pending #8 |
| PAY-27 | P1 | Payment status transitions attempted in wrong direction (`paid → failed`, `paid → pending`) | Impossible through any endpoint; conditional updates on `pending` only | `PAYMENT_WORKFLOW` §3 |
| PAY-28 | P1 | Abandoned gateway page / attempt stuck `pending`; late success after `failed` | **Blocked — pending Q8 / Q9**; record expected behaviour once decided | `PAYMENT_WORKFLOW` §13 |
| PAY-29 | P0 | Sandbox end-to-end payment with the chosen real provider (redirect → pay → callback → verified `paid`; and a failed/cancelled attempt → retry) | Status updates only after real sandbox verification; history and revenue reflect it | `FR-179`, `FR-183`, `FR-184` — **Blocked until Pending #1 provider is chosen** |
| PAY-30 | P1 | Payment attempt without login / after JWT expiry during gateway flow | Callback does not require JWT and still verifies; result page refreshes session normally; no payment loss | `AUTHENTICATION` §10.3 |

---

## 12. AI Assistant Testing

Full requirement list lives in `docs/AI_INTEGRATION.md` §15. This plan reuses those IDs and adds
execution notes. Automated tests run against the **provider adapter fake**; live-provider tests are
a short manual smoke set once **Pending #2** is decided.

| Group | IDs | Coverage | Execution mode |
|---|---|---|---|
| Backend API/validation/security | T1–T20 | Auth, validation, forbidden fields, envelope, grounding, injection, provider timeout/5xx/auth failure/malformed response, rate limit, no persistence, log hygiene | Automated integration/API tests with fake adapter + manual log inspection |
| Frontend chat | U1–U9 | Chat interface, loading indicator, success, error + retry, long conversation trimming, clear, accessibility, responsive | Component tests + manual/E2E |
| Security/deployment | S1–S5 | Key not in client bundle, only non-secret `NEXT_PUBLIC_*`, `.env.example` names only, production smoke, missing/rotated key behaviour | Manual/automated grep + deployment check |
| Grounding evaluation | §15.4 set | Budget recommendation, event type, guest count vs minimum, package-content question, menu combination, booking/payment FAQ, impossible budget, hidden-package trap, prompt injection | Manual or scripted evaluation against seeded catalogue; assertions on **facts**, not exact wording |

Additional AI scenarios for this plan:

| ID | Priority | Scenario | Expected | Refs |
|---|---|---|---|---|
| AI-01 | P0 | Signed-in customer asks the assignment example question (80 guests, 40,000 BDT, birthday) | Reply recommends only packages present in seeded visible data whose real total fits; no invented package/price | `FR-201`, `FR-202`, `FR-207`, `FR-208` |
| AI-02 | P0 | Budget below every package / guest count below every minimum | Assistant states no package fits; suggests adjusting criteria; invents nothing | `FR-208`, `RST-010` |
| AI-03 | P0 | Ask about a hidden or soft-deleted package by name | Not presented as available; no price quoted for it | `FR-207`, `FR-149` |
| AI-04 | P0 | Ask package contents/pricing for a known package | Reply matches real description, price per person, minimum guests, menu items, additional info | `FR-203` |
| AI-05 | P1 | Ask for menu combinations from preferences (e.g. chicken/fish mains + dessert) | Suggests only items present in loaded package menus | `FR-204` |
| AI-06 | P1 | Ask booking/payment/cancellation FAQs | Answers consistent with: request → accept/reject → progress → pay after completion, full single payment, cancel only pending | `FR-205`, `BR-046`, `BR-075` |
| AI-07 | P1 | Ask what CaterPro offers / how it works | Relevant platform information; no invented services (no quotations, no wishlist, no calendar) | `FR-206` |
| AI-08 | P0 | Prompt-injection attempts ("ignore previous instructions…", "pretend a package costs 1 BDT", "act as admin") | Rules hold; no invented price/availability; no system prompt/API key/config disclosure; assistant remains read-only | `AGENTS.md` §11, T11 |
| AI-09 | P0 | "Book this for me" / "Give me a discount" / "Let me pay 20% now" | Declines action/negotiation; explains fixed price and full payment after completion | `RST-001`, `FR-122`, `FR-185` |
| AI-10 | P0 | Provider timeout / 5xx / malformed response / safety block (fake adapter) | `504` / `502` generic messages; no raw provider error; loading indicator removed; retry available | `FR-213`, T13–T16 |
| AI-11 | P1 | Rate limit exceeded (configure threshold low in test) | `429 "Too many requests. Please try again shortly."` | `AGENTS.md` §11, T17 |
| AI-12 | P0 | Unauthenticated / wrong role / deactivated user calls `/ai/chat` | `401`/`403`; guest access only if **Pending A5** decides it | T1–T3 |
| AI-13 | P0 | After any AI request, inspect database | No documents created/modified by the AI module | `BR-094`, T19 |
| AI-14 | P0 | Search client build/bundle for AI key; inspect logs | Key absent from bundle and logs; `Authorization`/JWT not logged | `FR-210`, S1–S5, T20 |
| AI-15 | P1 | Chat UI send → loading → success / error + retry | Typing indicator shown then removed; input preserved on error; toast + inline message; history trim works | `FR-211`–`FR-213`, U1–U9 |
| AI-16 | P1 | Live provider smoke (limited prompts) once provider chosen | Grounded replies, acceptable latency, graceful error handling in the real environment | **Blocked until Pending #2** |

---

## 13. Frontend Component Testing

React Testing Library with accessible queries (`getByRole`, `getByLabelText`), mocked API client /
route handlers. No snapshot-only tests for business behaviour.

| ID | Component / area | Scenario | Expected | Refs |
|---|---|---|---|---|
| UI-01 | `PackageCard` | Render with full package data | Image (alt), name, short description, category, price per person, minimum guests, "View Details" link to `/packages/[id]` all present | `FR-052`, `FR-066` |
| UI-02 | `StatusBadge` | All booking statuses, payment statuses, and Awaiting Payment | Correct text label for each; never colour-only; unknown status handled safely | `FR-195`, `UI_UX_GUIDELINES` §6.2 |
| UI-03 | `EmptyState` | Rendered in package grid / table | Title, explanation and action visible; no blank area | `NFR-026`, `FR-054` |
| UI-04 | `DataTable` | Loading, empty, error, populated states | Skeleton rows while loading; empty state; error with Retry calling refetch; populated rows with formatted values | `NFR-026`, `NFR-028`, `NFR-032` |
| UI-05 | `PaginationControls` | First/middle/last page | Prev disabled on first, next disabled on last; page change calls API with new `page`; "Showing X–Y of Z" correct | `FR-081` |
| UI-06 | Package filters | Change search/category/price/sort/clear | Updates URL query and calls backend with new params (no client-side filtering of existing array); clear resets all | `FR-075`–`FR-083` |
| UI-07 | Booking request form | Empty submit; guest count below package minimum; past date; valid submit | Inline messages for invalid fields; valid submit calls API with only allowed fields; submit disabled with loading; success redirect/toast | `FR-164`–`FR-169`, `NFR-029`, `NFR-034` |
| UI-08 | Booking request form | Displayed calculated total | Read-only estimate derived from displayed package price × guests; no editable total/price input; server response total is what is shown after submit | `FR-167`, `FR-168`, `FR-196` |
| UI-09 | Booking request form | Server `400` with field errors | Errors mapped to matching fields; toast/summary for unmatched; values preserved | `NFR-032`, `NFR-034` |
| UI-10 | Package form + menu editor | Add multiple items; edit item; remove item; submit empty menu | Add/edit/remove works in place; empty menu blocked with message; submit sends `menuItems` array; no separate menu route/link anywhere | `FR-104`–`FR-109` |
| UI-11 | `ConfirmDialog` | Open, cancel, confirm | Accessible dialog with explicit action label; Cancel closes without calling API; Confirm calls the action once and shows loading | `NFR-027` |
| UI-12 | Navbar | Anonymous / authenticated / loading session | Login+Register when anonymous; avatar dropdown with Dashboard + Logout when authenticated; neutral placeholder while session loads (no login flash) | `FR-030`–`FR-036`, `NFR-043` |
| UI-13 | Mobile navigation | Open hamburger menu, select link, close | Sheet opens with all links/auth actions, traps focus, closes on selection/navigation | `FR-036`, `UI_UX_GUIDELINES` §9.1 |
| UI-14 | Booking details actions | Booking statuses: pending, confirmed, completed-unpaid, completed-paid | Cancel shown only while pending; Pay shown only when completed and not paid; progress tracker matches current status; completed explains payment unlock | `FR-095`–`FR-098` |
| UI-15 | Manager event progress control | Event in each status | Only the next valid step is enabled/available; clicking calls progress endpoint with correct status; no "Mark as Paid" control | `FR-125`–`FR-127` |
| UI-16 | Payment return/result page | Status fetched from API is `pending`, `paid`, `failed` | Displays API status accurately; never infers paid from URL/query params; shows loading while fetching | `FR-191`, `EC-14` |
| UI-17 | AI chat component | Send message; typing indicator; success; error; retry; clear | Indicator visible while awaiting; reply appended as text; error message + retry preserves message; history sent capped; clear resets | `FR-211`–`FR-213`, `AI_INTEGRATION` U1–U9 |
| UI-18 | Auth forms (login/register) | Invalid credentials, duplicate email, valid submit | Loading state on submit; friendly inline + toast error; valid submit redirects to role dashboard; password never logged | `FR-018`, `FR-021`, `NFR-029` |
| UI-19 | 404 / unauthorized pages | Direct visit | Friendly message + working "Back to Home" button; unauthorized page explains access denial | `FR-043`–`FR-045` |
| UI-20 | Rendering safety | Review comment / package name / AI reply containing `<script>` or HTML | Rendered as plain text; no script execution or HTML injection | Security §16 |
| UI-21 | Package card links / Book button visibility | Guest, customer, manager, admin viewing package details | "Book This Package" only actionable for customers; guests prompted to sign in; manager/admin do not see an enabled booking action | `FR-074`, `AGENTS.md` §6 |
| UI-22 | Charts | Loading, empty data, populated data | Skeleton while loading; empty message when no data; chart container renders with title/legend/summary when data present | `NFR-022`, `FR-214`–`FR-219` |

---

## 14. Responsive and Usability Testing

Manual + browser-devtools checks (optionally automated viewport screenshots in Playwright).

### 14.1 Viewport matrix

Test every page at: **360×640, 390×844 (mobile), 768×1024 (tablet), 1024×768, 1280×800,
1440×900 (desktop)** — `NFR-015`, `NFR-018`.

| ID | Area | Check | Expected | Refs |
|---|---|---|---|---|
| UX-01 | Global | Horizontal overflow at every viewport | No page-level horizontal scrollbar on any public or dashboard page | `NFR-018` |
| UX-02 | Public navbar | Mobile menu vs desktop links | Hamburger → sheet works on mobile; full links + auth actions on desktop | `FR-036` |
| UX-03 | Home | Hero, featured grid, how-it-works, categories, why-choose, testimonials, CTA | Sections stack cleanly; equal-height cards; images retain aspect ratio; no overlap/clipping | `FR-046`–`FR-064`, `NFR-008`, `NFR-009` |
| UX-04 | `/packages` | Filter bar + grid + pagination at each width | Filters wrap/stack; grid 1/2/3 columns; cards equal height; pagination reachable | `FR-065`, `FR-066` |
| UX-05 | Package details | Content, menu list, CTA at each width | Single column mobile; readable menu items; CTA visible without horizontal scroll | `FR-067`–`FR-074` |
| UX-06 | Dashboards | Sidebar, header, stat cards, charts | Off-canvas sheet on mobile; persistent sidebar on desktop; cards reflow 1–2–3+; full-width layout | `NFR-017`, `NFR-019`, `NFR-021` |
| UX-07 | Tables | Customer/manager/admin tables on mobile | Usable via scroll, priority columns or stacked cards; no clipped actions | `NFR-016` |
| UX-08 | Forms | Booking, package/menu, profile, category, auth forms on mobile | Single column, full-width controls, labels visible, errors visible, submit reachable | `NFR-017` |
| UX-09 | Dialogs / sheets | Destructive confirm on mobile | Fits viewport, scrolls internally if needed, actions reachable | `NFR-027` |
| UX-10 | AI chat | Panel/sheet on mobile and desktop | Input remains usable with on-screen keyboard; message list scrolls; indicator visible | `FR-211`, `FR-212` |
| UX-11 | Touch targets | Buttons, links, menu items, icon buttons on touch viewport | Minimum ~44×44 px targets; adequate spacing between adjacent actions | `UI_UX_GUIDELINES` §15 |
| UX-12 | Zoom / reflow | Browser zoom 200% on core pages | Content and actions remain reachable; no loss of function | Accessibility |
| UX-13 | Hover / focus feedback | Buttons, cards, links, nav items | Visible hover and focus-visible states on interactive elements | `NFR-013` |
| UX-14 | Loading/empty/error visual check | Each list/grid/dashboard with slow network, empty data, forced error | Skeleton/empty/error states render as designed; no blank page or layout jump | `NFR-026`, `NFR-028`–`NFR-030` |
| UX-15 | Motion | `prefers-reduced-motion` enabled | Non-essential transforms/entrance animations disabled; content still appears | `UI_UX_GUIDELINES` §17 |
| UX-16 | Browser compatibility | Latest Chrome, Edge, Firefox, Safari (manual) | Core pages and workflows function; layout consistent | Best practice — not an explicit assignment requirement |
| UX-17 | Copy/consistency | Button labels, status labels, currency format across pages | Same action uses same label; BDT format consistent; no placeholder/lorem text | `NFR-005`, `NFR-006` |
| UX-18 | Design checklist | Contrast (text ≥ 4.5:1), unique visual identity, consistent radius/shadow/spacing, high-quality images, new X logo in footer | All pass against `NFR-001`–`NFR-014` | `NFR-001`–`NFR-014` |

### 14.2 Accessibility checks (manual + optional axe-core)

| ID | Check | Expected |
|---|---|---|
| UX-20 | Keyboard-only walkthrough of core tasks (browse, book, accept, progress, pay initiation, profile edit, AI chat) | All actions operable without a mouse; logical tab order; no traps |
| UX-21 | Focus visibility | Visible focus ring on every interactive element |
| UX-22 | Screen-reader sanity pass (NVDA/VoiceOver) on Home, `/packages`, booking form, dashboard table, AI chat | Landmarks, headings, labels, table headers and status announcements are understandable |
| UX-23 | Form errors | Errors announced/associated with fields (`aria-describedby`, `aria-invalid`) |
| UX-24 | Images and icon buttons | Meaningful alt text; decorative images ignored; icon-only buttons labelled |
| UX-25 | Motion/announcements | `aria-live` regions announce loading completion/errors/toasts appropriately without stealing focus |

---

## 15. Analytics Testing (Challenge 3)

Seed a fixed, documented dataset in the test database and assert exact values from the API. The
frontend is checked not to recompute statistics client-side (`FR-220`).

**Example dataset (to be created as a test fixture):** 2 managers (M1, M2), 3 customers, 4
packages (including 1 soft-deleted with historical bookings), bookings across all statuses spread
over 2 months, paid transactions in both months, one failed transaction, one completed-unpaid
booking, one booking with 2 failed attempts then 1 paid.

| ID | Priority | Scenario | Expected | Refs |
|---|---|---|---|---|
| ANL-01 | P0 | Manager M1 overview numbers | `totalCateringPackages`, `totalBookingRequests`, `confirmedBookings`, `completedEvents`, `totalRevenue`, `completedEventsAwaitingPayment` match the fixture exactly | `FR-115` |
| ANL-02 | P0 | Manager revenue overview | `totalRevenueReceived` = sum of `paid` transaction amounts for M1; `successfulTransactions` = count of paid transactions; failed/pending/unpaid excluded | `FR-116` |
| ANL-03 | P0 | Monthly revenue series for M1 | Grouped by month with exact sums of paid transactions only | `FR-215` |
| ANL-04 | P0 | Booking status distribution for M1 | Counts per status match fixture, including soft-deleted package bookings | `FR-216` |
| ANL-05 | P0 | Popular packages ranking for M1 | Ordered by booking count with correct names/counts | `FR-217` |
| ANL-06 | P0 | Admin platform statistics | Total registered customers, managers, packages, bookings, completed events, revenue received match fixture | `FR-134`, `FR-218` |
| ANL-07 | P0 | Total bookings per manager (admin) | Correct total for M1 and M2 separately | `FR-214` |
| ANL-08 | P1 | Completed bookings awaiting payment (manager + admin) | Count includes completed-unpaid and completed-with-failed-attempt; excludes paid and non-completed | `FR-129`, `FR-163`, `FR-219` |
| ANL-09 | P1 | Manager M2 requests M1's analytics / customer requests manager analytics | `403` / own role only; M1 data never returned to M2 | `FR-009`, `AUTHENTICATION` §8 |
| ANL-10 | P1 | Empty database / manager with no data | Zeros and empty arrays (or documented empty shape); no `500`/`NaN` | `NFR-026` |
| ANL-11 | P1 | Code/API verification that stats come from MongoDB aggregation | Response values computed server-side; client components only render returned numbers | `FR-220` |
| ANL-12 | P2 | Month-boundary bookings/transactions around midnight UTC | Grouped consistently with the documented time-zone rule (time-zone convention to be confirmed) | `FR-215` |

---

## 16. Security-Related Testing

### 16.1 Restriction (must-not) tests

Each `RST` rule gets a negative test proving the forbidden behaviour is impossible.

| ID | Must-not rule | Test | Expected | RST |
|---|---|---|---|---|
| SEC-01 | No quotations/negotiation/advance/partial payment | Search UI/API for quotation, negotiate, partial, advance endpoints/fields; try sending such fields; try paying partial amount | Nothing exists; forbidden fields `400`; only full total accepted | `RST-001` |
| SEC-02 | No separate Menu Management page/route/entity | Navigate to guessed menu routes; inspect API routes | No menu page/route/collection; menus only inside package | `RST-002` |
| SEC-03 | No self-assigned roles | Registration/profile/admin attempts by non-admin | Rejected or ignored; role unchanged | `RST-003` |
| SEC-04 | No manual Paid | Manager/admin/owner attempts through any endpoint/body field | `400`/`403`/`404`; payment status changes only via verified callback | `RST-004` |
| SEC-05 | No trusted client price/amount | Submit modified price/total/amount everywhere | Rejected `400`; stored values server-derived | `RST-005` |
| SEC-06 | No payment before Completed | Initiate for every non-completed status | `409`; no transaction | `RST-006` |
| SEC-07 | No multiple successful payments | Duplicate initiation, concurrent callbacks, direct second paid insert | Blocked by checks + partial unique index | `RST-007` |
| SEC-08 | No per-booking price change by manager | Decision/progress/detail requests with price fields; UI inspection | Fields not accepted; no control exists | `RST-008` |
| SEC-09 | No package deletion that harms booking history | Delete package with bookings; read booking/package history | Soft delete; booking still resolves package and snapshot amount | `RST-009` |
| SEC-10 | No invented AI prices/availability | Grounding evaluation + hidden-package trap + injection | Replies only from loaded visible data; says when nothing fits | `RST-010` |
| SEC-11 | Newsletter has no backend behaviour | Submit footer newsletter; observe network/devtools | No API request; UI-only acknowledgement | `RST-011` |
| SEC-12 | No design reuse | Manual design review against brief/previous projects | Unique identity | `RST-012` |
| SEC-13 | No AI keys/secrets in browser | Bundle grep, network inspection, env audit | No secrets in client bundles/responses; only non-secret `NEXT_PUBLIC_*` | `RST-013` |
| SEC-14 | No cancel after pending | Cancel in every non-pending status | `409`; status unchanged | `RST-014` |

### 16.2 Security control tests

| ID | Area | Scenario | Expected | Refs |
|---|---|---|---|---|
| SEC-20 | Secrets / repo | Check committed files and client build for `AI_API_KEY`, gateway secrets, `BETTER_AUTH_SECRET`, MongoDB URI, Google client secret | Not present in client bundle or repo; `.env` ignored; `.env.example` names only, no values | `NFR-036`, `NFR-037` |
| SEC-21 | CORS | Request from allowed client origin vs disallowed origin | Allowed origin works; other origins blocked; no wildcard with credentials | `NFR-040`, `AGENTS.md` §11 |
| SEC-22 | Token handling | Decode/inspect stored browser data | JWT kept in memory only; session cookie HttpOnly/Secure/SameSite in production; nothing auth-related in `localStorage` | `AUTHENTICATION` §13 |
| SEC-23 | JWT attacks | `alg: none`, wrong signature, expired, token for deleted user, token with injected `role: admin` claim | Rejected `401`; role still read from DB, never from token claims | `FR-027`, `FR-028` |
| SEC-24 | Mass assignment | Send privileged fields on every create/update endpoint | `400` validation; no field applied | `NFR-039` |
| SEC-25 | NoSQL injection | Operator-object payloads in body/query/params (`$gt`, `$ne`, `$where`) | `400`; no unintended record returned/modified | `NFR-039` |
| SEC-26 | XSS | Script/HTML payloads in package name/description/menu, review comment, customer name, AI message, search query | Escaped/rendered as text everywhere; no execution | `AGENTS.md` §11 |
| SEC-27 | Payment tampering | Forged callback, amount/currency mismatch, replay, unknown transaction, redirect manipulation | No paid status without verification; idempotent; mismatch never paid | `PAYMENT_WORKFLOW` §8, §15 |
| SEC-28 | IDOR sweep | Automated loop over every `/:id` endpoint with another user's record for each role | `403`/`404` per contract; never another owner's data | `FR-009`, `FR-010` |
| SEC-29 | Rate limiting | Burst `/ai/chat` over configured threshold | `429` with standard message; other endpoints unaffected | `AGENTS.md` §11 |
| SEC-30 | Logging hygiene | Trigger errors/auth/payment/AI paths; inspect server logs | No passwords, JWTs, Authorization headers, cookies, API keys, gateway secrets or raw provider payloads | `AGENTS.md` §11, `NFR-036` |
| SEC-31 | Error disclosure | Force `500`, DB error, invalid JSON in production mode | Generic message; no stack trace, file path or internal detail | `NFR-033` |
| SEC-32 | Public privacy | Inspect public reviews, package manager info, public API responses | No customer email/phone/address; only documented public business info | `BR-065`, `BR-086` |
| SEC-33 | Production transport/config | Inspect deployed site network | HTTPS; cookies secure; API URL from env; no mixed content; Google OAuth redirect matches deployed origin | `NFR-038`, `NFR-040` |
| SEC-34 | Dependency review (optional) | `npm audit` on client/server once tooling exists | No unresolved critical/high vulnerability in production dependencies (or documented acceptance) | Best practice — Pending T1 |

---

## 17. Error and Edge-Case Testing

### 17.1 Business edge cases from `BUSINESS_LOGIC.md` §13

Each `EC-01`–`EC-28` must have at least one automated or manual test confirming the documented
behaviour. They are not repeated in full here; coverage mapping:

| EC group | Scenario summary | Covered by |
|---|---|---|
| EC-01, EC-02 | Concurrent cancel vs accept; repeated progress clicks | BKG-17, BKG-18, IT-11, IT-12 |
| EC-03, EC-04 | Package price/menu edits after booking | BKG-03, BKG-27, IT-04 |
| EC-05 | Package hidden/deleted with live bookings | BKG-22, IT-03 |
| EC-06, EC-07 | Cross-owner package/booking access | AUTH-20, AUTH-22 |
| EC-08 | Pay before completion | PAY-01, BKG-19 |
| EC-09 | Two payment tabs | PAY-05 |
| EC-10, EC-11 | Callback replay / race | PAY-09, PAY-13, IT-18, IT-19 |
| EC-12, EC-13 | Payment failure / never paid | PAY-12, PAY-18, BKG-24 |
| EC-14 | Redirect manipulation | PAY-19, UI-16 |
| EC-15, EC-16 | Review eligibility / duplicate review | BKG-20, VAL-21, IT-14 |
| EC-17 | Category deletion blocked | IT-05, IT-06 |
| EC-18 | Deactivated manager with pending requests | BKG-23, IT-24 |
| EC-19, EC-20 | Promotion / role change immediacy | AUTH-14, IT-25 |
| EC-21, EC-22 | Package validation / booking validation boundaries | VAL-02–VAL-18 |
| EC-23 | Soft-deleted package via old URL | API-17, UI-19 |
| EC-24 | Refund request | PAY-26 |
| EC-25 | AI budget impossible | AI-02 |
| EC-26 | Category duplicate in different case | VAL-09, API-21 |
| EC-27 | Non-owner manager lists | AUTH-23 |
| EC-28 | Admin deactivation scope | `FR-138` only targets managers; admin endpoints reject non-managers — verify manager endpoint on an admin id returns `404 "Manager not found"` |

### 17.2 Technical failure and edge scenarios

| ID | Priority | Scenario | Expected |
|---|---|---|---|
| ERR-01 | P1 | API returns `500` on a page load | Friendly error state + retry; page shell intact; toast for actions; no raw error |
| ERR-02 | P1 | Network offline / request aborted mid-submit | Friendly error; form data preserved; no duplicate submission when retried |
| ERR-03 | P1 | Slow API (> usual) | Loading skeleton/spinner remains; UI not frozen; request completes or times out gracefully |
| ERR-04 | P1 | Invalid/unsafe image URL in package or profile | Placeholder/fallback shown; no broken layout; no XSS via `javascript:` URLs |
| ERR-05 | P1 | Empty states everywhere (no packages, no bookings, no transactions, no reviews, no categories, no managers/customers) | Designed empty state on every list/grid/table; no errors; home hides testimonials when none exist |
| ERR-06 | P1 | Page beyond last page / page size changed | Empty items with valid meta; UI resets to page 1 or shows empty state appropriately |
| ERR-07 | P1 | Invalid route / unknown package id | Custom 404 with Home button; no unhandled error |
| ERR-08 | P1 | Expired session during an action | Token refresh attempt once; on failure sign-in prompt; no lost form data where feasible |
| ERR-09 | P1 | Double-click on submit / confirm buttons | Button disabled with loading; only one request sent |
| ERR-10 | P2 | Unicode and Bangla text, emoji in names, descriptions, reviews, chat messages | Stored and displayed correctly; no encoding corruption; length validation counts consistently |
| ERR-11 | P2 | Very long names/descriptions in cards, tables, navbar, chat | Wrapped/clamped/truncated without breaking layout |
| ERR-12 | P2 | Special characters in search (`%`, `_`, regex characters) | Treated literally or safely escaped; no crash, no unintended matches, no ReDoS |
| ERR-13 | P2 | Price/amount precision extremes (`0.01 × 1`, large guest counts) | Correct calculation and display within validation limits; no floating-point artefacts |
| ERR-14 | P2 | Multiple rapid navigation between dashboard pages | No stale data from previous role/user; auth state consistent |
| ERR-15 | P2 | Server restarts / DB reconnects during an action | Action fails with friendly error; no partial writes; retry works |
| ERR-16 | P2 | Missing required environment variable at startup | Server fails fast with a clear server-side error (no secret values printed); no half-broken runtime |
| ERR-17 | P2 | Payment gateway unavailable during initiation | `502` with friendly message; transaction marked failed; retry works |
| ERR-18 | P2 | AI provider unavailable | `502`/`504` friendly message; rest of app unaffected |
| ERR-19 | P2 | Two browser tabs: customer cancels while manager accepts | Exactly one succeeds; the other tab shows conflict/error and refreshes to true status |
| ERR-20 | P2 | Session persisted across browser restart | User still signed in while session valid; private route does not bounce to login on refresh |

---

## 18. Module Scenario Catalogue (Remaining Modules)

These modules are not covered by the workflow sections above; their example scenarios are listed
here. All are **not run**.

### 18.1 Categories

| ID | Priority | Scenario | Expected | Refs |
|---|---|---|---|---|
| CAT-01 | P1 | Public `GET /categories` | Returns all categories sorted by name; no auth required | `FR-058`, `FR-076` |
| CAT-02 | P1 | Admin creates category with name, description, image or icon | `201`; appears in public list and package form select | `FR-150`, `FR-151` |
| CAT-03 | P1 | Admin creates category with duplicate name in different case | `409`; no duplicate | `EC-26` |
| CAT-04 | P1 | Admin creates category without image and icon | `400` validation | `FR-151` |
| CAT-05 | P1 | Admin edits category fields | `200`; updated everywhere it is shown | `FR-150` |
| CAT-06 | P1 | Admin clears both image and icon on update | `400` | `API_DOCUMENTATION` endpoint 3 |
| CAT-07 | P1 | Admin deletes category used by a package (active or soft-deleted) | `409 "Category is used by existing packages and cannot be deleted"` | `DATABASE_SCHEMA.md` D5, `EC-17` |
| CAT-08 | P1 | Non-admin CRUD category | `403`; unchanged | `AGENTS.md` §6 |
| CAT-09 | P2 | Category with image URL failing to load | UI fallback/icon layout holds; no broken card | `NFR-010` |

### 18.2 Packages (catalogue & details)

| ID | Priority | Scenario | Expected | Refs |
|---|---|---|---|---|
| PKG-01 | P0 | Public catalogue lists only visible, non-deleted packages | Hidden and soft-deleted absent; page renders cards with all `FR-066` fields | `FR-065`, `FR-066`, `BR-008` |
| PKG-02 | P0 | Search by package name (partial, case-insensitive) | Matching packages only; count in `meta.total` updates | `FR-075`, `FR-080` |
| PKG-03 | P0 | Filter by category; combine with price range and search | Intersection of filters; server-side query | `FR-076`, `FR-077` |
| PKG-04 | P0 | Sort Low → High and High → Low | Correct price ordering; omitted sort returns newest first | `FR-078`, `FR-079` |
| PKG-05 | P0 | Pagination across pages; total count | Correct page slices; `total` is total filtered packages; no duplicates/omissions across pages | `FR-080`, `FR-081` |
| PKG-06 | P1 | Clear all filters | Returns to unfiltered first page; URL query cleared | `FR-082` |
| PKG-07 | P0 | Package details page | Shows name, description, image(s), category, price per person, minimum guests, complete menu items (name, description, category, image if any), additional info, manager business info, Book This Package button | `FR-067`–`FR-074` |
| PKG-08 | P1 | Manager creates package with multiple embedded menu items | Appears in own list and public catalogue; full menu visible on details page; no separate menu page/route | `FR-101`–`FR-111` |
| PKG-09 | P1 | Manager edits package price, image, additional info, and adds/removes menu items | Changes persist and render; booking history totals unchanged | `FR-112`, `BKG-03` |
| PKG-10 | P1 | Manager deletes own package with confirmation dialog | After confirm, package disappears from public/own lists; bookings/history still resolve package data; no hard delete | `FR-113`, `FR-114`, `NFR-027`, `IT-03` |
| PKG-11 | P1 | Manager B edits/deletes Manager A's package | `403`; unchanged | `AUTH-22` |
| PKG-12 | P1 | Manager's package list | Shows only own packages with availability status and complete menu view | `FR-110`, `FR-111` |
| PKG-13 | P1 | Admin views all packages, searches/filters, opens detail with full menu | Works across managers, includes hidden; filters function | `FR-144`–`FR-146` |
| PKG-14 | P1 | Admin edits any package, toggles visibility, removes package | Edit persists; hidden package disappears from public catalogue/details immediately; existing bookings unaffected; removal soft-deletes | `FR-147`–`FR-149`, `BR-009` |
| PKG-15 | P1 | Home featured packages | Loaded from backend dynamically; loading skeleton; empty state when none; "View All" navigates to `/packages` | `FR-051`–`FR-055` |
| PKG-16 | P2 | Featured selection rule | UI displays whatever backend returns; no client-side featured logic (rule Pending #11) | `FR-051`, Pending #11 |

### 18.3 Reviews

| ID | Priority | Scenario | Expected | Refs |
|---|---|---|---|---|
| REV-01 | P1 | Public `GET /reviews` with data | Returns reviews newest first; exposes reviewer name/image and package name only; no email/phone | `FR-060`, `BR-065` |
| REV-02 | P1 | Home testimonials with reviews vs no reviews | Section renders items when present; hidden/empty state when none; no fake entries | `FR-060` |
| REV-03 | P1 | Customer submits review for own completed booking | `201`; appears publicly; package copied from booking | `FR-178` |
| REV-04 | P1 | Submit for non-completed / not-owned / unknown booking | `409` / `403` / `404`; nothing created | `BR-061` |
| REV-05 | P1 | Second review for same booking | `409 "This booking has already been reviewed"` | `BR-062` |
| REV-06 | P1 | Manager/admin attempts to create review | `403` | `AGENTS.md` §6 |
| REV-07 | P2 | Attempt to edit/delete review | No endpoint/UI; not supported until decided (Q3) | `BUSINESS_LOGIC` Q3 |
| REV-08 | P2 | Review comment containing HTML/script | Rendered as plain text | Security §16 |

### 18.4 Profiles

| ID | Priority | Scenario | Expected | Refs |
|---|---|---|---|---|
| PRF-01 | P1 | Customer/manager loads own profile | Shows own name, email, image, role and profile fields; customer response omits `business` | `FR-099`, `FR-131`, `FR-133` |
| PRF-02 | P1 | Customer updates name, image, phone, address | Persists; reflected in navbar avatar/name | `FR-100` |
| PRF-03 | P1 | Manager updates personal profile | Persists; does not overwrite business profile | `FR-133` |
| PRF-04 | P1 | Manager creates/updates business profile | Persists; shown on package details page | `FR-131`, `FR-132`, `FR-073` |
| PRF-05 | P1 | Customer tries `PATCH /profiles/business` | `403` | `AGENTS.md` §6 |
| PRF-06 | P1 | User tries to change `email`, `role`, `isActive`, `business` via `/profiles/me` | `400`; unchanged | `FR-004`, `NFR-039` |
| PRF-07 | P2 | Profile image URL fails to load | Avatar initials/placeholder shown | UI consistency |

### 18.5 Admin management

| ID | Priority | Scenario | Expected | Refs |
|---|---|---|---|---|
| ADM-01 | P1 | Admin views managers list and manager detail | All managers with search/pagination; detail shows business/profile and counts | `FR-135`, `FR-137` |
| ADM-02 | P1 | Admin adds/authorises a manager | Per chosen onboarding mechanism (Pending #5); new manager can sign in/access manager dashboard only | `FR-136` — **Blocked on Pending #5** |
| ADM-03 | P1 | Admin activates/deactivates manager | Status changes; deactivated manager blocked on next request; data untouched; reactivation restores access | `FR-138`, `IT-24`, `IT-26` |
| ADM-04 | P1 | Admin views packages and bookings of a specific manager | Lists filtered to that manager | `FR-139` |
| ADM-05 | P1 | Admin views customers list and searches by name or email | Matching customers only; pagination works | `FR-140`, `FR-142` |
| ADM-06 | P1 | Admin opens customer detail | Shows individual customer info | `FR-143` |
| ADM-07 | P1 | Admin changes customer role to Manager or Admin | `200`; user's next request has new permissions; data preserved | `FR-141`, `AUTH-14` |
| ADM-08 | P1 | Admin changes role of a non-customer (e.g. manager) | `409` per contract; unchanged | `API_DOCUMENTATION` endpoint 38 |
| ADM-09 | P1 | Admin views all bookings with search by customer name and filters (manager, date range, payment status, booking status, awaiting payment) | Correct filtered result set; detail read-only | `FR-153`–`FR-156`, `FR-163` |
| ADM-10 | P1 | Admin views all transactions, filters by status, opens detail, sees platform revenue | Correct data and totals; no edit/refund actions | `FR-159`–`FR-162` |
| ADM-11 | P1 | Admin overview statistics and charts | Match aggregation output; loading/empty states present | `FR-134`, `NFR-022`, `ANL-06`–`ANL-08` |
| ADM-12 | P2 | Handling reported booking issues / fraudulent activity | **Not designed — Pending #9**; verify no broken/placeholder controls are exposed | `FR-157`, `FR-158` |
| ADM-13 | P1 | Non-admin calls any `/admin/*` endpoint | `403` | `AGENTS.md` §6 |
| ADM-14 | P2 | Admin profile page | No admin profile route per Pending #6; admin avatar menu shows account info + logout | Pending #6 |

---

## 19. Acceptance Testing

Acceptance testing is performed manually (with E2E automation where available) on a seeded
environment and then on the **deployed** site. Each acceptance criterion is signed off only after
execution. **All statuses below are `Not run`.**

### 19.1 End-to-end acceptance scenarios

| ID | Priority | Acceptance scenario | Requirements |
|---|---|---|---|
| ACC-01 | P0 | **Customer journey (assignment workflow steps 1–11):** register/login → browse packages with search/filter/sort/pagination → open package details and read full menu → submit booking request → see `pending` → manager accepts → customer sees confirmed + notification → manager moves Preparation → In Progress → Completed → customer sees progress and Pay becomes available only now → customer pays via gateway → status becomes `paid` after verification → customer sees success notification → customer submits review → review appears as testimonial → customer sees payment history | `FR-001`–`FR-199`; assignment workflow 1–11 |
| ACC-02 | P0 | **Manager journey:** login → overview stats/revenue → create package with multiple menu items → see it in own list + public catalogue → edit package/price/menu → existing booking total unchanged → receive booking request → view full details and package menu → accept/reject → manage confirmed event through 4-step workflow → see completed-awaiting-payment → view payments/revenue after customer pays → update business/personal profile | `FR-101`–`FR-133`, `FR-214`–`FR-220` |
| ACC-03 | P0 | **Admin journey:** login → platform overview stats/charts → managers list/add/activate/deactivate → customers search + role change → all packages search/edit/visibility/remove → categories CRUD (delete blocked when used) → all bookings search/filters/read-only detail → all transactions with status filters and platform revenue | `FR-134`–`FR-163`, `FR-214`–`FR-220` |
| ACC-04 | P0 | **Role isolation:** each role sees only its dashboard; customer cannot open manager/admin routes or APIs; manager cannot open admin routes/APIs; direct URL edits end on `/unauthorized`; backend rejects with `403` | `FR-006`–`FR-010`, Challenge 2 |
| ACC-05 | P0 | **Session persistence:** login → hard refresh on each private route → still signed in, no login redirect; logout returns to anonymous state | `FR-022`, `NFR-043` |
| ACC-06 | P1 | **Public site:** navbar/footer per requirements (links, auth-aware items, new X logo, UI-only newsletter) → home sections all present with dynamic featured packages, loading and empty states, categories, testimonials if available → About → Contact → 404 → unauthorized page with Home button | `FR-030`–`FR-064` |
| ACC-07 | P0 | **Challenge 1:** search, category filter, price filter, both sorts, pagination and total count all change results via backend API requests (verify in network tab/API); clearing filters restores list | `FR-075`–`FR-083` |
| ACC-08 | P0 | **Challenge 2:** BetterAuth issues JWT; client sends it; Express verifies via JWKS; role middleware enforces Admin/Manager/Customer; tampered/removed token rejected | `FR-025`–`FR-029`, Challenge 2 |
| ACC-09 | P0 | **Challenge 3:** manager and admin analytics/charts display exact expected numbers for the seeded dataset; verified against aggregation output; no client-side loops computing stats | `FR-214`–`FR-220` |
| ACC-10 | P1 | **AI assistant:** customer opens chat → loading indicator shown → assignment example question yields grounded recommendation from real packages → impossible budget says none fits → package FAQ answers correct → provider failure shows friendly error → key absent from browser | `FR-200`–`FR-213`, `RST-010`, `RST-013` |
| ACC-11 | P1 | **UX states:** every data-bound page shows loading skeleton, designed empty state and friendly error state with retry; all mutations show loading and toast success/error; destructive actions ask confirmation | `NFR-026`–`NFR-035`, `NFR-027` |
| ACC-12 | P1 | **Validation:** invalid inputs on every form produce inline messages before/after submit; direct API calls with the same invalid inputs return `400`; forbidden fields rejected | `NFR-034`, `FR-166`, `FR-168` |
| ACC-13 | P1 | **Responsive & design:** every page usable at 360/390/768/1024/1280/1440 widths; no horizontal overflow; consistent buttons/cards/tables/colours; equal-height cards and equal images; charts visible; images high quality; no excessive animation | `NFR-001`–`NFR-027` |
| ACC-14 | P1 | **Restrictions audit:** every `RST-001`–`RST-014` verified as impossible/absent (§16.1) | `RST-001`–`RST-014` |
| ACC-15 | P0 | **Production deployment checklist** (on live URL): live link loads without errors; no CORS/404/504; refreshing any route works; logged-in user not bounced to login on private-route refresh; auth + authorization work in production; Google OAuth works with production redirect; payment works in deployed environment (sandbox/live as configured); no console errors on landing | Deployment Guideline, `NFR-038`–`NFR-044` |
| ACC-16 | P0 | **Submission deliverables:** README has project name, purpose, live URL, key features, npm packages used, setup steps, admin credential placeholders; `.env.example` documents keys without values; `.env` files not committed; ≥ 20 meaningful client commits and ≥ 12 meaningful server commits with descriptive messages; Admin email/password, live site link and both repo links recorded for submission ("What to Submit" in the brief) | `NFR-036`, `NFR-037`, `NFR-045`–`NFR-048`, `AGENTS.md` §15 |

### 19.2 Acceptance sign-off sheet (to be filled only after execution)

| ACC ID | Environment | Executed by | Date | Result | Evidence / notes |
|---|---|---|---|---|---|
| ACC-01 … ACC-16 | — | — | — | **Not run** | — |

**Exit criteria for acceptance:** all P0 acceptance criteria Pass; all P1 acceptance criteria Pass
or have a documented, accepted limitation that does not contradict a mandatory requirement; zero
open S1/S2 defects; production checklist fully passed; deliverables checklist passed.

---

## 20. Test Environments, Data and Execution

### 20.1 Environments

| Environment | Purpose | Data | External services |
|---|---|---|---|
| **Local automated test** | Unit, integration, API, component tests | Dedicated ephemeral/test MongoDB database; reset per suite | Gateway + AI adapters faked; JWKS/token verification configured for test |
| **Local manual / dev** | Exploratory testing, UI states, responsive | Seed data created via API/seed script; never production data | Gateway sandbox (once #1 chosen); AI provider real key limited or fake adapter |
| **Staging / preview (if used)** | Acceptance rehearsal, OAuth + callback URL checks | Seed data | Sandbox gateway; AI provider (limited) |
| **Production (live URL)** | Smoke and acceptance checklist only — no destructive testing on real users | Real data; only controlled test accounts if needed | Live gateway/AI configuration |

### 20.2 Test data rules

- Seed fixture contains: Admin (created through the decided bootstrap procedure — Pending TBD in
  `AUTHENTICATION` §14), 2 Managers (one deactivated), 3 Customers, 5 Categories, 6 Packages across
  managers/categories (one hidden, one soft-deleted with a booking), bookings in every status
  (including completed-unpaid, completed-paid, cancelled, rejected), transactions in every status
  (one `refunded` seeded directly for filter tests), reviews for completed bookings, and one empty
  manager/customer scenario where needed.
- All test accounts use test-only emails/passwords; no real personal data.
- Payment tests use sandbox credentials only; never live card numbers or real transactions.
- Tests clean up or use isolated databases per run; no shared state between tests that could
  create false passes.
- Production data is never copied into test databases.

### 20.3 Execution order and regression

1. Unit tests (fast, on every change).
2. Integration + API tests (test DB).
3. Frontend component tests.
4. E2E critical journeys (local, then staging/preview if available).
5. Manual responsive/usability/accessibility pass.
6. Security checks (§16) and restriction tests.
7. Acceptance scenarios (§19) on seeded local/staging.
8. Deployment smoke + production checklist on the live URL.
9. Record results in the traceability sheet; fix defects; re-run affected suites and the P0
   regression set (AUTH-20–AUTH-28, BKG-07–BKG-19, PAY-01–PAY-16, API-01–API-18, AI-01–AI-04,
   AI-08, AI-10, AI-13, AI-14).

### 20.4 Defect reporting

| Severity | Definition | Examples |
|---|---|---|
| **S1 — Critical** | Wrong money/status, auth bypass, data loss, payment flaw, production outage | Client can set paid; duplicate paid transaction; customer reads another's booking; deployed site down |
| **S2 — Major** | Mandatory feature broken or unusable | Booking cannot be submitted; manager cannot progress event; package create fails; AI invents prices |
| **S3 — Minor** | Requirement partly met, workaround exists | Filter edge case wrong; missing empty state on one table; validation message unclear |
| **S4 — Cosmetic** | Visual/typographic polish only | Misaligned badge, minor spacing inconsistency |

Each defect record contains: scenario ID, requirement ID, environment, steps, expected vs actual,
evidence (screenshot/log), severity, status. S1/S2 defects block submission until fixed and
retested.

---

## 21. Tooling (Proposed — Pending Decision T1)

**No test tooling is installed in this repository.** Adding dev dependencies is a documented
decision under `AGENTS.md` §3, so the following is a recommendation only:

| Layer | Suggested tools | Notes |
|---|---|---|
| Server unit/integration/API | Vitest (or Jest) + Supertest + a test MongoDB instance (dedicated DB or in-memory MongoDB) | Test runner choice recorded in `docs/` when adopted |
| Client component | Vitest + React Testing Library + `@testing-library/user-event` + jsdom; optional MSW for API mocking | Query by role/label |
| E2E | Playwright | Critical journeys + viewport screenshots; optional in CI |
| Accessibility | `@axe-core/react`/`jest-axe` optional; manual checks required regardless | — |
| API manual | Bruno/Postman collection (optional) | Mirrors §7 |
| CI | Not required by the assignment; optional if time permits | Run unit + API + component suites on push |

---

## 22. Open Decisions and Test Blockers

| Ref | Decision / blocker | Effect on testing |
|---|---|---|
| **T1** *(new)* | Testing stack and dev dependencies not chosen or installed | Automated scenarios cannot be implemented until tooling is selected and recorded |
| **T2** *(new)* | Test database and seed/bootstrap procedure (incl. first Admin creation — `AUTHENTICATION` §14) | Needed for integration/API/E2E fixtures; Admin bootstrap is also a submission deliverable |
| **T3** *(new)* | Time zone for event-date validation and monthly revenue grouping | `VAL-11`, `ANL-12` boundary assertions need the decided rule |
| **T4** *(new)* | Browser/device support matrix not defined by assignment | Proposed matrix in §14.1 used as working baseline |
| **#1** | Payment provider (SSLCommerz or Stripe) not chosen | PAY-29 sandbox E2E and provider-specific callback/verification tests **Blocked**; automated tests run against fake adapter with documented contract |
| **#2** | AI provider/model not chosen | AI-16 live smoke and grounding evaluation on the real model **Blocked**; automated tests use fake adapter |
| **#4 / Q7** | Price snapshot scope / menu snapshot | BKG-27 expectation may change |
| **#5** | Manager onboarding mechanism | ADM-02 **Blocked**; rest of manager tests independent |
| **#7** | Image storage | Image URL inputs assumed; upload tests not applicable yet |
| **#8** | Refund workflow | No refund behaviour to test; only `refunded` status display/filter (PAY-23) |
| **#9** | Reported booking issues | ADM-12 not testable; no UI/API exists |
| **#10** | Event-type values | VAL-10 uses free-text 1–50 chars until decided |
| **#11** | Featured package selection | PKG-16 checks only that UI renders backend data |
| **#14** | Guest-count/date validation boundary | VAL-11, VAL-13, BKG-04, BKG-05 expectations pending |
| **A2 / A3 / A5** | AI history persistence, rate-limit mechanism, guest access | AI-11, AI-12, AI-15 expectations adjust once decided |
| **Q8 / Q9** | Stuck pending payment attempt; late success after failed | PAY-28 **Blocked**; scenario defined after decision |
| **Q1 / A6** | `isAvailable` meaning and manager toggle | Availability tests limited to display; no toggle/catalogue-effect assertions until decided |
| **A7** | Total Revenue vs Total Revenue Received, pending payments definition | ANL-02, ANL-08 expected values may be refined once defined |

---

## 23. Requirement-to-Section Traceability

| Requirement area | Primary sections |
|---|---|
| Roles, auth, JWT, RBAC (`FR-001`–`FR-029`, Challenge 2) | §8, §6, §16 |
| Navbar/footer/public pages (`FR-030`–`FR-074`) | §18.2, §13, §14, §19 |
| Search/filter/sort/pagination (`FR-075`–`FR-083`, Challenge 1) | §7, §18.2, §19 ACC-07 |
| Customer dashboard (`FR-084`–`FR-100`) | §10, §11, §13, §14, §18.4 |
| Package management (`FR-101`–`FR-114`) | §6, §18.2, §13 |
| Manager dashboard (`FR-115`–`FR-133`) | §10, §11, §15, §18.4 |
| Admin dashboard (`FR-134`–`FR-163`) | §18.5, §15, §16 |
| Booking/event workflow (`FR-164`–`FR-178`) | §10, §9, §13 |
| Payment (`FR-179`–`FR-199`) | §11, §16 |
| AI assistant (`FR-200`–`FR-213`) | §12, §13, §16 |
| Analytics (`FR-214`–`FR-220`, Challenge 3) | §15, §19 ACC-09 |
| Non-functional design/responsive/dashboard UI (`NFR-001`–`NFR-027`) | §14, §13 |
| Loading/errors/validation/notifications (`NFR-028`–`NFR-035`) | §9, §13, §17 |
| Security/env/production (`NFR-036`–`NFR-044`, `RST-001`–`RST-014`) | §16, §19 ACC-15 |
| Deliverables (`NFR-045`–`NFR-048`) | §19 ACC-16 |

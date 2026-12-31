# CaterPro — Security Guidelines

**Scope of this document:** application security requirements for CaterPro across the Next.js client
(including the BetterAuth handler), the Express REST API, MongoDB, the payment-gateway adapter and
the AI-provider adapter — authentication, authorization and RBAC, input validation, the Zod
validation strategy, API hardening, MongoDB query safety, passwords and sessions, environment
variables, CORS, rate limiting, payment security, AI key protection, sensitive data handling, error
responses, logging and common web-application vulnerabilities.
**Derived from:** `Assignment-10.pdf` (Auth, Security Requirements, Payment → Important Security
Requirements, AI Requirements, the 100% checklist, Deployment Guideline), `AGENTS.md` §5, §6, §8,
§11, §13; `docs/REQUIREMENTS.md` (`FR-002`–`FR-029`, `FR-164`–`FR-213`, `NFR-032`–`NFR-044`,
`RST-001`–`RST-014`); `docs/AUTHENTICATION.md`, `docs/API_DOCUMENTATION.md`, `docs/BUSINESS_LOGIC.md`,
`docs/PAYMENT_WORKFLOW.md`, `docs/AI_INTEGRATION.md`, `docs/DATABASE_SCHEMA.md`,
`docs/SYSTEM_ARCHITECTURE.md`, `docs/TESTING_STRATEGY.md`, `docs/UI_UX_GUIDELINES.md`.

> **Status: requirements and recommendations — not a certification and not a guarantee.**
> No security audit, penetration test or certification has been performed. This document does
> **not** claim that CaterPro is "secure", "certified" or compliant with any standard, and no set
> of controls can guarantee complete security. Nothing described here has been implemented or
> verified yet: the repository currently contains documentation only. A control counts only once it
> is implemented in code, configured in the deployed environment **and** verified with the scenarios
> in `docs/TESTING_STRATEGY.md` §16 (plus §8, §11, §12, §14, §19). Every "must" below is a
> requirement or recommendation, not a statement that the system already behaves that way.
> Open items are listed in §20.

---

## 1. Security Objectives, Principles and Scope

### 1.1 Objectives

| # | Objective | Requirement anchors |
|---|---|---|
| O1 | Only the intended person can sign in, and each session acts for that person only | `FR-013`–`FR-029`, `NFR-038` |
| O2 | Users can only perform the actions their role permits, and only on records they own; Admin oversight is explicit | `FR-003`–`FR-010`, `AGENTS.md` §6 |
| O3 | Money and status transitions are server-authoritative and cannot be supplied, edited or forced by the client | `FR-167`–`FR-168`, `FR-186`–`FR-199`, `NFR-039`, `RST-004`–`RST-008` |
| O4 | Every request part is validated on the server before it reaches business logic, the database or an external provider | `FR-166`, `NFR-034`, `NFR-039` |
| O5 | Secrets (auth secret, database credentials, gateway credentials, AI key) never reach the browser, logs or responses | `FR-210`, `NFR-036`, `NFR-037`, `RST-013` |
| O6 | Failures are handled safely: users get useful, non-revealing errors; logs never contain secrets or sensitive payloads | `NFR-032`, `NFR-033`, `AGENTS.md` §11 |
| O7 | Security behaviour holds in the deployed environment (no CORS errors, refresh-safe routes, auth and payment working) | `NFR-038`, `NFR-040`–`NFR-044` |

### 1.2 Principles

| # | Principle | Practical meaning |
|---|---|---|
| P1 | **The server is the authority** | Roles, ownership, prices, totals, statuses, package facts and AI grounding are decided by Express and MongoDB — never by the UI, query string, JWT claim or request body |
| P2 | **Deny by default** | Every `/api/v1` route is public only because `docs/API_DOCUMENTATION.md` says so; everything else requires a verified token, an allowed role and an ownership/state check |
| P3 | **Least privilege** | Each role, endpoint and database user gets only the access it needs; Admin oversight is read-only where the assignment says so |
| P4 | **Trust nothing from the client** | Body, query, path, headers, cookies, JWT claims before verification, redirects, gateway callbacks and AI output are all untrusted input |
| P5 | **Defence in depth** | UI guards, middleware, service rules and database indexes each hold even if another layer is bypassed or misconfigured |
| P6 | **Fail securely** | On error, deny, log safely and return a generic message — never fall through to an unprotected default or leak internals |
| P7 | **Minimise** | Collect only required fields, return only documented fields, send only necessary data to providers and write only safe metadata to logs |
| P8 | **Do not build security primitives** | Password hashing, sessions, OAuth and JWT signing are BetterAuth's; no custom crypto, custom JWT library or hand-written session store |
| P9 | **No silent decisions** | Unresolved security choices are recorded as **Pending Decision** (§20) rather than quietly assumed |
| P10 | **Verify, do not assume** | A control is "in place" only after it is implemented and a recorded test passes (`docs/TESTING_STRATEGY.md` §16) |

### 1.3 Scope

**Covered:** the Next.js client (public pages, dashboards, client-side auth handling and the
BetterAuth route handler at `/api/auth/*`), the Express API under `/api/v1`, MongoDB data access,
the payment initiation/callback/verification flow, the AI assistant request path, the browser
storage of auth material, environment configuration, HTTP hardening and logging.

**Not covered / not claimed:** formal certification or compliance (ISO 27001, SOC 2, PCI DSS, etc.);
security of Google OAuth, the payment gateway, the AI provider, the hosting platform or MongoDB
Atlas beyond configuration guidance; network-edge DDoS protection; physical security or insider
threats; 2FA, passkeys, magic links, email verification or password reset (none are required by the
assignment and none are designed — see `AUTHENTICATION.md` §13 "What is deliberately absent");
optional features (`OPT-001`–`OPT-004`); card-data handling inside CaterPro (card entry happens on
the gateway's hosted flow; CaterPro must never receive or store card data or CVV).

> **No guarantee:** these controls reduce risk; they cannot eliminate it. Misconfiguration,
> dependency vulnerabilities, provider compromise, novel attacks and human error remain possible.

---

## 2. Trust Boundaries and Data Classification

### 2.1 Trust boundaries

```mermaid
flowchart LR
    B["Browser<br/>(all input untrusted)"]
    N["Next.js client + BetterAuth<br/>/api/auth/* and dashboard UI"]
    E["Express API<br/>/api/v1"]
    DB[("MongoDB")]
    G["Payment gateway"]
    AI["AI provider"]
    B -->|"HTTPS: session cookie (client origin only)"| N
    N -->|"HTTPS: Bearer JWT (in memory) + JSON"| E
    E -->|"Mongoose: DB credentials from server env"| DB
    B -.->|"redirect: hosted payment page"| G
    G -.->|"callback / IPN: untrusted until verified"| E
    E -->|"server-to-server session creation and verification"| G
    E -->|"server-side call: AI_API_KEY from server env"| AI
```

| # | Boundary | What crosses | Trust stance | Primary controls |
|---|---|---|---|---|
| B1 | Browser ↔ Next.js client / BetterAuth | Credentials, session cookie, OAuth redirects, profile and package forms | Untrusted input; the session cookie is secret | BetterAuth password hashing/validation, rate limiting, HTTPS, HttpOnly/Secure/SameSite cookie settings, generic login error, no secrets in client bundle, React output escaping |
| B2 | Browser ↔ Express API | Bearer JWT, JSON bodies, query strings, path params | Untrusted until verified | `verifyToken` via JWKS, role/active read from DB, `requireRole`, strict Zod schemas, ownership in queries, CORS allowlist |
| B3 | Express ↔ MongoDB | Queries, updates, DB credentials | Trusted server process; credentials are secret | Least-privilege DB user, typed server-built filters, allowlisted updates, conditional status updates, unique indexes |
| B4 | Payment gateway ↔ Express (callback) | IPN/webhook payload, signature, verification responses | **Untrusted until verified**; a browser redirect is never proof | Signature validation where offered + server-to-server verification, DB-derived amounts, idempotent conditional updates, partial unique index, gateway secrets in server env only |
| B5 | Express ↔ AI provider | Server system instruction, public package grounding, user message/history, API key | Provider output is untrusted text; the key is secret | Key server-side only, server-owned instruction and context, strict input schema, rate limit, timeout/output caps, plain-text rendering, no tools |
| B6 | Next.js/BetterAuth ↔ Express (JWKS) | Public keys from `${BETTER_AUTH_URL}/api/auth/jwks` | Public data over HTTPS from the configured URL | Cached remote key set, signature/issuer/audience verification; Express never receives `BETTER_AUTH_SECRET` |

### 2.2 Data classification

| Class | Examples | Handling rule |
|---|---|---|
| **Secret** | `BETTER_AUTH_SECRET`, Google OAuth client secret, MongoDB connection string, gateway credentials/webhook signing secret, `AI_API_KEY` | Server environment only; never in client bundles, `NEXT_PUBLIC_*`, responses, logs or URLs (§10, §15, §17) |
| **Restricted** | Passwords and password hashes (BetterAuth only), session records/cookies, JWTs, OAuth tokens, raw gateway payloads and signing material | Never returned by the API; passwords never read, compared or logged by application code; JWT in memory only; session cookie HttpOnly on the client origin only |
| **Confidential / personal** | User name, email, phone, address, profile image; booking details and special requirements; AI messages/history | Visible only to the owner, the owning manager where relevant, and Admin as documented; never in public listings; not logged by default; minimum sent to providers |
| **Business / internal** | Packages and menus, categories, bookings, transactions, review records, business profile, analytics | Role-scoped through the API; public only where the requirements say so (visible packages, categories, testimonials) |
| **Public** | Visible non-deleted package data (name, description, price per person, minimum guests, menu, additional info, business profile per `FR-073`), categories, review excerpts (reviewer name + image, package) | Served by public endpoints with explicit public projections; hidden or soft-deleted packages are excluded |

---

## 3. Authentication Security

Authentication is owned by **BetterAuth** inside the Next.js client (`/api/auth/*`, MongoDB adapter,
JWT plugin, Google provider). Express is a **resource server only**: it verifies BetterAuth JWTs
through the JWKS endpoint and never handles passwords or session cookies (`AUTHENTICATION.md` §1–§3).

### 3.1 Registration, login and Google sign-in

| Area | Requirement | Source |
|---|---|---|
| Registration | Only through BetterAuth email/password or Google. Every new account is `customer` with `isActive: true`; `role` is an additional user field with a fixed server-side default and input disabled so a visitor-supplied role cannot be persisted | `FR-002`–`FR-004`, `FR-013`, `RST-003` |
| Duplicate e-mail | Unique index on `user.email`; duplicate registration returns a clear, safe error without creating a second account | `FR-015`, `FR-018` |
| Password policy | BetterAuth's password validation stays enabled with a configured minimum length and server-side policy; the exact minimum is a configuration decision (`AUTHENTICATION.md` §14) | `FR-016` |
| Login verification | Password comparison is performed only by BetterAuth's credential provider. The same message, `"Invalid email or password"`, is returned for an unknown e-mail and a wrong password (no account enumeration at login) | `FR-019`, `FR-021` |
| Login rate limiting | BetterAuth's built-in rate limiting is enabled and configured for its auth endpoints (confirm option names and values against the pinned BetterAuth version) | `AUTHENTICATION.md` §13 |
| Google OAuth | Redirect URI registered in Google Cloud matches the deployed client origin exactly; the OAuth client secret lives only in Next.js server-side env; BetterAuth `trustedOrigins` includes only the deployed client origin; state/nonce/PKCE handling is BetterAuth's (confirmed for the pinned version); no OAuth profile field maps to a privileged role | `FR-017`, `FR-020` |
| E-mail verification | Not required by the assignment and no e-mail provider is in scope; assumed disabled (`AUTHENTICATION.md` §14). If enabled later, this document and the auth design must be updated | `AUTHENTICATION.md` §14 |
| Auth surface | Sign-up, sign-in, Google, session, token and sign-out are BetterAuth routes on the client origin. Express exposes **no** register, login, logout or password endpoints | `API_DOCUMENTATION.md` §2.1 |

### 3.2 Bearer-token verification on Express (`verifyToken`)

The order below is mandatory for every protected endpoint (`FR-027`–`FR-029`, `AUTHENTICATION.md` §11).

| Step | Rule | Failure response |
|---|---|---|
| 1. Read header | Require `Authorization: Bearer <token>`; missing or malformed header is rejected | `401 "Authentication required"` |
| 2. Verify signature locally | Verify the JWT using BetterAuth's public keys from `${BETTER_AUTH_URL}/api/auth/jwks` through a cached remote key set; verify signature, issuer, audience and expiry as documented for the pinned BetterAuth/JWT-plugin version. Reject unsigned (`alg: none`) or unexpected-algorithm tokens. No per-request call to the token endpoint and no BetterAuth secret on Express | `401 "Invalid or expired token"` |
| 3. Identify the user | Use only the token subject (`sub`) to load the user document from MongoDB | Missing user → `401` |
| 4. Check account activation | `isActive === false` blocks protected API access (used for deactivated managers) | `403 "Account is deactivated"` |
| 5. Attach minimal identity | Set `req.user = { id, role }` from the **database document**. Never use a role claim inside the token for an authorization decision, and never attach the full user document | — |
| 6. Authorize and scope | `requireRole(...)` then the service's ownership and state checks (§4) | `403` / `404` / `409` per contract |

Additional authentication requirements:

- Express must never derive identity from `x-user-id`, `x-role`, `userId`, `role` or any other
  client-supplied header, query or body field.
- Public routes (`GET /categories`, `GET /packages`, `GET /packages/:id`, `GET /reviews` and the
  gateway callback `POST /payments/callback`) are the only routes that skip `verifyToken`. The
  callback has its own verification model (§13).
- A token is never placed in a URL, query string, cookie readable by JavaScript, `localStorage` or
  any log. It travels only in the `Authorization` header over HTTPS.
- The client API helper requests a JWT from BetterAuth's JWT plugin when needed, keeps it in
  memory, and on `401` requests a fresh token **once** and retries once; a second failure prompts
  sign-in. No infinite retry loop (`AUTHENTICATION.md` §10.3).
- Deactivation and role changes take effect on the user's next request because `role` and
  `isActive` are read from MongoDB each time, not from token claims (`AD-05`).
- Any new protected endpoint must use the same middleware chain; adding `verifyToken` later is not
  acceptable.

### 3.3 Logout and revocation limits

- Logout is BetterAuth's sign-out: it deletes the session document and clears the session cookie;
  the client clears the in-memory JWT and cached user data (`FR-023`, `FR-035`).
- **Known limitation:** a JWT issued before logout is stateless and is not individually revoked by
  Express; it remains valid only until it expires. Mitigations are a short configured token
  lifetime (value pending — `AUTHENTICATION.md` §14), never persisting the JWT, and reading
  `role`/`isActive` from the database on every request. No token-revocation list is designed; if one
  is ever required, it is a documented design change.
- Express keeps no session state and has no logout endpoint.

### 3.4 Deliberately absent

No custom JWT signing, custom password hashing, custom OAuth token exchange, hand-written session
table, 2FA, magic links, passkeys, e-mail verification flow or password-reset flow. Any of these
would be a new, separately designed feature — not an implementation detail.

---

## 4. Authorization and RBAC

### 4.1 Enforcement layers

| Layer | What it does | Security boundary? |
|---|---|---|
| UI guard (`dashboard/layout.tsx` and role sub-layouts) | Reads the BetterAuth session; redirects unauthenticated users to `/login` and wrong-role users to `/unauthorized`; renders only that role's navigation (`FR-006`, `FR-044`) | **No** — UX only. Hiding a button or route does not protect data. Next.js middleware is not relied on for authorization |
| `verifyToken` middleware | Establishes who the caller is from a verified JWT and the current DB user | Yes |
| `requireRole(...roles)` middleware | Rejects callers whose current DB role is not in the route's allowed list | Yes |
| Controller → service ownership/state checks | Adds `owner = req.user.id` and expected-status preconditions to the database query; returns `403`/`404`/`409` | Yes — mandatory on every `/:id` route (`FR-009`, `FR-010`) |
| Database constraints | Unique indexes (e-mail, category name, `transactionId`, one `paid` transaction per booking, one review per booking) | Backstop against races/duplicates |

The frontend never decodes the JWT to make permission decisions and the backend never trusts a
frontend decision. Editing a URL, calling the API directly, removing `disabled` attributes or
changing the request body must all be ineffective (`FR-010`).

### 4.2 Capability matrix (authoritative)

| Capability | Customer | Manager | Admin |
|---|:--:|:--:|:--:|
| Browse visible packages, categories, package details, reviews | ✅ | ✅ | ✅ |
| Submit a booking request | ✅ | ❌ | ❌ |
| Cancel own `pending` booking | ✅ | ❌ | ❌ |
| Pay own `completed` booking | ✅ | ❌ | ❌ |
| Review own `completed` booking | ✅ | ❌ | ❌ |
| Create/update/delete **own** packages and embedded menus | ❌ | ✅ | ❌ (use Admin routes) |
| Accept/reject or advance progress on **own** bookings | ❌ | ✅ | ❌ |
| View own bookings, revenue and transactions | ✅ (own) | ✅ (own) | ✅ (all, oversight) |
| Create/authorise managers; activate/deactivate managers | ❌ | ❌ | ✅ |
| Change a customer's role to Manager/Admin | ❌ | ❌ | ✅ |
| CRUD categories | ❌ | ❌ | ✅ |
| View/edit/remove any package; toggle visibility | ❌ | ❌ | ✅ |
| View all bookings and transactions; platform analytics | ❌ | ❌ | ✅ |
| Change any booking's price, booking status or payment status | ❌ | ❌ | ❌ |

The full route-by-route matrix with expected HTTP statuses is in `docs/API_DOCUMENTATION.md` and
`docs/AUTHENTICATION.md` §8; every protected endpoint is tested once per role in
`docs/TESTING_STRATEGY.md` §8.2.

### 4.3 Ownership and scoping rules

- **Ownership is part of the query, never a check after loading.** Manager operations match
  `manager: req.user.id`; customer operations match `customer: req.user.id`. Loading a document and
  checking ownership afterwards is prohibited (`BR-083`, `DATABASE_SCHEMA.md` §9).
- **Scope comes from the token only.** A customer or manager cannot widen scope with a query
  parameter (`?manager=…`, `?customer=…`), body field or path id. Lists are always scoped to the
  caller for non-admin roles (`BR-083`).
- Shared detail routes (`GET /bookings/:id`, `GET /payments/:id`) are readable only by the owning
  customer, the owning manager (booking's `manager`) or Admin; anyone else gets `403`, or `404`
  where the endpoint contract says so.
- Non-owner access to a manager's package or booking returns `403` and leaves the record unchanged
  (`BR-084`). Wrong role on a role-protected endpoint returns `403`.
- Booking transitions require both the owning manager/customer **and** the expected current status
  inside the update filter (conditional update) so a stale request or race cannot skip the state
  machine.
- **Admin oversight is read-only for bookings and transactions.** Admin can view all bookings and
  transactions, but there is no endpoint that lets Admin change a booking's price, mark it paid,
  or alter payment status (`FR-198`, `RST-004`, `RST-008`). Admin may edit/hide/remove packages,
  manage categories and manage users as specified.
- Admin endpoints live only under `/api/v1/admin/*` and require the `admin` role. Admin does not
  gain access by calling customer/manager list endpoints (`GET /bookings` is customer/manager only).
- Analytics endpoints are fixed to one role each: `/analytics/customer`, `/analytics/manager`
  (scoped to the caller's manager id) and `/analytics/admin`.
- Profiles: `GET`/`PATCH /profiles/me` return/update the caller's own record only; customers get
  `403` on `/profiles/business`; no admin profile route exists (Pending #6).

### 4.4 Role and account administration

| Action | Rule |
|---|---|
| Default role | Every self-service registration produces `customer`. No self-service payload accepts `role`, `isActive` or `business` (`FR-003`, `FR-004`, `NFR-039`) |
| Role change | Admin only: `PATCH /api/v1/admin/customers/:id/role` with `role` strictly `admin` or `manager`; the target must currently be a `customer` (otherwise `409 "Only customer accounts can be assigned a new role here"`). `customer` is not an accepted value on this endpoint |
| Manager add/authorise | Admin only: `POST /api/v1/admin/managers`; exact body is **Pending #5** (promote existing customer vs. admin-created account). Never implemented as open self-registration |
| Activate / deactivate | Admin only: `PATCH /api/v1/admin/managers/:id/status` with a boolean `isActive`; only manager accounts are managed here (a non-manager id is not found). Deactivation changes access only — it never deletes packages, bookings or transactions |
| Immediate effect | The next request from a promoted, demoted-by-role-change or deactivated user reads the new `role`/`isActive` from MongoDB (`AD-05`) |
| First Admin account | Not self-registered. Created by a documented seed/bootstrap procedure with credentials supplied through environment/secure configuration, never committed (`AUTHENTICATION.md` §14 — Pending SG-6) |
| Data on role change | Promotion/demotion never moves or copies data; a newly promoted manager starts with no packages and creates a business profile through `PATCH /profiles/business` |

### 4.5 Field-level authority

The following fields are server-derived or admin-only and must be **rejected where they do not
belong** (strict schemas, §6) and never copied from `req.body` into a model:

`role`, `isActive`, `business` (on `/profiles/me`), `manager` (on packages/bookings), `customer`,
`pricePerPerson` (on bookings), `totalAmount`, `amount`, `currency`, `status`, `transactionId`,
`paymentStatus`, `bookingStatus`, `gatewayReference`, `gatewayResponse`, `paidAt`, `isVisible`,
`isDeleted`, `deletedAt`, `_id`, `createdAt`, `updatedAt`.

The only client-supplied status-like inputs are the constrained transition values documented per
endpoint: `decision` = `accept` or `reject`, and `status` = `preparation`, `in_progress` or
`completed` on the progress endpoint (the service still checks that the transition is the next
valid one).

### 4.6 Rules for adding an endpoint

1. Take the access level from `docs/API_DOCUMENTATION.md`; if the endpoint is new, the API document
   is updated first.
2. Default to authenticated; add `requireRole(...)` with the smallest role set.
3. Put the owner constraint and any status precondition into the service query.
4. Validate params, query and body with strict Zod schemas.
5. Return an explicit projection — never a whole user document.
6. Add positive, wrong-role, wrong-owner and forbidden-field tests (`TESTING_STRATEGY.md` §7, §8).

---

## 5. Input Validation

### 5.1 What must be validated

Every request is validated on the server, whatever the UI did:

| Request part | Rule |
|---|---|
| Path parameters | `:id` values must be 24-character hex ObjectIds (else `400`); route-level enums only where defined |
| Query parameters | Strict schema per endpoint: pagination (`page` integer ≥ 1, `limit` integer 1–50, defaults 12 for packages / 10 for other lists), `search` (trimmed, 1–100 chars), `category` (ObjectId), `minPrice`/`maxPrice` (≥ 0, `maxPrice ≥ minPrice`), `sort` (`price_asc` or `price_desc`), status filters (enum values only), boolean flags, ISO date ranges |
| JSON body | Strict schema per endpoint (method + resource); unknown keys rejected with `400`; required fields enforced; no field accepted "just in case" |
| AI body | `message` trimmed 1–1000 characters; optional `history` with at most 20 entries, each `role` in `user` or `assistant` and `content` trimmed 1–2000 characters; any other key rejected |
| Headers | `Authorization` format checked by `verifyToken`; `Content-Type: application/json` expected for bodies that carry JSON; no identity headers accepted |
| Gateway callback | Handled by the payments adapter: signature/verification and field normalisation are provider-specific (**Pending #1**); the payload is never trusted before verification (§13) |
| Files | No file uploads exist in scope; images are URL fields (**Pending #7**). If upload is ever adopted, it needs its own validation design (type, size, storage, access) |

### 5.2 Value rules

| Data | Rules |
|---|---|
| ObjectIds | `/^[a-f\d]{24}$/i` before any database call; invalid → `400` (never a Mongoose cast error/`500`) |
| Dates | ISO-8601 strings parsed as valid dates; booking `eventDate` must not be in the past (`FR-166`); the exact boundary rule is **Pending #14** |
| Numbers | Must be actual JSON numbers (not numeric strings in bodies), finite, not `NaN`/`Infinity`; integers where required (`guestCount`, `minGuests`, `rating`, `page`, `limit`); bounded ranges |
| Package price | `pricePerPerson` > 0, at most 2 decimal places (`FR-103`); booking/payment amounts are never accepted from the client |
| Guests | `guestCount` integer ≥ 1 and ≥ package `minGuests` (`FR-166`; derived rule pending **#14**); `minGuests` integer ≥ 1 |
| Enums | Only values from the server constants (`constants/`): roles, booking statuses, payment statuses, sort keys, food categories (confirm list — `DATABASE_SCHEMA.md` D6), decision values, transition target statuses |
| Strings | Trimmed; explicit minimum/maximum lengths (package name 3–100, description 20–2000, event location 5–300, special requirements ≤ 1000, review comment 5–1000, category name 2–60, quantity limits per endpoint); reject whitespace-only where meaningful |
| Arrays / nested objects | Explicit maximum lengths and strict item schemas (e.g. `menuItems`: 1–50 items, each a strict object with name, description, foodCategory and optional image); no unbounded arrays |
| Booleans | Actual booleans on the API (`isActive`, `includeDeleted`, `awaitingPayment`); strings such as `"true"` are rejected where the contract expects a boolean |
| E-mail / password | Credential rules are BetterAuth's and stay server-side; the client mirrors them for UX only. E-mail format and password minimum are never weakened by a CaterPro schema |

### 5.3 Never accepted from the client

The fields listed in §4.5 (`role`, `isActive`, `manager`, `customer`, `pricePerPerson` on bookings,
`totalAmount`, `amount`, `currency`, status fields, gateway fields, ownership and soft-delete flags)
must be rejected with `400` when sent outside the endpoint that legitimately consumes them. This is
what enforces `FR-168`, `FR-196`, `NFR-039`, `RST-005`, `RST-008`: the customer can never submit a
payable amount, a manager can never set a booking's price, nobody can mark a payment `paid`, and
visitors cannot grant themselves roles.

### 5.4 Validation outcomes and ordering

- Zod validation runs in middleware **before** the controller and service, so an invalid request
  never reaches a database write, a gateway call or the AI provider.
- Validation failure returns `400` with
  `{ "success": false, "message": "Validation failed", "errors": [ { "field": "…", "message": "…" } ] }`.
  Messages are specific and user-safe but never dump the schema, stack or internal paths.
- Malformed JSON is caught and returned as a `400` envelope, not an HTML error page or stack trace.
- Requests larger than the configured body limit are rejected before parsing/routing; the limit is
  configured once in `express.json({ limit })` (**Pending SG-2** for the value).
- Business conflicts are not validation errors: duplicate/illegal state transitions return `409`,
  missing resources `404`, non-ownership `403`, and these are decided by the service, not Zod.
- Unknown query parameters are rejected with `400` by strict query schemas by default. If an
  endpoint deliberately ignores any, that must be documented in `docs/API_DOCUMENTATION.md`, and
  unknown parameters must never change ownership scope, field projection, filters or sort fields
  (`TESTING_STRATEGY.md` API-15).
- Client-side validation (React Hook Form + Zod) exists only for UX; it is never the reason a
  server accepts something. `docs/TESTING_STRATEGY.md` §9 (`VAL-01`–`VAL-32`) sends each boundary
  case directly to the API.

---

## 6. Zod Validation Strategy

Zod is the single validation mechanism on the server and is mirrored on the client (`AD-15`,
`AGENTS.md` §3). The server schema is authoritative.

### 6.1 Placement and structure

| Layer | Location (per `SYSTEM_ARCHITECTURE.md` §13) | Responsibility |
|---|---|---|
| Server schemas | `server/src/validators/*.validator.js` | One strict schema per endpoint target: `params`, `query`, `body` — composed from shared primitives and server constants |
| Validation middleware | `server/src/middleware/validate.js` | Parses the configured request parts with the route's schemas, replaces them with parsed data, forwards a `400` on failure |
| Route | `server/src/routes/*.routes.js` | Lists `validate({ params, query, body })` after `verifyToken`/`requireRole` and before the controller |
| Client mirrors | `client/lib/validators/` + form components | React Hook Form + Zod resolver with the same field rules for immediate feedback |
| Error handler | `server/src/middleware/errorHandler.js` | Converts `ZodError` issues into the standard `400` envelope |

### 6.2 Schema rules

1. **Strict everywhere.** Use `z.object({...})` with strict unknown-key handling (e.g. `.strict()`)
   for every body and query schema. Do not use `.passthrough()`, `z.any()`, `z.unknown()` or loose
   objects for request data. If an existing schema allows unknown keys, they are stripped *and* the
   request is rejected, never forwarded.
2. **Shared primitives, one source for enums.** Define reusable schemas: `objectId`, `pagination`
   (factory with default limit), `isoDate`, `searchString`, enum schemas generated from the server
   `constants/` file (roles, booking status, payment status, sort, food category). No enum literals
   duplicated across validators and services.
3. **One schema per action, not one schema for everything.** Create vs. update vs. decision vs.
   progress have different allowed fields; a single permissive "package schema" reused across
   endpoints is prohibited. Use exact field-specific schemas instead of "field is optional so
   partial update works" on create.
4. **Coercion limits.** `z.coerce` is allowed only for URL query/param strings where a type must be
   restored (numbers, booleans), always followed by integer/range checks. Never coerce money or
   status fields from client strings in a way that accepts values the contract forbids.
5. **No dangerous defaults.** Defaults may fill pagination or optional presentation values only.
   Never use defaults to invent `role`, `isActive`, ownership (`manager`, `customer`), prices,
   totals, statuses or `isVisible` on a client-supplied field — those are assigned in the service.
6. **Transform after validating.** Trim strings with `.trim()`, then apply length rules. Keep
   transformation and validation in the schema, not scattered in controllers.
7. **Use parsed output downstream.** Middleware stores the parsed result (typed, trimmed, defaulted)
   as the request data consumed by controllers/services. Never read raw `req.body`/`req.query`
   after validation.
8. **Explicit field mapping.** Services copy only the named fields they accept into model updates;
   never `Model.create(req.body)`, `findByIdAndUpdate(id, req.body)` or object spread of a request
   body/query. This blocks mass assignment even if a schema is later relaxed.
9. **Safe error messages.** Custom messages describe the expected rule ("Guest count must be at
   least 100 for this package"); do not include raw values that could echo secrets or HTML.
   `errors[]` carries safe field paths (e.g. `menuItems[0].name`) and messages only.

### 6.3 Error mapping contract

- Placeholder validation failures → `400`
  `{ "success": false, "message": "Validation failed", "errors": [ { "field", "message" } ] }`.
- Map Zod issues (per the installed Zod version's issue list) to `{ field: path.join('.'), message }`;
  attach to `req`/throw an `AppError` so the single global error handler formats it.
- `errors` appears only on `400` validation errors (`API_DOCUMENTATION.md` §2.2). Auth, ownership,
  missing and conflict errors use `message` only.
- The client maps `400` `errors[].field` back to form fields; unmatched errors become a toast or
  form-level alert. The client never renders raw response bodies as HTML.
- Never log rejected request bodies as a whole during validation failure; log only the route, status
  and optionally the field names.

### 6.4 Coverage requirements

- Every route validates `params` (if any), `query` (if any) and `body` (if any) — including "simple"
  GET detail endpoints (`:id`) and admin list filters.
- Every contract rule in the API document's "Validation Quick Reference" (`API_DOCUMENTATION.md`
  §14) has an equivalent server schema rule and boundary tests (`VAL-01`–`VAL-32`).
- The AI schema rejects `model`, `systemPrompt`, `apiKey`, `packages`, `tools` and any other unknown
  key, and rejects `history` roles other than `user`/`assistant`.
- The client mirror must accept/reject the same boundary cases (`UT-21`) and must never send
  read-only calculated fields (e.g. estimated total) as part of the payload.
- Zod is re-checked when endpoints change: schema changes are normal code changes with tests and a
  matching update in `docs/API_DOCUMENTATION.md`.

### 6.5 Anti-patterns (must not appear in code review)

- `const data = req.body; await Model.create(data)` or `{ ...req.body }` in updates.
- Trusting a hidden/disabled input, a TypeScript type, or a client-side check as validation.
- Validating only "if present" for required fields.
- Using a schema that strips unknown keys and then proceeding to process the raw body anyway.
- Passing user-supplied sort keys, projections, `$`-operators or regex objects into Mongoose.
- Letting validation errors propagate as unhandled exceptions (`500`) or default Express HTML errors.
- Reusing the AI chat schema to accept client-supplied grounding data or provider configuration.

---

## 7. API Protection

### 7.1 Transport and routing

- **HTTPS only in production** for the client, BetterAuth routes, the Express API and gateway/AI
  calls; no mixed content; HTTP requests to the public site redirect to HTTPS at the host. OAuth
  redirect URIs and payment return URLs use HTTPS origins (`NFR-038`, `NFR-044`).
- API is REST/JSON under `/api/v1`; unknown paths return the standard JSON `404` envelope from the
  `notFound` handler — never an HTML page, directory listing or framework default error.
- Request middleware order follows `SYSTEM_ARCHITECTURE.md` §5:
  `express.json({ limit })` → CORS (single origin) → request logging (no secrets/tokens) →
  (serverless hosts: `ensureDatabase` for `/api/v1`) → route middleware (`verifyToken` →
  `requireRole` → `validate`) → controller → service → `notFound` → single global `errorHandler`.
- Methods are explicit per route. Only `GET`, `POST`, `PATCH`, `DELETE` (and `OPTIONS` preflight)
  are in use; state-changing operations are never performed on `GET`.
- Register literal routes before parameterised ones (e.g. `/packages/mine` before `/packages/:id`)
  so a literal segment can never be parsed as an id.
- Express must not expose stack traces, debug consoles, directory listings or default framework
  error pages in any environment; set `NODE_ENV=production` on the deployed server and remove
  `X-Powered-By` as part of the header-hardening baseline (Pending SG-1).

### 7.2 Request size, timeouts and outbound calls

- JSON bodies are parsed with a single size limit (**Pending SG-2** for the value). Oversized
  payloads are rejected with a `4xx` error in the standard envelope.
- No route accepts multipart/form-data or streams files in the current scope.
- Outbound calls (payment gateway, AI provider, JWKS fetch) go only to endpoints fixed by server
  configuration — never to a URL taken from request input. Calls use server-side timeouts
  (`AI_TIMEOUT_MS` — Pending AI-2; gateway timeouts — Pending #1) and bounded response sizes/output
  tokens.
- The browser never calls the gateway's session-creation or verification API with server credentials;
  the gateway's hosted payment page is reached by redirect after the server creates the session.

### 7.3 Response hygiene

- Every response uses the standard envelope `{ success, message, data }` or
  `{ success: false, message, errors? }`. No extra top-level fields.
- Services return explicit projections/DTOs. Never return entire Mongoose user documents, BetterAuth
  `account`/`session` records, password hashes, OAuth tokens, raw gateway payloads, provider raw
  errors, stack traces, file paths or environment details.
- `Cache-Control: no-store` on authenticated API responses (bookings, payments, profiles, AI, admin
  data) is recommended so shared caches/proxies do not retain personal or financial data.
- Error responses are safe by construction (§16); no status code reveals more than the API contract
  documents.

### 7.4 Security headers (recommended baseline)

These headers are hardening, not a substitute for the controls above. None is configured yet; the
implementation mechanism and exact policy values are **Pending SG-1**. Helmet is a common Express
helper for this, but it is **not** an installed dependency and adding it requires a documented
decision (`AGENTS.md` §3); headers can be set via the Express app and Next.js configuration without
a new package if preferred.

| Header | Recommended baseline | Purpose |
|---|---|---|
| `X-Content-Type-Options` | `nosniff` | Stops MIME-type sniffing of JSON/static assets |
| `X-Frame-Options` **or** CSP `frame-ancestors` | `DENY` / `frame-ancestors 'none'` | Blocks clickjacking of dashboards and auth pages |
| `Content-Security-Policy` | Restrictive policy: `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`, connect/image sources limited to the configured API, image hosts and payment gateway; no `unsafe-eval` in production. Next.js inline scripts need a nonce/hash-compatible strategy — verify it does not break the app | Defence-in-depth against XSS and injected content |
| `Referrer-Policy` | `strict-origin-when-cross-origin` (or stricter) | Prevents leaking full URLs to third parties |
| `Permissions-Policy` | disable unused features (camera, microphone, geolocation, …) | Limits browser feature abuse |
| `Strict-Transport-Security` | `max-age=…; includeSubDomains` (HTTPS only, after confirming all subdomains are HTTPS) | Forces HTTPS on later visits |
| `X-Powered-By` | removed | Avoids advertising the framework |
| `Cache-Control` | `no-store` on authenticated API responses | Avoid caching private data |

### 7.5 CORS and preflight

CORS is configured separately in §11. Remember that CORS is a browser policy only — direct HTTP
clients ignore it, so it is never an access control.

---

## 8. MongoDB Query Safety

All database access happens through Mongoose models on the Express server. Credentials stay in
server environment variables (`NFR-037`) and the browser never talks to MongoDB.

### 8.1 Connection and database-account hygiene

- One connection per server process, with the connection string from server env; TLS enabled where
  the provider requires it; the string is never logged, returned in errors or committed.
- Use a dedicated database user with the least privilege needed (read/write on the CaterPro database
  only, no admin roles); restrict network access to the application's egress where the hosting
  provider allows it. Exact deployment/database settings are recorded in
  `docs/DEPLOYMENT_GUIDE.md` and `docs/ENVIRONMENT_VARIABLES.md` — **Pending SG-8**.
- Development, test and production use separate databases/credentials; production data is never
  copied into development or test environments (`TESTING_STRATEGY.md` §20).
- BetterAuth collections (`session`, `account`, verification and JWT keys) are managed by BetterAuth;
  business services never read or hand-edit them (`DATABASE_SCHEMA.md` §2).

### 8.2 Building queries safely

| Rule | Why / example |
|---|---|
| **Never pass request objects directly into Mongoose.** No `Model.find(req.query)`, `findOne(req.body)`, `findByIdAndUpdate(id, req.body)` or `$set: req.body` | Blocks operator injection, mass assignment and unknown-field writes |
| **Build filters field by field from validated primitives** | E.g. `{ isVisible: true, isDeleted: false, category: categoryId, pricePerPerson: { $gte: minPrice, $lte: maxPrice }, name: escapedNameRegex }` — all values come from parsed Zod output |
| **No client-controlled keys or operators** | User input never becomes an object key, `$`-operator, aggregation stage, sort key, projection or populate path. `$where`, `$expr`, `$function`, `$accumulator` and user-driven `$lookup` are forbidden |
| **Reject objects where scalars are expected** | Zod expects strings/numbers/booleans/enums; `{ "email": { "$gt": "" } }` or `?status[$ne]=paid` fails validation with `400` and never reaches Mongoose. Express query parsing should not produce nested objects for simple parameters (confirm the parser setting / SG-2) |
| **ObjectIds validated first** | Validate 24-hex strings before casting/querying; an invalid id returns `400` validation, not a cast exception |
| **Search strings are escaped** | Package `search` is a trimmed, length-capped (≤100) literal substring of the package **name**; escape regex metacharacters before constructing a `RegExp`, do not accept user-supplied regex/flags, and keep the field/index bounded against regex abuse |
| **Sort is an enum mapped to server constants** | `price_asc` → `{ pricePerPerson: 1, _id: 1 }`, `price_desc` → `{ pricePerPerson: -1, _id: 1 }`, default → newest first (`createdAt: -1, _id: -1`). Never use a raw request string as a sort key |
| **Pagination is always applied to lists** | `skip = (page - 1) * limit`, documented `limit` cap (≤ 50), explicit sort; no unbounded `find()` on list endpoints or admin tables |
| **Aggregations are server-authored** | Analytics pipelines (`$match`, `$group`, `$lookup`, `$sort`) are constants in the analytics service; only validated typed values (e.g. `manager: req.user.id`) are bound into `$match`. Pipelines never write |
| **Ownership and state go into the filter** | `findOne({ _id: id, manager: req.user.id })`, `findOneAndUpdate({ _id: id, customer: req.user.id, bookingStatus: 'pending' }, …)`, then inspect the result. Never "load then check" in a separate step that could be bypassed |
| **Updates are allowlisted** | Copy named validated fields into `$set` (and `$push`/array replacement only where the schema allows), never spread a request body; Mongoose schema validation is a backstop, not the primary input check |
| **Visibility and soft-delete rules live in the query** | Public package queries always include `isVisible: true, isDeleted: false`; manager lists exclude soft-deleted packages; only Admin oversight may use `includeDeleted`; bookings/transactions are never deleted (`BR-008`–`BR-011`, `FR-114`) |

### 8.3 Writes, races and constraints

- Status transitions are **conditional single-document updates** on the expected current status
  (`BR-038`). A stale or concurrent request modifies zero documents and returns `409`.
- Payments follow the single-writer order in `docs/PAYMENT_WORKFLOW.md` §7–§11: conditional
  `pending → paid` on the transaction, and only if that update modified the document is the booking
  mirror updated. The partial unique index `{ booking: 1 }` with
  `partialFilterExpression: { status: 'paid' }` guarantees at most one successful payment per
  booking even under a race (`FR-199`).
- Unique indexes back business rules (e-mail, category name, `transactionId`, paid transaction per
  booking, review per booking). Duplicate-key errors (`11000`) are mapped by the error handler to a
  safe `409` (or the documented status) without exposing raw index or collection internals.
- Soft delete for packages sets `isDeleted: true` and `deletedAt`; history remains resolvable
  (`FR-114`, Pending #13 for final strategy). Bookings, transactions and reviews are never hard
  deleted; users are deactivated rather than deleted.

### 8.4 Projection and logging

- Use explicit projections/DTOs on every read that reaches an API response. Public catalogue and
  package-detail queries select only public package fields, embedded menu items, category and the
  manager's public business profile — never customer data, manager personal e-mail/phone beyond the
  documented business contact fields, or internal flags.
- `reviews` public lists expose reviewer name and image plus package info only (`BR-065`).
- Admin/manager list queries fetch only the columns the table needs; detail queries add fields only
  as documented for that endpoint.
- Never log query results, raw documents or connection strings; see §17.

---

## 9. Password and Session Security

### 9.1 Passwords

| Requirement | Detail |
|---|---|
| **Handled only by BetterAuth** | Passwords are hashed and verified by BetterAuth's credential provider. CaterPro code never reads, compares, hashes, re-hashes, e-mails or logs a password (`AUTHENTICATION.md` §13) |
| **Hashing** | Only BetterAuth's supported password hashing is used. Never store plaintext, reversible encryption, MD5/SHA-1 or custom schemes; never add a second password store |
| **Policy** | BetterAuth password validation stays enabled with a configured minimum length; the value is a configuration decision (`AUTHENTICATION.md` §14). The requirement is "appropriate password validation" (`FR-016`); no specific number is fixed by the assignment |
| **Never returned** | No API response, error, log, analytics payload, AI prompt, admin screen or export includes a password, hash or reset token |
| **Client handling** | Password fields use `type="password"`, are never prefilled, never written to URL/query, `localStorage`/`sessionStorage` or console, and are cleared after successful auth. Optional show/hide toggle is UI only |
| **Uniform login errors** | `"Invalid email or password"` for both unknown e-mail and wrong password (`FR-021`). Do not reveal account existence at login or in Forgot-password style flows (none exist) |
| **Rate limiting / brute force** | BetterAuth's built-in rate limiting on auth routes is enabled and configured; login attempts are not logged with the password. No custom lockout logic is added on top unless a documented decision requires it |
| **Registration enumeration trade-off** | Duplicate e-mail registration must return a clear error (`FR-015`, `FR-018`), which necessarily reveals that the e-mail exists. This is an accepted, requirement-driven trade-off; it must not be repeated on login |
| **Not in scope** | No password-reset, e-mail-verification, security-question, breach-list or 2FA feature is designed or implemented. Adding any of them requires a separate design and security review |

### 9.2 Sessions and tokens

| Item | Required behaviour |
|---|---|
| Session store | BetterAuth `session` collection in MongoDB; Express never reads it |
| Session cookie | HttpOnly cookie scoped to the client origin, not readable by JavaScript, never sent to the Express origin. In production it must be `Secure`; `SameSite` set to BetterAuth's supported protective value (confirm configuration for the pinned version — Pending SG-3) |
| Session lifetime | Configured in the BetterAuth auth instance; concrete value pending (`AUTHENTICATION.md` §14) |
| Session refresh | BetterAuth refreshes/re-reads the session on navigation; a valid session survives page reload and hard refresh (`FR-022`, `NFR-043`) |
| Client-side storage | **Nothing auth-related in `localStorage`, `sessionStorage`, IndexedDB or non-HttpOnly cookies.** The JWT lives in memory only, is requested from the BetterAuth JWT plugin when needed and is discarded on logout/expiry. Cached user data is cleared on logout |
| API credential | `Authorization: Bearer <JWT>` header only — never a cookie, never a query parameter, never a custom header that proxies trust |
| Session fixation | Sessions are created by BetterAuth only after successful authentication; the app never accepts a session id/token from a URL or request body |
| Logout | BetterAuth deletes the session document and clears the cookie; client clears memory state and returns to the anonymous UI (`FR-023`, `FR-035`) |
| Previously issued JWTs | Stateless and valid until expiry (see §3.3). Short lifetimes and the per-request DB role/active check limit exposure; no revocation list exists |
| OAuth tokens | Google access/refresh/id tokens stay inside BetterAuth's `account` collection and are never exposed to API responses, client code, logs or AI calls |
| Deactivated accounts | The session may still exist for BetterAuth, but Express rejects every protected request with `403 "Account is deactivated"` on the next call |
| CSRF relevance | Bearer-token API calls are not automatically attached by browsers, so Express endpoints are not cookie-CSRF targets. BetterAuth's own cookie-authenticated routes rely on its origin/trusted-origins protections and SameSite cookies — confirm for the pinned version (Pending SG-3) |

### 9.3 Frontend storage summary

| Data | Allowed location |
|---|---|
| Session | BetterAuth HttpOnly cookie (client origin) managed by the library |
| JWT for Express | In-memory variable in `lib/api.ts` only |
| User profile/UI state | Component state / React Query-style memory; cleared on logout |
| Anything else sensitive (tokens, passwords, payment details) | Nowhere on the client beyond what the current form/request needs |

---

## 10. Environment Variable Protection

### 10.1 Rules

1. **Secrets live only in environment variables / deployment-platform secret settings** — never in
   source code, committed config, README, screenshots, issue tickets, chat logs, AI prompts or
   client bundles (`NFR-036`, `NFR-037`, `RST-013`).
2. **`.env` files are never committed.** `.env`, `.env.local`, `.env.*` (except `.env.example`) are
   listed in `.gitignore` for both client and server. `.env.example` contains variable **names**
   with empty/safe placeholder values and no real secrets (`AGENTS.md` §15).
3. **Only `NEXT_PUBLIC_*` values reach the browser.** Any variable prefixed `NEXT_PUBLIC_` is
   embedded in the client bundle at build time and is public. The only public variable planned is
   `NEXT_PUBLIC_API_URL` (a URL, not a secret). **Never** prefix a secret with `NEXT_PUBLIC_`.
4. **Server-only code reads secrets.** `server/src/config/env.js`, the Next.js BetterAuth server
   config and server-only route handlers read secrets. Never pass them as props to Client
   Components, into `JSON.stringify` payloads, into Redux/React context, into `window` globals or
   into source maps. Client components must not import server config modules.
5. **Startup validation, no value leakage.** `env.js` validates required variables at boot and fails
   fast with an error naming the missing/invalid **variable** (never its value). For the AI adapter,
   missing/invalid provider configuration fails at startup or yields
   `502 "AI service is temporarily unavailable"` without exposing configuration details
   (`AI_INTEGRATION.md` §9.2). A missing database connection string or auth secret must stop the
   affected service from starting.
6. **Separate environments, separate secrets.** Local development, production (and staging, if
   used) have distinct databases, auth secrets, gateway credentials and AI keys. Production
   credentials are not reused locally. Sandbox payment credentials are used for testing, never
   live card data.
7. **Rotation.** If a secret is exposed or suspected exposed (commit, log, screenshot, chat, public
   build artifact), rotate it at the provider, update the deployment environment and invalidate old
   values. AI keys and gateway keys are rotated independently. Ownership and procedure are
   **Pending SG-10** (§17.6).
8. **No secrets in URLs.** Secrets never appear in query strings, redirect URLs, referrers or
   client-side telemetry; that would place them in logs and browser history.
9. **Runtime reads.** Server configuration is read from the environment at process start (or per
   the hosting model), not compiled into shared code; changing `NEXT_PUBLIC_*` requires a client
   rebuild while server secrets are changed in the platform settings and redeployed/restarted.
10. **No logging of environment objects.** Never log `process.env`, the whole config object or
    error objects that embed connection strings/keys; log only the names of missing variables
    (§17).
11. **Access to secrets is limited.** Only people who deploy/administer the project should be able
    to read the hosting/DB provider environment settings (process recommendation). The README uses
    credential placeholders; the assignment submission fields (Admin Email, Admin Password) are the
    only place the Admin login is reported, and how the initial Admin account is provisioned is
    **Pending SG-6**.

### 10.2 Variable inventory (indicative cross-check)

Exact names are listed in `docs/ENVIRONMENT_VARIABLES.md` (document index: `AGENTS.md` §4.1) and
confirmed at implementation in each package's `.env.example`. The names below are those already used
in the project documents.

| Variable (indicative) | Read by | Secret? | Notes |
|---|---|---|---|
| `BETTER_AUTH_SECRET` | Next.js / BetterAuth (server-side only) | **Yes** | Signs/encrypts auth data; never exposed to the browser or Express |
| `BETTER_AUTH_URL` | BetterAuth and Express | No (config) | The client origin; Express uses it to locate `${BETTER_AUTH_URL}/api/auth/jwks` |
| Google OAuth client ID / client secret (names per BetterAuth/Google docs) | BetterAuth (server-side) | Client secret **yes** | Redirect URI must match the deployed client origin exactly |
| Database connection string (e.g. `MONGODB_URI`) | Express | **Yes** | Dedicated least-privilege DB user; never logged |
| Express CORS origin (e.g. `CLIENT_ORIGIN`) | Express | No (config) | Single allowed origin (§11); no wildcard |
| `NEXT_PUBLIC_API_URL` | Client (public) | No | **Only public variable**; contains no secret |
| `NODE_ENV`, `PORT` | Express | No | `NODE_ENV=production` on the deployed server |
| Payment credentials — provider-specific store ID/password or secret key and webhook signing secret | Express payments adapter | **Yes** | Provider **Pending #1**; names and sandbox/live flags confirmed when chosen |
| `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, `AI_TIMEOUT_MS`, `AI_MAX_OUTPUT_TOKENS`, `AI_RATE_LIMIT_*` | Express AI adapter/config | `AI_API_KEY` **yes**; others config | Provider **Pending #2**; thresholds Pending AI-1; timeout/output caps Pending AI-2; never `NEXT_PUBLIC_*` |
| JWT issuer/audience and BetterAuth JWT-plugin options (names TBD) | BetterAuth and Express | No | Values pending (`AUTHENTICATION.md` §14) |

---

## 11. CORS Configuration

### 11.1 What CORS does and does not do

CORS is a **browser-enforced policy** that decides whether JavaScript from the client origin may
read responses from the API origin. It is **not authentication or authorization**: curl, scripts
and server-side tools ignore it. The real protection is `verifyToken` + `requireRole` + ownership
checks; CORS only stops a hostile web page from making authenticated cross-origin browser requests
with the user's token.

### 11.2 Express API (server side)

| Requirement | Rule |
|---|---|
| Origin allowlist | Exactly one configured client origin from server env (`CLIENT_ORIGIN`; see `docs/ENVIRONMENT_VARIABLES.md`). Match scheme + host + port exactly. Never `origin: '*'`, never `origin: true`, never reflect arbitrary `Origin` headers |
| Environment values | Local: the local client URL (e.g. `http://localhost:3000`). Production: the deployed HTTPS client origin only — no `localhost`, no wildcard subdomains, no unlisted preview URLs. Example values only; actual values live in env config |
| Methods | Allow only the methods the API uses: `GET, POST, PATCH, DELETE` (plus automatic `OPTIONS` preflight) |
| Headers | Allow `Content-Type` and `Authorization` only; do not reflect arbitrary requested headers |
| Credentials | Do **not** enable `Access-Control-Allow-Credentials`. The API uses a Bearer token sent explicitly by `lib/api.ts`, not cookies. If credentials were ever enabled, wildcard origins must never be used |
| Preflight | `OPTIONS` is answered by the CORS middleware without requiring a JWT and returns no data. Actual requests still pass `verifyToken` |
| Error responses | CORS headers are applied consistently so the browser client can read `4xx`/`5xx` JSON error envelopes from allowed origins instead of seeing opaque CORS failures (`NFR-040`) |
| Disallowed origins | No `Access-Control-Allow-Origin` header is returned; no data is intentionally exposed. Requests are rejected by the browser; non-browser requests are handled by auth |
| No credential/cookie sharing | The BetterAuth session cookie is scoped to the client origin and never travels to the Express origin. `lib/api.ts` never sets `credentials: 'include'` for API calls |

### 11.3 BetterAuth / Next.js side

- BetterAuth `trustedOrigins` contains only the deployed client origin (and the local development
  origin for local work). Production callbacks fail closed if the origin is missing (`NFR-040`).
- Google OAuth redirect URIs registered in Google Cloud match the deployed client origin exactly;
  no wildcard redirect URIs.
- Any same-origin Next.js route handlers/Server Actions must verify the caller's session/origin;
  no sensitive action should rely solely on the browser's cookie being present without BetterAuth's
  checks.
- The JWKS endpoint (`/api/auth/jwks`) serves public keys only — never private keys, session data or
  configuration.

### 11.4 Production verification

After deployment confirm from the production browser origin: login, dashboards, payment and AI
requests succeed with no CORS error; requests from a different origin are blocked by the browser;
preflight responses list only the configured origin/methods/headers (`TESTING_STRATEGY.md` SEC-21,
ACC-15; `NFR-040`).

---

## 12. Rate Limiting

### 12.1 What is limited now and what is recommended

| Surface | Requirement | Status / reference |
|---|---|---|
| BetterAuth auth endpoints (`/api/auth/*`) | Enable BetterAuth's built-in rate limiter and configure it per the pinned version's documentation (applies to sign-up, sign-in, token/session endpoints) | Required in `AUTHENTICATION.md` §13; exact thresholds Pending SG-3 |
| `POST /api/v1/ai/chat` | Per-authenticated-user rate limiter in Express (`middleware/rateLimitAi.js`), keyed by the verified `req.user.id` — never by a body field or raw IP | Required (`AGENTS.md` §11, `AI_INTEGRATION.md` §12); mechanism **Pending A3**, threshold/window **Pending AI-1** |
| Payment initiation | The business-level in-flight guard already prevents duplicate concurrent sessions per booking (`409 "A payment for this booking is already in progress"`, `PAYMENT_WORKFLOW.md` L3). A per-user request limiter is optional hardening | Recommended, **Pending SG-2**; must not block a legitimate retry after a `failed` transaction |
| Payment callback (`POST /payments/callback`) | **Must not be blocked by a user-keyed limiter** — it carries no JWT and gateways legitimately retry callbacks. Its protection is signature + server-to-server verification + idempotent conditional updates | Provider-specific IP allowlist/raw-body handling **Pending #1**; if an edge limiter is added, allow gateway retries |
| Other `/api/v1` endpoints | Not required by the assignment; a general API limiter is recommended defence-in-depth against scripted abuse | **Pending SG-2**; never a substitute for auth/RBAC |
| Public reads (`/packages`, `/categories`, `/reviews`) | Input bounds already limit query cost (`search` ≤ 100 chars, `limit` ≤ 50, escaped regex); caching/CDN can reduce load | Optional hardening; no decision yet |

### 12.2 Behaviour and ordering

- The AI limiter runs after authentication/authorization (keyed by `req.user.id`) and before the
  controller; the architecture diagram places it after validation, while `AI_INTEGRATION.md` §8
  allows it before the controller — either order is acceptable provided `verifyToken` and
  `requireRole` always come first and invalid input never reaches the provider.
- Exceeding a limit returns the standard envelope with
  `429 { "success": false, "message": "Too many requests. Please try again shortly." }`. No internal
  identifiers, thresholds or stack details are returned. A `Retry-After` header may be added if the
  chosen implementation supports it.
- The UI disables duplicate sends while an AI request is in flight; the server limiter is the real
  control.
- Limit responses must not reveal whether a given user exists or expose internal keys.
- Configuration values (threshold, window) are configurable via environment variables where
  relevant (`AI_RATE_LIMIT_*`), not scattered as magic numbers; chosen values are documented once
  decided.
- Logging records the event type/route/status only — never the token or key used to derive the
  limit key (§17).

### 12.3 Known limits

- In-memory limiters count per server instance; with multiple instances the effective limit is
  approximate (Pending AI-1/A3 for mechanism).
- Behind a hosting proxy, IP-based limits are only meaningful if `trust proxy` is configured
  correctly so `X-Forwarded-For` cannot be spoofed (Pending SG-5). User-id-keyed limits do not
  depend on client IP.
- If guest access to the AI assistant is ever approved (Pending A5), the limiter would have to be
  keyed differently (e.g. IP) with spoofing caveats — that is a design change, not a config tweak.
- If the AI provider reports its own quota/rate limit, the HTTP status mapping is **Pending AI-3**.
- Rate limiting reduces brute force, credential stuffing and cost abuse but cannot guarantee
  availability against distributed attacks and is not a security certification.

---

## 13. Payment Security

Payment rules come from `AGENTS.md` §5.3, `docs/PAYMENT_WORKFLOW.md` and `FR-179`–`FR-199`. Security
never depends on the browser or the user's good behaviour.

### 13.1 Model and non-negotiables

- Full amount, single transaction, **only after** the booking is `completed` (`FR-182`, `FR-183`,
  `FR-186`, `FR-197`). No advance, partial, instalment or negotiated payment (`RST-001`, `FR-185`).
- The payable amount is `booking.totalAmount`, stored on the booking at request time
  (`pricePerPerson × guestCount`, snapshot design pending #4). For this document the stored
  `totalAmount` is the single source of truth.
- Currency `BDT` is stored on the transaction (exclusive-currency confirmation pending Q10).
- Only the **owning customer** may initiate payment; role `customer` + ownership from the verified
  token, never from the body (`FR-009`, `FR-183`).
- Only verified server-side gateway confirmation can set `paid`. No manager or admin endpoint sets
  `paymentStatus`, and no request body field is accepted for it (`FR-198`, `RST-004`).
- At most one successful (`paid`) transaction per booking (`FR-190`, `FR-199`, `RST-007`).
- Booking status and payment status remain independent: completing an event never marks it paid; a
  verified payment never changes `bookingStatus` (`BR-039`).

### 13.2 Initiation (`POST /api/v1/payments/initiate`)

Server-side preconditions, in order (`PAYMENT_WORKFLOW.md` §5.1):

1. Valid JWT of a customer (`verifyToken` → `requireRole('customer')`), account active.
2. Booking exists and belongs to `req.user.id`; otherwise `403`/`404`.
3. Booking is `completed`; otherwise `409 "Payment is available only after the booking is completed"`.
4. No `paid` transaction / `paymentStatus !== 'paid'`; otherwise `409 "This booking has already been paid"`.
5. No active `pending` transaction for the booking; otherwise `409 "A payment for this booking is already in progress"` (double-click / two tabs guard).
6. Body is strictly `{ "booking": "<id>" }`; `amount`, `totalAmount`, `pricePerPerson`, `currency`,
   `status`, `transactionId` or any other field is rejected with `400` (`RST-005`).

Then: generate a unique server-side `transactionId` (`FR-188`); persist the `pending` transaction
with `amount = booking.totalAmount`, currency `BDT` and the customer/manager/booking references
**before** calling the gateway; create the gateway session with server-configured credentials and
the stored amount (never a client value); return the `pending` transaction id and gateway URL.
If the gateway call fails or times out: mark the transaction `failed` (conditional from `pending`),
leave the booking's `paymentStatus` unchanged and return `502 "Payment gateway is temporarily
unavailable"`; a retry creates a **new** transaction with a new `transactionId`.

### 13.3 Callback / IPN (`POST /api/v1/payments/callback`)

This endpoint is public at the HTTP level (no user JWT) and must never be reachable as a
customer-facing action. A caller is authenticated by **verification, not trust**
(`PAYMENT_WORKFLOW.md` §7–§8, `FR-191`):

| Condition | Check (V-number in `PAYMENT_WORKFLOW.md` §7.1) |
|---|---|
| Callback is from the gateway | V1 — validate the provider's signature where offered **and** perform a direct server-to-server verification/query back to the gateway before any state change |
| Transaction exists | V2 — look up by `transactionId`; unknown → no state change (`404`, or `200` without processing if the provider requires it — Pending #1) |
| Transaction is still `pending` | V3 — if already `paid`, acknowledge idempotently and do not write again; if already `failed`, no write through the pending guard (record for reconciliation — Q9) |
| Gateway confirms success for this transaction and reference | V4 — use the verification response, never the callback body alone |
| Amount matches | V5 — gateway amount = stored transaction `amount` = stored `booking.totalAmount`; a lower or higher amount is **never** accepted as partial or full payment; transaction becomes `failed`, booking unchanged, incident flagged |
| Currency matches | V6 — gateway currency = transaction currency (`BDT`) |
| Booking still completed | V7 — otherwise refuse settlement |
| No other paid transaction | V8 — checked in the condition and enforced by the partial unique index `{ booking: 1 }` where `status: 'paid'` |
| Single winning write | V9 — the conditional `pending → paid` update must affect exactly one document; zero modified documents means no `paid` write (idempotent acknowledgement) |

Order of operations: verify (V1) → load transaction (V2) → conditional update
`transactions.findOneAndUpdate({ _id, status: "pending" }, { $set: { status: "paid", paidAt,
paymentMethod, gatewayReference, gatewayResponse: sanitised } })` → **only if modified** set
`bookings.paymentStatus = "paid"` (single writer, V3/V7/V8). A verified failure/cancellation moves
the transaction `pending → failed` and sets `booking.paymentStatus = "failed"`; the booking stays
`completed` and payable via a new transaction (`FR-189`, `BR-053`). The payments service is the only
writer of payment status and transaction records.

Callback response handling (adapter-level details are provider-specific — **Pending #1**):

| Case | Response / effect |
|---|---|
| Valid success or verified failure callback | `200` acknowledgement; conditional state change |
| Already `paid` (repeat/delayed) | `200` idempotent; no second write |
| Already `failed` | `200`, no write through pending guard; reconciliation (Q9) |
| Unknown `transactionId` | `404` (or `200` without processing per provider) |
| Invalid signature, malformed payload, forged callback | No state change; `400`/`401`; incident logged (never any secret/payload) |
| Gateway verification endpoint unreachable | Transaction stays `pending`, booking unchanged; callback answered with an error (`502`/error response per adapter) so the gateway may retry |
| Amount/currency mismatch | Not paid; transaction `failed`; `200` acknowledgement; flagged for review |
| Two different pending transactions race to paid | Conditional updates + partial unique index leave exactly one `paid` |

Implementation notes:

- If the chosen provider signs the raw request body, the raw body must be preserved for that route
  before JSON parsing (provider-specific — **Pending #1**); the adapter owns that parsing.
- Gateway verification must use the configured gateway endpoint over HTTPS with server-side
  credentials; never follow a URL supplied in the callback.
- The browser redirect back to the client (success/failure/cancel URL) is **never proof of
  payment**. The result page only displays the status read from the API (`GET /bookings/:id` or
  `GET /payments/:id`); editing the return URL or query string changes nothing (`FR-191`,
  `EC-14`).

### 13.4 Payment secrets, data and storage

- Gateway store credentials, secret keys, webhook signing secrets and sandbox/production flags live
  only in Express environment variables (§10); never in the browser, client bundle, logs, README or
  repository. The gateway session-creation and verification calls are made server-side only.
- CaterPro must never collect, transmit through its own forms, store or log card numbers, CVV,
  expiry data, PINs or full gateway credentials. Card entry occurs on the gateway's hosted page;
  `gatewayResponse` stores only sanitised verification fields (status, reference, method, amount,
  currency, timestamps) — no raw provider payloads with credentials.
- `Authorization` headers, JWTs, gateway secrets and raw callbacks are never logged. Verification
  failures/mismatches are logged as incidents (transaction id, reason code, timestamp) for review.
- Passwords and payment secrets are never sent to the AI provider; the assistant is read-only and
  cannot initiate, verify or modify payments (`BR-094`).
- Payment endpoints use the same HTTPS, CORS, strict Zod and error-envelope rules as the rest of
  the API. Gateway/provider failures return fixed friendly messages (`502`/`504`); raw provider
  errors are never forwarded.

### 13.5 Refunds, disputes and known limitations

- **Pending #8:** no refund workflow, actor or trigger is defined. `refunded` exists only as a
  payment status value for display/filtering. No refund endpoint, button or status transition may
  be implemented until the decision is recorded.
- **Pending Q8/Q9:** expiry/reconciliation of abandoned `pending` attempts and handling of a late
  verified success after `failed` are open. The in-flight guard can otherwise leave a customer
  blocked after abandoning the gateway page.
- The security of card data on the gateway page, and PCI DSS obligations, belong to the chosen
  payment provider; using a hosted gateway does not by itself make CaterPro "PCI certified" and no
  such claim is made.
- Production payment must be verified end-to-end in the deployed environment with the chosen
  provider's live/sandbox configuration (`NFR-044`; `PAY-29` is blocked until #1 is decided).

---

## 14. AI API Key Protection

The CaterPro Assistant is called only from the Express backend through a provider adapter
(`services/ai/provider.js`). The browser talks only to `POST /api/v1/ai/chat`
(`AI_INTEGRATION.md` §9, §13; `SYSTEM_ARCHITECTURE.md` §10).

### 14.1 Key handling

- `AI_API_KEY` exists only in Express server environment variables, is read by the server config at
  startup, and is passed only to the provider adapter. It is never `NEXT_PUBLIC_*`, never referenced
  in client code, never included in source maps, API responses, error messages, logs, metrics,
  system-instruction text or grounding context, and never sent in a prompt to the provider.
- The provider SDK/HTTP client and its configuration live only in the server adapter. No provider
  SDK, key or endpoint is shipped to the browser; the frontend receives only the reply text or the
  standard error envelope.
- Missing or invalid provider configuration fails at startup, or returns
  `502 "AI service is temporarily unavailable"` (or the documented mapped error) without exposing
  configuration values or provider internals (`AI_INTEGRATION.md` §9.2).
- Separate keys for development and production where the provider allows it; rotate on exposure.
  Apply provider-side key restrictions/quota limits if the chosen provider supports them.
- `.env.example` lists AI variable names with no values; real keys live only in git-ignored env
  files or hosting secret settings. Never log the provider request headers (they carry the key).

### 14.2 Request authorization and input limits

- `POST /api/v1/ai/chat` requires a valid BetterAuth JWT and role `customer` (`verifyToken` →
  `requireRole('customer')`), unless **Pending A5** later allows guest access with a revised
  limiter design. Deactivated accounts are rejected by `verifyToken`.
- Pipeline: `verifyToken` → `requireRole` → strict Zod validation → per-user rate limiter →
  controller/service (limiter may sit immediately before the controller per `AI_INTEGRATION.md`
  §8; auth always precedes it and invalid input never reaches the provider).
- Strict schema accepts only `{ message, history? }`: `message` 1–1000 characters, `history` at
  most 20 entries of 1–2000 characters with roles `user`/`assistant` only. Unknown fields —
  including `model`, `systemPrompt`, `apiKey`, `packages`, `tools` — are rejected with `400`.
- Errors are mapped to the documented codes: `400` validation, `401`/`403` auth, `429` own rate
  limit, `502` provider unavailable/invalid response/blocked, `504` timeout, `500` unexpected. Raw
  provider errors, request ids, keys and payloads never reach the client.

### 14.3 Prompt and grounding safety (prompt-injection mitigation)

- The **system instruction is a server-side constant**; user text (`message` and `history`
  contents) is passed only as conversation content in its own role and is never concatenated into
  or substituted into the system instruction (`AGENTS.md` §11).
- Grounding data is loaded server-side from MongoDB on every request through the package service:
  only packages that are `isVisible: true` and `isDeleted: false`, projected to the public fields
  in `AI_INTEGRATION.md` §6.1, plus static platform rules (§6.2). Client-supplied package data is
  never accepted. The context excludes customer/manager personal data, bookings, payments, user
  ids, e-mails, phones, JWTs and secrets (`AI_INTEGRATION.md` §6.3).
- No tools, functions or write operations are exposed. The assistant is read-only: it cannot
  create, change or cancel bookings, payments, packages or users, and "book this for me" requests
  are declined (`BR-094`, `RST-010`).
- The provider reply is returned as plain text and rendered by React as text — never inserted as
  raw HTML (`dangerouslySetInnerHTML` is prohibited for AI output) and never executed as an
  instruction. The service does not write AI output to the database; conversation history stays in
  the browser (server-side persistence is Pending A2).
- Grounding and instruction rules are evaluated with the scenario set in `AI_INTEGRATION.md` §15.4
  and `TESTING_STRATEGY.md` §12 (`AI-01`–`AI-16`): budget/guest-count fit, hidden/deleted-package
  traps, injected instructions, invented-price refusal.
- **Residual risk:** prompt injection cannot be eliminated for probabilistic language models.
  These controls reduce the impact to misleading text only (no tools, no private data, no secrets,
  read-only behaviour); they do not "make prompt injection impossible". The model's answers are
  not a security boundary — amounts and statuses remain server-computed.

### 14.4 Data sent to the provider and logging

- Only the message, recent history, public package facts and static platform rules are sent. The
  user's name, e-mail, id, JWT, bookings, payment records and other users' data are not included.
- Sending a customer's message to the selected provider is inherent to the feature; that provider's
  data-retention/training terms must be checked when the provider is chosen (**Pending #2 /
  AI-4**).
- Server logs record errors and status only — never the API key, Authorization header, JWT,
  cookies, full prompts or full provider payloads. Message-content debug logging is off by default;
  if ever enabled it is treated as personal data (`AI_INTEGRATION.md` §13, §17).
- Verification tests: key absent from the client bundle, browser network traffic and logs
  (`SEC-20`, `AI-14`, `S1`–`S5` in `AI_INTEGRATION.md` §15.3).

---

## 15. Sensitive Information Handling

### 15.1 What may be collected and returned

- Collect only fields defined in `docs/DATABASE_SCHEMA.md` (name, e-mail, profile image URL, phone,
  address, business details, booking event details, review content, AI messages as supplied).
  Never add "just in case" fields; never collect card data or government IDs.
- Every API response is an explicit projection of the API contract. Never serialise a whole user
  document, BetterAuth account/session record or raw Mongoose document.
- **Never returned to any client:** password hashes, OAuth access/refresh/id tokens, session
  records or cookies, `BETTER_AUTH_SECRET`, database connection strings, gateway credentials or
  webhook secrets, `AI_API_KEY`, provider raw responses/errors, system-prompt text or internal
  grounding payloads, unsanitised `gatewayResponse`, stack traces, internal file paths, other
  users' records.
- Customers see their own profile; customers receive `403` on `/profiles/business`; no admin
  profile route exists (Pending #6). Promoted/demoted roles never copy old-role data to new roles.
- Public pages and endpoints are limited to visible, non-deleted packages with their category,
  menu, additional information and manager **business** profile, categories, and review excerpts
  (reviewer name + image, package). Public reviews/packages expose no customer e-mail, phone or
  address and no manager personal e-mail (`BR-065`, `BR-086`, `TESTING_STRATEGY.md` API-18).
  Business contact details shown on package details (`FR-073`) are intentional public data.

### 15.2 Exposure by role (summary)

| Data | Customer | Manager | Admin | Public |
|---|---|---|---|---|
| Own profile | Read/update own fields only | Read/update own personal + business fields (own only) | No profile page (session info only) | — |
| Packages and menus | Visible packages; own bookings keep package reference | Own packages incl. hidden/soft-deleted states per contract; visible packages | All packages incl. hidden/soft-deleted (`includeDeleted`) | Visible, non-deleted only |
| Bookings | Own bookings only | Bookings for own packages only | All bookings (read-only oversight) | — |
| Transactions / payments | Own payments only | Transactions for own bookings | All transactions | — |
| Analytics | Own summary | Own manager metrics | Platform metrics | — |
| AI chat | Own messages only; history kept in browser, sent per request | Not available (customer role) | Not available | Not available (Pending A5) |

### 15.3 Client-side and browser handling

- Auth material rules are in §9.3: JWT in memory only; nothing auth-related in
  `localStorage`/`sessionStorage`/IndexedDB/non-HttpOnly cookies; session cookie HttpOnly and
  scoped to the client origin.
- Sensitive data (tokens, passwords, payment data, other users' details) never appears in URL query
  strings, fragments, `document.title`, browser history beyond the route path, error messages or
  frontend logs. Personal data is not written to the console.
- Cached user data is cleared on logout and after account switch; the UI must not show a previous
  user's data while the next session loads.
- Rendering: React escapes text by default. User-controlled content (package names/descriptions,
  menu items, reviews, profile names, AI replies, error messages) is rendered as text; no
  `dangerouslySetInnerHTML`, `innerHTML` or raw HTML from API/AI responses. URLs from user input
  are validated to `https://` (or `http://` only if explicitly permitted) before being used as
  links/images — reject `javascript:`, `data:`, `file:` and protocol-relative surprises.
- Images are URL fields until storage is decided (**Pending #7**; `A4`). Do not build server-side
  fetching or previews of arbitrary user-supplied URLs (SSRF); constrain `next/image` remote hosts
  through an explicit `remotePatterns` allowlist; show a fallback when an image fails.
- Test and demo accounts use synthetic data; no real personal data in the repository, test
  fixtures, screenshots or logs (`TESTING_STRATEGY.md` §20).

### 15.4 Data at rest, in transit and lifecycle

- **In transit:** HTTPS/TLS for every browser↔client, browser↔API, client↔BetterAuth, server↔MongoDB,
  server↔gateway and server↔AI-provider connection in production. No secrets or personal data over
  plain HTTP. The payment gateway's hosted page is HTTPS. Cookies are `Secure` in production.
- **At rest:** MongoDB access is limited to the server with least-privilege credentials (§8.1);
  database/provider encryption at rest is a deployment setting of the chosen database host
  (**Pending SG-8**); backups and hosting access follow the same least-privilege rule.
- **Retention:** booking, payment and review history is kept for the platform's records (no hard
  delete of bookings/transactions; packages soft-deleted; managers deactivated). The assignment
  specifies no retention period, deletion, export or "right to be forgotten" flow; none is invented
  — these are **Pending SG-7**.
- **Third parties:** data is shared only with Google (OAuth, via BetterAuth), the payment gateway
  (payment processing), the AI provider (message/history + public package facts) and the hosting/
  database providers. No analytics/tracking scripts or e-mail marketing tools are added without a
  documented decision (`AGENTS.md` §3, `OPT-002`). The footer newsletter is UI-only and sends
  nothing (`FR-041`, `RST-011`).

---

## 16. Error Response Safety

### 16.1 Error envelope contract

Every failed API request returns the standard JSON envelope
`{ "success": false, "message": "…", "errors"?: [ { "field": "…", "message": "…" } ] }`
(`API_DOCUMENTATION.md` §2.2, §2.5). `errors[]` appears **only** on `400` validation failures.
No endpoint returns HTML, plain text, a framework default error page, a redirect to an error page,
stack traces, SQL/NoSQL fragments, file paths or environment values in a response (`NFR-032`,
`NFR-033`).

| Status | Message contract | When |
|---|---|---|
| `400` | `"Validation failed"` + `errors[]` (also safe messages for malformed JSON / invalid id) | Zod validation failed, unknown/forbidden field, malformed JSON, invalid ObjectId |
| `401` | `"Authentication required"` / `"Invalid or expired token"` | Missing/malformed or invalid/expired JWT |
| `403` | `"You do not have permission to perform this action"` / `"Account is deactivated"` | Wrong role, resource not owned, deactivated account |
| `404` | `"Resource not found"` | Missing record or unknown API route |
| `409` | Endpoint-specific safe message (e.g. `"Payment is available only after the booking is completed"`) | Invalid state transition, duplicate, conflict |
| `429` | `"Too many requests. Please try again shortly."` | AI (and any future) rate limit |
| `502` | `"Payment gateway is temporarily unavailable"` / `"AI service is temporarily unavailable"` | Gateway or AI provider failure/invalid response |
| `504` | `"AI service took too long to respond"` | AI provider timeout (`AI_INTEGRATION.md` §11) |
| `500` | `"Something went wrong on our side"` | Any unexpected failure |

The error code table in `docs/API_DOCUMENTATION.md` §2.5 is the reference; if a new endpoint needs a
new message or status, the API document is updated first.

### 16.2 Single error path

- Controllers are wrapped by the async helper (`asyncHandler`) so rejected promises reach the global
  error handler instead of crashing the process or hanging the request (`SYSTEM_ARCHITECTURE.md`
  §5, §11).
- Services signal expected failures with the shared `AppError(status, message)` (plus optional field
  errors for validation) — never by returning error objects to the controller.
- The global `notFound` handler returns the JSON `404` envelope for any unmatched path under the API
  router. It must not list routes or reveal whether a path pattern exists.
- The global `errorHandler` is the **single** place that formats error responses. It runs last and
  maps:

| Raised error | Mapped response |
|---|---|
| `ZodError` (from `validate`) | `400 "Validation failed"` with `errors[]` |
| `AppError` | Its status and safe message |
| Mongoose `ValidationError` | `400` with a safe field summary — never the raw Mongoose message if it includes schema internals |
| Duplicate key (`code === 11000`) | `409` with an endpoint-appropriate safe message (e.g. duplicate category name); no index or collection name |
| `CastError` / invalid ObjectId | `400` validation-style error; with Zod id checks this should not occur for client input |
| Malformed JSON (`SyntaxError` from the body parser) | `400 "Validation failed"`-style envelope, no parser internals or body excerpt |
| Payload too large (`entity.too.large`) | `413` or the documented `4xx` envelope (confirm code with SG-2) |
| Anything else (programming error, unexpected DB/network failure) | `500 "Something went wrong on our side"`; the real error and stack go to server logs only |

- When a response has already been sent, the handler delegates to Express's default handler and must
  not attempt a second write.

### 16.3 Never disclosed in a response

- Stack traces, source file paths, line numbers, dependency versions, internal hostnames, database
  connection strings, collection/index names, query shapes or schema validation internals beyond the
  safe field message.
- Raw JWT verification reasons (expired vs. bad signature vs. wrong issuer are not itemised for the
  caller), JWKS URLs, key ids, `BETTER_AUTH_SECRET` configuration details or whether a user exists
  beyond the uniform login message (`FR-021`).
- Raw gateway errors, gateway request/response payloads, signature-validation details, provider
  status codes, provider request ids, API keys, model names/configuration or system prompts.
- Request bodies, headers, cookies, tokens, passwords, environment variables, internal debug flags or
  server-side log contents.
- Whether an unexpected failure happened in validation, a service, MongoDB or an adapter — the
  `500` message is identical for all.

Development mode follows the same response contract. Stack traces are written only to server logs
(in development) and never included in an HTTP response in **any** environment (`NFR-032`, `NFR-033`,
`API_DOCUMENTATION.md` §2.2).

### 16.4 State and response consistency

- An error response must leave data unchanged unless the endpoint contract says otherwise. A
  rejected validation/auth/ownership check performs no write. A failed gateway initiation marks
  only the pending transaction `failed` as documented (`PAYMENT_WORKFLOW.md` §5.2) — the booking is
  untouched.
- `403` vs. `404`: the API contract specifies `403` for wrong role or non-ownership, and `404` for
  missing records. This means an authenticated caller can tell that an id exists but is not theirs
  (`BR-084`). That trade-off is part of the documented contract, not a bug to fix ad hoc; changing it
  would require updating `API_DOCUMENTATION.md` and the authorization tests first.
- Error responses from CORS-allowed origins still carry CORS headers so the browser can read the JSON
  envelope instead of reporting an opaque network error (`NFR-040`).
- The public gateway callback route returns only what the provider integration needs to acknowledge
  or retry the notification (provider-specific — **Pending #1**). It never echoes the callback body,
  verification response, signature check result or internal error.

### 16.5 Frontend error handling

| Received | UI behaviour |
|---|---|
| `400` with `errors[]` | Map each `field` to its form field message; unmatched issues become a form-level alert or toast. Never render the raw array as HTML |
| `401` | Attempt one silent JWT refresh from BetterAuth and retry the request once; if it still fails, show the sign-in prompt. No retry loop. The page does not discard unsaved non-sensitive state silently where it can be helped |
| `403` | Show the meaningful access-denied state or route to the unauthorized page (`FR-044`); explain that the account or role lacks access — not which authorization check failed |
| `404` | Show the designed not-found/empty state with a link back |
| `409` | Inline/toast message from the server's safe `message` (e.g. booking no longer pending, already paid) and refresh the affected data |
| `429` | Toast/inline "try again shortly"; re-enable input when appropriate |
| `502` / `504` | Friendly inline message plus a retry action for the affected operation (payment initiation, AI reply); do not claim success |
| `500` or network failure | Friendly generic error with retry; report nothing about the server internals |
| Route render failure | Route-level error boundary (`error.tsx` per the architecture plan) with a reset/retry action and navigation home |

- The API helper (`client/lib/api.ts`) parses the envelope once into a typed error object; components
  do not call `fetch` directly or parse raw error bodies ad hoc (`AGENTS.md` §10).
- Payment result screens read status from the API; URL query parameters are never rendered as proof
  of payment (§13.3).
- Client-side logging of error objects is limited to safe fields; full response objects, headers or
  tokens are not written to the browser console in production.
- Verification anchors: `TESTING_STRATEGY.md` §17 (`ERR-*`), §16 `SEC-31`, §9 `VAL-*`, §10/§11
  workflow conflicts.

---

## 17. Logging, Monitoring and Incident Response

### 17.1 Principles

1. **Logs are for operators, not users.** Users see the envelope message; logs hold the diagnostic
   detail needed to investigate.
2. **Never log secrets or sensitive payloads.** If a field is Secret or Restricted in §2.2, it does
   not go into a log line, exception message, stack context, metric label or log search index.
3. **Minimise and structure.** Log event name, route, outcome, status, duration, non-sensitive ids
   and error class as separate structured fields. Structured logging is recommended; the actual
   logger (if any) is not yet chosen — **Pending SG-4** (no logging dependency is installed or
   decided; `AGENTS.md` §3).
4. **Environment-aware verbosity.** Production runs at `info`/`warn`/`error`; `debug` is off by
   default. Development logs may contain stack traces but still never secrets, passwords or tokens.
5. **Honest scope.** The assignment requires graceful error handling (`NFR-032`, `NFR-033`) and
   `AGENTS.md` §11 requires no secret logging; it does not require a SIEM, an audit-log collection
   or alerting stack. None exists in the data model and none is claimed here.

### 17.2 What must never be logged

| Data | Examples |
|---|---|
| Credentials | Passwords, password hashes, reset/verification tokens, OAuth authorization codes/access/refresh/id tokens, `BETTER_AUTH_SECRET` |
| Client auth material | `Authorization` header, Bearer JWTs, `Cookie`, `Set-Cookie`, BetterAuth session tokens, full `req.headers` |
| Provider secrets | Gateway store password/secret key/webhook signing secret, `AI_API_KEY`, raw provider request headers (they contain keys) |
| Secrets/config | Database connection strings, `process.env` dumps, the full validated config object, Google client secret |
| Payment data | Card numbers, CVV, expiry, PINs, bank details, raw gateway callback payloads, raw verification responses, signatures |
| Sensitive content by default | Full request/response bodies on auth, profile, booking, payment or AI routes; AI prompts vs. replies content unless explicitly enabled under AI-8 with a retention decision; other users' personal data |
| Internal details in user-facing logs | Stack traces or DB errors shown in UI, not even in development builds shipped to testers |

### 17.3 What should be logged

| Event | Safe fields (examples) | Notes |
|---|---|---|
| Startup / config check | Environment name, port, missing/invalid variable **names** only | Never values; fail fast (`env.js`) |
| Request summary (middleware) | Method, route pattern (not query values with personal data), status code, duration, timestamp, generated request id | No headers, no bodies, no cookies. `search`/query strings are omitted or reduced to presence/length; IP addresses are avoided or treated as personal data (SG-4) |
| Auth events (client side / BetterAuth as available) | Sign-in success/failure count, sign-out event, OAuth callback outcome | BetterAuth handles its own logs; the app must not duplicate credential material or tokens |
| Authorization denials | Route pattern, caller user id (internal), role, denial type (`role`, `ownership`, `inactive`) | Never the full target document; helps detect IDOR probing (`SEC-28`) |
| Validation failures | Route, status `400`, field names only | Do not log rejected values; they may contain secrets or HTML payloads |
| Booking workflow | Action (accept/reject/cancel/progress), booking id (internal reference or masked id), actor user id, resulting status | State transitions are already persisted in the booking record; logs add diagnosis |
| Payment | Initiation outcome, internal transaction reference / gateway reference, verified callback outcome, mismatch/duplicate/idempotent result, provider failure class | Never raw callback or verification payload, secret or amount-bearing provider request. Mismatch and forged-callback attempts are logged as security incidents with reason codes (V-number) |
| AI request | User id (internal key for limiter), outcome (`ok`, `timeout`, `rate_limited`, `provider_error`, `invalid_output`), duration, status | Message and reply content are **not** logged by default; if product wants it, that is **Pending AI-8** with a retention decision and user notice |
| Unexpected errors | Error class/name, safe message, stack (server logs only, development or restricted production logs), request id, route, user id where known | The `errorHandler` logs the real error and returns the generic `500`; never logs the request body |

### 17.4 Redaction and implementation rules

- Never pass `req`, `res`, `req.headers`, `req.body`, `req.cookies` or whole error objects to a logger.
  Extract the allowlisted fields in a small logger helper; centralise redaction so individual routes
  cannot leak by accident.
- Request-logging middleware is the only place that records request metadata (`SYSTEM_ARCHITECTURE.md`
  §5 step 3). It runs after CORS and before routes, and hooks the response finish event for status
  and duration.
- Third-party monitoring/APM/error-tracking SDKs are **not** introduced without a documented decision
  (`AGENTS.md` §3). If adopted later, their headers, payload capture, session replay and PII settings
  must be configured not to receive secrets, tokens, bodies or AI content.
- Client-side logging: no tokens, cookies, passwords, full user objects or raw error payloads in
  `console.*` in production. Error boundaries report a safe error code/message only.
- Log storage and access: logs live in the hosting platform's log facility, accessible only to
  project operators; retention follows the platform setting and is **Pending SG-4** (with data
  retention under **Pending SG-7**). Logs are not a customer-facing audit trail.
- No dedicated audit-log collection or admin action log exists in `docs/DATABASE_SCHEMA.md`; adding
  one is new scope and would need schema/API/decision updates first. Immutable business records
  (bookings, transactions, reviews with timestamps and status) remain the source of truth for what
  happened.

### 17.5 Monitoring and detection (recommended, not yet configured)

- Hosting-level health checks and availability alerts for the client and API.
- Alert-worthy signals once logging exists: sustained `5xx` rate, repeated `401`/`403` bursts from one
  account or IP, repeated AI `429`s, gateway verification failures or amount mismatches, provider
  quota errors, failed deployment/startup config validation.
- No claim of 24/7 monitoring, intrusion detection, WAF or incident-response staffing is made.

### 17.6 Incident response (lightweight procedure)

If a secret, token or credential is suspected exposed (committed, logged, screenshotted, posted):

1. **Contain:** revoke/rotate the affected credential at its source — database password, Google
   OAuth client secret, payment-gateway keys/webhook secret, AI key, or `BETTER_AUTH_SECRET` via
   BetterAuth's documented procedure. If an admin/user credential is exposed, reset it and review
   account activity.
2. **Invalidate:** terminate affected sessions where the auth design allows; remember that
   previously issued stateless JWTs remain valid until expiry (§3.3) unless BetterAuth's signing
   key/secret is rotated.
3. **Assess:** use server logs (without secrets) and payment/booking records to determine scope.
   Payment anomalies are investigated against gateway records; no one marks a payment `paid`
   manually (`RST-004`).
4. **Fix and verify:** remove the exposure, add/repair the control, add a regression test where
   possible, update `.env.example`/docs if names changed, and confirm the new credential works in
   deployment.
5. **Record:** note what happened, when, what was rotated and follow-up actions in the project's
   issue/commit history without reproducing the secret.

Key-rotation ownership, schedule and emergency contacts are **Pending SG-10**. This is a practical
checklist, not a formal incident-response plan or legal/compliance procedure.

---

## 18. Common Web Vulnerabilities and Mitigations

This section maps common web-application weaknesses to how they could appear in CaterPro and the
controls required by this document. It is a practical checklist derived from the chosen stack
(Next.js + BetterAuth + Express + Mongoose + external gateway/AI provider), not a penetration-test
report or a claim that every item is fully mitigated. Test IDs refer to
`docs/TESTING_STRATEGY.md` §16 unless stated otherwise. No penetration test has been run
(**Pending SG-9**).

### 18.1 Access control and identity

| Risk | How it could appear in CaterPro | Required mitigation | Verification anchor |
|---|---|---|---|
| **Broken access control / IDOR / BOLA** | Changing a booking/package/payment id in a URL or body; hitting an admin route as a customer; passing `?customer=`/`?manager=` to widen scope | `verifyToken` → `requireRole` → ownership inside the database filter; lists always scoped to `req.user.id` for non-admins; admin oversight separated under `/admin/*` and read-only for bookings/transactions; UI hiding is never the boundary (§4, §8.2) | §8, `SEC-28`, per-role API tests |
| **Privilege escalation / mass assignment** | Registering with `role: "admin"`, sending `isActive`/`manager`/`business`, updating `paymentStatus` or totals in any body | Registration always `customer` (BetterAuth `role` input disabled); strict Zod rejects unknown fields; server assigns all ownership, price, status, gateway and soft-delete fields; role changes only through the Admin endpoint with target-role guard (§4.4, §4.5) | `SEC-03`, `SEC-24`, `VAL-*` |
| **Broken authentication / JWT attacks** | `alg: none`, wrong signature, expired token, token with injected `role: admin`, token for deleted user, trusting `x-user-id` headers | JWKS signature verification with expected algorithm, issuer, audience and expiry; identity from `sub`; role and `isActive` read from MongoDB every request; no token in URL or storage; short lifetime (value pending); no custom JWT code (§3.2, §9.2) | `SEC-22`, `SEC-23`, `AUTH-*` |
| **Session/token theft** | XSS reading tokens, token in `localStorage`, token logged or placed in a URL, insecure cookie | JWT only in memory; session cookie HttpOnly/Secure/SameSite in production; no auth data in `localStorage`/`sessionStorage`; HTTPS only; no tokens in URLs/logs (§9.2, §10.1, §17.2) | `SEC-22`, `SEC-30` |
| **Brute force / credential stuffing** | Repeated login attempts, password guessing, scripted sign-ups | BetterAuth's built-in rate limiting enabled and configured on auth routes; uniform login error; password validation policy (minimum pending configuration); AI endpoint limiter; no account lockout invented beyond library capability | `AUTH-*`, `SEC-29` |
| **Account enumeration** | Differing messages for unknown e-mail vs. wrong password, timing hints, sign-up responses | Login always returns `"Invalid email or password"` and uses BetterAuth's normal verification flow. Duplicate-e-mail registration must report the duplicate (`FR-015`, `FR-018`) — an accepted requirement-driven trade-off; do not repeat it on login (§9.1) | `AUTH-*` |
| **CSRF** | State-changing request triggered from another site; BetterAuth cookie-authenticated routes; future cookie-based Next.js mutations | Express API uses `Authorization: Bearer` from memory, never cookies or `credentials: 'include'`; no state-changing `GET`; CORS has no wildcard/credentials; BetterAuth's origin/`trustedOrigins` and cookie `SameSite` protections must be verified for the pinned version. No custom CSRF-token scheme is designed (Pending SG-3). Any future cookie-authenticated Next.js mutation route must verify origin + session | `SEC-21`, `AUTH-*` |
| **OAuth / open redirect abuse** | Wildcard Google redirect URI, leaked OAuth secret, post-login redirect to an attacker site, payment return URL to an attacker site | Exact registered redirect URI; OAuth secret server-side only; BetterAuth handles state/nonce/PKCE (confirm for pinned version); post-login routing is role-based, not an arbitrary URL; payment return URLs are server-configured; if an internal `returnTo` parameter is ever added, allow only same-origin relative paths | `SEC-21`, `SEC-33`, `AUTH-*` |

### 18.2 Injection, content and browser-side risks

| Risk | How it could appear in CaterPro | Required mitigation | Verification anchor |
|---|---|---|---|
| **XSS (stored/reflected/DOM)** | Script/HTML in package names, descriptions, menu items, review comments, profile names, AI replies, error messages or search echoes; injecting markup through `javascript:`/`data:` URLs | React escapes rendered text; **no** `dangerouslySetInnerHTML`/`innerHTML` for API or AI content; AI replies and reviews rendered as plain text; validate URL schemes for image/business links; CSP as defence-in-depth (Pending SG-1). HttpOnly cookie limits session theft, but an in-memory JWT can still be read by injected script while the page is open — so output handling is the primary control | `SEC-26` |
| **NoSQL / operator injection** | Sending `{ "email": { "$gt": "" } }`, `?status[$ne]=paid`, `$where`/`$expr` in JSON, object payloads where strings are expected | Strict Zod expects scalars; express query parsing configured so bracket syntax does not form nested objects (SG-2); never pass `req.body`/`req.query` into Mongoose; field-by-field filters; reject objects where scalars are expected; `$`-operators and user-driven aggregation/sort/projection never allowed (§8.2) | `SEC-25`, `VAL-*` |
| **Regex injection / ReDoS** | Crafted `search` value causing catastrophic backtracking or matching unintended records | `search` is a length-capped (≤ 100) literal; escape regex metacharacters before building `RegExp`; no user-supplied regex or flags; package name index bounded | `VAL-*`, `API-*` |
| **Mass assignment / over-posting** | Sending extra fields to create/update endpoints to set internal flags or relations | Strict schemas reject unknown keys; services copy allowlisted fields; never spread request bodies into models (§6.2, §8.2) | `SEC-24` |
| **Sensitive data exposure / over-fetching** | Whole user documents returned; customer e-mail/phone in public reviews/packages; internal flags exposed; verbose errors | Explicit DTO projections per endpoint; public reviews expose reviewer name + image and package only; no customer personal data in public responses; error safety (§15, §16); no secrets in client bundle | `API-18`, `SEC-30`, `SEC-31`, `SEC-32` |
| **Clickjacking / UI redress** | CaterPro pages framed by a malicious site to trick an authenticated user into clicking actions | `X-Frame-Options: DENY` or CSP `frame-ancestors 'none'` on client responses (recommended baseline, Pending SG-1) | Manual / header inspection |
| **Missing security headers / MIME sniffing** | JSON/static content interpreted as another type; referrer leakage; unnecessary browser features enabled | Recommended baseline in §7.4 (`nosniff`, CSP, `Referrer-Policy`, `Permissions-Policy`, HSTS, remove `X-Powered-By`); implementation and policy values Pending SG-1; verify the CSP does not break Next.js | Manual header inspection |
| **Open redirect** | `?redirect=https://evil…` after login/logout, or a return URL built from request input | Do not accept arbitrary redirect targets; use fixed internal routes chosen from the user's role; payment return URLs come from server config; allowlist any future redirect parameter to relative same-origin paths | `AUTH-*`, `PAY-*` |

### 18.3 Server-side and business-logic risks

| Risk | How it could appear in CaterPro | Required mitigation | Verification anchor |
|---|---|---|---|
| **Payment tampering / price manipulation** | Client sends a lower amount, changes total in devtools, edits gateway return query, replays a callback, forges a success IPN, triggers two conversations for one booking | Server computes booking `totalAmount` from stored `pricePerPerson × guestCount`; initiation body accepts only `booking`; verification is server-to-server with signature where offered; amount/currency/booking-status checks (V1–V8); conditional `pending → paid` update; partial unique index for one `paid` per booking; redirect is never proof (§13) | `SEC-27`, `PAY-*` (`PAY-29` blocked on #1) |
| **Race conditions / TOCTOU** | Double-click accept/cancel/pay, two tabs, simultaneous callbacks, two reviews for one booking, duplicate category | State transitions are conditional single-document updates on expected current status; check the modified result; unique indexes (one paid transaction per booking, one review per booking, unique e-mail/category/transaction id); duplicates map to safe `409` (§8.3) | `BKG-*`, `PAY-*`, `CAT-*`, `REV-*` |
| **SSRF** | User-supplied image URLs fetched by the server (e.g. `next/image` optimizer); gateway callback references an arbitrary URL; AI endpoint/base URL from request input | The server never fetches arbitrary user-supplied URLs. Image fields are URLs only for now (Pending #7 / A4); if image optimization fetches remote hosts, constrain `remotePatterns` to an explicit allowlist or disable optimization for unknown hosts. Gateway verification and AI provider endpoints come from server configuration only; callback-supplied URLs are ignored (§7.2, §13.3) | Code review, `VAL-*` |
| **Prompt injection / AI data exfiltration / cost abuse** | User asks the model to ignore instructions, reveal its system prompt or keys, invent prices, expose hidden packages, or run expensive long prompts | Server-owned system instruction and grounding; user text only in conversation role; grounding restricted to visible non-deleted public package fields; no personal data, bookings, payments or secrets in context; no tools/writes; strict input schema; per-user rate limit; timeout and output cap; plain-text reply; residual risk acknowledged (§14) | `AI-01`–`AI-16`, `SEC-10`, `SEC-29` |
| **Unrestricted resource consumption / DoS** | Huge JSON bodies, very long AI messages/history, unbounded page sizes, expensive regex/search, repeated payment/AI requests, many connection attempts | Body size limit (Pending SG-2); length caps and pagination max 50; escaped regex; AI history cap (20 × 2000); per-user AI limiter; gateway in-flight guard; provider timeouts (Pending AI-2); no multipart uploads. DDoS/edge protection is out of scope and not claimed | `VAL-*`, `API-*`, `SEC-29` |
| **Malicious file upload** | Not in current scope; images are URL strings | No upload endpoint exists. If uploads are later adopted under Pending #7, require a separate design: type/size validation, content-type checks, malware scanning, non-executable storage and access control | — (out of scope) |
| **Insecure direct object reference via file paths / storage** | None (no file storage, no local downloads by user-controlled path) | Keep it that way unless a storage design is approved; never build file paths from request input | — |

### 18.4 Configuration, supply chain and operational risks

| Risk | How it could appear in CaterPro | Required mitigation | Verification anchor |
|---|---|---|---|
| **Secrets in repo or bundle** | Committed `.env`, a secret prefixed `NEXT_PUBLIC_`, key in README/screenshot, secret in client source map or response | `.env*` ignored except `.env.example` (names only); only `NEXT_PUBLIC_API_URL` is public; `env.js` server-only; grep bundle/repo in tests; rotate if exposed (§10) | `SEC-20`, `SEC-13`, `AI-14` |
| **Misconfiguration / default credentials** | Wildcard CORS, debug stack traces, `NODE_ENV` unset, default admin password, exposed `.env` over the web, unrestricted DB user | Single-origin CORS; `NODE_ENV=production`; no default credentials; first admin via documented bootstrap with env/secure credentials (Pending SG-6); `.env` not served; least-privilege DB user and network rules (§8.1, §10, §11); security headers Pending SG-1 | `SEC-21`, `SEC-30`, `SEC-31`, `SEC-33` |
| **Transport insecurity / mixed content** | Production served over HTTP, cookie without `Secure`, HTTP API URL in the client build, HTTP image mixed into HTTPS page | HTTPS everywhere in production; `Secure` cookies; API URL from production env; HSTS after confirming HTTPS coverage (Pending SG-5); no secrets over HTTP (§7.1, §15.4) | `SEC-33` |
| **Vulnerable or malicious dependencies** | Outdated/abandoned packages, typosquatted package, unreviewed dependency added casually | New dependencies require a documented decision (`AGENTS.md` §3); commit lockfiles; pin versions; keep runtime (Node/Next) supported; run dependency audit once tooling exists and triage/record findings. **No audit has been run** — there is no application code or `package.json` yet | `SEC-34` (optional, Pending T1) |
| **Insufficient logging / monitoring** | Errors swallowed, no record of payment mismatches or repeated auth failures, secrets dumped while debugging | §17: redacted structured logs, incident signals, no secret logging; log access restricted; retention Pending SG-4/SG-7; no audit-log collection claimed | `SEC-30`, `AI-14` |
| **Privacy violation / excessive third-party sharing** | Customer e-mail/phone sent to AI provider; AI conversation logged with PII; newsletter sent to a backend; tracking scripts added without decision | AI context contains only public package facts + user message/history; no identity/bookings/payments; provider terms checked (Pending #2/AI-4); no conversation logging by default (AI-8); newsletter is UI-only; no analytics/email scripts without a documented decision (§14.4, §15.4) | `AI-14`, `SEC-11`, `SEC-32` |
| **Social engineering / account takeover via support flows** | No password-reset or e-mail-verification flow exists to abuse; no admin "become user" feature | Deliberately absent (§3.4); do not add ad-hoc password reset or impersonation endpoints. Admin role changes are explicit and auditable through the admin endpoints; no hidden backdoors | Code review / `AUTH-*` |

### 18.5 What this section does not claim

- This is **not** the OWASP Top 10 verified against a running system; it is a project-specific
  checklist for the stack as designed. Mapping to external frameworks is intentionally avoided so
  the document does not imply an assessment that has not happened.
- Automated SAST/DAST/SCA, WAF, DDoS mitigation, runtime protection, third-party security review,
  penetration testing, bug-bounty coverage and compliance certification (PCI DSS, ISO 27001, SOC 2,
  GDPR-style legal review) are **not** part of `docs/TESTING_STRATEGY.md` §1 or this project scope and
  are **not** claimed to exist.
- Security controls depend on correct implementation and deployment; misconfiguration, library
  vulnerabilities, provider compromise and new attack techniques can still defeat them.

---

## 19. Traceability and Review Checklist

### 19.1 Requirement traceability

| Requirement / rule | What it demands | Where addressed |
|---|---|---|
| `NFR-036` | Frontend configuration keys via environment variables | §10 |
| `NFR-037` | MongoDB credentials via environment variables | §8.1, §10 |
| `NFR-038` | Authentication and authorisation work correctly in production | §3, §4, §11.4, §15.4 |
| `NFR-039` | Backend accepts no monetary value, role or status the client may not set | §4.5, §5.3, §6, §8.2, §13.2 |
| `NFR-032`, `NFR-033` | Friendly errors; unexpected server errors handled gracefully | §16 |
| `NFR-034` | Forms validated on frontend and backend | §5, §6 |
| `NFR-040` | No CORS/404/504 errors in production | §7, §11, §16.4 |
| `NFR-042`, `NFR-043` | Refresh works; signed-in users not bounced to login on private-route refresh | §9.2, §11.3 |
| `NFR-044` | Payment works in the deployed environment | §13.5 |
| `FR-016` | Appropriate password validation | §3.1, §9.1 |
| `FR-019`, `FR-021` | Email/password login with meaningful error for invalid credentials without account enumeration | §3.1, §9.1 |
| `FR-041`, `RST-011` | Footer newsletter is UI-only, no backend behaviour | §15.4, §18.4 |
| `FR-044` | Meaningful unauthorized-access page | §16.5 |
| `FR-114`, `RST-009` | Package deletion never harms historical booking records | §8.3 |
| `FR-167`, `FR-168`, `FR-196`, `RST-005` | Server calculates booking/payment amounts; client cannot manipulate price/total/amount | §5.3, §8.2, §13.1–§13.3 |
| `FR-186`, `RST-006` | Payment only after booking is `completed` | §13.1–§13.2 |
| `FR-188`, `FR-190`, `FR-199`, `RST-007` | Unique transaction ID; one successful payment per booking | §13.3, §8.3 |
| `FR-191`, `FR-192` | Payment responses verified server-side; status updated only after verification | §13.3 |
| `FR-198`, `RST-004` | No manual `paid` by manager or admin | §4.2, §4.5, §13.1 |
| `FR-210`, `RST-013` | AI API keys secure on the backend; no secrets exposed to the browser | §10, §14 |
| `FR-207`, `FR-208`, `RST-010` | AI recommendations use actual available package data; no invented prices/availability | §14.3 |
| `RST-001` | No quotations, negotiation, advance or partial payment | §13.1 |
| `RST-003` | No self-assigned Manager/Admin role | §3.1, §4.4 |
| `RST-014` | Customer cannot cancel after `pending` | §4.3, §8.3 |
| `AGENTS.md` §6 | Access-control matrix and object-level authorization | §4 |
| `AGENTS.md` §11 | Security invariants: JWT + role checks, ownership, server-side payment, rate-limited AI, rate limiting, no secrets in client | §3, §4, §8, §10, §11, §12, §13, §14, §17 |
| `AGENTS.md` §15 | `.env` not committed; `.env.example` names only; `.env` keys | §10 |
| `TESTING_STRATEGY.md` §8, §9, §11, §12, §16, §19 | Planned verification scenarios | Cited throughout; **none executed yet** |

### 19.2 Per-feature security definition of done

A feature or endpoint is security-complete only when all of the following hold, in addition to the
general definition of done in `AGENTS.md` §16:

1. The endpoint's access level is documented in `docs/API_DOCUMENTATION.md` and enforced by
   `verifyToken` + `requireRole` + an ownership/state check in the service query.
2. Every request part (params, query, body) is validated with strict Zod schemas; forbidden fields are
   rejected; parsed data is used downstream.
3. Services copy allowlisted fields into writes; no request object is passed to Mongoose; no query
   operator, sort field, projection or populate path comes from user input.
4. Responses use the standard envelope and an explicit projection; no secret, password hash, OAuth
   token, raw provider payload, stack trace or other user's data is returned.
5. Failures return the documented status and safe message; unexpected errors return the generic
   `500`; logs contain no secrets, tokens, passwords, bodies or raw provider payloads.
6. Auth, ownership, mass-assignment, injection, error-disclosure and — where relevant — payment/AI
   abuse cases have planned tests in `docs/TESTING_STRATEGY.md` (and are executed before the feature
   is called verified).
7. Any unresolved security decision is added to §20 (or an existing Pending list) instead of being
   silently assumed.
8. Environment variables are added to the correct `.env.example` (names only, no values), read only
   on the server unless explicitly public, and documented in the environment doc when it exists.

### 19.3 Related documents

This document relies on and must stay consistent with: `AGENTS.md` (§3, §5, §6, §8, §10, §11, §13,
§15, §16); `docs/REQUIREMENTS.md` (security NFRs, restrictions, auth/payment/AI FRs);
`docs/SYSTEM_ARCHITECTURE.md` (request pipeline, adapters, error strategy, AD/A decisions);
`docs/AUTHENTICATION.md` (BetterAuth flows, session/token model, `verifyToken`/`requireRole`,
open auth decisions); `docs/API_DOCUMENTATION.md` (envelopes, error codes, access levels, validation);
`docs/BUSINESS_LOGIC.md` (ownership rules, state transitions, edge cases);
`docs/PAYMENT_WORKFLOW.md` (initiation, V1–V8 verification, callback handling, duplicate prevention);
`docs/AI_INTEGRATION.md` (context boundaries, provider abstraction, rate limiting, privacy);
`docs/DATABASE_SCHEMA.md` (fields, indexes, integrity, soft delete);
`docs/UI_UX_GUIDELINES.md` (loading/error/empty states and unauthorized/404 behaviour);
`docs/TESTING_STRATEGY.md` (planned security tests). If a rule changes in any of these, this document
and its §20 table are updated in the same change set.

---

## 20. Open Decisions and Security Limitations

### 20.1 Existing pending decisions that affect security

These are already tracked elsewhere and are **not** resolved by this document.

| ID | Open decision | Security effect | Owner document |
|---|---|---|---|
| `#1` | Payment provider: SSLCommerz or Stripe | Callback signature/raw-body handling, verification call, webhook security, credential names, timeouts, sandbox/live testing (`PAY-29` blocked) | `AGENTS.md` §13; `PAYMENT_WORKFLOW.md` §6.3, §17 |
| `#2` | AI provider: Gemini or another | Provider SDK, key restrictions, data-retention/training terms (with AI-4), quota/rate-limit behaviour | `AGENTS.md` §13; `AI_INTEGRATION.md` §16 |
| `#4` | Price snapshot on booking vs. recompute | Which stored amount payment verification compares against; this document assumes the stored `booking.totalAmount` snapshot | `AGENTS.md` §13 |
| `#5` | Manager onboarding mechanism | Whether Admin creates an account or promotes an existing customer; both must never accept a self-assigned role | `AGENTS.md` §13; `AUTHENTICATION.md` §14 |
| `#6` | Admin profile page | No admin profile route exists; Admin identity data exposure stays limited to the auth session | `AGENTS.md` §13 |
| `#7` / `A4` | Image upload/storage path | Image URLs are external input; no server-side fetching of arbitrary URLs; if upload is adopted, new validation/storage security design needed | `AGENTS.md` §13; `SYSTEM_ARCHITECTURE.md` §15 |
| `#8` | Refund workflow, actor and trigger | `refunded` status cannot be set by any endpoint until designed; no refund endpoint exists | `AGENTS.md` §13; `PAYMENT_WORKFLOW.md` §14 |
| `#9` | Reported booking issues | No reporting model/endpoint; Admin cannot invent a status transition for it | `AGENTS.md` §13 |
| `#10` | Event type list | Validation enum for booking `eventType` not yet fixed; must not be free-form beyond an approved list | `AGENTS.md` §13; `REQUIREMENTS.md` §18 |
| `#13` / `DATABASE_SCHEMA.md` D7 | Package deletion strategy | Soft delete (`isDeleted`, `deletedAt`) is the assumed mechanism; history must remain readable | `AGENTS.md` §13; `DATABASE_SCHEMA.md` §11 |
| `#14` / `Q4` | Guest-count/enforcement and event-date boundary | Server-side date and minimum-guest validation rules (`FR-166`) need exact boundary decisions | `AGENTS.md` §13; `BUSINESS_LOGIC.md` §14 |
| `#15` | Optional features (PDF quotation, email notifications, wishlist, event calendar) | If adopted, each adds data, endpoints and third parties requiring separate security review | `AGENTS.md` §13; `REQUIREMENTS.md` §16 |
| `A2` | AI history persistence | Current assumption: browser-held history only, no server storage; persistence would add personal-data retention | `SYSTEM_ARCHITECTURE.md` §15; `AI_INTEGRATION.md` §16 |
| `A3` / `AI-1` | AI rate-limit mechanism and threshold/window | Limiter storage (in-memory vs. shared) and effective limits across instances; 429 behaviour depends on it | `SYSTEM_ARCHITECTURE.md` §15; `AI_INTEGRATION.md` §16 |
| `A5` | AI assistant for guests or signed-in customers only | Current assumption: signed-in customers only so limiting is keyed by verified user id; guest access changes limiter and abuse design | `SYSTEM_ARCHITECTURE.md` §15 |
| `AI-2` | Provider timeout value, output token cap, retry policy | Bounds cost and exposure to hung/abusive provider calls; value not yet fixed | `AI_INTEGRATION.md` §16 |
| `AI-3` | Status code when the provider itself rate-limits (502 vs. 429) | Consistency of 429 meaning "platform limiter" | `AI_INTEGRATION.md` §16 |
| `AI-4` | Provider data-retention/training terms | Whether sending customer messages to the provider is acceptable under deployment privacy expectations | `AI_INTEGRATION.md` §16 |
| `AI-8` | Whether AI conversations or failure incidents are logged, and retention | Current assumption: no conversation logging, error/status logs only | `AI_INTEGRATION.md` §16 |
| `Q8` / `Q9` | Stuck `pending` payment reconciliation; late verified success after `failed` | Abandoned attempts can block new initiation; late-success handling must never bypass verification or create a second `paid` | `PAYMENT_WORKFLOW.md` §17 |
| `Q10` | Confirm `BDT` as the only currency | Verification compares stored currency; mismatch always fails | `PAYMENT_WORKFLOW.md` §17 |
| `DATABASE_SCHEMA.md` D6 | Allowed food-category enum values | Validation allowlist for `menuItems.foodCategory` | `DATABASE_SCHEMA.md` §11 |
| `T1` | Test tooling (including whether `npm audit` runs) | Security checks such as `SEC-34` depend on tooling; no tests executed yet | `TESTING_STRATEGY.md` §21–§22 |
| `AUTHENTICATION.md` §14 | BetterAuth version, session/JWT lifetimes, issuer/audience, password minimum, e-mail verification, first-admin creation, rate-limit settings | Concrete auth configuration and revocation window; several are split into SG-3/SG-6 below | `AUTHENTICATION.md` §14 |

### 20.2 New security decisions opened by this document

| ID | Decision still open | Why it is open | Sections affected |
|---|---|---|---|
| **SG-1** | Security headers and Content-Security-Policy baseline, and the implementation mechanism (manual headers vs. a Helmet-style dependency) | Nothing is configured yet; Helmet is not installed and adding it needs a documented dependency decision (`AGENTS.md` §3); a Next.js-compatible CSP needs testing so it does not break the app | §7.4, §18.2 |
| **SG-2** | Request parsing and abuse limits: JSON body size limit and resulting `413` handling, query-string parser behaviour, and whether to add a general API/payment/public-read rate limiter | No values are fixed by the assignment and nothing is configured yet; general limiter beyond auth and AI is a recommendation only | §5.4, §7.2, §12.1, §16.2, §18.2 |
| **SG-3** | Concrete auth/session configuration verified against the pinned BetterAuth version: session and JWT lifetimes, issuer/audience, password minimum, cookie `Secure`/`SameSite` settings, auth limiter thresholds, and BetterAuth's CSRF/origin protections | Values and exact option names depend on the BetterAuth version; already partly tracked in `AUTHENTICATION.md` §14; no custom CSRF-token scheme is designed | §3, §9, §11.3, §12.1, §18.1 |
| **SG-4** | Logging implementation: logger package/format (if any), central redaction helper, request-id handling, log retention/access, and whether any external error-tracking/APM service is used | No logging dependency has been chosen; adding one requires a documented decision; no audit-log collection exists in the schema | §17.1, §17.3, §17.4 |
| **SG-5** | Deployment transport and proxy hardening: HTTPS/TLS termination, HSTS value, reverse-proxy `trust proxy` configuration, edge rate limiting/DDoS posture | Depends on hosting providers not yet selected; incorrect `trust proxy` would allow spoofed client IPs for any IP-based limit | §7.1, §12.3, §15.4, §18.4 |
| **SG-6** | First Admin bootstrap and credential handling: seed procedure, where initial credentials are supplied and stored, README placeholders vs. the credentials required in the submission form | `AUTHENTICATION.md` §14 leaves this open; no default or committed admin password is acceptable | §4.4, §10.2, §18.4 |
| **SG-7** | Data retention, deletion/export requests and backup handling for personal data | The assignment defines no retention period, deletion flow, export flow or backup policy; none is invented | §15.4, §17.4 |
| **SG-8** | MongoDB provider-level hardening: dedicated least-privilege database user, network allowlist, TLS options, encryption at rest, backups, separate dev/test/prod databases, and confirmation of the connection-string variable name (`MONGODB_URI` is a placeholder) | Database host and hosting model are not selected; `docs/ENVIRONMENT_VARIABLES.md` and `docs/DEPLOYMENT_GUIDE.md` record planned variable/deployment options only | §8.1, §10.2, §15.4 |
| **SG-9** | Formal security verification: penetration test, SAST/DAST/SCA, WAF/DDoS protection, third-party audit or certification | **None has been performed or is planned in current scope**; `docs/TESTING_STRATEGY.md` is a plan and its tests are not executed; no certification or guarantee is claimed | §1.3, §18.5 |
| **SG-10** | Secret rotation ownership, schedule and emergency procedure; provider-side key restrictions/quotas | Depends on deployment ownership, hosting secret management and providers (#1, #2); §17.6 is a practical checklist, not a formal IR plan | §10.1, §14.1, §17.6 |

### 20.3 Honest status and known limitations

- **Documentation only.** The repository currently contains documents, not a running application.
  None of the controls in this file has been implemented, configured or verified yet.
- **No tests executed.** The scenarios referenced from `docs/TESTING_STRATEGY.md` are planned, not
  run. Passing them would still not prove security.
- **No audit, penetration test or certification** has been performed, and none is claimed. There is
  no guarantee of complete security against all attacks.
- **Stateless JWT caveat.** A JWT issued before logout remains valid until expiry unless the signing
  configuration changes; short lifetimes, in-memory storage and per-request DB role/active checks are
  the mitigation (§3.3, §9.2).
- **No 2FA, passkeys, magic links, e-mail verification, password reset or breach-password checks**
  are designed; none is required by the assignment. Account security relies on BetterAuth's password
  and session implementation plus the configured policy.
- **No account lockout or CAPTCHA** is designed beyond BetterAuth's built-in rate limiting; those
  would be new features and are not claimed.
- **Payments** rely on the chosen gateway's hosted page, server-side verification and webhook
  security; provider-specific details remain pending (#1). CaterPro does not claim PCI DSS
  compliance; card data must never reach its servers. Refund and reconciliation gaps (Q8, Q9, #8)
  remain open.
- **AI** controls reduce prompt-injection impact but cannot eliminate it; the assistant is read-only
  and amounts/statuses never depend on model output. Provider terms and logging decisions (AI-4,
  AI-8) are open.
- **No WAF, DDoS mitigation, SIEM, intrusion detection, runtime protection or 24/7 monitoring** is
  included or claimed.
- **Images are URLs** in the current design; there is no upload malware scanning or storage access
  control because no storage is chosen (#7). Server-side fetching of arbitrary URLs must be avoided.
- **Dependency risk** exists in any stack; no dependency audit has been run yet because the
  application packages do not exist.
- **Third-party services** (Google OAuth, gateway, AI provider, hosting, database) are outside
  CaterPro's control; their own security and compliance are their responsibility, and provider
  compromise or outages remain possible.

### 20.4 Maintaining this document

Review this file whenever any of the following changes: an endpoint or role is added/changed; an
auth, session or JWT setting changes; the payment or AI provider is chosen; a new dependency,
third-party service or environment variable is added; the data model or retention approach changes;
or a security decision in §20 is resolved. When a Pending item is decided, update this document,
the owning document, and the relevant test scenarios in the same change set — do not resolve
security choices silently in code.

---

*End of `docs/SECURITY_GUIDELINES.md`. This document describes required and recommended controls for
the planned system; it is not a security certification, audit result, penetration-test report or
guarantee of complete security.*

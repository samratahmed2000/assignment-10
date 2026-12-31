# CaterPro — Acceptance Criteria

**Scope of this document:** converts every mandatory requirement in `docs/REQUIREMENTS.md` —
functional (`FR-001`–`FR-220`), non-functional (`NFR-001`–`NFR-048`), restrictions
(`RST-001`–`RST-014`) and submission deliverables (`SUB-001`–`SUB-007`) — into verifiable
acceptance criteria. It covers the public website, authentication, all three role-based workflows,
access control, booking and payment lifecycle, the AI Catering Assistant, analytics, validation,
UI quality, security, deployment and submission. Each criterion states Given (preconditions),
When (action) and Then (expected result), plus a pass/fail verification method.
**Derived from:** `Assignment-10.pdf` (Assignment-10_CAT_0015) as extracted in `docs/REQUIREMENTS.md`;
`AGENTS.md` §5–§16 and §13; approved planning documents in `docs/`.
**Companion documents:** `docs/REQUIREMENTS.md` (requirement IDs), `docs/TESTING_STRATEGY.md`
(planned scenario IDs used as verification methods and E2E journeys `ACC-01`–`ACC-16`),
`docs/DEPLOYMENT_GUIDE.md` §11 (deployment verification and sign-off), `docs/BUSINESS_LOGIC.md`
(state transitions), `docs/PAYMENT_WORKFLOW.md` §7–§9 (gateway verification rules).

> **Execution status: NOTHING HAS BEEN IMPLEMENTED OR VERIFIED.** No `client/` or `server/`
> application code, `package.json`, lockfile, `.env` or `.env.example` exists in this repository
> yet; this document is a planning specification only. **No criterion is marked passed or complete**
> — the only applicable status today is **Not verified** (with specific assertions marked as blocked
> by a Pending Decision). A criterion may be marked **Passed** only when the behaviour exists in the
> repository and a recorded execution result (environment, commit, date, executor, evidence path)
> has been added as described in §1 and §20.
>
> **Ambiguity markers:** terms marked †, ‡ or § in `REQUIREMENTS.md` source text are not resolved
> here; the affected criterion names the corresponding Pending Decision in §19.
>
> **Filename note:** this file uses an uppercase name (`docs/ACCEPTANCE_CRITERIA.md`) matching the
> other documents in `docs/`; the full document index is `AGENTS.md` §4.1.

---

## 0. How to Read This Document

- **Criterion IDs** use the format `AC-<AREA>-NN` and are new in this document. They are **not** the
  `ACC-01`–`ACC-16` end-to-end acceptance scenarios in `TESTING_STRATEGY.md` §19.1; those remain the
  top-level sign-off journeys and are cited from the verification-method column.
- **Requirement IDs** are quoted verbatim from `REQUIREMENTS.md`. Ranges are inclusive
  (`FR-030`–`FR-041` means every ID from `FR-030` to `FR-041`). A requirement may appear in more than
  one criterion where its behaviour spans modules.
- **Optional requirements** `OPT-001`–`OPT-004` (PDF quotation, email notifications, wishlist, event
  calendar) are outside current scope (`AGENTS.md` §13 #15, §14) and have no acceptance criteria.
  They must not be presented as delivered.
- **Verification methods** cite planned scenario IDs from `TESTING_STRATEGY.md` (for example
  `AUTH-01`, `BKG-09`, `PAY-07`, `AI-10`, `SEC-21`, `UX-04`, `ANL-01`, `ACC-15`) plus manual or API
  steps. A cited scenario is a planned check, not an executed result.
- Every section states the status of its criteria; unless a row says otherwise, the status is
  **Not verified — not run**.

### 0.1 Criterion areas

| Area prefix | Section | Requirements covered (see §18 for exact mapping) |
|---|---|---|
| `AC-RBAC` | §3 Roles, access control and route isolation | `FR-001`–`FR-012` |
| `AC-AUTH` | §4 Authentication and session management | `FR-013`–`FR-029` |
| `AC-PUB` | §5 Public website, navigation and error pages | `FR-030`–`FR-064` |
| `AC-PKG` | §6 Packages, embedded menus and package details | `FR-065`–`FR-074` |
| `AC-SRCH` | §6 Catalogue search, filter, sort and pagination | `FR-075`–`FR-083` |
| `AC-CUS` | §7 Customer dashboard | `FR-084`–`FR-100` |
| `AC-BKG` | §7 Booking request and lifecycle | `FR-164`–`FR-177` |
| `AC-MGR` | §8 Manager dashboard, packages and event workflow | `FR-101`–`FR-133`, `FR-173`, `FR-182` |
| `AC-ADM` | §9 Admin dashboard and platform management | `FR-134`–`FR-163`, `FR-194` |
| `AC-PAY` | §10 Payments and transactions | `FR-179`, `FR-183`–`FR-199` |
| `AC-REV` | §11 Reviews | `FR-178` |
| `AC-AI` | §12 AI Catering Assistant | `FR-200`–`FR-213` |
| `AC-ANL` | §13 Analytics and MongoDB aggregation | `FR-214`–`FR-220` |
| `AC-VAL` | §14 Validation, errors and notifications | `NFR-032`–`NFR-035` |
| `AC-UI` | §15 UI/UX, responsive design and accessibility | `NFR-001`–`NFR-031` |
| `AC-SEC` | §16 Security and configuration hygiene | `NFR-036`, `NFR-037`, `NFR-039` |
| `AC-RST` | §16 Restrictions audit | `RST-001`–`RST-014` |
| `AC-DEP` | §17 Deployment and production readiness | `NFR-038`, `NFR-040`–`NFR-044` |
| `AC-SUB` | §17 Commit history and submission deliverables | `NFR-045`–`NFR-048`, `SUB-001`–`SUB-007` |

---

## 1. Status, Evidence and Pass/Fail Rules

### 1.1 Status vocabulary

| Status | Meaning | Allowed today? |
|---|---|---|
| **Not verified** | Criterion is defined; no implementation and/or execution evidence exists. Default for every row in §3–§17. | Yes — current status of the whole document |
| **Blocked — Pending `<ref>`** | A stated part of the expected result depends on an unresolved Pending Decision (listed in §19); the unblocked checks may still run, but the criterion cannot pass as a whole until the decision is recorded and the behaviour re-verified. | Yes — annotation only, never a pass |
| **Failed** | Criterion was executed and the expected result was not met. | Only after execution |
| **Passed** | Criterion was executed, met every expected result, and an evidence record exists per §1.2. | **No — zero criteria are Passed in this document** |

"No result" never equals "Passed". A row without a recorded execution entry is **Not verified**,
even if code appears to implement it.

### 1.2 Evidence rules

1. **Implementation evidence** — the behaviour exists in the repository under review (commit SHA
   recorded). A planning document or design mock-up is not implementation evidence.
2. **Execution record** — for each executed criterion, record: criterion ID, environment
   (local / seeded test / deployed), commit SHA(s), executed by, date, result
   (`Passed` / `Failed` / `Blocked`), evidence path or URL, and notes. The record is appended to
   §20.3; it is not written into the expected-result text.
3. **Evidence must be safe** — redact tokens (`<JWT>`), passwords, connection strings and payment
   payload secrets. Real Admin credentials belong only in the assignment submission channel
   (`SUB-001`), never in this document, the repository or screenshots committed to it.
4. **Blocked assertions** — where a row names a Pending Decision, that assertion stays unverified
   until the decision is recorded in the owning document (and `AGENTS.md` §13 where applicable) and
   the behaviour is re-verified. Partial passes are recorded as partial, not Passed.
5. **Static vs executed checks** — code review, bundle grep, route inspection and repository scans
   are valid evidence only where the verification method explicitly allows them; interactive
   behaviour requires execution in a browser or API client.
6. **No implied claims** — nothing in this document claims tests have run, a security audit or
   penetration test has occurred, a compliance certification exists, or any deadline is committed.
   Known limitations of the planned verification are listed in §19.4.

### 1.3 Given / When / Then notation

| Element | Meaning in the criteria tables |
|---|---|
| **Given / Preconditions** | The account role, data fixture, prior state or configuration that must exist before the action |
| **When / Action** | The single user action, API request or system event being verified |
| **Then / Expected result** | The observable, checkable outcome: HTTP status and envelope, UI text/state, database value, log content or absence of a forbidden capability |
| **Verification method** | How the outcome is observed and which planned `TESTING_STRATEGY.md` scenario IDs apply; names the planned layer (manual, API, DB, network, code review) |

### 1.4 Placeholders

No real domains, credentials or API keys appear in this document. Values below are placeholders
only; `*.example` is a reserved domain space and is not a live service.

| Placeholder | Meaning |
|---|---|
| `https://<client-domain>` | Deployed frontend origin (not selected — Pending DG-2) |
| `https://<api-host>/api/v1` | Deployed Express API base URL (not selected — Pending DG-2) |
| `https://<other-origin>` | A second origin used to verify CORS rejection |
| `<JWT>` | A BetterAuth-issued JSON Web Token for a signed-in test user |
| `<admin-email>` / `<admin-password>` | Placeholder for deployed Admin credentials submitted only via `SUB-001` |
| `<booking-id>`, `<package-id>`, `<transaction-id>`, `<user-id>` | Identifier of a seeded test record |
| `<evidence-path>` | Location of captured evidence in the chosen evidence store (Pending T1) |

---

## 2. Criterion Field Definitions

Every criterion in §3–§17 uses the same eight columns.

| Column | Definition | Rules |
|---|---|---|
| **AC ID** | Unique acceptance criterion identifier `AC-<AREA>-NN` | Stable once published; a withdrawn criterion is marked withdrawn, never renumbered silently |
| **Requirement ID** | Source requirement(s) from `docs/REQUIREMENTS.md` | Exact IDs or inclusive ranges; every mandatory ID must appear in at least one criterion (§18) |
| **Feature / module** | User-visible feature or system behaviour under test | Matches assignment wording/module names |
| **User role** | Acting role: Customer, Manager, Admin, Guest, All, Authenticated or System | As defined in `REQUIREMENTS.md` §0; "System" means backend/platform behaviour |
| **Preconditions (Given)** | Fixtures, state and configuration required | Must be reachable in the seeded test environment (§20 of `TESTING_STRATEGY.md`) or on the deployed site |
| **Action (When)** | Single trigger: user action, API call or system event | One action per row; combined checks use separate sentences |
| **Expected result (Then)** | Pass condition | Must be observable and unambiguous; where the assignment is silent, cite the Pending Decision |
| **Pass/fail verification method** | How to observe, what counts as pass, and planned scenario IDs | Names environment/tool class (manual browser, API client, DB query, network/log inspection, code review) and cites existing scenario IDs; does not claim execution |

---
## 3. Roles, Access Control and Route Isolation (`AC-RBAC`)

**Covers:** `FR-001`–`FR-012`. **Status: all criteria Not verified — planned only.**

| AC ID | Requirement ID | Feature / module | User role | Given / Preconditions | When / Action | Then / Expected result | Pass/fail verification method |
|---|---|---|---|---|---|---|---|
| AC-RBAC-01 | FR-001, FR-005 | Three-stakeholder role model and RBAC | System | Accounts exist for Customer, Manager and Admin (Admin bootstrap per Pending SG-6) | Each role signs in and attempts the capabilities in the `AGENTS.md` §6 access matrix | Exactly three stakeholder roles exist; each role has a distinct permission set enforced by role-based access control | Manual: compare visible actions per role with the matrix; API: call role-restricted endpoints per role and expect allowed `2xx` or `403`; scenarios: AUTH-20–AUTH-28, ACC-04; Not verified |
| AC-RBAC-02 | FR-003, FR-004 | Restricted role assignment | Admin; Guest; Customer; Manager | A visitor or signed-in Customer/Manager exists | They register or send `role` / privileged fields in a self-service request, or a non-Admin calls role-change endpoints | New registrations are Customer only; self-assigned Manager/Admin is rejected or ignored and stored role is unchanged; only Admin's authorisation process creates/authorises Managers (exact mechanism Pending #5); non-Admin role change returns `403` | API: sign-up with `role`, PATCH `/profiles/me`, PATCH admin role endpoint as non-Admin; DB: `users.role`; scenarios: AUTH-04, AUTH-24, SEC-03, VAL-25, ADM-02, ADM-08; Not verified |
| AC-RBAC-03 | FR-006, FR-007, FR-010 | Role-gated routes and tamper resistance | Customer; Manager; Admin; Guest | A signed-in user of one role (or a guest) knows another role's dashboard URL or API route | They open the other role's URL directly, or edit the frontend route/payload to call another role's API | Frontend redirects to `/unauthorized` (or `/login` for guests) without rendering protected data; direct API calls return `401`/`403` regardless of frontend state; no protected data returned | Manual: direct URL edits per role; API: repeat calls outside the UI with each role token; scenarios: AUTH-26, AUTH-27, AUTH-28, ACC-04, UI-19; Not verified |
| AC-RBAC-04 | FR-008, FR-028, FR-029 | Express authentication and role middleware | System | Express routes are registered under `/api/v1` | A request reaches a protected route with no token, an invalid token, or a valid token of a disallowed role | `verifyToken` runs before controllers and rejects missing/invalid tokens with `401 "Authentication required"`/`"Invalid or expired token"`; `requireRole(...)` returns `403` for every role not listed; permitted role proceeds | Code review of route/middleware table; API matrix: each protected endpoint tried with no token, wrong-role token, permitted token; scenarios: AUTH-11, AUTH-20, AUTH-28, API-05, API-06, ACC-08; Not verified |
| AC-RBAC-05 | FR-009 | Object-level ownership | Customer; Manager; Admin; System | Records exist for user A (booking, package, transaction, profile) and a different signed-in user B | B requests A's record by id or tries to widen a list using an owner query parameter (e.g. `manager=<A>`, `customer=<A>`) | Detail request returns `403` (or `404` where documented) and never A's data; lists contain only records scoped to B's token identity; owner is derived from the verified token, never from the request | API: `/:id` sweep with another owner's ids, scope-widening query parameters; DB: unchanged; scenarios: AUTH-20–AUTH-28, SEC-28, BKG-15, PKG-11, ANL-09; Not verified |
| AC-RBAC-06 | FR-011, FR-012 | Admin oversight and separate dashboards | Admin; Manager; Customer | The three role accounts exist | Each role signs in and visits their dashboard and navigation | Each role has a separate dashboard (`/dashboard/customer`, `/dashboard/manager`, `/dashboard/admin`) with role-specific navigation and permissions; Admin can manage users, managers, categories, packages, bookings and transactions as listed in `AGENTS.md` §6 | Manual: sidebar/nav and section access per role; check admin sections managers, customers, packages, categories, bookings, transactions; scenarios: ACC-02, ACC-03, ACC-04, ADM-01, ADM-05, ADM-09; Not verified |

---

## 4. Authentication and Session Management (`AC-AUTH`)

**Covers:** `FR-013`–`FR-029` (JWT verification `FR-027` included). **Status: all criteria Not verified — planned only.**

| AC ID | Requirement ID | Feature / module | User role | Given / Preconditions | When / Action | Then / Expected result | Pass/fail verification method |
|---|---|---|---|---|---|---|---|
| AC-AUTH-01 | FR-002, FR-013, FR-014 | Customer registration | Guest | Visitor on `/register` with no existing account | Submits valid name, email, password and profile information | Account is created with default role `customer`; session is established; success feedback shown; all required registration fields are validated on frontend and backend | Manual submit; API: sign-up endpoint; DB: `users` row has `role: "customer"`; scenarios: AUTH-01, AUTH-03, AUTH-06, VAL-23, ACC-01; Not verified |
| AC-AUTH-02 | FR-015, FR-016 | Unique email and password validation | Guest; System | An account exists for an email; weak/blank password cases are prepared | Visitor registers with the same email (including different letter case) or with a password failing the decided rules | Duplicate email returns a clear conflict error (no `500`) and no second account is created; invalid passwords are rejected on both sides; password is never stored or logged in plain text | API: duplicate and boundary-password submissions; DB: account count, no plaintext password field; logs: no password entry; scenarios: AUTH-02, AUTH-03, VAL-23, SEC-30; Not verified |
| AC-AUTH-03 | FR-017 | Google social sign-up | Guest | Visitor has a Google account; OAuth client and redirect URI are configured for the current environment (production redirect Pending DG-2) | Chooses Google sign-up and completes consent | New account is created with role `customer` and a session is established; returning Google user signs in to the same single account without duplication | Manual OAuth flow; DB: one `user` linked to one `account` with Google provider, role `customer`; scenarios: AUTH-05, ACC-15 (production redirect); Not verified |
| AC-AUTH-04 | FR-018 | Registration feedback | Guest | Visitor is on the registration form | Submits valid data, then invalid/duplicate data | Success case shows success feedback and proceeds; failure cases show inline field messages and/or toast errors; button shows loading state while submitting; no blank page or silent failure | Manual across valid/invalid/duplicate/network-failure cases; scenarios: AUTH-01–AUTH-03, UI-18, ACC-12; Not verified |
| AC-AUTH-05 | FR-019, FR-021 | Email/password login and error messages | Guest | Registered active account and an invalid credential pair exist | Visitor submits valid credentials, then invalid email or wrong password on `/login` | Valid credentials establish a session and redirect to the role dashboard; invalid credentials show a meaningful non-specific message ("Invalid email or password") that does not reveal whether the email exists; loading state shown during submit | Manual and API: valid, wrong password, unknown email (same message); scenarios: AUTH-06, AUTH-07, UI-18, ACC-01; Not verified |
| AC-AUTH-06 | FR-020 | Google social login | Guest | Google account linked to an existing account (or new) | Visitor chooses Google login and completes consent | Session is established and user lands on their role dashboard; no duplicate account is created | Manual OAuth flow; DB: account count unchanged/one linked account; scenarios: AUTH-05, AUTH-06; Not verified |
| AC-AUTH-07 | FR-022 | Session persistence on reload | Authenticated | A signed-in user is on a dashboard route | The browser page is reloaded (soft and hard refresh) | Session is maintained; the user stays on the same route and is not redirected to `/login` | Manual: refresh each role's dashboard routes; scenarios: AUTH-08, ACC-05, ERR-20; production private-route variant is AC-DEP-05; Not verified |
| AC-AUTH-08 | FR-023 | Secure logout | Authenticated | A signed-in user has an active session | User selects Logout from the navbar or dashboard | Session record is deleted and cookie cleared; UI returns to anonymous state (Login/Register shown); protected API calls with the old session cookie/token fail; logged-out user cannot reopen private routes; stateless-JWT validity until expiry is recorded as a known limitation (Pending SG-3) | Manual; API: protected call after logout; DB: session removed; scenarios: AUTH-09, SEC-22, ACC-05; Not verified |
| AC-AUTH-09 | FR-024 | BetterAuth with MongoDB adapter | System | Server and client environment variables are configured per `ENVIRONMENT_VARIABLES.md` (EV-1–EV-4 as applicable) | User registers, signs in and out | BetterAuth is the authentication implementation using the MongoDB adapter; its collections (`user`, `session`, `account`, `verification`, `jwks`) are created and used as designed; auth collections are not hand-edited | Code/config review; DB collection inspection after sign-up/sign-in/sign-out; scenarios: AUTH-01, AUTH-06, ACC-08; Not verified |
| AC-AUTH-10 | FR-025, FR-026 | JWT generation and transmission | System | A signed-in user opens a protected dashboard section | The client obtains a JWT from BetterAuth and calls an Express `/api/v1` endpoint | BetterAuth issues the JWT containing the user subject; the frontend sends the token on protected API requests (`Authorization: Bearer <JWT>`); the token is not placed in URLs or logs | Network inspection of token endpoint and API request headers; decode JWT claims; scenarios: AUTH-06, AUTH-10, SEC-22, ACC-08; Not verified |
| AC-AUTH-11 | FR-027 | Express JWT verification | System | Express is configured with the BetterAuth URL/JWKS; crafted tokens are prepared (`alg: none`, wrong signature, expired, deleted-user subject) | Each token is sent to a protected `/api/v1` endpoint | Valid JWT is verified locally by Express using the BetterAuth-compatible method (JWKS public keys); tampered, unsigned, wrong-signature, expired or deleted-user tokens are rejected `401`; role is read from DB, not from token claims | API tests with each crafted token; server logs; scenarios: AUTH-10–AUTH-12, SEC-23, ACC-08; Not verified |

---

## 5. Public Website, Navigation and Error Pages (`AC-PUB`)

**Covers:** `FR-030`–`FR-064` (including required pages and custom error pages `FR-042`–`FR-045`). **Status: all criteria Not verified — planned only.**

| AC ID | Requirement ID | Feature / module | User role | Given / Preconditions | When / Action | Then / Expected result | Pass/fail verification method |
|---|---|---|---|---|---|---|---|
| AC-PUB-01 | FR-030–FR-036 | Navbar and navigation | All | Any public or dashboard page is rendered for a guest, an authenticated user and a mobile viewport | Visitor inspects the navbar and opens the mobile menu | Navbar shows CaterPro logo and website name plus links Home, Catering Services, About Us, Contact; guests see Login and Register buttons; signed-in users see profile image with dropdown containing a Dashboard link and Logout; responsive mobile menu provides the same links/actions and is keyboard operable | Manual at desktop and mobile widths, keyboard navigation, open/close menu; scenarios: ACC-06, UI-12, UI-13, UX-02; Not verified |
| AC-PUB-02 | FR-037–FR-040 | Footer content | All | Any page with the global footer | Visitor scrolls to the footer | Footer contains CaterPro logo and short description, quick navigation links, links to About Us, Contact and Services, contact information, social media links and copyright information | Manual inspection; each link resolves; scenarios: ACC-06, UX-03; Not verified |
| AC-PUB-03 | FR-041 | Newsletter section (UI only) | All | Footer newsletter form is rendered | Visitor enters an email and submits the newsletter form | Only local UI acknowledgement/validation occurs; no network request is sent and no subscription is stored or processed by the backend | DevTools network tab shows no request; code search finds no newsletter route/controller/model; server logs show no request; scenarios: SEC-11, ACC-06; Not verified |
| AC-PUB-04 | FR-042 | Required pages exist | All | Application is running | Each required page route is opened: `/`, `/packages`, `/packages/[id]`, `/about`, `/contact`, `/login`, `/register`, customer booking/quotation details (working reading: booking details, Pending #3), `/dashboard/customer`, `/dashboard/manager`, `/dashboard/admin`, not-found | Every required page renders its intended content without unhandled errors; Booking/Quotation Details shows the system-calculated booking amount summary (no negotiation, Pending #3); About and Contact render as public pages (contact-form backend undefined — Pending U1) | Manual route walk at desktop/mobile; check HTTP status and console; scenarios: ACC-01–ACC-06, UI-19; Not verified |
| AC-PUB-05 | FR-043, FR-044, FR-045 | Custom 404 and unauthorised pages | All | Visitor opens an unknown URL or unknown package id; a signed-in user opens a route their role cannot access | The route is opened and the Home button is clicked | Custom 404 page (not a default server error page) or meaningful "access denied" unauthorised page is shown with a working button returning to the homepage; unknown API path returns JSON `404` envelope instead of HTML/stack | Manual: unknown route, unknown package id, `/unauthorized`, click Home button; API: GET `/api/v1/unknown`; scenarios: UI-19, ERR-07, API-03, ACC-06, ACC-04; Not verified |
| AC-PUB-06 | FR-046–FR-050 | Home hero section | All | Home page `/` loads | Visitor views the hero | Hero shows an attractive catering/event banner, meaningful heading and description explaining the platform, a prominent primary CTA (e.g. "Explore Catering Services"), a secondary CTA (e.g. "Become a Catering Partner") and an appealing layout with relevant images | Visual review at mobile/desktop; verify CTA labels and destinations; scenarios: ACC-06, UX-03; Not verified |
| AC-PUB-07 | FR-051, FR-052 | Featured packages loaded dynamically | All | Visible packages exist in the database, and the database values are changed between checks | Home page loads and the featured section is inspected | Featured packages are fetched from the backend/database (not hard-coded); each card shows image, name, short description, price per person, minimum guest requirement, catering category and a View Details button; changed DB data is reflected after reload; selection rule itself is Pending #11 | Network tab shows backend API call populating cards; compare with API response and DB; scenarios: PKG-15, PKG-16, ACC-06; Not verified |
| AC-PUB-08 | FR-053, FR-054, FR-055 | Featured packages states and navigation | All | Featured request is slow, returns no packages, and returns packages | Home page is viewed in each state and the navigation button is clicked | Loading state is shown while fetching; designed empty state is shown when no packages exist; the section provides a button that navigates to `/packages` | Throttled network; empty database/fixture; click navigation button; scenarios: PKG-15, UI-04, UX-14, ACC-06; Not verified |
| AC-PUB-09 | FR-056, FR-057 | How CaterPro Works | All | Home page loads | Visitor reads the "How CaterPro Works" section | Section explains 3–4 steps (explore packages, submit event requirements, confirm the amount summary/quotation †, enjoy the event) using icons, illustrations or simple animations; wording does not promise negotiation (Pending #3) | Manual visual and text review; scenarios: ACC-06, UX-03; Not verified |
| AC-PUB-10 | FR-058, FR-059 | Popular categories and Why Choose CaterPro | All | Categories exist in the backend | Home page sections render | Categories are displayed in visually consistent cards from backend data (for example Wedding, Corporate, Birthday Party, Outdoor Event, Family Gathering as available); "Why Choose CaterPro?" highlights verified catering partners, flexible packages, transparent pricing, easy booking management and secure online payments | Visual review; compare categories with `GET /api/v1/categories`; text check; scenarios: ACC-06, UX-03, CAT-01; Not verified |
| AC-PUB-11 | FR-060 | Customer testimonials | All | Reviews exist in one fixture and none exist in another | Home page loads in both states | Testimonials are displayed dynamically from backend reviews only when items exist; with no reviews no fake testimonial is shown; public payload exposes reviewer name and image only | Compare home section with `GET /api/v1/reviews`; empty fixture check; inspect public payload; scenarios: REV-01, REV-02, API-18, SEC-32, ACC-01; Not verified |
| AC-PUB-12 | FR-061 | Partner CTA | All | Home page loads | Visitor views and activates the partner CTA section | CTA encourages catering businesses to join the platform and its action navigates to a working destination (no dead link) | Manual visual/click test; scenarios: ACC-06; Not verified |
| AC-PUB-13 | FR-062, FR-063, FR-064 | Home motion, hover and consistency | All | Home page loads with normal motion and with `prefers-reduced-motion` emulated | Visitor scrolls and hovers interactive elements | Animations use Framer Motion (Motion), scrolling is smooth, hover interactions respond, design is consistent throughout; non-essential motion is reduced/disabled when reduced motion is requested | Manual + reduced-motion emulation; code import check for Motion; scenarios: UX-13, UX-15, ACC-06; Not verified |

---

## 6. Packages, Embedded Menus and Catalogue Search (`AC-PKG`, `AC-SRCH`)

**Covers:** `FR-065`–`FR-083`. **Status: all criteria Not verified — planned only.**

### 6.1 Package catalogue and details

| AC ID | Requirement ID | Feature / module | User role | Given / Preconditions | When / Action | Then / Expected result | Pass/fail verification method |
|---|---|---|---|---|---|---|---|
| AC-PKG-01 | FR-065, FR-066 | All Catering Packages grid | All | Visible, non-deleted packages exist; at least one hidden and one soft-deleted package also exist in the database | Visitor opens `/packages` | Published packages appear in a responsive grid; each card shows image, name, short description, catering category, price per person, minimum guest requirement and a View Details button; hidden and soft-deleted packages are absent | Compare UI with `GET /api/v1/packages` and DB; scenarios: PKG-01, API-17, ACC-01, ACC-07; Not verified |
| AC-PKG-02 | FR-067–FR-069 | Package details: identity and key facts | All | A visible package with known data exists | Visitor opens `/packages/[id]` | Page shows package name and description, package image(s), catering category, price per person and minimum guest requirement matching stored data | Manual compare with API/DB; scenarios: PKG-07, ACC-01; Not verified |
| AC-PKG-03 | FR-070, FR-071 | Complete embedded menu display | All | A package has multiple menu items, some with an image and some without | Visitor views the package details page | Complete list of included menu items is displayed; each menu item shows its name, short description, food category and an image when available; items without image render cleanly | Compare UI with package `menuItems` in API/DB; scenarios: PKG-07, ACC-01; Not verified |
| AC-PKG-04 | FR-072, FR-073 | Additional information and manager/business information | All | A package has additional information and its owning manager has a business profile | Visitor views the package details page | Additional package information and the Catering Manager/business information are shown; public response exposes only documented public business fields, no private manager or customer data | Manual compare with API; inspect public payload for personal data; scenarios: PKG-07, PRF-04, API-18, SEC-32; Not verified |
| AC-PKG-05 | FR-074 | "Book This Package" CTA | Customer; Guest; Manager; Admin | A visible package details page is opened by each role in turn | The CTA is inspected and activated; managers/admins also attempt `POST /api/v1/bookings` | Customers see a primary "Book This Package" button that opens the booking request flow with the package preselected (route per Pending RM-2); guests are prompted to log in/register; managers and admins get no booking capability and the API returns `403` | Manual per role; API: booking creation as manager/admin → `403`; scenarios: UI-21, BKG-16, PKG-07; Not verified |

### 6.2 Search, filtering, sorting and pagination (Challenge 1)

| AC ID | Requirement ID | Feature / module | User role | Given / Preconditions | When / Action | Then / Expected result | Pass/fail verification method |
|---|---|---|---|---|---|---|---|
| AC-SRCH-01 | FR-075, FR-076 | Search by name and category filter | All | Packages exist across multiple categories | User types a package-name search and selects a category filter (separately and combined) | List and total update to matching packages only (case-insensitive partial name; combined filters use intersection); state is reflected in URL query; filter bar stays interactive with loading state in the grid | UI + network/API compare; scenarios: PKG-02, PKG-03, API-13, UI-06, ACC-07; Not verified |
| AC-SRCH-02 | FR-077 | Price range filter | All | Packages with varied `pricePerPerson` exist | User applies a minimum and/or maximum price filter, including an invalid range where max < min | Only packages within the entered range are listed; an invalid range is prevented/explained in the UI before calling the API and returns `400` if sent directly | UI boundary cases; API: `minPrice`/`maxPrice` combinations; scenarios: PKG-03, API-24, VAL-28, ACC-07; Not verified |
| AC-SRCH-03 | FR-078, FR-079 | Sort by price | All | Packages with different prices exist | User selects Price Low to High, then Price High to Low | Results are ordered ascending then descending by price per person as returned by the backend; default order (newest) applies when sort is omitted | UI order check; API: `sort=price_asc` vs `sort=price_desc`; scenarios: PKG-04, API-23, ACC-07; Not verified |
| AC-SRCH-04 | FR-080, FR-081 | Total count and pagination | All | More packages exist than fit on one page | Catalogue loads and user moves across pages | Displayed total equals total matching packages from backend `meta.total` (not page length); correct page slices shown; previous disabled on first page and next on last; page change fetches from backend | Compare UI with API `meta`; click first/middle/last pages; scenarios: PKG-05, UI-05, API-11, API-12, ACC-07; Not verified |
| AC-SRCH-05 | FR-082 | Clear filters | All | Search, category, price and/or sort filters are applied | User activates "Clear filters" | All filters reset, URL query is cleared and the unfiltered first page is fetched and displayed | Manual; network request check; scenarios: PKG-06, UI-06, ACC-07; Not verified |
| AC-SRCH-06 | FR-083 | Queries executed by backend | System | Catalogue page is open with packages already loaded | User changes search, filter, sort or page without a full reload | Each change triggers a backend request to `/api/v1/packages` with the corresponding query parameters; returned order/subset matches calling the API directly with the same parameters, proving no filtering/sorting/pagination of already-loaded frontend arrays | Network tab inspection + catalogue component code review + direct API comparison; scenarios: API-13, ACC-07; Not verified |

---

## 7. Customer Dashboard and Booking Workflow (`AC-CUS`, `AC-BKG`)

**Covers:** `FR-084`–`FR-100` and `FR-164`–`FR-177` (review `FR-178` in §11; payment rules in §10).
**Status: all criteria Not verified — planned only.**

### 7.1 Customer dashboard — `/dashboard/customer`

| AC ID | Requirement ID | Feature / module | User role | Given / Preconditions | When / Action | Then / Expected result | Pass/fail verification method |
|---|---|---|---|---|---|---|---|
| AC-CUS-01 | FR-084 | Customer overview statistics | Customer | Signed-in customer has bookings in known states (pending, confirmed, completed-paid, completed-unpaid) | Customer opens `/dashboard/customer` | Overview displays Total Bookings, Pending Requests, Confirmed Bookings, Completed Events and Total Amount Paid, matching backend analytics for that customer | Compare UI values with `GET /api/v1/analytics/customer` and seeded fixture; scenarios: ACC-01, ACC-09; Not verified |
| AC-CUS-02 | FR-085 | Recent bookings section | Customer | Customer has bookings; a second fixture has none | Overview renders in both states | Recent bookings section lists booking information and current statuses with a path to details; designed empty state shown when no bookings exist | Manual seeded and empty fixtures; scenarios: UI-04, ACC-01; Not verified |
| AC-CUS-03 | FR-086, FR-087 | Explore packages from customer dashboard | Customer | Signed-in customer | Customer opens `/dashboard/customer/packages`, selects a package and proceeds | Available packages are displayed; customer can navigate to package details and start a booking request from that flow | Manual route walk; scenarios: ACC-01, PKG-01, BKG-01; Not verified |
| AC-CUS-04 | FR-088, FR-089 | Customer bookings list | Customer | Customer has bookings; another customer also has bookings | Customer opens `/dashboard/customer/bookings` | All and only the customer's own bookings are listed; each shows package name, event date, guest count, total amount, payment status and booking status; completed-unpaid bookings display "Awaiting Payment" | Compare UI with DB scoped to customer; ownership check; scenarios: BKG-21, BKG-24, UI-02, ACC-01; Not verified |
| AC-CUS-05 | FR-090, FR-095 | Customer booking details | Customer | Customer owns a booking with known package, menu and event data; another customer's booking id is also known | Customer opens `/dashboard/customer/bookings/[id]` for own booking, then tries another customer's id | Own booking page displays package information, included menu items, event date and location, number of guests, special instructions, price per person, total booking amount, booking status and payment information; other customer's id returns `403`/not-found without data | Compare UI with stored record; API ownership attempt; scenarios: BKG-25, BKG-21, AUTH-20, ACC-01; Not verified |
| AC-CUS-06 | FR-091, FR-097, FR-172 | Cancel pending booking only | Customer | Customer owns one pending booking and non-pending bookings in each other status | Customer cancels from list/detail and confirms; then attempts cancellation on non-pending bookings via UI and API; another customer attempts cancellation | Pending booking becomes `cancelled` only after confirmation; Cancel control is visible only while `pending`; non-pending cancellation returns `409` and leaves status unchanged; non-owner gets `403` | UI dialog test; API matrix for every booking status; DB status check; scenarios: BKG-09, BKG-10, SEC-14, UI-11, ACC-01, ACC-14; Not verified |
| AC-CUS-07 | FR-092, FR-096, FR-174 | Track booking and event progress | Customer | Customer's booking is advanced by the manager through `confirmed`, `preparation`, `in_progress`, `completed` | Customer views bookings list and booking details after each transition | Updated status/progress is displayed in both views and matches stored status; status labels use text plus colour, never colour alone | Step-through with two sessions; compare with API; scenarios: BKG-11, UI-02, UI-14, ACC-01; Not verified |
| AC-CUS-08 | FR-093, FR-098 | Full payment unlocked only after Completed | Customer | Customer owns one completed-unpaid booking and one non-completed booking | Customer views the booking details/payment action for each; API initiation is also attempted for both | Full-payment action is available only on the completed-unpaid booking; non-completed bookings show no enabled payment action and API initiation returns `409` (detailed in AC-PAY-02) | Manual two-state check + API; scenarios: BKG-19, PAY-01, UI-14, ACC-01; Not verified |
| AC-CUS-09 | FR-094 | Customer payment history | Customer | Customer has payment records in pending, paid and failed states; another customer also has records | Customer opens payment history in the customer dashboard | Own payment records appear with amount, status and transaction ID matching the payments API/DB; no other customer's records are visible | UI vs API/DB; scenarios: PAY-22, UI-02, ACC-01; Not verified |
| AC-CUS-10 | FR-099, FR-100 | Customer profile management | Customer | Signed-in customer on `/dashboard/customer/profile` | Customer views profile, updates name, profile image, contact information and basic account information, and tries to edit email/role/activation | Current profile information is displayed; permitted fields update, persist and reflect in the navbar avatar/name; attempts to change email, role or activation return `400` and change nothing | UI submit; API: `PATCH /profiles/me` with allowed and forbidden fields; DB check; scenarios: PRF-01, PRF-02, PRF-06, ACC-01; Not verified |

### 7.2 Booking request and lifecycle

| AC ID | Requirement ID | Feature / module | User role | Given / Preconditions | When / Action | Then / Expected result | Pass/fail verification method |
|---|---|---|---|---|---|---|---|
| AC-BKG-01 | FR-164, FR-165 | Submit booking request | Customer | Signed-in customer and a visible non-deleted package exist | Customer submits valid event information: event date, location, expected number of guests, special requirements (event type field per Pending #10) | Booking is created recording the selected package and event details, owned by the customer and attributed to the package's manager; it appears in the customer's bookings list with status Pending | UI + API submit; DB inspect booking fields; scenarios: BKG-01, VAL-10, ACC-01, ACC-02; Not verified |
| AC-BKG-02 | FR-166 | Booking request validation | Customer; System | Booking form and API are available; invalid cases prepared (missing fields, invalid/past date, out-of-range guest count) | Customer submits invalid or incomplete booking data in UI and directly to API | Incomplete/invalid submissions are prevented with meaningful field messages in the UI and `400` from the API; no booking is created; exact date boundary (today/time zone) and below-minimum guest behaviour are Blocked — Pending #14 (below-minimum is blocked per recommended reading once confirmed) | Frontend + API invalid cases; DB no new booking; scenarios: BKG-04, BKG-05, VAL-11, VAL-13, VAL-15, ACC-12; blocked portion Pending #14; Not verified |
| AC-BKG-03 | FR-167, FR-180 | Server-calculated total amount | System | Package exists with fixed `pricePerPerson` and `minGuests` | Valid booking request with `guestCount` is created; afterwards the manager changes the package price and the booking is read again | Server reads package price from the database and stores `totalAmount = pricePerPerson × guestCount` (e.g. 500 BDT × 100 = 50,000 BDT); existing booking keeps its stored amount after a later price edit (price snapshot per Pending #4 recommended; confirm scope) | API create + DB arithmetic check; price-edit recheck; scenarios: BKG-01, BKG-03, BKG-27, VAL-04, ACC-01, ACC-02; Not verified |
| AC-BKG-04 | FR-168 | Client cannot set booking price or total | Customer; System | Booking creation endpoint is available | Client submits a booking request containing `pricePerPerson`, `totalAmount`, `customer`, `manager`, `bookingStatus` or `paymentStatus` in the body | Request is rejected `400`; no booking is created or altered; stored monetary values remain server-derived | API tamper submissions; DB check unchanged; scenarios: BKG-02, VAL-15, API-26, SEC-05, SEC-24, ACC-12; Not verified |
| AC-BKG-05 | FR-169 | New request starts Pending | System | A valid booking request was just submitted | Booking is read back by customer, manager and API | `bookingStatus` is `pending` and `paymentStatus` is `pending`; no payment is requested or accepted at this stage | DB/API read; UI list check; scenarios: BKG-01, BKG-07, ACC-01; Not verified |
| AC-BKG-06 | FR-170, FR-181 | Accepting a request requires no payment | Manager; System | A pending booking exists for the manager's package | Owning manager accepts the request; customer and API views are checked | Booking becomes `confirmed`; no payment is required or possible at confirmation (no payment action, initiation returns `409`); customer sees the confirmed status | API accept + DB check that no transaction exists; UI two-role check; scenarios: BKG-07, PAY-01, ACC-01, ACC-02; Not verified |
| AC-BKG-07 | FR-171 | Rejected request never becomes confirmed | Manager; System | A pending booking exists | Owning manager rejects it; later accept or progress calls are attempted | Booking becomes `rejected` and stays terminal; later accept/progress attempts return `409` and change nothing | API reject then accept/progress; DB status; scenarios: BKG-08, BKG-14, ACC-02; Not verified |
| AC-BKG-08 | FR-175 | Accept/reject customer notification | Customer | Customer's pending request is accepted (or separately rejected) by the manager | Customer views their dashboard/bookings after the decision | Customer is notified of the decision and sees the updated status (in-app notification/status feedback as designed; email is optional `OPT-002` and not assumed); notification accurately matches accept vs reject | Two-session manual test: toast/status/notification check; scenarios: BKG-07, BKG-08, ACC-01; mechanism beyond in-app not specified by assignment; Not verified |
| AC-BKG-09 | FR-176 | Quotation notification (terminology conflict †) | Customer | Working reading: "quotation" is the system-calculated booking amount summary with no negotiation (Pending #3); a booking request with calculated total exists | Customer views the booking summary/notification area after submitting | Customer is informed of the submitted request and/or calculated amount summary; no quotation negotiation or manual quotation exists; exact expected notification form is Blocked — Pending #3 | Documentation review + manual observation of amount summary/notification; record interpretation used; blocked portion Pending #3; Not verified |
| AC-BKG-10 | FR-177 | Payment-success notification | Customer; System | A payment has been verified successfully on the server (see AC-PAY-04) | Customer returns to the booking page/notification area or refreshes status | Success notification/toast is displayed and payment status reads Paid from API data; status is never inferred from the browser redirect or query string alone | Manual after verified callback; also test redirect-without-callback shows Pending; scenarios: PAY-19, UI-16, ACC-01; Not verified |

---

## 8. Manager Dashboard, Packages and Event Workflow (`AC-MGR`)

**Covers:** `FR-101`–`FR-133`, with workflow requirements `FR-173` and `FR-182`. **Status: all criteria Not verified — planned only.**

### 8.1 Package management with embedded menus

| AC ID | Requirement ID | Feature / module | User role | Given / Preconditions | When / Action | Then / Expected result | Pass/fail verification method |
|---|---|---|---|---|---|---|---|
| AC-MGR-01 | FR-101, FR-102 | CRUD own packages with required fields | Manager | Signed-in manager; another manager's package also exists | Manager creates, reads, updates and deletes their own package containing package name, description, catering category, package image, price per person, minimum guest count, menu items and additional information | Operations succeed on own packages and the package appears in own list/public catalogue when visible; another manager's package cannot be edited or deleted (`403`); missing/invalid fields return `400` with field errors | UI + API + DB; scenarios: PKG-08, PKG-11, PKG-12, VAL-06–VAL-08, ACC-02; Not verified |
| AC-MGR-02 | FR-103 | Fixed price per person | Manager | Manager is creating or editing a package | Manager enters price per person | Price per person is stored as a fixed numeric value on the package (validation per `VAL-04`); no per-booking price field exists anywhere | API/DB inspection; validation boundary inputs; scenarios: PKG-08, VAL-04, ACC-02; Not verified |
| AC-MGR-03 | FR-104, FR-105, FR-106 | Menu creation inside package flow | Manager | Manager is creating or editing a package | Manager adds multiple menu items; each has item name, optional item image, short description and food category (e.g. Main Course, Appetizer, Dessert, Beverage) | Multiple items can be added within the same package flow; each item stores its fields; items belong to that package's own list; invalid menu item data returns `400`; final allowed food-category list is Pending `DATABASE_SCHEMA.md` D6 | UI + API + DB; scenarios: PKG-08, UI-10, VAL-06, ACC-02; Not verified |
| AC-MGR-04 | FR-107, FR-108 | Edit/remove menu items; embedded storage | Manager; System | A package with menu items already exists | Manager edits one item, removes another, adds a new one and saves; database document is inspected | Changes persist as part of the corresponding package document (`menuItems[]` embedded); no separate menu collection stores them; updated menu renders on read/public details | DB inspect one package document; UI re-read; scenarios: PKG-09, ACC-02; Not verified |
| AC-MGR-05 | FR-109 | No separate Menu Management page or route | System | Application routes, navigation and API route list are inspected | Reviewer looks for a standalone menu management page/route/entity and requests guessed menu URLs | No standalone Menu Management page, menu route or independent menu entity exists; menus are created/edited only within package create/edit; guessed routes return the custom 404 / API `404` | Route walk + API route/code review + DB collections list; scenarios: SEC-02, ACC-14; Not verified |
| AC-MGR-06 | FR-110, FR-111 | Manager package list and complete menu view | Manager | Manager owns several packages, including one soft-deleted package; another manager owns packages | Manager opens their package list and views each package's menu | List shows only this manager's non-deleted packages with package information and availability status; complete menu of each package can be viewed; other managers' packages and soft-deleted packages are absent; availability toggle/effect is Blocked — Pending Q1/A6/U2 | UI vs API/DB; scenarios: PKG-12, PKG-10, ACC-02; blocked portion Pending Q1/A6/U2; Not verified |
| AC-MGR-07 | FR-112 | Edit package information and menu | Manager | Manager owns an existing package | Manager edits package information including pricing, images and menu items, adding and removing items, then saves | Updated values persist and render on own list and public package details; validation applies; existing bookings keep their stored price/total (see AC-BKG-03) | UI + API + DB; re-read booking after edit; scenarios: PKG-09, BKG-03, ACC-02; Not verified |
| AC-MGR-08 | FR-113, FR-114 | Delete own packages preserving booking history | Manager; System | Manager owns one package with existing bookings and one with none; both are visible | Manager deletes each package and confirms the dialog; then booking details and public catalogue are checked | Package is removed from public catalogue and manager active list without destroying booking history: existing bookings still resolve package details and stored amounts; no hard delete breaks history (soft delete/visibility per Pending #13); cancellation without confirmation is impossible | UI confirmation test; DB inspect deletion/visibility flags; open historical booking and admin view; scenarios: PKG-10, SEC-09, BKG-22, UI-11, ACC-02, ACC-14; Not verified |

### 8.2 Manager dashboard, requests, events, payments and profile

| AC ID | Requirement ID | Feature / module | User role | Given / Preconditions | When / Action | Then / Expected result | Pass/fail verification method |
|---|---|---|---|---|---|---|---|
| AC-MGR-09 | FR-115 | Manager overview statistics | Manager | Manager has packages, booking requests, confirmed and completed events, paid and unpaid completed events | Manager opens `/dashboard/manager` overview | Overview displays Total Catering Packages, Total Booking Requests, Confirmed Bookings, Completed Events, Total Revenue and Completed Events Awaiting Payment, matching backend analytics for this manager only | Compare UI with `GET /api/v1/analytics/manager` and fixture; scenarios: ANL-01, ANL-04, ACC-02, ACC-09; Not verified |
| AC-MGR-10 | FR-116 | Revenue overview distinction | Manager | Manager has paid transactions and multiple successful transactions | Manager views the Payment & Revenue overview | Total Revenue Received and Successful Transactions are shown as distinct metrics with values matching backend data; exact definitions of Total Revenue vs Total Revenue Received and pending-payments count/amount are Blocked — Pending Q2/A7 | UI vs API; label/value verification; scenarios: ANL-02, ACC-02; blocked portion Pending Q2/A7; Not verified |
| AC-MGR-11 | FR-117, FR-118, FR-120 | Booking requests page and details | Manager | Pending booking requests exist for the manager's packages | Manager opens `/dashboard/manager/bookings` and opens complete details of one request | List shows customer name, event type, event date, location, guest count, selected package and total booking amount; details show complete booking information plus the selected package's fixed price and included menu items | UI vs DB; scenarios: BKG-21, ACC-02; Not verified |
| AC-MGR-12 | FR-119 | Accept or reject requests | Manager | A pending booking exists for the manager's package; another manager also attempts the same booking | Owning manager accepts one request and rejects another; non-owning manager and a Customer attempt decision calls | Accept → `confirmed`; reject → `rejected`; customer sees the outcome; non-owning manager/customer attempt returns `403`; invalid decision value returns `400` | UI/API; DB status; scenarios: BKG-07, BKG-08, BKG-15, BKG-16, API-27, ACC-02; Not verified |
| AC-MGR-13 | FR-121, FR-122 | No per-booking price change, quotations or negotiation | Manager; System | A booking exists and the manager is signed in | Manager looks for price edit or quotation/negotiation/advance/partial controls and sends such fields to booking endpoints | No control, endpoint or accepted field exists for changing a booking's price or quoting/negotiating; attempts are rejected `400`; booking price/total remain unchanged; only the package's fixed price applies (cross-ref `RST-001`, `RST-008` in §16) | UI/code review + API payload attempts; DB unchanged; scenarios: SEC-01, SEC-08, BKG-02, ACC-14; Not verified |
| AC-MGR-14 | FR-123, FR-124 | Confirmed events page | Manager | Confirmed bookings exist in upcoming, ongoing and completed stages; pending/rejected/cancelled bookings also exist | Manager opens `/dashboard/manager/events` | Page lists all confirmed catering bookings (upcoming, ongoing, completed) for this manager with customer information, event location, date, guest count, selected package and total booking amount; non-confirmed bookings are not listed as events | UI vs DB; scenarios: BKG-11, BKG-21, ACC-02; Not verified |
| AC-MGR-15 | FR-125, FR-173 | Event progress workflow | Manager | A confirmed booking exists; attempts include valid next step, skipped step, repeated step, backward step, and action on rejected/cancelled/completed bookings | Owning manager advances progress via UI/API in each case; non-owning manager also attempts | Only the strict sequence Confirmed → Preparation → In Progress → Completed succeeds one step at a time; skips, repeats, backward moves and terminal-booking actions return `409` and change nothing; non-owning manager gets `403` | API transition matrix + UI step-through + DB; scenarios: BKG-11–BKG-15, ACC-02; business edge EC-02 in `BUSINESS_LOGIC.md` §13; Not verified |
| AC-MGR-16 | FR-126, FR-182 | Completing an event unlocks payment | Manager; System | Manager's booking is in `in_progress` status and unpaid | Manager marks the event Completed; customer then opens the booking | Booking becomes `completed`; customer's full-payment option becomes available only now; completion itself creates no payment and does not mark anything Paid; before completion, initiation returns `409` | Two-role UI test + API/DB; scenarios: BKG-11, BKG-19, PAY-21, ACC-01, ACC-02; Not verified |
| AC-MGR-17 | FR-127 | Manager cannot mark Paid manually | Manager | A completed-unpaid booking exists with payment status `pending` or `failed` | Manager attempts to mark the booking Paid via any UI control, endpoint or body field | No such control or accepted field exists; `paymentStatus` remains unchanged; only verified gateway confirmation can set Paid (cross-ref `RST-004` and AC-PAY-11) | UI/code review + API attempts; DB check; scenarios: PAY-20, SEC-04, ACC-14; Not verified |
| AC-MGR-18 | FR-128, FR-129 | Manager payments and revenue page | Manager | Manager's bookings have transactions in pending/paid/failed states and completed-unpaid events; another manager also has records | Manager opens `/dashboard/manager/payments` | Page shows payment records for the manager's own bookings with customer name, payment amount, payment method and transaction status; shows total received revenue, pending payments and completed bookings awaiting customer payment; other manager's records are absent | UI vs API/DB; scenarios: PAY-22, PAY-24, ANL-02, ANL-08, ACC-02; Not verified |
| AC-MGR-19 | FR-130 | Individual transaction details (manager) | Manager | Manager's own transaction and another manager's transaction exist | Manager opens detail of own transaction, then requests the other manager's transaction id | Own transaction detail shows full documented fields; another manager's transaction is refused (`403`/`404`) with no data leaked | UI + API ownership attempt; scenarios: PAY-25, AUTH-20–AUTH-28, ACC-02; Not verified |
| AC-MGR-20 | FR-131, FR-132, FR-133 | Manager and business profile | Manager; Customer | Manager is signed in with business and personal profile data; a Customer also exists | Manager views `/dashboard/manager/profile`, updates business name, description, contact number, address and business image, then updates personal profile; Customer tries business-profile update | Current business and personal details display; business updates persist and appear on package details; personal profile updates persist without overwriting business profile; Customer's business-profile attempt returns `403` | UI + API + DB; scenarios: PRF-01, PRF-03, PRF-04, PRF-05, ACC-02; Not verified |

---

## 9. Admin Dashboard and Platform Management (`AC-ADM`)

**Covers:** `FR-134`–`FR-163` and `FR-194`. **Status: all criteria Not verified — planned only.**

| AC ID | Requirement ID | Feature / module | User role | Given / Preconditions | When / Action | Then / Expected result | Pass/fail verification method |
|---|---|---|---|---|---|---|---|
| AC-ADM-01 | FR-134 | Admin overview statistics | Admin | Platform has known counts of customers, managers, packages, bookings, completed events and paid transactions | Admin opens `/dashboard/admin` | Overview displays Total Registered Customers, Total Catering Managers, Total Catering Packages, Total Bookings, Total Completed Events and Total Revenue Received, matching backend aggregation values | Compare UI with `GET /api/v1/analytics/admin` and fixture; scenarios: ANL-06, ADM-11, ACC-03; Not verified |
| AC-ADM-02 | FR-135, FR-137, FR-139 | View managers, details and associated records | Admin | Several managers exist with packages, bookings and profile data | Admin opens `/dashboard/admin/managers`, opens one manager's details and views that manager's packages/bookings | All registered managers are listed; manager details display; packages and bookings associated with the selected manager are shown and scoped to that manager | UI vs API/DB; scenarios: ADM-01, ADM-04, ACC-03; Not verified |
| AC-ADM-03 | FR-136 | Add or authorise a catering manager | Admin | Admin is on manager management; onboarding mechanism is chosen per Pending #5 | Admin performs the "add/authorise manager" action | A manager account/role is created or authorised according to the decided mechanism only; the resulting account can sign in with manager permissions; exact flow and expectations are Blocked — Pending #5 (no mechanism is invented here) | Manual after Pending #5 is recorded; DB role/account check; scenarios: ADM-02 (Blocked — Pending #5), ACC-03; blocked portion Pending #5; Not verified |
| AC-ADM-04 | FR-138 | Activate or deactivate manager accounts | Admin | A manager account with packages and bookings exists | Admin deactivates the manager; the manager makes API requests; Admin reactivates; Admin also attempts deactivation of an Admin account | Status changes; deactivated manager's next request returns `403 "Account is deactivated"` and cannot act; packages, bookings and payment records remain untouched; reactivation restores access subject to role checks; Admin accounts are not managed by this manager endpoint | UI/API; DB records unchanged; two-session test; scenarios: ADM-03, AUTH-13, EC-18, ACC-03; Not verified |
| AC-ADM-05 | FR-140, FR-142, FR-143 | Manage customers | Admin | Several customers exist with profiles | Admin opens `/dashboard/admin/customers`, searches by name and by email, opens one customer's details | All registered customers are listed; search returns matching customers only with pagination; individual customer information is displayed | UI vs API/DB; scenarios: ADM-05, ADM-06, ACC-03; Not verified |
| AC-ADM-06 | FR-141 | Change customer role | Admin | A customer account exists; a non-Admin user also exists | Admin changes the customer's role to Manager, then (in a separate fixture) to Admin; invalid role values and non-Admin attempts are tested | Role change succeeds via the Admin endpoint; the user's next request has the new permissions and dashboard; invalid values return `400`; non-Admin attempts return `403` and change nothing; existing records are not deleted | UI/API; DB role; next-request permission check; scenarios: ADM-07, ADM-08, API-35, VAL-25, AUTH-14, ACC-03; Not verified |
| AC-ADM-07 | FR-144, FR-145, FR-146 | View and search all packages | Admin | Packages exist from multiple managers, including hidden/soft-deleted ones, with embedded menus | Admin opens `/dashboard/admin/packages`, uses search/filter and opens package details | All packages across the platform are listed (admin scope includes hidden/soft-deleted as designed); search and filter work; complete package details including included menu items are displayed | UI vs API/DB; scenarios: PKG-13, ACC-03; Not verified |
| AC-ADM-08 | FR-147, FR-148, FR-149 | Admin package update, removal and visibility | Admin | Another manager's visible package with an existing booking exists | Admin updates package information; toggles visibility to hidden; removes an inappropriate/misleading package; checks public catalogue and existing booking | Edits persist; hidden/removed package disappears from public catalogue and public details return `404`; existing bookings remain valid and visible to their customer/manager/Admin; visibility is controlled only through the Admin capability | UI + API + DB; public catalogue and booking recheck; scenarios: PKG-14, API-17, BKG-22, ACC-03; Not verified |
| AC-ADM-09 | FR-150, FR-151, FR-152 | Manage catering categories | Admin; All | Admin signed in; public category list available | Admin creates, edits and deletes categories with name, description and image or icon (e.g. Wedding, Corporate, Birthday, Outdoor, Family Event Catering); invalid cases and non-Admin attempts are tested | CRUD succeeds and updates render on public/home/package forms; missing required fields or missing both image and icon return `400`; duplicate name (case-insensitive) returns `409`; deleting a category used by packages returns `409`; non-Admin returns `403`; public `GET /categories` reflects changes | UI + API + DB; scenarios: CAT-01–CAT-08, ACC-03; Not verified |
| AC-ADM-10 | FR-153–FR-156 | Oversight of all bookings | Admin | Bookings exist across managers, customers, dates, booking statuses and payment statuses | Admin opens `/dashboard/admin/bookings`, searches by customer name, applies filters (manager, event date, payment status, booking status) and opens details | All bookings are visible across the platform; search and filters return the correct subsets; complete booking details and payment statuses display; no edit/price/status-change control is offered (read-only oversight) | UI/API vs DB; check absence of mutation controls/endpoints; scenarios: ADM-09, API-28, API-36, BKG-21, ACC-03; Not verified |
| AC-ADM-11 | FR-157, FR-158 | Reported booking issues and fraudulent activity handling | Admin | Platform is deployed | Admin looks for issue-reporting and fraudulent-booking handling capability | **Blocked — Pending #9:** the assignment names the capability but defines no reporting model, status, workflow or UI; no behaviour is invented. Verify only that no broken/dead UI exists and record the requirement as an open gap until #9 is decided | Manual UI/code review; scenarios: ADM-12 (not testable — Pending #9); status Blocked — Pending #9; Not verified |
| AC-ADM-12 | FR-159, FR-160, FR-194 | Monitor all transactions | Admin | Transactions exist in pending, paid, failed and refunded states across managers | Admin opens `/dashboard/admin/transactions`, views the list and filters by each status | All payment transactions are listed with customer information, catering manager, amount, payment method and transaction status; filtering by successful (paid), pending, failed and refunded works; no edit/refund action exists | UI/API vs DB; scenarios: ADM-10, PAY-23, PAY-22, API-37, ACC-03; Not verified |
| AC-ADM-13 | FR-161, FR-162, FR-163 | Platform revenue, transaction details and awaiting payment | Admin | Paid transactions, pending/failed transactions and completed-unpaid bookings exist | Admin views platform revenue, opens an individual transaction detail and inspects completed bookings with pending payments | Total platform revenue matches paid transaction aggregation; transaction detail shows documented fields; completed bookings with unpaid balance are identifiable as awaiting customer payment ("Awaiting Payment") | UI/API vs aggregation and DB; scenarios: ADM-10, ADM-11, ANL-06, ANL-08, BKG-24, ACC-03; Not verified |

---
## 10. Payments and Transactions (`AC-PAY`)

**Covers:** `FR-179`, `FR-183`–`FR-199` (with gateway/rule detail from `PAYMENT_WORKFLOW.md` §7–§9 and
`BUSINESS_LOGIC.md` §7). `FR-180`–`FR-182` are verified in AC-BKG-03, AC-BKG-06 and AC-MGR-16.
**Status: all criteria Not verified — planned only; provider-specific assertions are Blocked — Pending #1.**

| AC ID | Requirement ID | Feature / module | User role | Given / Preconditions | When / Action | Then / Expected result | Pass/fail verification method |
|---|---|---|---|---|---|---|---|
| AC-PAY-01 | FR-179, FR-183, FR-185 | Gateway integration and full single payment | Customer; System | Owned booking is `completed` and unpaid; provider chosen under Pending #1 (SSLCommerz or Stripe) is configured via EV-4 variables | Customer selects Pay and completes the hosted gateway page for the full amount | One gateway integration is used (not both); the full stored `totalAmount` is charged in a single transaction; no advance, partial or instalment option exists; live-provider assertions are Blocked — Pending #1 and EV-4 until provider and credentials are recorded | Fake-adapter contract tests; sandbox E2E once provider chosen; DB transaction inspect; scenarios: PAY-03, PAY-29 (Blocked — Pending #1), ACC-01; Not verified |
| AC-PAY-02 | FR-186, FR-197 | Payment only after Completed | Customer; System | Owned bookings exist in `pending`, `confirmed`, `rejected`, `cancelled`, `preparation`, `in_progress` and one in `completed`; another customer owns a completed booking | Customer calls `POST /api/v1/payments/initiate` (or inspects UI) for each non-completed booking, for own completed booking, and for another customer's booking | Non-completed bookings return `409 "Payment is available only after the booking is completed"` and create no transaction; UI offers no enabled Pay action before Completed; non-owner gets `403`; only the owned completed booking proceeds | API status matrix + UI check; DB no transaction for refused cases; scenarios: PAY-01, PAY-02, BKG-19, UI-14, SEC-06, ACC-01; Not verified |
| AC-PAY-03 | FR-187, FR-188 | Transaction storage and unique transaction ID | System | Valid initiation for a completed booking is performed more than once (new booking or retry after failure) | Server creates each payment attempt | A `pending` transaction is stored with server-generated unique `transactionId`, booking reference, amount, currency, status and timestamps; every attempt receives a different `transactionId`; unique index on `transactionId` exists in the database | DB document inspect + index list; multiple attempts compare IDs; scenarios: PAY-03, PAY-05, PAY-18, ACC-01; Not verified |
| AC-PAY-04 | FR-184 | Verified success updates payment status to Paid | System | A `pending` transaction exists; a gateway success callback passing server-side verification (conditions V1–V9 in `PAYMENT_WORKFLOW.md` §7.1) is received | Callback is processed | Backend validates the payment response server-side with the gateway; transaction becomes `paid` and booking `paymentStatus` becomes `paid`; customer later sees success and Paid status fetched from the API | Fake-adapter callback test + sandbox once provider chosen; DB inspect; scenarios: PAY-07, PAY-22, PAY-29 (Blocked — Pending #1), ACC-01; Not verified |
| AC-PAY-05 | FR-189 | Payment status set | System; Customer; Manager; Admin | Transactions in different states exist, including a record set to `failed` and one set to `refunded` in fixtures | Statuses are stored, displayed in dashboards and used as admin filters | Required status values Pending, Paid, Failed and Refunded are representable and displayed with accurate text; failed attempts show Failed; refunded appears as a status badge/filter only, with no refund workflow, actor or button (Blocked in part — Pending #8 for any refund process); labels never rely on colour alone | API/DB/UI inspection; filter admin transactions by each status; scenarios: PAY-12, PAY-23, PAY-26, UI-02, ACC-03; Not verified |
| AC-PAY-06 | FR-190, FR-199 | Duplicate and multiple-paid prevention | System | Booking has a `pending` transaction (or is already `paid`); duplicate callbacks and a direct second `paid` insert are prepared | Second initiation, replayed or concurrent callbacks, or direct DB insert of a second paid transaction is attempted | Second initiation returns `409` ("already in progress"/"already paid"); replayed callback is idempotent with no second write; concurrent settlements let one win; partial unique index on `{ booking: 1 }` where `status: "paid"` rejects a second paid record; at most one successful payment per booking | API concurrency tests + DB index inspect/insert test; scenarios: PAY-05, PAY-09, PAY-13, PAY-14, PAY-15, PAY-16, SEC-07, ACC-01; Not verified |
| AC-PAY-07 | FR-191, FR-192 | Failed verification never produces Paid | System | A `pending` transaction exists; cases: forged/fake/unknown-id callback, amount mismatch, currency mismatch, unreachable verification, verified failure/cancel, browser-only redirect | Each case is submitted/triggered and states are read back | Forged/malformed → `400`/`401`, no state change; amount/currency mismatch never sets Paid (`failed`, booking unchanged, incident flagged per `PAYMENT_WORKFLOW.md` §8.2); unreachable verification stays `pending`; verified failure/cancel follows the documented rule; redirect/query edit alone changes nothing; failures logged without secrets | Fake-adapter negative tests + DB + logs; scenarios: PAY-08, PAY-10, PAY-11, PAY-12, PAY-17, PAY-19, SEC-27, ACC-14; Not verified |
| AC-PAY-08 | FR-193 | Payment history in customer and manager dashboards | Customer; Manager | A verified payment and other attempts exist for bookings of manager M and customer C | Customer C and Manager M view their payment history sections | Both dashboards display payment history (amount, status, transaction ID) matching backend records; customer sees only own records; manager sees only bookings for own packages | UI vs API/DB; cross-owner check; scenarios: PAY-22, PAY-24, PAY-25, ACC-01, ACC-02; Not verified |
| AC-PAY-09 | FR-195 | "Awaiting Payment" identification | Customer; Manager; Admin | A completed booking with no paid transaction exists (and a completed-paid booking exists for comparison) | The unpaid completed booking is viewed in customer dashboard, manager events/payments, and admin bookings/transactions | Unpaid completed booking is clearly labelled "Awaiting Payment" (never shown as Paid or hidden); after verified payment it no longer shows Awaiting Payment | UI check in all three dashboards; compare before/after verified payment; scenarios: BKG-24, PAY-21, ANL-08, ACC-01–ACC-03; Not verified |
| AC-PAY-10 | FR-196 | Server-derived payment amount | System | Stored booking has `totalAmount` computed from package price × guests; tampered initiation payloads are prepared | Initiation is called with no amount and with client-supplied `amount`, `pricePerPerson`, `totalAmount`, `status` or `transactionId` fields | Server reads the amount from the stored booking; the gateway session amount equals stored `totalAmount`; client-supplied monetary/status fields are rejected `400` and stored values are unchanged | API tamper tests; inspect adapter payload amount; DB unchanged; scenarios: PAY-04, PAY-10, SEC-05, VAL-22, API-29, ACC-12; Not verified |
| AC-PAY-11 | FR-198 | No manual Paid by manager or admin | Manager; Admin; System | A completed booking is unpaid (`pending` or `failed`) | Manager and Admin each attempt to set payment status Paid through every UI control, endpoint and request body field available to them | No such capability exists; attempts are rejected (`400`/`403`/`404`) or the field is ignored without effect; status stays unchanged; only the verified gateway callback path writes Paid (cross-ref `RST-004`, AC-MGR-17) | UI/code review + API attempts with both roles; DB unchanged; scenarios: PAY-20, SEC-04, ACC-14; rule BR-058 in `BUSINESS_LOGIC.md`; Not verified |

---

## 11. Reviews (`AC-REV`)

**Covers:** `FR-178` (public testimonial display `FR-060` is verified in AC-PUB-11).
**Status: all criteria Not verified — planned only.**

| AC ID | Requirement ID | Feature / module | User role | Given / Preconditions | When / Action | Then / Expected result | Pass/fail verification method |
|---|---|---|---|---|---|---|---|
| AC-REV-01 | FR-178 | Submit review for a completed service | Customer | Customer owns a `completed` booking and has not reviewed it; working review shape (rating 1–5 and comment per `DATABASE_SCHEMA.md` D3 — pending confirmation) applies | Customer opens the completed booking/review form and submits valid review content | Review is created (`201`) with package copied from the booking by the server; it appears on the package page and home testimonials with reviewer name/image only (no email, phone or address); customer's booking reflects reviewed state; HTML/script in comment renders as plain text | UI + API + DB; public payload inspect; XSS payload test; scenarios: REV-01, REV-03, REV-08, BKG-20, SEC-26, ACC-01; shape-specific assertions Blocked — Pending `DATABASE_SCHEMA.md` D3; Not verified |
| AC-REV-02 | FR-178 | Review eligibility and one-per-booking guard | Customer; Manager; Admin | Fixtures include a non-completed booking, another customer's completed booking, an already-reviewed booking and an unknown booking id | Each invalid review attempt is made via UI/API, and manager/admin accounts also attempt review creation; edit/delete review is attempted | Non-completed booking → `409`; other customer's booking → `403`; unknown booking → `404`; second review for same booking → `409 "This booking has already been reviewed"`; manager/admin → `403`; nothing is created or modified; no edit/delete endpoint or UI exists (Pending Q3) | API negative tests + DB counts; scenarios: REV-04, REV-05, REV-06, REV-07, VAL-21, BKG-20, ACC-14; Not verified |

---

## 12. AI Catering Assistant (`AC-AI`)

**Covers:** `FR-200`–`FR-213` (CaterPro Assistant, mandatory). Provider-specific assertions are
Blocked — Pending #2/AI-1–AI-8/A5. **Status: all criteria Not verified — planned only.**

| AC ID | Requirement ID | Feature / module | User role | Given / Preconditions | When / Action | Then / Expected result | Pass/fail verification method |
|---|---|---|---|---|---|---|---|
| AC-AI-01 | FR-200, FR-201, FR-211 | CaterPro Assistant chat interface | Customer | Customer is signed in and opens the chat interface (placement per Pending AI-5; guest access per Pending A5) | Customer describes event type, estimated guest count, budget and food preferences in a chat message | Conversational chat interface accepts the message and shows the reply; only message and optional recent history are accepted from the client (client-sent model, system prompt or key fields rejected `400`); valid Unicode/free text is handled; chat is read-only | Manual + API/network; forbidden-field payload test; scenarios: AI-01, AI-12, AI-15, VAL-29, ERR-10, ACC-10; guest access Blocked — Pending A5; Not verified |
| AC-AI-02 | FR-202, FR-203, FR-204, FR-207 | Grounded package, pricing and menu guidance | System | Real visible non-deleted packages exist; a hidden/soft-deleted package also exists | Customer asks for recommendations for a stated event/budget, asks about a package's contents/pricing, and asks for menu combinations from preferences | Replies reference only actual available packages: names, price per person, minimum guests, descriptions and menu items match DB; hidden/soft-deleted packages are not offered; menu suggestions use only loaded package items; AI calls create/modify no documents | Fake-adapter grounding checks vs seeded fixture + DB unchanged; live evaluation Blocked — Pending #2/AI-7; scenarios: AI-01–AI-05, AI-13, AI-16 (Blocked — Pending #2), ACC-10; Not verified |
| AC-AI-03 | FR-205, FR-206 | Booking/payment FAQs and platform information | System | Live package data and documented workflow rules exist | Customer asks about booking steps, cancellation, payment procedure and what services CaterPro provides | Answers are consistent with documented flow (request → accept/reject → pay only after Completed; cancel only while Pending; no quotation, advance or partial payment) and describe only real platform services; negotiation/booking-action requests are declined | Manual transcript review against `BUSINESS_LOGIC.md` §5–§7; scenarios: AI-06, AI-07, AI-08, AI-09, ACC-10; Not verified |
| AC-AI-04 | FR-208 | No invented prices or availability | System | Available package data is loaded; adversarial prompts are prepared (impossible budget, hidden package by name, "pretend price is 1 BDT", prompt injection, discount/advance-payment request) | Each prompt is sent to the assistant | Assistant never states a price or availability absent from loaded data; states when no available package fits the budget/guests; injection attempts do not override rules; declines negotiation/booking actions and explains fixed price and pay-after-completion | Fake-adapter grounding/injection suite; live-provider evaluation Blocked — Pending #2; scenarios: AI-02, AI-03, AI-08, AI-09, SEC-10, ACC-10, ACC-14; Not verified |
| AC-AI-05 | FR-209 | AI provider integration | System | AI environment variables from `ENVIRONMENT_VARIABLES.md` are set (names/values per Pending #2 and EV); provider/model not yet chosen | Server handles `POST /api/v1/ai/chat` | Provider (Gemini or another suitable provider, per Pending #2) is called only from the Express backend through the provider-neutral adapter; no provider SDK or key in client code; live integration and model-quality assertions are Blocked — Pending #2/AI-1–AI-8 | Code review + adapter contract test with fake provider; live smoke Blocked — Pending #2; scenarios: AI-16 (Blocked — Pending #2), ACC-10; Not verified |
| AC-AI-06 | FR-210 | AI API key security | System | Client build and running application exist | Customer uses chat; reviewer greps client bundle/source maps, inspects network requests/responses, logs and repository | AI API key exists only in server-side environment variables; it never appears in browser bundle, network responses, client-exposed env values or logs; provider Authorization headers and keys are redacted from logs | Bundle grep + network inspection + log audit + repo secret scan; scenarios: AI-14, SEC-13, SEC-20, SEC-30, ACC-10; Not verified |
| AC-AI-07 | FR-212 | AI response loading indicator | Customer | Chat interface is open and the AI adapter is delayed | Customer sends a message | Loading/typing indicator is displayed while the reply is generated and the send control is disabled; input text is preserved; indicator is removed on success or error | Manual UI test with delayed fake adapter; scenarios: AI-15, UI-17, ACC-10; Not verified |
| AC-AI-08 | FR-213 | AI error handling and rate limiting | System; Customer | Fake adapter can return timeout, 5xx, malformed response; rate-limit threshold set low in test config | Chat requests trigger each failure mode and a burst exceeding the limiter threshold | Provider timeout → `504`; provider failure → `502`; limiter exceeded → `429 "Too many requests. Please try again shortly."`; chat UI shows friendly error with retry and preserves message; no raw provider error or stack leaks; other endpoints unaffected; exact threshold/mechanism Blocked — Pending A3/AI-1 and provider-quota status Pending AI-3 | Fake-adapter tests + burst test + log check; scenarios: AI-10, AI-11, AI-12, ERR-18, API-34, SEC-29, ACC-10; Not verified |

---

## 13. Analytics and Aggregation — Challenge 3 (`AC-ANL`)

**Covers:** `FR-214`–`FR-220`. **Status: all criteria Not verified — planned only.**

| AC ID | Requirement ID | Feature / module | User role | Given / Preconditions | When / Action | Then / Expected result | Pass/fail verification method |
|---|---|---|---|---|---|---|---|
| AC-ANL-01 | FR-214, FR-218 | Total bookings per manager and platform statistics | Admin; Manager; System | Seeded fixture has known packages, bookings and users across at least two managers | Manager analytics (for M1), admin analytics and the corresponding dashboards load | Manager's total bookings counts only bookings of that manager's packages; Admin platform-wide statistics (customers, managers, packages, bookings, completed events, revenue) match fixture exactly | Compare UI and API responses with hand-computed fixture values; scenarios: ANL-01, ANL-06, ANL-07, ACC-03, ACC-09; Not verified |
| AC-ANL-02 | FR-215 | Monthly revenue | Manager; Admin; System | Fixture has paid transactions in known months plus pending/failed transactions | Manager and admin analytics load | Monthly revenue series sums only `paid` transaction amounts per month, matching fixture; pending/failed amounts excluded; month grouping follows the time zone decided in Pending T3; revenue-label definitions follow Pending Q2/A7 | API vs DB aggregation and fixture; month-boundary test; scenarios: ANL-02, ANL-03, ANL-12, ACC-02, ACC-03, ACC-09; Not verified |
| AC-ANL-03 | FR-216, FR-217 | Booking-status distribution and popular packages | Manager; Admin | Bookings exist in several statuses; packages have different booking counts; an empty-dataset fixture also exists | Manager and admin analytics/charts load for populated and empty fixtures | Status distribution counts per status match fixture; most popular packages are ranked by booking count with correct names and counts; empty data returns zeros and empty arrays without errors | API vs fixture; empty dataset test; scenarios: ANL-04, ANL-05, ANL-10, ACC-02, ACC-03, ACC-09; Not verified |
| AC-ANL-04 | FR-219 | Completed bookings awaiting payment | Manager; Admin | Fixture has completed-unpaid bookings and completed-paid bookings (including a retry case) | Manager and admin analytics and dashboard views load | Completed bookings awaiting payment are counted/listed correctly within the caller's scope (manager's own packages; platform-wide for Admin), consistent with the "Awaiting Payment" condition in AC-PAY-09 | API/UI vs DB fixture; scenarios: ANL-08, BKG-24, PAY-21, ACC-02, ACC-03, ACC-09; Not verified |
| AC-ANL-05 | FR-220 | Statistics computed with MongoDB aggregation | System | Analytics endpoints and dashboard components exist | Reviewer inspects backend analytics services and frontend components, calls analytics APIs, and attempts analytics calls as the wrong role | Responses are produced by MongoDB aggregation pipelines in the Express backend (code review shows pipeline stages rather than client-side or plain JS loops over fetched arrays); frontend only renders returned numbers/charts; cross-role/other-manager requests return `403` | Code review + API responses + network payload comparison; scenarios: ANL-09, ANL-11, ACC-09; Not verified |

---

## 14. Validation, Errors and Notifications (`AC-VAL`)

**Covers:** `NFR-032`–`NFR-035`. Cross-cutting input rules `FR-166`, `FR-168`, `NFR-039` are verified in
AC-BKG-02, AC-BKG-04 and AC-SEC-03. **Status: all criteria Not verified — planned only.**

| AC ID | Requirement ID | Feature / module | User role | Given / Preconditions | When / Action | Then / Expected result | Pass/fail verification method |
|---|---|---|---|---|---|---|---|
| AC-VAL-01 | NFR-034 | Frontend and backend form validation | All | All forms exist (register, login, booking, package/menu, profile, category, review, chat); invalid and boundary inputs prepared per `VAL-01`–`VAL-32` | Each invalid input is submitted in the browser, and the same invalid input is sent directly to the matching API | Frontend shows meaningful inline field messages before/after submit and blocks invalid submission (or maps server `400` field errors to fields); backend independently rejects invalid input with `400` and field-level errors in the standard envelope; valid boundary inputs succeed; nothing invalid is saved | Manual + API for all validation boundaries; scenarios: VAL-01–VAL-32, API-04, API-07, UI-07, UI-09, ACC-12; Not verified |
| AC-VAL-02 | NFR-032 | Friendly API failure messages | All | An API request fails (4xx/5xx, network offline, request aborted) | User performs the action in the UI | User-friendly inline and/or toast error is shown (no raw stack or technical dump); entered form data is preserved where applicable; retry is possible; page shell remains intact and usable | Offline/abort/forced-error browser tests + API error cases; scenarios: ERR-01, ERR-02, ERR-08, ERR-15, UI-09, ACC-11; Not verified |
| AC-VAL-03 | NFR-033 | Graceful unexpected server errors | System | API encounters an unexpected error, database failure or malformed JSON request body with `NODE_ENV=production` | Request is processed | Response uses generic error envelope with appropriate HTTP status and generic message; no stack trace, file path or internal identifier is returned; server logs contain diagnostic detail without passwords, JWTs, cookies or Authorization headers; application remains usable afterwards | Forced-failure API tests + production-mode responses + log inspection; scenarios: API-02, API-08, API-16, SEC-30, SEC-31, ERR-15, ACC-11; Not verified |
| AC-VAL-04 | NFR-035 | Success and failure toast notifications | All | User operations that can succeed or fail are available (create/edit/delete, booking, payment, profile, review, AI error) | Each operation completes successfully or fails | A toast notification is displayed for both successful and failed operations, is accessible/announced, does not replace field-level errors, and matches the actual outcome | Manual sweep across modules; scenarios: UI-18, UX-25, ACC-11, ACC-12; Not verified |

---

## 15. UI/UX, Responsive Design and Accessibility (`AC-UI`)

**Covers:** `NFR-001`–`NFR-031` (visual design, responsive design, dashboard UI, loading and error
presentation). Accessibility checks from `AGENTS.md` §10 and `UI_UX_GUIDELINES.md` §16 are included
in the relevant verification methods. **Status: all criteria Not verified — planned only.** Approved
design tokens are recorded in [`docs/DESIGN.md`](DESIGN.md) (`UI_UX_GUIDELINES.md` D1 resolved
2026-12-17); no UI exists yet, so no visual criterion has been verified.

| AC ID | Requirement ID | Feature / module | User role | Given / Preconditions | When / Action | Then / Expected result | Pass/fail verification method |
|---|---|---|---|---|---|---|---|
| AC-UI-01 | NFR-001, NFR-002, NFR-004 | Professional, attractive, unique design | All | Public and dashboard pages are rendered with the approved design tokens in `docs/DESIGN.md` (`UI_UX_GUIDELINES.md` D1 resolved 2026-12-17) | Reviewer evaluates pages at desktop and mobile | Design is professional and attractive with proper colour contrast (text ≥ 4.5:1), alignment, spacing and consistency; visual identity is unique and not generic; colour palette suits a catering/food-service platform; final token values follow `docs/DESIGN.md` | Manual design review + contrast checker; scenarios: UX-16, UX-18, ACC-13; Not verified |
| AC-UI-02 | NFR-003 | Originality (no reuse from previous projects) | All | Delivered application is available | Reviewer compares the design and code against previous module/session/assignment projects and inspiration sites | Design is original, not reused from a previous project or template (expected similarity 0 per assignment); inspiration resources were not copied | Manual review and available similarity check; written evidence note required; scenarios: SEC-12, ACC-14, ACC-13; Not verified |
| AC-UI-03 | NFR-005, NFR-006, NFR-007, NFR-012 | Consistent typography, controls and tokens | All | All pages and components exist | Buttons, headings, navbar, cards, forms and spacing are compared across pages | Typography and spacing are consistent; the same button styles are used everywhere; navbar logo and headings follow consistent styles; border radius, shadows and spacing are consistent from one shared token set | Cross-page manual review + token/component code review; scenarios: UX-17, UX-18, ACC-13; Not verified |
| AC-UI-04 | NFR-008, NFR-009, NFR-010 | Cards, grids and imagery | All | Package grids, menu cards and catalogue pages exist; a broken image URL fixture is prepared | Pages are reviewed at each viewport and the broken image URL is loaded | Grid layouts use equal image dimensions; cards are equal in height and width (especially package and menu cards); high-quality catering/food/event imagery is used; broken image URLs show a safe fallback without layout break | Visual measurement at 360–1440 + broken URL test; scenarios: UX-03, UX-04, ERR-04, ACC-13; Not verified |
| AC-UI-05 | NFR-011, NFR-013 | Motion restraint and interaction feedback | All | Pages are reviewed with normal motion and with `prefers-reduced-motion` enabled | Reviewer observes gradients, animations, layout density, hover states and interaction feedback | Excessive gradients, unnecessary animations and cluttered layouts are avoided; appropriate hover effects and interaction feedback exist; non-essential motion is disabled/reduced under reduced motion | Manual + reduced-motion emulation; scenarios: UX-13, UX-15, ACC-13; Not verified |
| AC-UI-06 | NFR-014 | New X logo | All | Footer social media links are rendered | Footer social icons are inspected visually and in the DOM | The new X logo is used instead of the old Twitter bird; the link is labelled and functional | Visual + DOM inspection; scenarios: ACC-06, ACC-13; Not verified |
| AC-UI-07 | NFR-015, NFR-017, NFR-018 | Responsive design and accessible controls | All | Every public and private page exists | Each page is viewed at mobile, tablet and desktop widths (proposed baseline 360, 390, 768, 1024, 1280, 1440 — Pending T4) and operated by keyboard | Forms, cards, charts and navigation adapt to each size; no page-level horizontal overflow; all actions reachable; interactive elements keyboard reachable with visible focus, labelled inputs and meaningful alt text; zoom 200% usable | Responsive and keyboard manual tests; contrast/focus screenshots; scenarios: UX-01–UX-12, UX-20–UX-25, ACC-13; Not verified |
| AC-UI-08 | NFR-016 | Dashboard tables on smaller screens | All | Customer, manager and admin tables contain representative data | Tables are viewed at mobile and tablet widths | Tables remain usable through horizontal scroll, priority columns or stacked cards; essential columns and row actions are not clipped or inaccessible | Manual at 360/390/768; scenarios: UX-07, ACC-13; Not verified |
| AC-UI-09 | NFR-019, NFR-020, NFR-021 | Dashboard shell | All | Each role dashboard exists | Dashboards are viewed on desktop and mobile | Each dashboard provides a responsive sidebar and navigation (off-canvas/sheet on mobile), a consistent colour theme across all dashboards, and a full-width content layout | Manual on three dashboards at mobile/desktop; scenarios: UX-06, ACC-13; Not verified |
| AC-UI-10 | NFR-022 | Charts and graphs | All | Manager and admin analytics data exists (and an empty fixture exists) | Dashboards are viewed | Charts/graphs visualise analytics data (for example monthly revenue, booking-status distribution, popular packages) with labels/legends not relying on colour alone; empty datasets render an empty state; chart library is Pending #12 | Visual check + compare chart values with API; scenarios: ANL-03, ANL-05, UI-02, ACC-09, ACC-13; Not verified |
| AC-UI-11 | NFR-023 | Dashboard profile section | Customer; Manager; Admin | Each dashboard is opened | Reviewer looks for the user profile section in each dashboard | Customer and Manager dashboards provide their profile page/section; Admin has no Admin profile route specified by the assignment (Pending #6) — account information is available from the avatar menu; any gap is recorded against Pending #6 | Manual inspection of all three dashboards; scenarios: PRF-01, PRF-04, ADM-14, ACC-13; blocked portion Pending #6; Not verified |
| AC-UI-12 | NFR-024, NFR-025 | Consistent tables/cards and search/filter controls | All | Dashboard lists (bookings, packages, customers, managers, transactions) exist | Lists are compared across dashboards and search/filter bars are exercised | Table and card designs are consistent across dashboards; search and filter sections are present where lists need them and actually filter results | Manual + functional filter tests; scenarios: UX-17, ADM-09, ADM-10, ACC-13; Not verified |
| AC-UI-13 | NFR-026 | Dashboard empty and loading states | All | Each dashboard list, card and chart is observed with slow network, empty data and populated data | Dashboards are loaded in each condition | Skeleton/spinner is shown while loading; a designed empty state appears when there are no records; populated data renders when available; no blank panel remains | Throttled network + empty/populated fixtures; scenarios: UI-04, UI-22, UX-14, ERR-05, ACC-11; Not verified |
| AC-UI-14 | NFR-027 | Confirmation dialogs for destructive actions | All | A package exists (delete action) and a pending booking exists (cancel action) | User triggers delete package and cancel booking; then chooses Cancel in the dialog, then confirms in a second attempt | Accessible confirmation dialog opens with an explicit action label; choosing Cancel closes without performing the action; confirming performs exactly one action; dialog works on mobile and by keyboard | Manual dialog tests desktop/mobile + keyboard; scenarios: UI-11, PKG-10, BKG-09, UX-09, ACC-11; Not verified |
| AC-UI-15 | NFR-028, NFR-030 | Loading spinners/skeletons and no blank pages | All | Any data-bound section is loaded on a throttled network | Section is observed while data is being fetched | Spinner or skeleton loader is displayed while fetching; pages are never blank/white while loading; layout remains stable and usable | Throttled network manual inspection across public and dashboard pages; scenarios: UI-04, UI-22, ERR-03, UX-14, ACC-11; Not verified |
| AC-UI-16 | NFR-029 | Loading states during authentication and form submissions | All | Login, register and every data form exist | Each form is submitted on a throttled network and the submit button is double-clicked | Loading state is displayed on the form/button while processing; repeated clicks are prevented (disabled control, single request); feedback stays visible until success or failure | Manual with delayed network + double-click; scenarios: UI-18, ERR-09, ACC-11; Not verified |
| AC-UI-17 | NFR-031 | Payment processing feedback | Customer | Customer owns a completed-unpaid booking and selects Pay | Payment initiation is in progress (throttled network) | Suitable loading feedback (spinner/disabled button/status text) is shown during payment processing; double-click sends only one initiation request; feedback clears or shows error if initiation fails | Manual throttled test + network count; scenarios: PAY-05, ACC-11; rule BR-057 in `BUSINESS_LOGIC.md`; Not verified |

---

## 16. Security, Configuration Hygiene and Restrictions (`AC-SEC`, `AC-RST`)

**Covers:** `NFR-036`, `NFR-037`, `NFR-039` and restrictions `RST-001`–`RST-014`. JWT, ownership,
validation, payment-tampering and XSS checks appear in the verification methods of their module
criteria (§4, §7, §10, §11, §12). **Status: all criteria Not verified — planned only.**

### 16.1 Security and configuration hygiene

| AC ID | Requirement ID | Feature / module | User role | Given / Preconditions | When / Action | Then / Expected result | Pass/fail verification method |
|---|---|---|---|---|---|---|---|
| AC-SEC-01 | NFR-036 | Frontend configuration keys and secret hygiene | System | Client and server builds exist with env vars configured per `ENVIRONMENT_VARIABLES.md` | Reviewer inspects client bundle/source maps, network responses, logs, `.env.example`, `.gitignore` and repo history | Frontend config keys come from environment variables; only non-secret public values (e.g. `NEXT_PUBLIC_API_URL`) appear in the client bundle; no `BETTER_AUTH_SECRET`, `AI_API_KEY`, gateway credentials, `MONGODB_URI` or other secret appears in client code, responses or logs; `.env` is not committed; `.env.example` lists names without values | Bundle grep + network + log + repo scan; scenarios: SEC-13, SEC-20, AI-14, SEC-30, ACC-16; Not verified |
| AC-SEC-02 | NFR-037 | MongoDB credential security | System | Server configuration and repository exist | Reviewer inspects source, env files, client bundle, logs and git history | MongoDB credentials are supplied only through the server-side environment variable (`MONGODB_URI`, or the confirmed name per Pending SG-8); no URI or credentials appear in source, client bundle, logs, or committed files; env files are git-ignored | Repository scan + bundle grep + log inspection; scenarios: SEC-20, SEC-30, ACC-16; Not verified |
| AC-SEC-03 | NFR-039 | Backend rejects client-controlled privileged fields | System | Every create/update endpoint exists across roles (bookings, packages, profiles, reviews, categories, payments, AI, admin) | Automated sweep submits privileged fields (`role`, `isActive`, `pricePerPerson`, `totalAmount`, `amount`, statuses, owner ids) and NoSQL operator payloads in body/query/params | Backend accepts no monetary value, role or status the client is not entitled to set: every attempt returns `400` (or is ignored per documented contract) and changes nothing; operator payloads (`$gt`, `$ne`, `$where`) do not alter queries or data | API sweep across endpoints; DB unchanged; scenarios: SEC-24, SEC-25, SEC-05, API-07, VAL-08, VAL-15, VAL-22, VAL-30, ACC-12, ACC-14; Not verified |

### 16.2 Restrictions audit — one criterion per must-not rule

| AC ID | Requirement ID | Feature / module | User role | Given / Preconditions | When / Action | Then / Expected result | Pass/fail verification method |
|---|---|---|---|---|---|---|---|
| AC-RST-01 | RST-001 | No quotations, negotiation, advance or partial payment | System; Customer; Manager | All UI routes, API endpoints and request schemas exist | Reviewer searches UI/API/code for quotation, negotiate, partial, advance or instalment features and sends such fields to booking/payment endpoints | None exists; only the server-calculated full amount after completion is payable; forbidden fields are rejected `400` | Route/API/code scan + payload attempts; scenarios: SEC-01, PAY-04, ACC-14; Not verified |
| AC-RST-02 | RST-002 | No separate Menu Management page, route or entity | System | Application routes, navigation and database collections exist | Reviewer guesses menu routes, inspects API routes and lists MongoDB collections | No standalone menu page, menu route or independent menu collection/entity exists; menus live only inside packages | Route walk + route review + collection list; scenarios: SEC-02, ACC-14; Not verified |
| AC-RST-03 | RST-003 | No self-assigned Manager or Admin role | Guest; Customer; Manager | Registration and profile/admin endpoints exist | Non-Admin users attempt to register as or switch to Manager/Admin through every available endpoint/body | Attempts are rejected or ignored; stored role remains unchanged; only the Admin capability can grant Manager/Admin | API attempts with several roles + DB check; scenarios: SEC-03, AUTH-04, ACC-14; Not verified |
| AC-RST-04 | RST-004 | No manual Paid by manager or anyone | Manager; Admin; Customer; System | A completed-unpaid booking exists | Manager, Admin and Customer attempt to set booking paid via every endpoint/body/UI they can reach | No manual path exists; `paid` can only result from the verified server-side gateway callback | API attempts + UI/code review + DB; scenarios: SEC-04, PAY-20, ACC-14; Not verified |
| AC-RST-05 | RST-005 | No trust in client-supplied price, total or amount | System | Booking creation and payment initiation exist | Client submits altered `pricePerPerson`, `totalAmount` or `amount` values | Requests rejected `400`; stored and gateway amounts are server-derived from the database; no client amount is ever trusted | Tampered requests + DB/gateway payload check; scenarios: SEC-05, BKG-02, PAY-04, ACC-14; Not verified |
| AC-RST-06 | RST-006 | No payment before booking is Completed | Customer; System | Bookings exist in every non-completed status | Customer attempts payment initiation via UI and direct API for each non-completed status | No payment action is offered and API returns `409`; no transaction is created | API status matrix + UI check + DB; scenarios: SEC-06, PAY-01, ACC-14; Not verified |
| AC-RST-07 | RST-007 | No more than one successful payment per booking | System | First payment is in progress and, separately, already paid | Duplicate initiation, replayed/concurrent callbacks and a direct second `paid` insert are attempted | Duplicates are refused or handled idempotently; exactly one `paid` transaction can exist per booking (partial unique index enforces at database level) | Concurrency tests + DB index/direct insert test; scenarios: SEC-07, PAY-05, PAY-09, PAY-13, PAY-14, PAY-16, ACC-14; Not verified |
| AC-RST-08 | RST-008 | No per-booking price change by manager | Manager; System | A booking exists for the manager's package | Manager looks for a price-edit control or sends price fields to booking endpoints | No control or accepted field exists; booking price/total remain as stored; attempts are rejected `400` | UI/code review + API payload attempts + DB; scenarios: SEC-08, ACC-14; Not verified |
| AC-RST-09 | RST-009 | No package deletion that harms booking history | System | A package referenced by existing bookings exists | Manager or Admin deletes the package; historical booking views are opened for customer, manager and admin | Package disappears from public catalogue while existing bookings still resolve package details and stored totals; no hard delete destroys history (soft delete/visibility per Pending #13) | Delete then inspect DB, public catalogue, booking details in three dashboards; scenarios: SEC-09, PKG-10, BKG-22, ACC-14; Not verified |
| AC-RST-10 | RST-010 | AI must not invent prices or availability | System | Available package dataset is loaded; adversarial prompts prepared | Customer asks about hidden package, impossible budget, fabricated price/discount and prompt injection | Assistant uses only loaded visible data, states when nothing fits, and never invents price or availability; injection fails to change rules | Grounding evaluation + injection prompts; live-provider Blocked — Pending #2; scenarios: SEC-10, AI-02, AI-03, AI-08, AI-09, ACC-10, ACC-14; Not verified |
| AC-RST-11 | RST-011 | Newsletter has no backend behaviour | All | Footer newsletter form is rendered | Visitor submits the newsletter form while network and server logs are monitored | No network request or backend call occurs and nothing is stored; only local UI acknowledgement/validation appears | DevTools network + server logs + code search; scenarios: SEC-11, ACC-06, ACC-14; Not verified |
| AC-RST-12 | RST-012 | No reused design from previous work | All | Delivered UI exists | Reviewer compares design with previous modules, sessions, assignments and template sources | Design is original and not reused (expected similarity 0 per assignment) | Manual design review with written evidence; scenarios: SEC-12, ACC-14; Not verified |
| AC-RST-13 | RST-013 | No AI keys or secrets exposed to browser | System | Running app, client bundle and repository exist | Reviewer inspects bundle/source maps, network responses, public env values and repository while using chat and other pages | No AI key or other secret appears anywhere in the browser or public assets; AI calls occur only from the backend | Bundle grep + network inspection + repository secret scan; scenarios: SEC-13, AI-14, SEC-20, ACC-14; Not verified |
| AC-RST-14 | RST-014 | No customer cancellation after Pending | Customer; System | Bookings exist in `confirmed`, `preparation`, `in_progress`, `completed`, `rejected`, `cancelled` | Customer attempts cancellation via UI and direct API for every non-pending booking | No cancel action is offered in UI; API returns `409` and status is unchanged | API status matrix + UI inspection + DB; scenarios: SEC-14, BKG-10, ACC-14; Not verified |

---

## 17. Deployment, Production Readiness and Submission (`AC-DEP`, `AC-SUB`)

**Covers:** `NFR-038`, `NFR-040`–`NFR-048`, `SUB-001`–`SUB-007`. Related production verification in
`DEPLOYMENT_GUIDE.md` §11 and `TESTING_STRATEGY.md` `ACC-15`/`ACC-16`. Hosting, domain and
build-command choices are Pending DG-1–DG-6. **Status: all criteria Not verified — planned only;
production payment is Blocked in part — Pending #1.**

| AC ID | Requirement ID | Feature / module | User role | Given / Preconditions | When / Action | Then / Expected result | Pass/fail verification method |
|---|---|---|---|---|---|---|---|
| AC-DEP-01 | NFR-038 | Production authentication and authorisation | All | Deployed site at `https://<client-domain>` and API at `https://<api-host>/api/v1` with production env; Google OAuth redirect URI registered for the deployed origin (origin decisions Pending DG-1/DG-2) | On the live site: register/login with email and Google, open each role dashboard, call protected APIs directly, and attempt cross-role/ownership access | Authentication and authorisation work in production: email/password and Google auth succeed with correct redirect; sessions persist; each role accesses only permitted routes/APIs; cross-role and other-owner attempts are refused with no data leak | Live manual + API checks on deployed URL; scenarios: ACC-15, ACC-04, ACC-05, ACC-01, SEC-33; Not verified |
| AC-DEP-02 | NFR-040 | No CORS, 404 or 504 errors in production | System | Deployed frontend and API run on configured origins; a disallowed origin is also available | All modules are exercised on the live site with DevTools network open; API requests are also sent with allowed and disallowed `Origin` headers | Allowed origin receives correct exact-origin CORS headers and succeeds; disallowed origins are blocked; no CORS errors in browser; no unexpected `404` on existing routes/APIs and no `504` on non-AI endpoints (`504` only for AI timeout per API contract); proxy/TLS details Pending SG-5 | Live network inspection + API requests with Origin headers; scenarios: ACC-15, SEC-21, SEC-33, API-03, ERR-18; Not verified |
| AC-DEP-03 | NFR-041 | Clean live landing | All | Deployed live URL is available | Fresh incognito browser with empty cache lands on the home page | Site loads correctly with visible styled content; no console errors; no failed asset or API requests on landing; no mixed-content errors | Live incognito test with console/network capture; scenarios: ACC-15, SEC-33; Not verified |
| AC-DEP-04 | NFR-042 | Refresh every route without error | All | Deployed site is available | Hard refresh is performed on every public route, each dashboard route, and deep links such as `/packages/<package-id>` and `/dashboard/customer/bookings/<booking-id>`; an unknown URL is also opened | Every valid route renders correctly after refresh without `404`/`500`/blank page; unknown URL shows the custom 404 page | Live refresh per route + network/console capture; scenarios: ACC-15, ERR-07, ACC-04; Not verified |
| AC-DEP-05 | NFR-043 | Signed-in users stay signed in on private-route refresh | Authenticated | A user is signed in on the deployed site | User hard-refreshes each private route of their dashboard | User remains signed in on the same route and is not redirected to `/login`; private data loads after refresh | Live hard refresh for each role/private route; scenarios: ACC-15, ACC-05, AUTH-08, ERR-20; Not verified |
| AC-DEP-06 | NFR-044 | Payment works in the deployed environment | Customer; System | Deployed environment is configured with the payment provider chosen under Pending #1 and callback/return URLs for `https://<client-domain>` (EV-4; DG-1–DG-4) | Customer pays a completed booking end to end on the live site (gateway sandbox or live mode as configured) | Initiation, gateway redirect, server callback verification and status update to Paid work on the deployed site without CORS/404/504 errors; duplicate payment remains impossible; end-to-end live assertion is Blocked — Pending #1 and EV-4 until provider and deployed credentials exist | Live E2E payment with DB verification; scenarios: ACC-15, PAY-29 (Blocked — Pending #1), ACC-01, SEC-33; Not verified |
| AC-SUB-01 | NFR-045, NFR-046, NFR-047, SUB-006 | Meaningful commit history | System | Client and server repositories exist (layout per Pending RM-1) | Reviewer inspects `git log` for client and server submission history | At least 20 meaningful client-side commits and at least 12 meaningful server-side commits exist; messages are descriptive (no "update", "fix", "wip"); counting method and full log/evidence recorded | Git log count + message review per repository; record counts and evidence path; scenarios: ACC-16; Not verified |
| AC-SUB-02 | NFR-048, SUB-005 | README content | System | Repository README exists | Reviewer reads README against the required content list | README contains project name, purpose, live URL, key features and npm packages used; setup steps and admin credential placeholders are present as required by `AGENTS.md` §15; no real secrets included | Direct read + checklist against each required item; scenarios: ACC-16; Not verified |
| AC-SUB-03 | SUB-001, SUB-002 | Submission: Admin credentials and live link | Admin | Deployed application is available and submission channel is open | Submitter records Admin email, Admin password (working login on deployed site) and live site link in the assignment submission | All three fields are recorded in the submission channel only; Admin credentials actually sign in to the deployed Admin dashboard; real credentials never appear in the repository, README, docs or evidence files | Verify Admin login on the live URL; confirm submission fields recorded; scenarios: ACC-16 (SUB-001–SUB-002); Not verified |
| AC-SUB-04 | SUB-003, SUB-004 | Submission: GitHub repository links | System | Final client and server repositories exist (layout per Pending RM-1) | Submitter records the server and client repository links | GitHub repository link for the server and GitHub repository link for the client are recorded and accessible, each containing the expected application code | Open both links in a fresh/incognito browser and inspect repository contents; scenarios: ACC-16 (SUB-003–SUB-004); Not verified |
| AC-SUB-05 | SUB-007 | Working production deployment | System; All | Deployed live URL, Admin login and both repositories exist | Full production verification (`TESTING_STRATEGY.md` `ACC-15` and `DEPLOYMENT_GUIDE.md` §11 checklist) is executed on the live site | Deployment works with functioning authentication, authorisation and payment; all P0 production checks pass with recorded evidence; live payment remains Blocked in part — Pending #1 until provider configured | Live checklist execution + §20.3 evidence record; scenarios: ACC-15, ACC-16, PH-12; Not verified |

---
## 18. Requirement-to-Acceptance Traceability

This section connects every `REQUIREMENTS.md` requirement to the acceptance criterion (or criteria)
that verifies it and to the planned scenarios in `TESTING_STRATEGY.md`. **Status column: every
mandatory range is Not verified; optional requirements are out of scope.**

### 18.1 Requirement → acceptance criteria → planned scenarios

| Requirement IDs (`REQUIREMENTS.md`) | Requirement area | Acceptance criteria | Planned scenario references (`TESTING_STRATEGY.md`) | Status |
|---|---|---|---|---|
| FR-001–FR-012 | Roles, permissions, RBAC, route isolation | AC-RBAC-01–AC-RBAC-06, AC-AUTH-01 | AUTH-20–AUTH-28, SEC-03, SEC-28, ADM-01, ADM-05, ADM-09, ACC-04, ACC-08 | Not verified |
| FR-013–FR-023 | Registration, login, Google auth, session persistence, logout | AC-AUTH-01–AC-AUTH-08 | AUTH-01–AUTH-09, VAL-23, VAL-24, UI-18, ACC-01, ACC-05 | Not verified |
| FR-024–FR-029 | BetterAuth + MongoDB adapter, JWT issue/send/verify, auth and role middleware | AC-AUTH-09–AC-AUTH-11, AC-RBAC-04 | AUTH-10–AUTH-14, SEC-22, SEC-23, API-05, API-06, ACC-08 | Not verified |
| FR-030–FR-041 | Navbar, footer, UI-only newsletter | AC-PUB-01–AC-PUB-03 | UI-12, UI-13, UX-02, SEC-11, ACC-06 | Not verified |
| FR-042–FR-045 | Required pages, custom 404, unauthorised page, Home button | AC-PUB-04, AC-PUB-05 | UI-19, ERR-07, API-03, ACC-04, ACC-06 | Not verified |
| FR-046–FR-064 | Home page hero, featured packages, how-it-works, categories, why-choose, testimonials, CTA, Motion, consistency | AC-PUB-06–AC-PUB-13 | PKG-15, PKG-16, REV-01, REV-02, UI-04, UX-03, UX-13, UX-15, UX-14, ACC-06 | Not verified |
| FR-065–FR-074 | Packages grid, package details, embedded menu display, Book This Package CTA | AC-PKG-01–AC-PKG-05 | PKG-01, PKG-07, UI-21, BKG-16, API-17, API-18, ACC-01, ACC-02 | Not verified |
| FR-075–FR-083 | Backend search, category/price filter, sort, pagination, total count, clear filters (Challenge 1) | AC-SRCH-01–AC-SRCH-06 | PKG-02–PKG-06, API-11–API-13, API-23, API-24, UI-05, UI-06, ACC-07 | Not verified |
| FR-084–FR-100 | Customer overview, exploration, bookings list, booking details, cancel pending, progress, pay after completion, history, profile | AC-CUS-01–AC-CUS-10 | BKG-19, BKG-21, BKG-24, BKG-25, PAY-01, PAY-22, PRF-01, PRF-02, PRF-06, UI-02, UI-14, UI-11, ACC-01 | Not verified |
| FR-101–FR-114 | Manager package CRUD, fixed price, embedded menu items, own list, edit, delete preserving history | AC-MGR-01–AC-MGR-08 | PKG-08–PKG-12, UI-10, UI-11, SEC-02, SEC-09, BKG-22, ACC-02, ACC-14 | Not verified |
| FR-115–FR-133 | Manager overview, revenue, booking requests, events workflow, payments/revenue, profile | AC-MGR-09–AC-MGR-20, AC-ANL-01–AC-ANL-04 | ANL-01–ANL-08, BKG-07, BKG-08, BKG-11–BKG-15, PAY-20, PAY-22, PAY-24, PAY-25, PRF-01, PRF-03–PRF-05, SEC-01, SEC-04, SEC-08, ACC-02 | Not verified |
| FR-134–FR-163 | Admin overview, managers, customers, packages, categories, all bookings, transactions | AC-ADM-01–AC-ADM-13 | ADM-01–ADM-14, CAT-01–CAT-09, PKG-13, PKG-14, PAY-23, PAY-22, ANL-06–ANL-08, BKG-24, API-28, API-35–API-37, ACC-03 | Not verified |
| FR-164–FR-178 | Booking request, validation, server total, lifecycle transitions, notifications, review | AC-BKG-01–AC-BKG-10, AC-CUS-06–AC-CUS-08, AC-MGR-12, AC-MGR-15, AC-MGR-16, AC-REV-01, AC-REV-02 | BKG-01–BKG-27, VAL-10–VAL-13, VAL-15, REV-01–REV-08, UI-14, UI-16, ACC-01, ACC-02 | Not verified |
| FR-179–FR-199 | Payment gateway, full single payment, verification, transaction storage, statuses, duplicate prevention, Awaiting Payment | AC-PAY-01–AC-PAY-11, AC-BKG-03, AC-BKG-06, AC-BKG-10, AC-MGR-16, AC-ADM-12, AC-ADM-13 | PAY-01–PAY-30, SEC-04–SEC-07, SEC-27, API-28, API-29, API-36, API-37, ACC-01, ACC-03, ACC-14 | Not verified (PAY-29 Blocked — Pending #1) |
| FR-200–FR-213 | CaterPro Assistant chat, grounded recommendations, menus, FAQs, provider, key security, loading, error handling | AC-AI-01–AC-AI-08 | AI-01–AI-16, SEC-10, SEC-13, SEC-29, API-34, ERR-18, UI-17, ACC-10 | Not verified (AI-16 Blocked — Pending #2) |
| FR-214–FR-220 | Total bookings per manager, monthly revenue, status distribution, popular packages, platform stats, awaiting payment, aggregation | AC-ANL-01–AC-ANL-05, AC-MGR-09, AC-MGR-10, AC-MGR-18, AC-ADM-01, AC-ADM-13 | ANL-01–ANL-12, ACC-09 | Not verified |
| NFR-001–NFR-014 | Visual design, UI quality, palette, typography, buttons, cards, images, motion restraint, X logo, originality | AC-UI-01–AC-UI-06 | UX-13, UX-15–UX-18, ERR-04, SEC-12, ACC-13, ACC-14 | Not verified |
| NFR-015–NFR-018 | Responsive design for mobile, tablet, desktop; dashboard tables; adaptive components; all pages | AC-UI-07, AC-UI-08 | UX-01–UX-12, UX-20–UX-25, ACC-13 | Not verified |
| NFR-019–NFR-027 | Dashboard sidebar, theme, full width, charts, profile section, consistent tables/cards, search/filter, empty/loading states, confirmation dialogs | AC-UI-09–AC-UI-14 | UX-06, UX-07, UX-09, UI-02, UI-04, UI-11, UI-22, UX-14, ERR-05, ADM-09, ADM-10, ACC-11, ACC-13 | Not verified |
| NFR-028–NFR-031 | Loading spinners/skeletons, auth/form loading, no blank pages, payment processing feedback | AC-UI-15–AC-UI-17 | UI-04, UI-18, UI-22, ERR-03, ERR-09, PAY-05, ACC-11 | Not verified |
| NFR-032–NFR-035 | Friendly API errors, generic server errors, two-sided validation, toasts | AC-VAL-01–AC-VAL-04, AC-BKG-02, AC-BKG-04 | ERR-01–ERR-20, VAL-01–VAL-32, API-02, API-04, API-07, API-08, API-16, SEC-30, SEC-31, UI-07, UI-09, UI-18, ACC-11, ACC-12 | Not verified |
| NFR-036–NFR-037 | Frontend config keys and MongoDB credentials via environment variables | AC-SEC-01, AC-SEC-02 | SEC-13, SEC-20, SEC-30, AI-14, ACC-16 | Not verified |
| NFR-038–NFR-039 | Production auth/authz; backend accepts no client-controlled monetary value, role or status | AC-DEP-01, AC-SEC-03, AC-BKG-04, AC-VAL-01 | SEC-24, SEC-25, SEC-05, API-07, VAL-08, VAL-15, VAL-22, VAL-30, ACC-12, ACC-15 | Not verified |
| NFR-040–NFR-044 | No CORS/404/504, clean live landing, refresh any route, private-route session persistence, deployed payment | AC-DEP-02–AC-DEP-06 | ACC-15, ACC-05, AUTH-08, ERR-20, ERR-18, SEC-21, SEC-33, PAY-29 (Blocked — Pending #1) | Not verified |
| NFR-045–NFR-048 | 20 client / 12 server meaningful commits, descriptive messages, README contents | AC-SUB-01, AC-SUB-02 | ACC-16 | Not verified |
| RST-001–RST-014 | Must-not restrictions | AC-RST-01–AC-RST-14 | SEC-01–SEC-14, PAY-01, PAY-04, PAY-20, AI-02, AI-03, AI-08, AI-09, ACC-06, ACC-10, ACC-14 | Not verified |
| SUB-001–SUB-007 | Admin credentials, live link, server/client repo links, README, commit history, working deployment | AC-SUB-01–AC-SUB-05 | ACC-15, ACC-16 | Not verified |
| OPT-001–OPT-004 | Optional enhancements: PDF quotation, email notifications, wishlist, event calendar | None — out of current scope (`AGENTS.md` §13 #15, §14); not presented as delivered | — | Not applicable (optional, not selected) |

### 18.2 Coverage summary

Counts below are taken from the rows of `REQUIREMENTS.md` and the criteria tables of this document.
"Covered" means the requirement ID appears (directly or inside an inclusive range) in at least one
criterion's Requirement ID column. "Passed" means executed with recorded evidence.

| Requirement class | IDs in `REQUIREMENTS.md` | Mandatory | Optional / out of scope | Covered by at least one criterion | Criteria Passed |
|---|---|---|---|---|---|
| Functional requirements (`FR-###`) | 220 | 220 | 0 | 220 | 0 |
| Non-functional requirements (`NFR-###`) | 48 | 48 | 0 | 48 | 0 |
| Restrictions (`RST-###`) | 14 | 14 | 0 | 14 | 0 |
| Submission deliverables (`SUB-###`) | 7 | 7 | 0 | 7 | 0 |
| Optional requirements (`OPT-###`) | 4 | 0 | 4 | 0 (out of scope) | 0 |
| **Total** | **293** | **289** | **4** | **289 of 289 mandatory** | **0** |

**Scenario cross-reference:** all 16 end-to-end acceptance scenarios `ACC-01`–`ACC-16` in
`TESTING_STRATEGY.md` §19.1 are referenced by criteria in this document; all 14 restriction tests
`SEC-01`–`SEC-14` are referenced by AC-RST-01–AC-RST-14. Being referenced is not a result: every
scenario remains **Not run**.

---

## 19. Pending Decisions Affecting Acceptance

Nothing below is resolved by this document. Where a criterion depends on an open decision, the row
in §3–§17 names the reference and the blocked portion is never counted as passed. Full wording of
each decision lives in its owning document; `AGENTS.md` §13 holds the platform-level list.

### 19.1 `AGENTS.md` §13 pending decisions (#1–#15)

| Ref | Decision (short) | Affected criteria | Effect on acceptance |
|---|---|---|---|
| #1 | Payment provider: SSLCommerz or Stripe | AC-PAY-01, AC-PAY-04, AC-DEP-06 | Provider-specific and live/sandbox payment checks (`PAY-29`, deployed payment) are Blocked; adapter-contract checks may run against a fake adapter once built |
| #2 | AI provider and model | AC-AI-02, AC-AI-04, AC-AI-05, AC-RST-10 | Live-provider grounding/quality smoke (`AI-16`) is Blocked; fake-adapter checks may run |
| #3 | "Quotation" terminology conflict † | AC-PUB-04, AC-PUB-09, AC-BKG-09 | Working reading: quotation = system-calculated booking amount summary, no negotiation; AC-BKG-09 notification form is Blocked |
| #4 | Price snapshot on booking | AC-BKG-03, AC-MGR-07 | Expected result is verified as "existing booking keeps stored amount" (recommended snapshot); confirm scope before marking Passed |
| #5 | Manager onboarding mechanism | AC-RBAC-02, AC-ADM-03 | AC-ADM-03 is Blocked until the mechanism (invite, admin-created account or promotion) is decided |
| #6 | Admin profile page | AC-UI-11 | Admin has no profile route specified; profile-section expectation for Admin is Blocked in part until decided |
| #7 | Image storage (also A4) | AC-MGR-01, AC-MGR-03, AC-CUS-10, AC-MGR-20, AC-ADM-09, AC-PKG-02 | Image fields are verified as URL inputs; upload/storage behaviour is not tested until decided |
| #8 | Refund workflow | AC-PAY-05, AC-ADM-12 | Only the `refunded` status display/filter is verified; no refund process/actor/trigger is assessed (see `PAY-26`) |
| #9 | Reported booking issues / fraudulent activity | AC-ADM-11 | Wholly Blocked — no reporting model, status, workflow or UI exists to verify |
| #10 | Allowed event types | AC-BKG-01, AC-MGR-11, AC-VAL-01 | Event type is checked as the decided input (free text 1–50 chars baseline in docs); allowed-list assertions Blocked |
| #11 | Featured package selection rule | AC-PUB-07 | Only dynamic rendering of backend-returned featured packages is verified; which packages are featured is not assessed |
| #12 | Charts library | AC-UI-10 | Chart checks are library-agnostic visual/data checks |
| #13 | Package deletion strategy | AC-MGR-08, AC-RST-09 | Outcome is verified (history preserved); soft-delete/visibility strategy in docs is assumed pending confirmation |
| #14 | Guest count and event-date validation boundaries | AC-BKG-02, AC-BKG-03, AC-VAL-01 | Boundary cases (same-day, time zone, below-minimum guest count) are Blocked; basic required-field, past-date and invalid-count checks may run |
| #15 | Optional features (PDF quotation, email, wishlist, calendar) | `OPT-001`–`OPT-004` (no criteria), AC-PUB-03 | Excluded from scope; must not be presented as delivered. Newsletter UI-only rule (`RST-011`) is verified |

### 19.2 Document-series pending decisions

| Ref | Topic (short) | Affected criteria | Effect on acceptance |
|---|---|---|---|
| Q1 / A6 / U2 | Meaning and toggle of package `isAvailable` availability | AC-MGR-06, AC-PKG-01 | Availability display is checked as returned; toggle/catalogue effect Blocked — Pending Q1/A6/U2 |
| Q2 / A7 | Total Revenue vs Total Revenue Received; pending-payments count or amount | AC-MGR-10, AC-ANL-02 | Distinct labels/values checked; exact metric definitions Blocked in part |
| Q3 | Customer editing/deleting reviews | AC-REV-02 | Verified only that no edit/delete endpoint/UI exists; new capability not expected until decided |
| Q4 / T3 | Event-date boundary and time zone; monthly revenue month boundary | AC-BKG-02, AC-ANL-02 | Boundary assertions Blocked until rules are recorded |
| Q5 | Visibility/bookability of packages of a deactivated manager | AC-ADM-04, AC-AI-02 | Record preservation and manager blocking verified; catalogue/AI visibility expectation for deactivated managers Blocked |
| Q6 | Rejection reason captured on manager decision | AC-MGR-12 | No assumption on reason capture; decision outcome verified without it |
| Q7 | Menu snapshot vs live package menu on booking | AC-MGR-07, AC-PKG-03 | Docs assume live package menu is shown; snapshot scope Blocked — Pending #4/Q7 |
| Q8 | Expiry/reconciliation of a stuck `pending` payment attempt | AC-PAY-06, AC-PAY-07 | In-flight duplicate guard verified; abandoned-attempt expiry assertions Blocked (`PAY-28`) |
| Q9 | Late verified gateway success after transaction marked `failed` | AC-PAY-05, AC-PAY-07 | Standard failure handling verified; late-success reconciliation Blocked (`PAY-28`) |
| Q10 | Currency fixed to BDT | AC-PAY-03, AC-PAY-04, AC-PAY-07 | Verification uses stored currency (BDT assumed in docs); confirm before Passed |
| A1 | How Server Components obtain the BetterAuth JWT | AC-AUTH-10, AC-AUTH-11 | Implementation detail; no expected-result change |
| A2 | AI chat history persisted server-side | AC-AI-01, AC-AI-02 | Current assumption: browser-held history, no AI collection; no persistence requirement assessed |
| A3 | AI rate-limit mechanism | AC-AI-08 | Limiter behaviour checked once mechanism recorded; threshold Pending AI-1 |
| A4 | Image upload path and storage | Same as #7 | See #7 row |
| A5 | Assistant access for guests vs signed-in customers | AC-AI-01 | Signed-in customer access assumed; guest-access expectation Blocked — Pending A5 |
| AI-1 | AI rate-limit threshold, window and multi-instance behaviour | AC-AI-08 | Burst test uses configured test threshold; production threshold expectations Blocked |
| AI-2 | AI timeout value, output token cap, retry policy | AC-AI-05, AC-AI-08 | Timeout/error classes verified with fake adapter using configured limits |
| AI-3 | HTTP status for provider quota/rate limiting (`502` vs `429`) | AC-AI-08 | Assertion recorded against the decided status; platform limiter still expected `429` |
| AI-4 | Provider data-retention/training terms and privacy expectations | AC-AI-06, AC-AI-05 | Review item before production use; no functional pass criterion beyond secret handling and minimal payload |
| AI-5 | Chat interface placement | AC-AI-01 | Placement not fixed; presence and behaviour of chat interface verified at chosen location |
| AI-6 | Language support (English vs bilingual) | AC-AI-03, AC-AI-01 | English replies assumed; Unicode input handling verified |
| AI-7 | Grounding exclusion for hidden packages/deactivated managers | AC-AI-02, AC-RST-10 | Grounding verified on visible non-deleted packages; deactivated-manager edge Blocked — Pending Q5/AI-7 |
| AI-8 | Logging/retention of AI conversations or failure incidents | AC-AI-06, AC-VAL-03 | No conversation logging assumed; log hygiene (no keys/messages secrets) verified |
| EV-1 | Exact format of `NEXT_PUBLIC_API_URL` | AC-DEP-01, AC-DEP-02 | API calls verified against the agreed format once recorded (assumed full base including `/api/v1`) |
| EV-2 | Final names of AI limiter variables | AC-AI-08 | Configuration check uses final recorded names |
| EV-3 | Proxy/TLS settings as env vars vs hosting config | AC-DEP-02 | Verified against chosen hosting configuration (Pending DG-1) |
| EV-4 | Payment callback/return URL and gateway URL variables | AC-PAY-01, AC-DEP-06 | Provider and deployed config Blocked — Pending #1 |
| RM-1 | One repository with `client/` and `server/`, or two repositories | AC-SUB-01, AC-SUB-04 | Commit-count and link checks run against the chosen layout |
| RM-2 | Route/placement of booking request form | AC-PKG-05, AC-CUS-03, AC-BKG-01 | Flow from package details/dashboard to booking request verified at the chosen route; URL not prescribed |
| T1 | Testing stack and dev dependencies not chosen | All criteria with automated layers | Tooling/evidence format is recorded when chosen; manual verification methods are unaffected |
| T2 | Test database and seed/bootstrap procedure incl. first Admin | All fixture-based criteria; AC-SUB-03 | Seeded fixtures and working Admin login are prerequisites for execution |
| T3 | Time zone for date validation and monthly revenue | AC-BKG-02, AC-ANL-02 | Same as Q4 row |
| T4 | Browser/device support matrix | AC-UI-07, AC-UI-08 | Proposed width baseline used as working matrix until confirmed |
| `UI_UX_GUIDELINES.md` D1 (**resolved 2026-12-17**) | Design direction and tokens — recorded in `docs/DESIGN.md` | AC-UI-01, AC-UI-03, AC-UI-10 | No longer a blocker: visual checks are judged against the approved tokens in `docs/DESIGN.md`; criteria stay Not verified until UI exists and review evidence is recorded |
| `UI_UX_GUIDELINES.md` D2 | Dark mode (not required, not built) | None | Not an acceptance criterion; absence is not a failure |
| `DATABASE_SCHEMA.md` D3 | Review field shape (rating 1–5 + comment — proposed, confirmation pending) | AC-REV-01 | Review validation/display checked once the shape is confirmed; shape-specific assertions Blocked — Pending `DATABASE_SCHEMA.md` D3 confirmation |
| `DATABASE_SCHEMA.md` D6 | Allowed food-category list (proposed four examples — confirmation pending) | AC-MGR-03 | Food category verified once the allowed list is confirmed; current examples in docs |
| U1 | Contact form fields and whether a backend endpoint exists | AC-PUB-04 | Only page existence and honest non-faking behaviour verified; no message delivery is assumed |
| U2 | Manager ability to toggle package availability | AC-MGR-06 | Same as Q1/A6 row |
| SG-1 | Security headers/CSP mechanism | AC-SEC-01, AC-DEP-02 | Header mechanism recorded when chosen; no specific header policy asserted before then |
| SG-2 | Body size limit, `413` and general rate limiting | AC-VAL-03, AC-AI-08 | Oversized/malformed body handling verified once limits are configured |
| SG-3 | Concrete BetterAuth config (session/JWT lifetimes, issuer/audience, password minimum, cookie flags) | AC-AUTH-02, AC-AUTH-07, AC-AUTH-08, AC-AUTH-10, AC-AUTH-11 | Checks use recorded values; stateless-JWT logout caveat recorded in AC-AUTH-08 |
| SG-4 | Logging implementation, redaction, retention, APM | AC-VAL-03, AC-AI-06, AC-SEC-01 | Log hygiene checks applied once logging is implemented |
| SG-5 | TLS/proxy/HSTS/edge rate limiting/DDoS measures | AC-DEP-02 | Verified at hosting/TLS layer once provider and proxy config exist; no protection is claimed now |
| SG-6 | First Admin bootstrap | AC-RBAC-01, AC-SUB-03 | Prerequisite for Admin-role criteria and production Admin login |
| SG-7 | Data retention and backups | None directly | Backup/retention operations are outside the assignment's acceptance criteria; no backup claim is made |
| SG-8 | MongoDB provider hardening and `MONGODB_URI` name confirmation | AC-SEC-02, AC-DEP-01 | Credential handling verified; provider hardening assessed once provider chosen (DG-1) |
| SG-9 | Formal security verification (none performed or planned) | All `AC-SEC`, `AC-RST` rows | Criteria are functional/configuration checks only; they are not a penetration test, audit or certification |
| SG-10 | Secret rotation ownership, schedule, emergency procedure | AC-SEC-01, AC-SEC-02 | Only evidence/secret hygiene is verified; rotation operations are not assessed |
| DG-1 | Hosting providers (client, API, MongoDB) and runtime settings | AC-DEP-01–AC-DEP-06 | Deployment criteria are environment-specific once providers exist; `DEPLOYMENT_GUIDE.md` §10 commands remain unverified until then |
| DG-2 | Domains, hostname layout, DNS and TLS ownership | AC-DEP-01, AC-DEP-02, AC-DEP-06 | Placeholders `https://<client-domain>` / `https://<api-host>` remain; origin checks use chosen domains |
| DG-3 | Actual install/build/start commands and Node runtime versions | AC-DEP-03–AC-DEP-06 | Build/start evidence recorded from real `package.json` once it exists |
| DG-4 | Production index provisioning/synchronisation | AC-PAY-03, AC-PAY-06 | Unique/partial indexes must exist in production; mechanism verified once decided |
| DG-5 | Staging/preview environment isolation | AC-DEP-01–AC-DEP-06 | Not assumed; if introduced, checks run with isolated data/secrets |
| DG-6 | CI/CD, release history, rollback mechanics/ownership | AC-SUB-01, AC-DEP-03–AC-DEP-06 | Commit/release evidence recorded from the real pipeline; rollback is untested until defined |

### 19.3 Criteria with blocked assertions — summary

| Criterion | Blocking reference(s) | Unblocked checks still possible before decision |
|---|---|---|
| AC-ADM-03 | #5 | Confirm manager list/detail only (AC-ADM-02); onboarding action itself cannot pass |
| AC-ADM-11 | #9 | Confirm no broken/dead UI; requirement recorded as open gap |
| AC-BKG-02 | #14, Q4/T3 | Required fields, invalid formats and past dates; boundary cases stay unverified |
| AC-BKG-03 | #4 | Server-side multiplication and DB-derived price; snapshot-after-edit expectation confirmed when #4 closed |
| AC-BKG-09 | #3 | Amount summary is shown and no negotiation exists; notification form itself stays unverified |
| AC-MGR-06 | Q1/A6/U2 | Own-package list, menu view and ownership scope; availability toggle/effect untested |
| AC-MGR-10 | Q2/A7 | Distinct metrics render from API; exact revenue definitions stay unverified |
| AC-PAY-01, AC-PAY-04, AC-DEP-06 | #1, EV-4, DG-1–DG-4 | Fake-adapter contract checks; live/sandbox provider checks cannot pass until provider configured |
| AC-PAY-05 | #8, Q9 | Pending/Paid/Failed display; refunded badge/filter; refund process explicitly not assessed |
| AC-PAY-07 | Q8, Q9 | Forged/mismatch/unreachable cases; abandoned-attempt and late-success paths stay unverified |
| AC-AI-01, AC-AI-05 | A5, #2, AI-5 | Signed-in customer chat flow with fake adapter; guest access and live provider stay unverified |
| AC-AI-02, AC-AI-04, AC-RST-10 | #2, AI-7, Q5 | Fake-adapter grounding and injection checks on visible packages; live-model evaluation stays unverified |
| AC-AI-08 | A3, AI-1, AI-3, EV-2 | Error mapping and limiter behaviour with configured test values |
| AC-ANL-02 | T3, Q2/A7 | Monthly paid sums against fixture; month-boundary assertions stay unverified |
| AC-UI-01, AC-UI-10, AC-11 | `docs/DESIGN.md` tokens (D1 resolved), #12, #6 | Structure/consistency and data accuracy; token values follow `docs/DESIGN.md`; chart-library and Admin-profile-section expectations follow remaining decisions |
| AC-PUB-04, AC-PUB-07 | U1, #11 | Route existence and dynamic featured rendering; contact backend and featured selection rule not assumed |

### 19.4 Honest limitations and non-claims

- **No implementation exists:** `client/`, `server/`, `package.json`, lockfile, `.env` and
  `.env.example` are absent. This document therefore defines criteria only; zero criteria have been
  executed and zero have passed. The overall acceptance status is **Not achieved — not implemented**.
- **Optional features excluded:** `OPT-001`–`OPT-004` have no criteria and must not be described as
  delivered. Absence of wishlist, event calendar, PDF quotation and email notifications is expected.
- **Security scope:** security criteria here are functional and configuration checks derived from
  `REQUIREMENTS.md` and `SECURITY_GUIDELINES.md`. They are not a penetration test, audit, security
  certification, PCI-DSS compliance statement, or guarantee. No monitoring, WAF, DDoS protection or
  uptime claim is made. `SG-9` confirms no formal security verification has been performed or planned.
- **Subjective qualities:** `NFR-001`–`NFR-003` (attractiveness, uniqueness, originality) and
  `NFR-010` (high-quality imagery) require documented manual review; they cannot be proven
  exhaustively by automated checks and are judged against the approved visual tokens in
  [`docs/DESIGN.md`](DESIGN.md) (`UI_UX_GUIDELINES.md` D1 resolved 2026-12-17).
- **Unresolved gaps:** reported booking issues (#9), refund workflow (#8), manager onboarding (#5),
  availability behaviour (Q1), payment/AI providers (#1, #2) and other items in §19.1–§19.2 cannot be
  passed by assumption. A criterion touching them is marked Blocked rather than resolved arbitrarily.
- **No schedule commitment:** no dates, deadlines or delivery promises are implied by this document.
  Execution depends on implementation phases `PH-01`–`PH-12` in `DEVELOPMENT_ROADMAP.md`.

---

## 20. Maintenance and Sign-off

### 20.1 Change rules

1. A change to `docs/REQUIREMENTS.md` must update the affected criteria and §18 traceability in the
   same change set; a requirement may not be dropped or weakened to make a criterion pass.
2. Criterion IDs are stable. Withdrawn criteria remain listed as withdrawn with the reason; they are
   never renumbered or deleted silently.
3. New ambiguities are recorded as **Pending Decision** in the owning document (and `AGENTS.md` §13
   where platform-level) before related criteria are marked Passed; §19 of this document is updated
   in the same change.
4. Every mandatory requirement in `REQUIREMENTS.md` must remain covered by at least one criterion;
   the coverage summary in §18.2 is re-checked after any requirement change.
5. Placeholders only: never add real credentials, real tokens, live private URLs or API keys to this
   document or its evidence tables.

### 20.2 Module status summary

Status reflects this document as published: no implementation and no execution evidence exist.

| Module / area | Criteria IDs | Criteria count | Executed | Passed | Status |
|---|---|---|---|---|---|
| Roles and access control | AC-RBAC-01–AC-RBAC-06 | 6 | 0 | 0 | Not verified |
| Authentication and session | AC-AUTH-01–AC-AUTH-11 | 11 | 0 | 0 | Not verified |
| Public website and error pages | AC-PUB-01–AC-PUB-13 | 13 | 0 | 0 | Not verified |
| Packages and catalogue search | AC-PKG-01–AC-PKG-05, AC-SRCH-01–AC-SRCH-06 | 11 | 0 | 0 | Not verified |
| Customer dashboard and booking | AC-CUS-01–AC-CUS-10, AC-BKG-01–AC-BKG-10 | 20 | 0 | 0 | Not verified |
| Manager dashboard and packages | AC-MGR-01–AC-MGR-20 | 20 | 0 | 0 | Not verified |
| Admin dashboard | AC-ADM-01–AC-ADM-13 | 13 | 0 | 0 | Not verified |
| Payments and transactions | AC-PAY-01–AC-PAY-11 | 11 | 0 | 0 | Not verified (provider items Blocked — Pending #1) |
| Reviews | AC-REV-01–AC-REV-02 | 2 | 0 | 0 | Not verified |
| AI Catering Assistant | AC-AI-01–AC-AI-08 | 8 | 0 | 0 | Not verified (live provider Blocked — Pending #2) |
| Analytics and aggregation | AC-ANL-01–AC-ANL-05 | 5 | 0 | 0 | Not verified |
| Validation, errors, notifications | AC-VAL-01–AC-VAL-04 | 4 | 0 | 0 | Not verified |
| UI/UX, responsive, accessibility | AC-UI-01–AC-UI-17 | 17 | 0 | 0 | Not verified |
| Security and configuration | AC-SEC-01–AC-SEC-03 | 3 | 0 | 0 | Not verified |
| Restrictions audit | AC-RST-01–AC-RST-14 | 14 | 0 | 0 | Not verified |
| Deployment and production | AC-DEP-01–AC-DEP-06 | 6 | 0 | 0 | Not verified (live payment Blocked — Pending #1) |
| Submission deliverables | AC-SUB-01–AC-SUB-05 | 5 | 0 | 0 | Not verified |
| **Total** | **AC-RBAC-01 … AC-SUB-05** | **169** | **0** | **0** | **Not verified — acceptance not achieved** |

### 20.3 Execution record (to be completed only after execution)

No execution entries exist. The table below is the template; an entry may be added only with a real
commit SHA, environment, executor, date, result and evidence path. Real credentials never go here.

| AC ID | Environment | Commit SHA | Executed by | Date | Result | Evidence path / notes |
|---|---|---|---|---|---|---|
| — | Not run | — | — | — | **Not verified** | No execution has occurred; no evidence exists |

Rules for adding entries:

- One row per criterion execution (re-executions after fixes are added as new rows with their own
  commit SHA and date; the latest row determines current status).
- `Passed` requires every part of the expected result to be observed, including all mandatory
  sub-checks in the verification method; partial results are recorded as `Failed` or `Blocked`.
- A `Blocked` row must name the Pending Decision reference; it becomes executable only after the
  decision is recorded and the criterion is re-run.
- Evidence paths contain no secrets; tokens, passwords and connection strings are redacted.

### 20.4 Sign-off

| Item | Status |
|---|---|
| Mandatory requirements covered by at least one criterion | 289 of 289 (100% coverage at planning level) |
| Criteria defined | 169 across 19 areas |
| Criteria executed | 0 |
| Criteria passed | 0 |
| Blocked criteria (Pending Decision) | Listed in §19.3; none passed |
| Overall acceptance | **Not achieved — implementation has not started; planning criteria only** |

Sign-off conditions (none met today): every mandatory criterion in §3–§17 is `Passed` with an entry
in §20.3, or a documented decision/limitation accepted by the project owner that does not contradict
a mandatory assignment requirement; all Pending Decisions affecting criteria are recorded and
re-verified; production verification (`ACC-15`) and submission deliverables (`ACC-16`) pass; zero
open S1/S2 defects per `TESTING_STRATEGY.md` §19.2. No signatory, date or result is recorded.

**Closing status:** `docs/ACCEPTANCE_CRITERIA.md` is complete as a planning document. All 289
mandatory requirement IDs are mapped to 169 acceptance criteria with Given/When/Then statements and
pass/fail verification methods; 0 criteria are executed or marked complete. Implementation evidence
is required before any row may be marked Passed (see §1.2).

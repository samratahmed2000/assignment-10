# CaterPro — Authentication & Authorization Design

**Scope of this document:** how users register, sign in, stay signed in, sign out, how the frontend and
backend verify the authenticated user, and how role-based access control (RBAC) is enforced end to end.
**Derived from:** `Assignment-10.pdf` (Authentication System; Challenge 2), `docs/REQUIREMENTS.md`
(`FR-001`–`FR-029`, `FR-007`–`FR-010`), `docs/SYSTEM_ARCHITECTURE.md` §7, `docs/API_DOCUMENTATION.md` §2,
`docs/DATABASE_SCHEMA.md` §2 and `AGENTS.md` §6, §11.
**Status:** design. BetterAuth's exact API names, plugin options and default lifetimes depend on the
installed version and **must be confirmed against its documentation before coding**. Anything the
assignment leaves open is marked **Pending Decision**.

---

## 1. Design at a Glance

| Concern | Owner | Express API |
|---|---|---|
| Registration, login, Google OAuth, logout | **BetterAuth** (hosted in the Next.js client at `/api/auth/*`) | Never handles credentials or sessions |
| Session cookie | BetterAuth session + MongoDB `session` collection | Never reads or sets it |
| API identity token | BetterAuth **JWT plugin** issues a JWT | Verifies JWT via BetterAuth's **JWKS** endpoint |
| Role, activation, profile | MongoDB `user` collection (`role`, `isActive`, profile fields — BetterAuth additional fields) | Reads them per request; Admin-only endpoints write them |
| Permission decisions | — | `verifyToken` → load current user → `requireRole` → ownership check in the service |
| UI gating | Route guards and conditional menus based on session | Authoritative only; UI hiding is never authorization |

**The split in one sentence:** BetterAuth answers *"who is this user?"*; the Express backend answers
*"what may this user do?"* using the role and activation state stored in the database.

### Principles

1. **Do not build custom authentication.** No hand-written password hashing, token signing or OAuth
   exchange. BetterAuth and its official plugins do all of it (`FR-024`–`FR-027`).
2. **The JWT proves identity; the database decides authority.** The token's subject (`sub`) identifies
   the user; `role` and `isActive` are read from the database on every protected request, so role
   changes and deactivation take effect immediately (`SYSTEM_ARCHITECTURE` AD-05).
3. **Registration always creates a Customer** (`FR-002`). No self-service endpoint or payload can set
   `role` (`FR-004`).
4. **Defence in depth:** route guard (UX) + `requireRole` (role) + ownership filter in the service
   (object). All three must pass for a protected action (`FR-006`–`FR-010`).
5. **No assumed BetterAuth features.** Only email/password, Google social provider, the MongoDB
   adapter, the JWT plugin and user additional fields are used. The BetterAuth Admin plugin,
   organizations, 2FA, magic links and passkeys are **not** used.

---

## 2. Roles

Exactly three roles exist (`FR-001`). Values are lowercase strings stored in `user.role`.

| Role | Value | How the account gets this role | Dashboard home |
|---|---|---|---|
| Customer | `customer` | Default on every registration and Google sign-up | `/dashboard/customer` |
| Catering Manager | `manager` | Only through the Admin's authorisation / approval process (`FR-003`) | `/dashboard/manager` |
| Admin | `admin` | Assigned only by an existing Admin through role management (§9) | `/dashboard/admin` |

**Hard rules**

- A new user is always `customer` — including Google sign-ups.
- Registration and profile endpoints never accept `role`, `isActive` or `business`.
- A user can never promote themselves (`FR-004`).
- Every role sees a different dashboard and has different API permissions (§8).

---

## 3. Component Map

```
Browser
  │  session cookie (BetterAuth, client origin only)
  ▼
Next.js client  ──── /api/auth/*  ────▶  BetterAuth  ────▶  MongoDB
  │  (auth handler)     identity, session, JWT issuance      user / session / account / verification / jwks
  │
  │  Authorization: Bearer <JWT>  (to Express only)
  ▼
Express API  ──── verifyToken (JWKS from client /api/auth/jwks) ────▶  load user (role, isActive)  ────▶  MongoDB business collections
```

| Piece | Location | Responsibility |
|---|---|---|
| BetterAuth instance | `client/lib/auth.ts` | Configured with the MongoDB adapter, email & password, Google provider, JWT plugin and `role` / `isActive` / profile additional fields |
| BetterAuth route handler | `client/app/api/auth/[...all]/route.ts` | Exposes auth endpoints under the client origin |
| BetterAuth browser client | `client/lib/auth-client.ts` | Sign-up, sign-in, social sign-in, sign-out, session hook and JWT retrieval |
| JWKS endpoint | `GET /api/auth/jwks` (BetterAuth) | Public keys Express uses to verify JWT signatures (`FR-027`) |
| `verifyToken` middleware | `server/src/middleware/verifyToken.js` | Verifies the Bearer JWT and attaches the user id |
| `requireRole` middleware | `server/src/middleware/requireRole.js` | Allows only listed roles |
| Ownership checks | Inside each service | Confirms the record belongs to the caller |

---

## 4. Registration Flow

**Requirements:** `FR-013`–`FR-018`, `FR-002`, `FR-004`, `FR-024`, `FR-025`.

### 4.1 Email and password registration

```mermaid
sequenceDiagram
    participant U as Visitor
    participant F as Register page
    participant A as BetterAuth handler
    participant D as MongoDB

    U->>F: Fill name, email, password, (profile info)
    F->>F: Client Zod validation, inline messages
    F->>A: sign-up request
    A->>A: Validate required fields, email format, password policy
    A->>D: Check email uniqueness, create user with default role customer
    A->>D: Create credential account with hashed password
    A->>D: Create session
    alt Success
        A-->>F: Session cookie plus user
        F-->>U: Success message, redirect toward dashboard
    else Duplicate email or invalid input
        A-->>F: Error response
        F-->>U: Field level and toast error message
    end
```

**Steps**

1. The visitor submits **name, email, password** and any enabled profile fields (profile image URL,
   optional contact info — set depends on the profile-field decision in §14).
2. The page validates with a Zod schema and shows inline messages (`NFR-034`).
3. BetterAuth validates required fields, email format and password rules, then checks email uniqueness
   through the unique index on `user.email` (`FR-014`–`FR-016`).
4. The user document is created with `role: "customer"` via the additional-field default, and
   `isActive: true`. The client payload cannot override either (`FR-002`, `FR-004`).
5. BetterAuth creates the `account` record (provider `credential`, hashed password — hashing is done
   by BetterAuth, never by application code) and a `session`.
6. On success a session cookie is set and the UI confirms with a success message (`FR-018`).
7. On failure the user sees a meaningful message — e.g. `"An account with this email already exists"`
   or the first invalid field (`FR-018`).

### 4.2 Google sign-up (`FR-017`)

1. The visitor clicks the Google button on `/register`.
2. The browser client calls BetterAuth's social sign-in with provider `google`.
3. BetterAuth redirects to Google; Google returns to BetterAuth's callback route.
4. BetterAuth creates (or links) the user and `account` record, then sets the session cookie.
5. **First-time Google users are created with `role: "customer"`** by the same additional-field
   default. No separate role logic exists for social sign-up.

**Configuration that must exist for this to work** (values in environment variables, never committed):
Google OAuth client ID and secret, authorised redirect URI pointing at the BetterAuth callback on the
client origin. The JWT plugin must be enabled so the client can obtain API tokens after sign-up.

### 4.3 Registration validation summary

| Field | Rule | Source |
|---|---|---|
| `name` | required, trimmed, 2–80 characters | `FR-013`, `FR-014` |
| `email` | required, valid email, lowercased, unique | `FR-014`, `FR-015` |
| `password` | required, BetterAuth password policy (minimum length configured — §14) | `FR-016` |
| profile image | optional; URL field when provided | `FR-013`, `FR-100` |
| `role`, `isActive`, `business` | **not accepted from the visitor**; role defaults to `customer` | `FR-002`, `FR-004` |

**Current auth implementation note.** Sign-in and sign-up share the reusable auth composition:
`AuthPageShell` (poster panel plus the Service White card with Programme Rule and wordmark, and a
visible "Back to home" link to `/` above the card on both auth pages),
`AuthPoster`, and the shared client form primitives in `components/auth/AuthForm.tsx` (form shell
with heading, optional notice slot, alert/Retry, labelled text and password fields with accessible
visibility toggle, cream pill submit button, Google action and session skeleton).
The `/signup` page exposes name, email, password with confirmation, and optional profile contact
fields `phone` and `address` (existing `user` schema fields); its Zod schema is `signUpSchema`.
The `/signin` page exposes email and password only, validated by `signInSchema` (valid email and
non-empty password) and the BetterAuth credential flow; every failed credential or validation
response other than origin, rate-limit and server-availability cases is shown with the same
non-specific "Invalid email or password" message so the page never reveals whether an email
exists. No password-reset flow is built (not designed in the approved documents). A profile image
URL remains a profile-page field; Google sign-in/up supplies the Google avatar automatically. The
password field on sign-up is validated on both sides: 8–128 characters with at least one lowercase
letter, one uppercase letter and one digit, using BetterAuth's configured minimum/maximum plus a
server-side sign-up hook and the matching client Zod schema; the optional `phone` and `address`
values are trimmed and bounded by server-side validators as well. The Google provider is
registered only when both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are configured; when they
are absent the Google action stays visible and reports that Google sign-up/sign-in is currently
unavailable while email/password remains usable. Auth initialization fails fast, naming only the
missing variable, when `MONGODB_URI`, `BETTER_AUTH_URL` or `BETTER_AUTH_SECRET` is absent; the
browser client posts to the same-origin BetterAuth handler and holds no secret. The exact
password/complexity rule and the optional profile-field set remain recorded under **SG-3** and the
open item in §14; changing them requires updating `lib/validators/auth.ts`, `lib/auth.ts` and this
document together. **Post-auth flow (31 December 2026):** after a successful email registration the
client signs out the session BetterAuth created during sign-up and sends the visitor to
`/signin?registered=1` (+ a safe `next` if one was supplied), where the sign-in form shows a durable
"Account created" notice asking them to sign in. A successful sign-in redirects to the validated
`next` path, or to `/` when none is supplied; the role dashboards (`/dashboard/customer`,
`/dashboard/manager`, `/dashboard/admin`) do not exist yet, so `/` is the interim default until they
do. `next` is validated by `lib/auth-redirect.ts`: only same-origin absolute paths are accepted;
external URLs, protocol-relative paths, backslashes, control characters and the auth routes
themselves (`/signin`, `/signup`) fall back to `/`. Email sign-in omits `callbackURL` so BetterAuth's
client redirect plugin does not navigate on its own; Google sign-up/sign-in returns to `/signup` or
`/signin` with the safe `next` preserved, and the signed-in redirect then sends the visitor on. An
already-signed-in visitor opening either auth page is redirected the same way once the session
resolves. The earlier interim status panel and `SignedInActions` were removed.

**Public navbar implementation note.** `components/layout/Navbar.tsx` is a client component rendered
by `app/(site)/layout.tsx` and follows the public-navbar rules in `DESIGN.md` and
`UI_UX_GUIDELINES.md` §9.1. It renders `/logo.jpg` with the CaterPro wordmark, links `Home` (`/`),
`Catering Services` (`/packages`), `About Us` (`/about`) and `Contact` (`/contact`) with an active
state, and switches on the BetterAuth session: anonymous visitors get `Login` (`/signin`) and
`Register` (`/signup`); signed-in users get an avatar (the Google/profile image when present,
otherwise initials) with a dropdown showing name, email, role label (`customer`, `manager` or
`admin`), a `Dashboard` link to the role's home (`/dashboard/customer`, `/dashboard/manager` or
`/dashboard/admin`) and `Logout`. Those dashboard routes do not exist yet; the navbar links to
their planned paths. While the session is loading the navbar shows Woven Sand skeletons and never
flashes Login/Register. On below-`lg` viewports a 44px menu trigger opens a right-side `Sheet` on
Programme Paper with the same links and auth actions, a 44px close control, initial focus on the
sheet title, focus trapped while open and returned to the trigger on close; selecting a link closes
the sheet. `Logout` calls BetterAuth `signOut`, shows a success toast (`Logged out`) or an error
toast on failure, and lets the session state return the navbar to Login/Register without a reload.
This was manually verified in local development on 31 December 2026 (anonymous, authenticated and
session-loading states at 390px and 1280px; console clean); acceptance criteria remain **Not
verified** until recorded in `ACCEPTANCE_CRITERIA.md`.

**Route naming note.** The scaffold currently places the pages at `/signup` and `/signin`, and the
public navbar links `Register` and `Login` to those paths. The route map in `AGENTS.md` §7 and
`UI_UX_GUIDELINES.md` §10.5 names them `/register` and `/login`; this mismatch is recorded as an
open consistency item and must be resolved before route guards or acceptance verification depend
on the final paths.

**How the role is protected in BetterAuth:** `role`, `isActive` and the profile additions are declared
as **additional fields on the user model** with defaults and `input: false`-style protection so that
sign-up requests cannot set them. Exact option names are verified against the installed BetterAuth
version. The default `role: "customer"` is applied server-side by BetterAuth, not by the form.

---

## 5. Login Flow

**Requirements:** `FR-019`–`FR-022`, `FR-024`–`FR-027`, `NFR-043`.

### 5.1 Email and password login

```mermaid
sequenceDiagram
    participant U as User
    participant F as Login page
    participant A as BetterAuth handler
    participant D as MongoDB
    participant E as Express API

    U->>F: Email and password
    F->>A: sign-in request
    A->>D: Find user by email and verify password hash
    alt Valid credentials
        A->>D: Create session record
        A-->>F: Set session cookie plus user with role
        F->>F: Read session, obtain JWT from BetterAuth
        F-->>U: Success, redirect to role dashboard
        F->>E: Protected API call with Bearer JWT
        E->>E: Verify JWT, load current role and isActive
    else Invalid credentials
        A-->>F: Error without saying which field was wrong
        F-->>U: Meaningful message, e.g. Invalid email or password
    end
```

1. The user submits email and password on `/login` (Zod-validated first).
2. BetterAuth looks up the credential account, verifies the password against its stored hash, and
   checks the unique email index as usual.
3. On success BetterAuth creates a `session` document and sets the session cookie (`FR-019`).
4. The login page reads the session (which includes `role`), fetches a JWT for API calls, then routes
   the user to the dashboard matching their role (`FR-034`).
5. On invalid credentials the page shows a meaningful but non-specific error — it does not reveal
   whether the email exists (`FR-021`).

### 5.2 Google login (`FR-020`)

Same BetterAuth social flow as registration: the provider is `google` and BetterAuth links the Google
account to an existing user with the same verified email or creates a new `customer`. No custom
callback or token handling is written by CaterPro.

### 5.3 After login

| Client action | Result |
|---|---|
| Navbar reads the session | Shows profile image, dropdown, Dashboard link and Logout (`FR-033`–`FR-035`) |
| Dashboard link target | Role home: `/dashboard/customer`, `/dashboard/manager`, `/dashboard/admin` |
| API client requests a JWT | Attaches `Authorization: Bearer <JWT>` to Express calls (`FR-026`) |
| Page refresh on a private route | Session cookie is still valid, session is re-read, no redirect to login (`FR-022`, `NFR-043`) |

---

## 6. Logout Flow

**Requirements:** `FR-023`, `FR-035`.

1. The user chooses **Logout** in the navbar dropdown.
2. The browser client calls BetterAuth's sign-out endpoint.
3. BetterAuth deletes the session document in MongoDB and clears the session cookie. The session can
   no longer be used to obtain a JWT.
4. The client clears any in-memory JWT and cached user data, then sends the user to the home page.
5. The navbar returns to the Login / Register state.

**Notes**

- Express has no logout endpoint; it keeps no session state.
- A JWT that was already issued before logout is stateless and is not individually revoked by
  Express. It stays valid only until it expires. This is mitigated by a short, configured token
  lifetime and by never persisting the JWT in `localStorage` (§11).
- Calling logout without a session is harmless and still ends on the home page.

---

## 7. Session Management

**Requirements:** `FR-022`, `NFR-043`, `FR-038`.

| Aspect | Design |
|---|---|
| Storage | BetterAuth `session` collection in MongoDB, referenced by an HttpOnly session cookie scoped to the client origin |
| Who reads it | The Next.js client and BetterAuth only. The cookie is never sent to the Express origin |
| Lifetime | BetterAuth session expiry configured in the auth instance. Concrete values are a config decision (§14) |
| Refresh | On page load and reload, the client asks BetterAuth for the current session; a valid session means the user stays signed in (`FR-022`, `NFR-043`) |
| API token | The JWT is requested from the JWT plugin when needed and kept **in memory only**; never in `localStorage` or a readable cookie |
| Role freshness | The client renders from the session's `role`; the server always re-reads `role` from the database, so UI and authority converge on the next fetch |
| Deactivation | If `isActive` is `false`, Express rejects protected requests with `403 "Account is deactivated"`. The session itself is not deleted by the Admin |
| Logout | Session row deleted and cookie cleared by BetterAuth |

**First admin account.** The assignment requires Admin credentials in the submission but does not
define how the first Admin is created (the Admin cannot be self-registered). This is a **Pending
Decision** in §14 — the options are a seed script or a one-time Admin-bootstrap command.

---

## 8. Role-Based Access Control

**Requirements:** `FR-005`–`FR-010`, `FR-012`, Challenge 2.

### 8.1 Permission matrix

This is the authoritative matrix from `AGENTS.md` §6 and `docs/REQUIREMENTS.md`.

| Capability | Customer | Manager | Admin |
|---|:--:|:--:|:--:|
| Browse packages, categories, package details | ✅ | ✅ | ✅ |
| Submit booking request | ✅ | ❌ | ❌ |
| Cancel own pending booking | ✅ | ❌ | ❌ |
| Pay own completed booking | ✅ | ❌ | ❌ |
| Review a completed booking | ✅ | ❌ | ❌ |
| Create, update, delete **own** packages + menus | ❌ | ✅ | ❌ |
| Accept / reject requests for own packages | ❌ | ✅ | ❌ |
| Advance event progress on own bookings | ❌ | ✅ | ❌ |
| View own revenue and transactions | ❌ | ✅ | ❌ |
| Create / authorise managers, activate / deactivate them | ❌ | ❌ | ✅ |
| Change customer roles | ❌ | ❌ | ✅ |
| CRUD categories | ❌ | ❌ | ✅ |
| View, update, remove any package; manage visibility | ❌ | ❌ | ✅ |
| View all bookings and all transactions; platform revenue | ❌ | ❌ | ✅ |
| Change any booking's price or mark it Paid | ❌ | ❌ | ❌ |

### 8.2 Where each capability is enforced

| Capability | Route-level gate | Ownership / data rule |
|---|---|---|
| Package create / update / delete (manager) | `requireRole('manager')` | `manager = req.user.id` in the query; otherwise `403` |
| Manager lists own packages / bookings / payments | `requireRole('manager')` | Scope filter from token (`manager` field) — never from query params |
| Booking create / cancel / pay | `requireRole('customer')` | `customer = req.user.id` and status precondition (`pending` to cancel, `completed` to pay) |
| Booking accept / reject / progress | `requireRole('manager')` | `manager = req.user.id` and `bookingStatus` precondition |
| Review submit | `requireRole('customer')` | Booking must belong to caller and be `completed` |
| Admin managers / customers / packages / bookings / transactions | `requireRole('admin')` | Platform-wide, role still required |
| Public catalogue, package details, categories, reviews, login, register | none | Read-only or BetterAuth-managed |
| Booking detail; payment detail | `verifyToken` + any of the permitted roles | Customer owner, manager owner, or Admin |
| Changing price or marking Paid | No route accepts these fields | Payments service only sets `Paid` after verified gateway confirmation (`FR-198`) |

A user without the required role receives `403`. A user with the right role but the wrong record
(another manager's package, another customer's booking) also receives `403` (`FR-009`).

---

## 9. Role Assignment and Management

**Requirements:** `FR-002`–`FR-004`, `FR-138`, `FR-141`, `FR-136`.

| Action | Who may perform it | Mechanism | API endpoint |
|---|---|---|---|
| New account gets `customer` | System | BetterAuth additional-field default; user input cannot override | BetterAuth sign-up |
| Promote a customer to `manager` or `admin` | Admin only | Validated role change; target must currently be a customer | `PATCH /admin/customers/:id/role` |
| Add or authorise a catering manager | Admin only | Dedicated endpoint — exact body is **Pending Decision #5** (promote existing customer vs. admin-created account) | `POST /admin/managers` |
| Activate / deactivate a manager | Admin only | Sets `user.isActive`; takes effect on the manager's next request | `PATCH /admin/managers/:id/status` |
| List managers / customers, view details | Admin only | Read-only admin endpoints | `GET /admin/managers…`, `GET /admin/customers…` |
| Self-assign any role | **Nobody** | Not accepted by any registration, login or profile endpoint or payload | — |

**Guard rails**

- The role field is an **additional field on the BetterAuth user model with a fixed default and input
  disabled for sign-up**, so BetterAuth itself will not persist a role sent by a visitor.
- Admin role endpoints validate `role ∈ {"admin", "manager"}` and `isActive ∈ {true, false}` with
  strict Zod schemas; unknown keys are rejected (`NFR-039`).
- Promotion does not move or copy any data. A promoted manager starts with an empty package list and
  creates their `business` profile through `PATCH /profiles/business`.
- Deactivation never deletes packages, bookings or payment history — historical records stay valid.
- After a role change, the affected user's next request reads the new role from the database. The
  client refreshes the session before rendering the new dashboard.

---

## 10. How the Frontend Verifies the Authenticated User

The frontend has two jobs: render the right UI for the session, and attach a valid JWT to API calls.
It is **not** a security boundary.

### 10.1 Reading the session

| Situation | What the client does |
|---|---|
| App loads | Calls the BetterAuth browser client's session hook/method (`useSession` / `getSession`-style — name per installed version) |
| Session loading | Shows a loading state; **does not redirect yet**, so refreshing a private route never bounces a signed-in user (`NFR-043`) |
| Session present | Navbar shows profile image + dropdown; Dashboard link points to the role's home |
| No session on a public page | Public content renders with Login / Register buttons |
| No session on a private route | Redirect to `/login` (optionally with a return path) |
| Session role ≠ route section | Redirect to `/unauthorized` — the meaningful access-denied page (`FR-044`) |
| Session refresh after a role change or account action | Session is re-read; guards re-evaluate |

### 10.2 Route protection structure

| Route group | Guard |
|---|---|
| `(site)/` — Home, `/packages`, `/packages/[id]`, `/about`, `/contact` | None |
| `(auth)/` — `/login`, `/register` | Signed-in users are redirected to their role dashboard |
| `dashboard/customer/*` | Session required + `role === "customer"` |
| `dashboard/manager/*` | Session required + `role === "manager"` |
| `dashboard/admin/*` | Session required + `role === "admin"` |
| 404 and `/unauthorized` | None; always reachable, with a button back home (`FR-043`–`FR-045`) |

A single shared `dashboard/layout.tsx` runs the session check, waiting for the loading state before
deciding. Each role's sub-layout renders its own navigation. Next.js middleware is **not** relied on
for authorization decisions; the guard runs where the session is available and the server repeats
the check on every API call.

### 10.3 Attaching the JWT to API calls

1. Before a protected API request, the API client (`lib/api.ts`) obtains a JWT from BetterAuth's JWT
   plugin through the browser auth client's token method (name per installed version).
2. It sends `Authorization: Bearer <JWT>` on every Express request.
3. The JWT is held in memory; it is requested again when needed after a reload.
4. If an API call returns `401`, the client requests a fresh token once and retries. If that still
   fails, the user is asked to sign in again.
5. Server Components that need authenticated data — **Pending Decision A1** (recommended: keep
   authenticated data fetching in Client Components through `lib/api.ts`).

### 10.4 What the frontend deliberately does not do

- It does not decode the JWT to make permission decisions; it uses the BetterAuth session for UI and
  treats every Express response as authoritative.
- It does not hide data behind conditional rendering alone — every role-gated view calls a
  role-gated endpoint.
- It does not store tokens or session data in `localStorage`.

---

## 11. How the Backend Verifies the Authenticated User

**Requirements:** `FR-007`, `FR-008`, `FR-027`–`FR-029`, Challenge 2.

```mermaid
sequenceDiagram
    participant C as Client API helper
    participant V as verifyToken
    participant D as MongoDB
    participant R as requireRole
    participant S as Service ownership check

    C->>V: Request with Authorization Bearer JWT
    V->>V: Read Bearer token and verify signature against BetterAuth JWKS
    alt Missing, malformed, expired or bad signature
        V-->>C: 401 Authentication required or Invalid or expired token
    else Valid token
        V->>D: Load user by token subject sub
        alt User missing or isActive false
            V-->>C: 403 Account is deactivated
        else Active user
            V->>D: Attach req.user with id, role from database
            V->>R: next
            R->>R: Is req.user.role in the allowed roles
            alt Role not allowed
                R-->>C: 403 You do not have permission to perform this action
            else Role allowed
                R->>S: controller to service
                S->>D: Query with owner filter and status precondition
                S-->>C: 200 with data, or 403 or 404 or 409
            end
        end
    end
```

### 11.1 `verifyToken` middleware

1. Reads the `Authorization: Bearer <token>` header. Missing or malformed → `401 "Authentication required"`.
2. Verifies the JWT **locally** using BetterAuth's documented JWT-plugin approach: fetch the public
   keys from the BetterAuth **JWKS endpoint** (`${BETTER_AUTH_URL}/api/auth/jwks`) through a cached
   remote key set and verify the signature, issuer and audience as documented by BetterAuth. The
   assignment explicitly describes this as "a secure verification method compatible with BetterAuth"
   (`FR-027`). Express does not need BetterAuth's secret and never calls the token endpoint on every
   request.
3. Extracts the user id from the token's subject (`sub`). The middleware does **not** trust any role
   claim for authorization.
4. Loads the user from MongoDB and reads the current `role` and `isActive`. Missing user → `401`.
   `isActive === false` → `403 "Account is deactivated"`.
5. Attaches a minimal `req.user = { id, role }` for downstream middleware, controllers and services.

### 11.2 `requireRole` middleware

- Applied per route after `verifyToken`: `requireRole('manager')`, `requireRole('admin')`,
  `requireRole('customer')` — or for shared endpoints, the ownership-aware set is documented per
  endpoint in `docs/API_DOCUMENTATION.md`.
- Rejects with `403` when `req.user.role` is not in the list. It does not query the database.

### 11.3 Ownership and state checks (service layer)

Role checks never replace record-level checks (`FR-009`, `FR-010`):

- Every service query includes the owner constraint taken from `req.user.id` — `manager: req.user.id`
  for manager-owned records, `customer: req.user.id` for customer-owned records.
- Records shared between parties (`GET /bookings/:id`, `GET /payments/:id`) are readable by the owning
  customer, the owning manager, or an Admin.
- Transitions include the expected status in the query filter (e.g. cancelling requires
  `bookingStatus: "pending"`), so a stale role or a modified payload cannot force an invalid action.
- Public endpoints skip all three steps and return only public data; disabled (`isActive: false`) is
  irrelevant there.

### 11.4 What changes a token cannot cause

| Attempt | Result |
|---|---|
| Editing the frontend route to `/dashboard/admin` | Express still answers `403` for admin endpoints; the UI shows the unauthorized page |
| Sending `role: "admin"` in registration or profile update | Rejected by strict schema / ignored by BetterAuth additional-field protection |
| Sending another user's booking or package id | `403` (not owned) / `404` |
| Sending `paymentStatus: "paid"` or `totalAmount` in any body | `400` validation error; fields are server-derived only |
| Using a token after the account was deactivated | `403 "Account is deactivated"` on the next request |
| Using a token after promotion | New role read from DB takes effect immediately |

---

## 12. Unauthorized and Forbidden Access Handling

| Situation | Backend response | Frontend behaviour |
|---|---|---|
| No session, private page | — | Redirect to `/login` after session loading completes |
| No JWT on protected API | `401 "Authentication required"` | API client tries a fresh token once; still failing → ask user to sign in |
| Expired or invalid JWT | `401 "Invalid or expired token"` | Same retry-once, then sign-in prompt |
| Wrong role for a route/API | `403 "You do not have permission to perform this action"` | Redirect to `/unauthorized` (access-denied page with a home button) |
| Right role, record not owned | `403 "You do not have permission to perform this action"` | Show access-denied page or toast with explanation |
| Deactivated account | `403 "Account is deactivated"` | Show the message and an option to sign out |
| Invalid/expired JWT and no session | `401` | Normal login redirect |
| Auth endpoint returns bad credentials | BetterAuth error | Inline error on the login form + toast (`FR-021`, `NFR-035`) |

- The unauthorized page is the dedicated "meaningful unauthorized access page" required by
  `FR-044`; the custom 404 covers unknown routes (`FR-043`).
- Error messages shown to users are friendly and never include stack traces, token contents or
  internal ids (`NFR-032`, `NFR-033`).
- Toasts confirm successful and failed actions (`NFR-035`).

---

## 13. Security Considerations

### Secrets and configuration

| Item | Where it lives | Notes |
|---|---|---|
| `BETTER_AUTH_SECRET` | client `.env.local` (server-side only) | Signs/encrypts session data via BetterAuth; never exposed to the browser |
| `BETTER_AUTH_URL` | client env | Used by BetterAuth and by Express to locate the JWKS endpoint |
| Google OAuth client ID / secret | client env (server-side only) | Redirect URI must be registered in Google Cloud and match the deployed client origin |
| BetterAuth `trustedOrigins` | client auth config | Must include the deployed client URL so production callbacks work (`NFR-040`) |
| Mongoose connection string | server env | `NFR-037` |
| Express CORS origin | server env | Single allowed client origin |
| `NEXT_PUBLIC_API_URL` | client env | The only public variable; contains no secret (`NFR-036`) |

No secret is ever placed in a `NEXT_PUBLIC_*` variable or in client-side code (`RST-013`).

### Controls

1. **Password handling is BetterAuth's.** Passwords are hashed and verified only by BetterAuth's
   credential provider. Application code never reads, compares or logs passwords.
2. **Password policy.** BetterAuth's password validation is kept enabled with a configured minimum
   length (setting is confirmed against the installed version; exact minimum is a config decision in
   §14). `FR-016`.
3. **Unique email** is enforced by the BetterAuth adapter's unique index on `user.email`; duplicate
   registration returns a clear error (`FR-015`, `FR-018`).
4. **No account enumeration at login.** The error message for a wrong email or wrong password is the
   same: `"Invalid email or password"` (`FR-021`).
5. **Role cannot be self-assigned.** `role` is an additional field with a server-side default and
   input protection; strict Zod schemas reject `role`/`isActive` in all self-service payloads
   (`FR-004`, `NFR-039`).
6. **Stateless verification, stateful authority.** JWT verification is local (fast) but permission
   and activation are re-checked from MongoDB each request, so deactivation and role changes are
   immediate.
7. **Object-level authorization** is part of every service query (`FR-009`, `FR-010`).
8. **Token handling on the client.** JWT stays in memory; session cookie is BetterAuth's HttpOnly
   cookie on the client origin; nothing auth-related is written to `localStorage`.
9. **CORS and cookie isolation.** Express accepts requests only from the configured client origin.
   The session cookie is scoped to the client origin and never travels to Express. Production
   deployment must show no CORS errors (`NFR-040`).
10. **Transport.** HTTPS everywhere in production; cookies in production use BetterAuth's secure
    cookie settings.
11. **Logout** deletes the session in MongoDB and clears the cookie; previously issued JWTs are
    short-lived and expire on their own (see §6).
12. **Auth endpoint rate limiting.** BetterAuth's built-in rate limiting is enabled for auth routes,
    configured per its documentation (confirm options in the installed version). The AI endpoint has
    its own limiter (architecture Pending Decision A3).
13. **Logging discipline.** Middleware and error handlers never log `Authorization` headers, JWT
    strings, passwords, session cookies or OAuth tokens.
14. **Production checks.** After deployment: a hard refresh on any dashboard route keeps the user
    signed in; a signed-out user cannot reach dashboard data via direct API calls; Google sign-in
    works with the production redirect URI (`NFR-038`, `NFR-041`–`NFR-043`).

### What is deliberately absent

- No custom JWT signing, custom password hashing, custom OAuth exchange or hand-written session table.
- No BetterAuth Admin plugin, organizations, 2FA, magic links or passkeys.
- No refresh-token rotation scheme of our own — the client asks BetterAuth for a fresh JWT when
  needed and relies on the BetterAuth session for continuity.
- No client-side authorization decisions that the API trusts.

---

## 14. Open Decisions Affecting Authentication

Items not resolvable from the assignment. The first group already exists in `AGENTS.md` §13; the
rest are new and must be confirmed there before the related code is written.

| Ref | Decision | Current assumption in this document |
|---|---|---|
| `AGENTS.md` #5 | Manager onboarding — promote an existing customer or admin-create an account | Endpoint reserved; promotion path via `PATCH /admin/customers/:id/role` works either way |
| `AGENTS.md` #6 | Admin profile page | No admin profile route; admin reads session user only |
| `AGENTS.md` #7 | Image storage for profile/business images | Profile `image` fields hold URLs until decided |
| `SYSTEM_ARCHITECTURE` A1 | How Server Components obtain the JWT | Authenticated data fetched through Client Components + `lib/api.ts` |
| `SYSTEM_ARCHITECTURE` A3 | Rate-limit mechanism for the AI endpoint | Separate from auth rate limiting |
| `SYSTEM_ARCHITECTURE` A5 | Is the AI assistant available to guests? | Endpoint currently requires a signed-in customer; to revisit |
| New | **How the first Admin account is created** for seeding and for the submitted Admin credentials | Not self-registration; a seed/bootstrap procedure is required |
| New | **Email verification**: enabled or not? | Not required by the assignment; email sending is out of scope (`OPT-002`), so it is assumed disabled and `emailVerified` stays as BetterAuth's default |
| New | **Concrete session lifetime, JWT lifetime, issuer/audience values and password minimum length** | BetterAuth configuration values; record the chosen numbers before coding. This doc assumes defaults are reviewed, not that specific values are chosen |
| New | **Exact BetterAuth version and resulting API/plugin option names** | Must be pinned and verified against official docs when the client is scaffolded |
| New | **Customer "profile information" fields at registration** (`phone`, `address`, image) | Assumed optional URL / contact fields on the user document |

---

## 15. Requirement Traceability

| Requirement | Where addressed |
|---|---|
| `FR-001`–`FR-004` three roles, default customer, no self-assignment | §2, §4, §9 |
| `FR-005`–`FR-012` RBAC, private pages, protected routes and APIs | §8, §10, §11 |
| `FR-013`–`FR-018` registration, validation, uniqueness, Google sign-up, messages | §4 |
| `FR-019`–`FR-023` login, Google login, errors, session persistence, logout | §5, §6, §7 |
| `FR-024`–`FR-029` BetterAuth + MongoDB adapter, JWT issue, send, verify, auth and role middleware | §1, §3, §10.3, §11 |
| `FR-030`–`FR-036` auth-aware navbar | §5.3, §10.1 |
| Challenge 2 JWT verification and role-based authorization | §11, §12 |
| `NFR-036`–`NFR-038`, `NFR-040`–`NFR-043` env secrets, production auth | §13, §14 |

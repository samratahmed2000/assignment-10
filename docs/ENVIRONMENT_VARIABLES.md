# CaterPro — Environment Variables

**Scope of this document:** the environment variables required by the CaterPro client (Next.js
application) and server (Express API) — their names, purpose, owning application, whether each is
public or secret, and an example placeholder format — together with the rules that keep secrets
server-side and the configuration model for deployed environments.
**Derived from:** `Assignment-10.pdf` (100% checklist environment requirements and Deployment
Guideline), `AGENTS.md` (§3, §11, §12, §13, §15), and the approved planning documents:
`docs/SECURITY_GUIDELINES.md` (§10–§15), `docs/SYSTEM_ARCHITECTURE.md`, `docs/AUTHENTICATION.md`,
`docs/PAYMENT_WORKFLOW.md`, `docs/AI_INTEGRATION.md`, `docs/DATABASE_SCHEMA.md`,
`docs/API_DOCUMENTATION.md`, `docs/DEVELOPMENT_ROADMAP.md` and `docs/TESTING_STRATEGY.md`.
**Not covered here:** hosting-provider account setup, secret-value procurement, the final `.env`
files, and step-by-step deployment procedure (see `docs/DEPLOYMENT_GUIDE.md`).

> **Status: planned configuration — nothing here is implemented, configured or verified.**
> The repository currently contains documentation only: there is no `client/`, no `server/`, no
> `.env` or `.env.example` file, and no configuration code (`client/lib/auth.ts`,
> `server/src/config/env.js`). Every variable below is planned. Nothing in this document has been
> loaded by an application, tested or deployed.
>
> **No real credentials and no invented keys.** Every "example placeholder" below is a format
> template — usually written with angle brackets (`<…>`), or a conventional non-secret literal such
> as `production` or a localhost origin — and is **not** a credential, API key, password or working
> value. No real secret is reproduced here, and no realistic-looking key string is made up. Hosts
> in the `*.example` domain are reserved for documentation and are not live. Never copy a
> placeholder into a real deployment and never put a real value into this document, a commit, a
> screenshot or a chat message.
>
> **Variable names are a project convention, not an assignment rule.** The assignment requires
> environment-variable protection for frontend configuration keys and MongoDB credentials
> (`NFR-036`, `NFR-037`) but does not prescribe variable names. The names adopted here come from the
> existing documents. Payment-provider names depend on **Pending #1** and the AI rate-limit names on
> **Pending A3 / AI-1**; those rows are marked provisional or pending (§13). If a name changes at
> implementation, this document and the relevant `.env.example` must change in the same commit.
>
> The document index is in `AGENTS.md` §4.1; step-by-step deployment is covered in
> `docs/DEPLOYMENT_GUIDE.md`.

---

## 1. How to Read This Document

### 1.1 Document map

| Section | Covers |
|---|---|
| §2 | Public vs secret classification and why secrets must remain server-side |
| §3 | Inventory of every planned variable at a glance |
| §4 | **Client environment variables** — the Next.js application (browser-public and server-side-only) |
| §5 | **Server environment variables** — the Express API |
| §6 | **MongoDB configuration** |
| §7 | **BetterAuth configuration** |
| §8 | **Payment provider configuration** |
| §9 | **AI provider configuration** (the CaterPro Assistant is mandatory, so this applies) |
| §10 | **Deployment configuration** — environments, per-deployable matrix, production checklist |
| §11 | Variables deliberately **not** used |
| §12 | Requirement traceability and verification checklist |
| §13 | Open decisions (new EV items and existing pending items) and honest limitations |

### 1.2 Placeholder conventions

| Convention | Meaning |
|---|---|
| `<angle-brackets>` | A value you must supply yourself. It is a description of the format, not a value. |
| `https://<client-domain>`, `https://api.caterpro.example/api/v1` | URL formats. `*.example` hosts are reserved documentation domains and do not resolve to a CaterPro deployment. |
| `<true-or-false>`, `<positive-integer>`, `<timeout-in-milliseconds>` | Type hints for the expected value. |
| `VAR=` in a `.env.example` outline | The committed example file lists **names only** with blank values; real values exist only in untracked `.env` files or hosting-platform secret settings (`AGENTS.md` §15; `TESTING_STRATEGY.md` `SEC-20`, `ACC-16`). |
| "Example placeholder" column | Shows the format the value should take — never a real credential and never an invented key. |

### 1.3 How the two applications are named

CaterPro has **two deployables** (`SYSTEM_ARCHITECTURE.md` AD-01) and one MongoDB database:

| Name in this document | What it is | Where its variables live locally | Where its variables live in production |
|---|---|---|---|
| **Client / Next.js application** | The Next.js App Router app (`client/`), including the BetterAuth server handler at `/api/auth/*`. It contains both browser code and **server-side** code (BetterAuth, route handlers, Server Components). | `client/.env.local` (gitignored) | Next.js hosting environment/secret settings |
| **Server / Express API** | The Express REST API (`server/`) mounted under `/api/v1`. Runs separately from Next.js. | `server/.env` (gitignored) | Express hosting environment/secret settings |
| **Browser** | The end user's browser. It never receives server-side secrets and never connects to MongoDB directly. | — | — |

> **Important:** "client environment variables" means variables configured for the **Next.js
> application**. Only variables prefixed `NEXT_PUBLIC_` are exposed to the browser. The Next.js
> application also reads **server-side secrets** (BetterAuth secret, Google client secret, MongoDB
> connection string) in its own server runtime — those must never be prefixed `NEXT_PUBLIC_` and
> never reach the browser.

---

## 2. Public vs Secret Variables: Secrets Stay Server-Side

### 2.1 The three exposure classes

| Class | Who can see it | Where it may live | Examples |
|---|---|---|---|
| **Public** | Anyone — it is embedded in the browser JavaScript bundle and visible in DevTools/network traffic | Only in `NEXT_PUBLIC_*` variables of the Next.js application | `NEXT_PUBLIC_API_URL` (a URL, not a secret) |
| **Server-side config** | Only the server process and people with access to hosting settings; **not** a credential, but still kept out of the browser bundle | Server-side code of the owning application; never prefixed `NEXT_PUBLIC_` | `BETTER_AUTH_URL`, `CLIENT_ORIGIN`, `GOOGLE_CLIENT_ID`, `NODE_ENV`, `PORT`, `AI_PROVIDER`, `AI_MODEL` |
| **Secret** | Only the server-side environment of the owning application and its hosting administrators | Hosting secret/environment settings or untracked local `.env` files; read only by server-side code; never in the browser, the repo or logs | `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_SECRET`, `MONGODB_URI`, gateway credentials, `AI_API_KEY` |

### 2.2 Why secret variables must remain server-side

Environment variables are not "hidden" just because the browser does not show them in a form. How a
value can leak depends on where it lives:

| Where the variable lives | How it can be exposed | Consequence |
|---|---|---|
| Next.js variable prefixed `NEXT_PUBLIC_` | Next.js **inlines it into the browser JavaScript bundle at build time**. Anyone can open DevTools, download the JS files or search the build output. Changing the value requires a rebuild. | Anything prefixed `NEXT_PUBLIC_` is public forever. Never use the prefix for a secret. |
| Next.js variable **without** `NEXT_PUBLIC_` | Available only to the Next.js **server runtime** (route handlers, server-only modules, BetterAuth config). It leaks if imported into a `"use client"` file, passed to a Client Component as a prop, serialized into JSON/context/window globals, logged, or exposed through a source map or server error. | Must be read only in server-only code. Never import server config modules from client components. |
| Express API environment | Lives in a separate deployable, so the browser never downloads it automatically. It leaks if `process.env` or the whole config object is logged, if an error response includes connection strings/keys, or if debug output is exposed when `NODE_ENV` is not `production`. | Express must return generic errors in production (`NFR-033`), validate its environment at startup naming only the variable, and never log environment objects or secrets. |
| Any value pasted into a URL, query string, redirect or client telemetry | URLs are recorded in browser history, server logs, proxy logs and `Referer` headers. | Secrets must never appear in any URL. |
| Any value committed to Git, README, screenshots, issues or chat | It persists in history even after deletion. | Rotate the secret at the provider, update the hosting settings, and follow the incident checklist (`SECURITY_GUIDELINES.md` §17.6; rotation ownership **Pending SG-10**). |

**What each secret protects — if it leaked:**

| Secret | If exposed, an attacker could… |
|---|---|
| `BETTER_AUTH_SECRET` | Forge or tamper with BetterAuth session/auth data, undermining login security and account isolation (`RST-013`, `NFR-036`). |
| `MONGODB_URI` (includes DB credentials) | Connect directly to the database, read or alter users' personal data, booking/payment records and potentially all business data (`NFR-037`). |
| `GOOGLE_CLIENT_SECRET` | Misuse the OAuth client for the CaterPro application. |
| Payment gateway credentials (store password / secret API key, webhook signing secret) | Create or manipulate gateway payment sessions or forge/alter payment notifications, risking fraudulent "paid" status or financial loss. |
| `AI_API_KEY` | Call the AI provider on CaterPro's account at CaterPro's expense and exhaust quota; expose provider-side data/billing (`FR-210`, `RST-013`). |
| Google / AI / gateway credentials placed in `NEXT_PUBLIC_*` | The same as above, immediately and permanently, because the value is in every visitor's browser. |

**The rules that follow (all mandatory):**

1. **Only `NEXT_PUBLIC_API_URL` is public.** It is a URL and contains no credential. No other
   `NEXT_PUBLIC_*` variable is approved; adding one requires updating this document first.
2. **Never prefix a secret with `NEXT_PUBLIC_`.** A secret with that prefix is exposed by design.
3. **Secrets are read only in server-side code** of the application that owns them — never in
   `"use client"` components, props, client context, `window` globals, `localStorage` or source maps.
4. **Least privilege between applications:** the Express API does **not** receive the BetterAuth
   secret or the Google client secret, and the Next.js/Browser side never receives the AI key or
   payment gateway credentials (see §5.4 and §10.2).
5. **Never commit `.env` files.** `.env`, `.env.local` and `.env.*` are gitignored except
   `.env.example`, which lists **names only, no values** (`AGENTS.md` §15; `SEC-20`).
6. **Never log secrets or environment objects** (`process.env`, config objects, headers,
   connection strings, API keys). Startup errors name the missing/invalid variable only.
7. **Never put a secret in a URL**, query string, redirect, README, screenshot, ticket or chat.
8. **Separate environments, separate secrets:** local, test, staging (if used) and production each
   have their own database, auth secret, gateway credentials and AI key. Production credentials are
   never reused locally; local credentials never work in production.
9. **Rotate on exposure** and change the value in the hosting settings, then redeploy (§10.5).
10. **MongoDB is never reachable from the browser.** The browser only calls the Express API; Express
    (and the Next.js server runtime for BetterAuth) holds the database credentials.

### 2.3 Where environment files live

| File | Committed? | Purpose |
|---|---|---|
| `client/.env.local` / `server/.env` | **No** — gitignored | Local development values only (never real production secrets) |
| `client/.env.example` / `server/.env.example` | **Yes** | Names and format hints only; blank or angle-bracket placeholders, no real values |
| Hosting-platform environment/secret settings | Not in the repository | Production (and staging) values; accessible only to deployment administrators |
| `README.md` | **Yes** | Variable **names** and placeholders only; never values (`NFR-048`) |

No `.env`, `.env.example`, `client/` or `server/` directory exists in the repository at present —
all of this is planned work (`DEVELOPMENT_ROADMAP.md` PH-01, PH-02, PH-03).

---

## 3. Inventory at a Glance

Every planned variable, grouped by the section that documents it in full.

| Variable | Category (section) | Read by | Exposure | Name status |
|---|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Client (§4.2) | Browser / Client Components through `client/lib/api.ts` | **Public** | Adopted name; exact format **EV-1** |
| `BETTER_AUTH_SECRET` | Client server-side / BetterAuth (§4.3, §7.2) | Next.js server only (BetterAuth) | **Secret** | Adopted name |
| `BETTER_AUTH_URL` | Client server-side / BetterAuth (§4.3, §7.2) | Next.js server (BetterAuth) **and** Express (JWKS lookup) | Server-side config | Adopted name |
| `GOOGLE_CLIENT_ID` | Client server-side / BetterAuth (§4.3, §7.2) | Next.js server only (BetterAuth Google provider) | Server-side config | Working name (confirm against pinned BetterAuth version — SG-3) |
| `GOOGLE_CLIENT_SECRET` | Client server-side / BetterAuth (§4.3, §7.2) | Next.js server only (BetterAuth Google provider) | **Secret** | Working name (confirm against pinned BetterAuth version — SG-3) |
| `MONGODB_URI` | MongoDB (§6) | Express **and** Next.js server (BetterAuth MongoDB adapter) | **Secret** | Working name (confirm with SG-8) |
| `NODE_ENV` | Server (§5.2) / Deployment (§10) | Express (production build of Next.js sets its own mode) | Server-side config | Standard Node.js convention |
| `PORT` | Server (§5.2) / Deployment (§10) | Express | Server-side config | Standard convention; often host-assigned |
| `CLIENT_ORIGIN` | Server (§5.2) | Express (CORS allowlist) | Server-side config | Adopted working name (was described as `CLIENT_ORIGIN`-style) |
| Payment gateway credentials (capability-based) | Payment (§8) | Express payment adapter only | **Secret** (credentials) / config (mode) | **Pending #1** — no final name |
| `AI_PROVIDER` | AI (§9) | Express AI adapter only | Server-side config | Working name |
| `AI_API_KEY` | AI (§9) | Express AI adapter only | **Secret** | Working name |
| `AI_MODEL` | AI (§9) | Express AI adapter only | Server-side config | Working name |
| `AI_TIMEOUT_MS` | AI (§9) | Express AI adapter only | Server-side config | Working name; value Pending AI-2 |
| `AI_MAX_OUTPUT_TOKENS` | AI (§9) | Express AI adapter only | Server-side config | Working name (provider-specific); Pending #2 / AI-2 |
| `AI_RATE_LIMIT_MAX_REQUESTS` | AI (§9) | Express per-user rate limiter only | Server-side config | **Provisional split** of `AI_RATE_LIMIT_*` — **EV-2**, Pending A3 / AI-1 |
| `AI_RATE_LIMIT_WINDOW_MS` | AI (§9) | Express per-user rate limiter only | Server-side config | **Provisional split** of `AI_RATE_LIMIT_*` — **EV-2**, Pending A3 / AI-1 |

Nothing else is planned as an environment variable. Variables that are deliberately **not** used are
listed in §11.

---

## 4. Client Environment Variables (Next.js Application)

### 4.1 What the Next.js application uses

The Next.js application (`client/`) needs two kinds of variables:

- **Browser-public variables** — prefixed `NEXT_PUBLIC_`. Next.js embeds these into the JavaScript
  bundle at build time. Only one is planned: `NEXT_PUBLIC_API_URL`.
- **Server-side-only variables** — read by Next.js **server** code only: the BetterAuth
  configuration (`client/lib/auth.ts`) and the BetterAuth MongoDB adapter. These are secrets or
  non-secret server configuration and must never be prefixed `NEXT_PUBLIC_`.

Locally these live in `client/.env.local` (gitignored); in production they are set in the Next.js
hosting platform's environment settings. The committed `client/.env.example` lists names only.

### 4.2 Browser-public (browser-exposed) variable

| Name | Purpose | Used by | Public / Secret | Example placeholder format |
|---|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the Express API that the browser calls through the single typed API client (`client/lib/api.ts`). It is expected to include the `/api/v1` base path shown in `API_DOCUMENTATION.md` (the exact joining/format is **EV-1** — confirm in PH-03). | Browser and Client Components through `client/lib/api.ts`; inlined by Next.js at build time | **Public** — not a secret; visible to every visitor | `https://api.caterpro.example/api/v1` (production placeholder) or `http://localhost:<api-port>/api/v1` (local placeholder) |

Notes:

- Because it is public, it must contain no credentials, tokens or query-string secrets.
- It is baked into the bundle when the Next.js app is built. Changing it requires a **client
  rebuild** and redeploy.
- The production value must be an **HTTPS** API URL so the browser does not block mixed-content
  requests (`NFR-040`; `TESTING_STRATEGY.md` `SEC-33`). HTTP is acceptable only for local development.
- This is the **only** public variable planned (`AUTHENTICATION.md` §13; `SECURITY_GUIDELINES.md`
  §10.2). Variables such as `NEXT_PUBLIC_AI_API_KEY`, `NEXT_PUBLIC_BETTER_AUTH_SECRET` or
  `NEXT_PUBLIC_MONGODB_URI` must never exist (§11).

### 4.3 Server-side-only variables read by the Next.js application

These are configured in the Next.js hosting environment and read only by Next.js **server** code
(BetterAuth configuration, route handlers, server-only modules). They are summarised here and fully
documented in §6 and §7.

| Name | Purpose (summary) | Used by | Public / Secret | Example placeholder format | Full detail |
|---|---|---|---|---|---|
| `BETTER_AUTH_SECRET` | Signs/encrypts BetterAuth session/auth data; must be a long random value unique per environment | Next.js server runtime only (BetterAuth) — never the browser, never Express | **Secret** | `<long-random-secret>` | §7.2 |
| `BETTER_AUTH_URL` | Canonical public origin of the Next.js app; BetterAuth base URL; Express derives the JWKS URL from it | Next.js server runtime (BetterAuth) **and** Express auth middleware | Server-side config (non-secret) | `https://<client-domain>` (production) or `http://localhost:3000` (local) | §7.2 |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 client identifier for Google sign-up / login | Next.js server runtime only (BetterAuth Google provider) | Server-side config (non-secret identifier) | `<google-oauth-client-id>` | §7.2 |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret used by BetterAuth to complete social sign-in | Next.js server runtime only (BetterAuth) — never the browser, never Express | **Secret** | `<google-oauth-client-secret>` | §7.2 |
| `MONGODB_URI` | Connection string for BetterAuth's MongoDB adapter (same database Express uses) | Next.js server runtime only (BetterAuth MongoDB adapter) | **Secret** | `mongodb+srv://<db-user>:<db-password>@<cluster-host>/<database-name>` | §6 |

Rules for these variables:

- **Never** rename any of them with a `NEXT_PUBLIC_` prefix.
- Only server-only modules (BetterAuth configuration, server route handlers) may read them. Do not
  import them into `"use client"` files, pass them as props to Client Components, embed them in
  `window`, or log them.
- `BETTER_AUTH_SECRET` and `GOOGLE_CLIENT_SECRET` are **not** configured on the Express API (§5.4).
- The Google OAuth **redirect URI** is registered in the Google Cloud console, not stored in an
  environment variable; it must match the deployed client origin exactly (§7.2).
- Payment gateway credentials and AI variables are **not** part of the Next.js environment at all
  (§8, §9).

### 4.4 Client `.env.example` (names only)

The current client scaffold (`cater-pro-client/`, layout path subject to **RM-1**) includes
`.env.example` with these names and blank values. It is the example file for the target
`client/.env.example` location once RM-1 fixes the repository layout; real values belong in the
git-ignored `.env`/`.env.local` only. The file lists variable names only and contains no real
secrets.

```dotenv
# ---------------------------------------------------------------------------
# CaterPro — Next.js client environment (EXAMPLE — names only, no values)
# Copy to client/.env.local for local development and fill in your own values.
# Never commit .env.local or any .env file containing real values.
# ---------------------------------------------------------------------------

# Public browser-exposed value — the ONLY variable allowed to use NEXT_PUBLIC_*
NEXT_PUBLIC_API_URL=

# Server-side only — Next.js server runtime (BetterAuth + MongoDB adapter).
# NEVER prefix any of these with NEXT_PUBLIC_.
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
MONGODB_URI=
```

Payment gateway and AI-provider variables do not belong in the client `.env.example` at all.

### 4.5 Common client-side mistakes to avoid

| Mistake | Why it is unsafe |
|---|---|
| Adding `NEXT_PUBLIC_BETTER_AUTH_SECRET`, `NEXT_PUBLIC_GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_MONGODB_URI`, `NEXT_PUBLIC_AI_API_KEY` or gateway keys | The value is bundled into public JavaScript and exposed to every visitor. |
| Importing `client/lib/auth.ts` (server config) or a server config module into a `"use client"` component | Pulls server-side code/secrets toward the client bundle; the browser client must use `client/lib/auth-client.ts` and `lib/api.ts` instead. |
| Committing `client/.env.local` or pasting real values into `client/.env.example` | Credentials enter Git history permanently; `.env.example` must contain names only. |
| Serving the API or fetching data with a hard-coded API URL | Bypasses `NEXT_PUBLIC_API_URL` and breaks environment configuration (`NFR-036`); all requests go through `client/lib/api.ts`. |
| Changing `NEXT_PUBLIC_API_URL` in hosting settings without rebuilding | The old value stays inlined in the deployed bundle until the next build. |

---

## 5. Server Environment Variables (Express API)

### 5.1 What the Express API uses

The Express API (`server/`) reads its environment in `server/src/config/env.js` (planned), which
loads and validates the required variables at startup (`SYSTEM_ARCHITECTURE.md` §13). If a required
variable is missing or invalid, the server **fails to start** with an error naming only the
**variable** — never its value (`ERR-16`; `SECURITY_GUIDELINES.md` §10.1). Locally the values live in
`server/.env` (gitignored); in production they are set in the Express hosting platform's
environment/secret settings. The committed `server/.env.example` lists names only.

Express holds:

- its own runtime configuration (`NODE_ENV`, `PORT`, `CLIENT_ORIGIN`);
- shared variables it needs to talk to other services (`MONGODB_URI`, `BETTER_AUTH_URL`);
- **server-only secrets** for the payment gateway (§8) and the AI provider (§9).

### 5.2 Express-specific variables

| Name | Purpose | Used by | Public / Secret | Example placeholder format |
|---|---|---|---|---|
| `NODE_ENV` | Runtime mode of the Express process. In production it must be `production` so that error responses stay generic and no stack traces or internal details are returned (`NFR-033`; `SECURITY_GUIDELINES.md` §16). | Express (`server/src/config/env.js`) | Server-side config (non-secret) | `production` (deployed) or `development` (local) |
| `PORT` | TCP port the Express HTTP server listens on. Many hosting platforms assign it automatically. Not required on Vercel Functions, which invoke the exported app without a listening socket and set `VERCEL=1` (the config falls back to 3000 internally, unused); still required for `src/server.js` locally and on process hosts. | Express server process | Server-side config (non-secret) | `<port-number>` (for example, a host-assigned port in production) |
| `CLIENT_ORIGIN` | The single browser origin allowed by CORS. Must be exactly the deployed Next.js origin: scheme + host + port, no trailing slash, no path, no wildcard. CORS allows only this origin, with methods `GET, POST, PATCH, DELETE` and headers `Content-Type` and `Authorization`; credentials are not shared across origins. | Express CORS middleware | Server-side config (non-secret, and **not** a `NEXT_PUBLIC_` variable) | `https://<client-domain>` (production) or `http://localhost:3000` (local; adjust to the local Next.js port) |

Notes:

- **Name:** `CLIENT_ORIGIN` is the working name adopted here from the earlier "`CLIENT_ORIGIN`-style"
  wording in `SECURITY_GUIDELINES.md` §10.2/§11.2. Keep it consistent in `.env.example` and code.
- **Never** use `*`, `origin: true` or a reflected origin. Never include `localhost` in the production
  value, and never list unlisted preview URLs (`SECURITY_GUIDELINES.md` §11.2; `NFR-040`; `SEC-21`).
- The production `CLIENT_ORIGIN` must match the origin in `BETTER_AUTH_URL` and the BetterAuth
  `trustedOrigins` configuration; a mismatch causes CORS or login failures in production.
- `NODE_ENV=production` is also the reminder to verify production behaviour of the client bundle,
  cookie flags and error handling during deployment (`DEVELOPMENT_ROADMAP.md` PH-12).

### 5.3 Other variables the Express API reads

These are fully documented in the sections shown; the table gives the Express-side view.

| Name | Purpose (summary) | Used by | Public / Secret | Example placeholder format | Full detail |
|---|---|---|---|---|---|
| `MONGODB_URI` | MongoDB connection string (same database BetterAuth uses) for application data | Express (Mongoose connection in `server/src/config/db.js`) | **Secret** | `mongodb+srv://<db-user>:<db-password>@<cluster-host>/<database-name>` | §6 |
| `BETTER_AUTH_URL` | Base URL used to locate BetterAuth's public keys at `${BETTER_AUTH_URL}/api/auth/jwks`; Express verifies every Bearer JWT against them (`verifyToken`) | Express auth middleware | Server-side config (non-secret) | `https://<client-domain>` (production) or `http://localhost:3000` (local) | §7.2 |
| Payment gateway credentials (names **Pending #1**) | Create the gateway-hosted payment session and verify callbacks/notifications | Express payment adapter only | **Secret** (credentials); mode flag is non-secret config | `<gateway-secret-key>`, `<gateway-store-id>`, `<webhook-signing-secret>` | §8 |
| `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, `AI_TIMEOUT_MS`, `AI_MAX_OUTPUT_TOKENS`, `AI_RATE_LIMIT_*` | Provider selection, credential, model, timeout, output cap and per-user rate limit for the CaterPro Assistant | Express AI adapter and limiter only | `AI_API_KEY` is **Secret**; the rest are server-side config | `<ai-provider-api-key>`, `<provider-model-id>`, see §9 | §9 |

### 5.4 Variables the Express API must **not** receive

Least privilege applies between the two applications:

| Variable | Why Express does not need it |
|---|---|
| `BETTER_AUTH_SECRET` | Express never creates or signs sessions or tokens. It verifies BetterAuth-issued JWTs using the public keys from the JWKS endpoint and re-reads `role`/`isActive` from MongoDB on each request (`AUTHENTICATION.md` §11; `SYSTEM_ARCHITECTURE.md` AD-04). Keeping the signing secret out of Express limits the impact if the Express environment is exposed. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in happens between the browser, Google and the Next.js BetterAuth handler. Express never talks to Google. |
| `NEXT_PUBLIC_API_URL` | A browser build-time value for the Next.js app; the Express server does not call itself through the browser URL. |
| Any `NEXT_PUBLIC_*` variable | Express does not serve the browser bundle. |

Conversely, the **Next.js application and browser must never receive** the payment gateway credentials
or `AI_API_KEY` (§8, §9, §10.2).

### 5.5 Target `server/.env.example` (names only — planned)

This file does not exist yet; it is the planned outline when PH-02 creates the server scaffold.
Values are blank; no real secrets appear.

```dotenv
# ---------------------------------------------------------------------------
# CaterPro — Express API environment (EXAMPLE — names only, no values)
# Copy to server/.env for local development and fill in your own values.
# Never commit server/.env or any .env file containing real values.
# ---------------------------------------------------------------------------

# Runtime
NODE_ENV=
PORT=

# CORS: the single allowed browser origin (exact scheme + host + port; no wildcard)
CLIENT_ORIGIN=

# MongoDB (secret) — same database as the Next.js BetterAuth adapter
MONGODB_URI=

# BetterAuth JWKS source (non-secret). Express does NOT need BETTER_AUTH_SECRET.
BETTER_AUTH_URL=

# AI assistant — AI_API_KEY is a secret. Names for AI_RATE_LIMIT_* are provisional
# until A3 / AI-1 are recorded (EV-2); values for timeout/cap are Pending AI-2.
AI_PROVIDER=
AI_API_KEY=
AI_MODEL=
AI_TIMEOUT_MS=
AI_MAX_OUTPUT_TOKENS=
AI_RATE_LIMIT_MAX_REQUESTS=
AI_RATE_LIMIT_WINDOW_MS=

# Payment gateway (Pending #1 — provider not chosen).
# Final credential names are deliberately omitted until #1 is recorded and approved;
# they are then added here as names only (never values).
```

> The final `.env.example` is created and confirmed variable-by-variable in PH-01/PH-02, then
> extended with payment variables in PH-09 and finalised AI names in PH-10
> (`DEVELOPMENT_ROADMAP.md`).

---

## 6. MongoDB Configuration

### 6.1 The database variable

MongoDB is used by **both** applications on the server side: the Express API stores business data
(`categories`, `packages`, `bookings`, `transactions`, `reviews`) and the Next.js BetterAuth handler
stores identity data (users, sessions, accounts) through its MongoDB adapter. Both use the **same
database** and the **same connection-string variable** (`SYSTEM_ARCHITECTURE.md` §6;
`DATABASE_SCHEMA.md`).

| Name | Purpose | Used by | Public / Secret | Example placeholder format |
|---|---|---|---|---|
| `MONGODB_URI` | MongoDB connection string including the database name. Express uses it for business data and the Next.js server uses it for BetterAuth's MongoDB adapter. Both must point to the same database in a given environment. | Express (Mongoose connection, `server/src/config/db.js`) **and** Next.js server runtime (BetterAuth MongoDB adapter in `client/lib/auth.ts`) | **Secret** — contains database credentials and must remain server-side | Production-style: `mongodb+srv://<db-user>:<db-password>@<cluster-host>/<database-name>?retryWrites=true&w=majority` — Local placeholder: `mongodb://127.0.0.1:27017/<local-database-name>` |

Both deployables therefore need `MONGODB_URI` in their own environment settings (the Next.js app
for BetterAuth, the Express API for business data). The value is the same for a given environment.
In local development the two `.env` files point to the same local database.

### 6.2 Rules for the connection string

- **Treat `MONGODB_URI` as a secret even when it looks harmless.** It commonly embeds the database
  username and password. Never log it, never print it in startup errors, never return it in an API
  response, never commit it, and never put it in a `NEXT_PUBLIC_` variable (`NFR-037`; `SEC-20`;
  `SEC-30`).
- **Startup failure messages name the variable only** — for example "MONGODB_URI is missing" — never
  the value (`SECURITY_GUIDELINES.md` §10.1; `ERR-16`).
- **Never reachable from the browser.** The browser only calls the Express API. No MongoDB driver,
  connection string or database code is ever bundled into the client (`RST-013`).
- **BetterAuth owns its collections** (users, sessions, accounts, verification); BetterAuth's adapter
  creates them. Do not hand-create or duplicate them (`DATABASE_SCHEMA.md`;
  `SYSTEM_ARCHITECTURE.md` §6).
- **Dedicated least-privilege database user.** Use a user scoped to the application database — never
  an admin/root database user. Provider-level hardening (network allowlist, TLS options, encryption
  at rest, backups, separate databases per environment) is **Pending SG-8**
  (`SECURITY_GUIDELINES.md` §20.2).
- **Separate databases for environments.** Local development, test and production each use a
  different database; production data is never copied into development or tests
  (`TESTING_STRATEGY.md` §20.1; `SECURITY_GUIDELINES.md` §10.1).
- **No other MongoDB variables are planned.** Database name, user and password are carried inside
  the one connection string. No separate `DB_NAME`, `DB_USER` or `DB_PASSWORD` variables are
  defined; if SG-8 later splits them, this document and `.env.example` must be updated first.
- **Test database:** automated tests use a dedicated test database in the test environment under
  the same variable name. The test tooling and seed strategy are **Pending T1 / T2**
  (`TESTING_STRATEGY.md` §21–§22).
- **Rotate the database password** at the provider and update both application environments if the
  string is exposed; rotation ownership is **Pending SG-10**.

---

## 7. BetterAuth Configuration

### 7.1 Where BetterAuth runs and what it needs

BetterAuth is hosted inside the **Next.js application** (`client/lib/auth.ts`, route handler
`/api/auth/*`) with its MongoDB adapter, Google social provider and JWT plugin
(`SYSTEM_ARCHITECTURE.md` AD-04; `AUTHENTICATION.md` §3). The Express API only **verifies**
BetterAuth-issued JWTs using BetterAuth's public JSON Web Key Set (JWKS) at
`${BETTER_AUTH_URL}/api/auth/jwks`. Therefore:

- The BetterAuth **secret**, Google **client secret** and the BetterAuth database connection live in
  the **Next.js server environment only** — never in the browser, never in Express.
- Express needs only `BETTER_AUTH_URL` (non-secret) to fetch the public keys, plus the shared
  `MONGODB_URI` for its own data and role/active-status lookups.

### 7.2 BetterAuth environment variables

| Name | Purpose | Used by | Public / Secret | Example placeholder format |
|---|---|---|---|---|
| `BETTER_AUTH_SECRET` | Secret used by BetterAuth to sign/encrypt authentication data (sessions/tokens/cookies as implemented by BetterAuth). Must be a long random value generated for the deployment, unique per environment. | Next.js server runtime only (BetterAuth configuration) — **never** the browser, **never** Express | **Secret** | `<long-random-secret>` — generate your own random value at setup, for example with a command such as `openssl rand -base64 32`; the output is a real secret and must never be pasted into documentation or commits |
| `BETTER_AUTH_URL` | Canonical public origin of the Next.js application where BetterAuth is mounted. Used by BetterAuth as its base URL and by Express to build the JWKS URL `${BETTER_AUTH_URL}/api/auth/jwks`. | Next.js server runtime (BetterAuth) **and** Express auth middleware (`verifyToken`) | Server-side config (non-secret) | `https://<client-domain>` (production) or `http://localhost:3000` (local) |
| `GOOGLE_CLIENT_ID` *(working name)* | Google OAuth 2.0 client identifier used by BetterAuth's Google provider for Google sign-up (`FR-017`) and login (`FR-020`). | Next.js server runtime only (BetterAuth Google provider) | Server-side config (non-secret identifier) — still **not** `NEXT_PUBLIC_` | `<google-oauth-client-id>` (the real value is issued by Google Cloud Console for your OAuth client) |
| `GOOGLE_CLIENT_SECRET` *(working name)* | Google OAuth client secret used by BetterAuth to complete the social sign-in flow. | Next.js server runtime only (BetterAuth Google provider) — **never** the browser, **never** Express | **Secret** | `<google-oauth-client-secret>` |

Notes:

- **`BETTER_AUTH_SECRET` must never be prefixed `NEXT_PUBLIC_`**, must never be logged, and must be
  different between local development and production. Changing it invalidates existing sessions and
  issued tokens, so treat a change as a rotation event (`SECURITY_GUIDELINES.md` §10.1; **SG-10**).
- **`BETTER_AUTH_URL` format:** the origin only — scheme, host and port where applicable, with no
  trailing path (the path `/api/auth/jwks` is appended by the caller). In production it is the HTTPS
  client origin and must match `CLIENT_ORIGIN` exactly. In local development use the local Next.js
  origin, e.g. `http://localhost:3000` (placeholder — adjust to the port you run). Both the Next.js
  deployment and the Express deployment need this variable set to the **same** value.
- **Google OAuth redirect URI is not an environment variable.** It is configured in the Google Cloud
  Console and must point at the BetterAuth callback on the deployed client origin exactly. No
  wildcard redirect URIs; local development uses a localhost URI only for local testing
  (`SECURITY_GUIDELINES.md` §11.3; `AUTHENTICATION.md` §4.2).
- **Working names:** `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` are the working variable names
  adopted here. The exact option names in BetterAuth's Google provider configuration are confirmed
  against the pinned BetterAuth version when the client is scaffolded (`AUTHENTICATION.md` §14;
  **SG-3**). They are read in BetterAuth's **server** configuration and are never exposed to the
  browser through `NEXT_PUBLIC_`.
- **`BETTER_AUTH_URL` is not a secret, but is still not a `NEXT_PUBLIC_` variable.** The browser
  talks to BetterAuth on its own origin through `client/lib/auth-client.ts`; it does not need the
  server configuration variable.

### 7.3 BetterAuth settings that are **not** environment variables in this plan

Several BetterAuth settings are code configuration values, not environment variables. They are listed
here so nobody invents variable names for them. If any is later moved into an environment variable,
its name must be recorded in this document and in the relevant `.env.example` first.

| Setting | Where it is configured | Status / reference |
|---|---|---|
| `trustedOrigins` | BetterAuth configuration code in `client/lib/auth.ts` (contains the deployed client origin; local development origin only for local work) | Not an environment variable; must stay consistent with `BETTER_AUTH_URL` and `CLIENT_ORIGIN` (`SECURITY_GUIDELINES.md` §11.3) |
| JWT plugin options (issuer, audience, expiry, algorithm, JWKS behaviour) | BetterAuth configuration code | Values and exact option names **Pending** (`AUTHENTICATION.md` §14; **SG-3**) |
| Session lifetime, cookie `HttpOnly` / `Secure` / `SameSite` settings, session refresh behaviour | BetterAuth configuration code | **Pending SG-3** |
| Password minimum length / policy, email verification setting | BetterAuth configuration code | **Pending** (`AUTHENTICATION.md` §14; **SG-3**). Email verification is assumed disabled; no email-provider variables exist (§11) |
| Built-in BetterAuth rate-limit thresholds for `/api/auth/*` | BetterAuth configuration for the pinned version | **Pending SG-3**; no variable names defined |
| JWKS endpoint URL | Derived at runtime from `BETTER_AUTH_URL` (`${BETTER_AUTH_URL}/api/auth/jwks`) | No separate environment variable |
| First Admin account creation | Bootstrap/seed procedure to be decided | **Pending SG-6**. There is **no** `ADMIN_PASSWORD` (or similar default-credential) environment variable; default or committed admin passwords are forbidden. The Admin email/password for the deployed submission are recorded only in the assignment submission fields (`SUB-001`), not in environment files or the README |

### 7.4 Rules for BetterAuth secrets

- Only the Next.js **server** configuration (`client/lib/auth.ts`) and server-only modules read
  `BETTER_AUTH_SECRET` and `GOOGLE_CLIENT_SECRET`. The browser uses `client/lib/auth-client.ts`;
  Client Components never import the server auth configuration.
- Never paste `BETTER_AUTH_SECRET` or `GOOGLE_CLIENT_SECRET` into `NEXT_PUBLIC_*` variables,
  `README.md`, screenshots, logs, error messages or support chats.
- Never configure `BETTER_AUTH_SECRET` or Google credentials on the Express API (§5.4).
- Use distinct values for local development and production; production values belong only in the
  hosting platform's secret settings.
- If either secret is exposed, rotate it at the provider/configuration, update the hosting setting,
  redeploy, and treat previously issued sessions/tokens as untrusted
  (`SECURITY_GUIDELINES.md` §10.1, §17.6; **SG-10**).

---

## 8. Payment Provider Configuration

### 8.1 Status and boundary

The payment provider has **not been chosen** — SSLCommerz or Stripe is **Pending #1**
(`AGENTS.md` §13; `PAYMENT_WORKFLOW.md` §17). Consequently:

- **No payment variable name is final**, and no payment credentials exist in any file.
- Payment code runs **only in the Express API** behind the provider adapter
  (`server/src/services/payments/gateway.js` and the chosen provider implementation; AD-11).
- The customer is redirected to the gateway's **hosted payment page**; CaterPro never collects card
  data. The browser therefore needs **no gateway publishable key and no payment environment
  variable** — only the `gatewayUrl` returned by the Express API.
- All gateway credentials are **server-side secrets in Express only**: never in the Next.js
  environment, never in the browser bundle, never in responses, URLs or logs
  (`PAYMENT_WORKFLOW.md` §6.1, §15; `SECURITY_GUIDELINES.md` §13).

### 8.2 Capability placeholders (illustrative — **not** final variable names)

The table maps the capabilities the adapter needs to the kind of variables each provider would use.
The candidate names are **illustrative only** and must **not** be added to `.env.example` or code
until **Pending #1** is recorded and `PAYMENT_WORKFLOW.md` §6.3/§17 and this document are updated in
the same change set.

| Capability (purpose) | Illustrative candidate name — SSLCommerz-style | Illustrative candidate name — Stripe-style | Used by | Public / Secret | Example placeholder format |
|---|---|---|---|---|---|
| Gateway account identifier | `SSLCOMMERZ_STORE_ID` | Not planned as a separate variable (the account is identified by the secret key) | Express payment adapter only | **Secret** (server-side credential; not browser-exposed) | `<gateway-store-id>` |
| Gateway API password / secret key | `SSLCOMMERZ_STORE_PASSWORD` | `STRIPE_SECRET_KEY` | Express payment adapter only | **Secret** | `<gateway-secret-key>` |
| Notification / webhook verification | No separate signing-secret name documented for SSLCommerz (IPN validation uses the store credentials plus a server-to-server verification call — confirm with #1) | `STRIPE_WEBHOOK_SECRET` | Express payment adapter only | **Secret** | `<webhook-signing-secret>` |
| Sandbox vs live mode | `SSLCOMMERZ_IS_SANDBOX` (boolean) | Key mode / separate test and live credentials per environment | Express payment adapter only | Server-side config (non-secret) | `<true-or-false>` (SSLCommerz-style) or `<sandbox-credential>` vs `<production-credential>` in separate environments |
| Callback / return URL configuration and sandbox/production gateway URLs | TBD with #1 (**EV-4**) — `SYSTEM_ARCHITECTURE.md` §9 anticipates credentials and sandbox/production URLs as environment variables; names and form pending #1 | TBD with #1 (**EV-4**) | Express adapter and gateway dashboard/settings | Config (not a credential) | `<url-from-deployment-configuration>` — callback path for server notifications is `/api/v1/payments/callback`; exact configuration and variable names are pending #1 |

All rows are capability placeholders. Do not treat the candidate names as decided, and do not invent
or use a real gateway key while the provider is undecided.

### 8.3 Rules for payment configuration

- **Provider choice first.** When **#1** is resolved, record in `PAYMENT_WORKFLOW.md` §6.3/§17 and
  here: credential variable names, sandbox/live flag, callback/return URL configuration (**EV-4**),
  verification timeout, success acknowledgement and any webhook-signing settings. `SYSTEM_ARCHITECTURE.md`
  §9 states that credentials and sandbox/production URLs are environment variables; the exact names
  and which URLs are set in the Express environment versus the gateway dashboard are confirmed with
  #1. Only then add the final names (blank values) to `server/.env.example`.
- **Express only.** Payment credentials are configured in the Express hosting environment. They
  never appear in `client/.env.local`, the client bundle, `NEXT_PUBLIC_*`, the Next.js hosting
  environment, `README.md` or logs.
- **Separate sandbox and production credentials.** Local development and tests use sandbox
  credentials only, never live card data or live keys. Production uses the live/sandbox configuration
  required by the deployed environment so payment works live (`NFR-044`; `ACC-15`). Sandbox
  credentials are still secrets and must not be committed.
- **No secret in the callback.** `POST /api/v1/payments/callback` is a public, gateway-originated
  route; it carries no client secret and is protected by signature validation where offered plus
  server-to-server verification (conditions V1–V9, `PAYMENT_WORKFLOW.md` §7–§8). Secrets and raw
  callback/verification payloads must never be logged (`PAYMENT_WORKFLOW.md` §15;
  `SECURITY_GUIDELINES.md` §17).
- **No money or currency variables.** Payment amounts come from the stored booking
  (`booking.totalAmount`), never from configuration or the client; the currency is BDT (only
  currency — **Pending Q10**). No `PRICE_*`, `AMOUNT_*`, `CURRENCY` or similar variables are
  planned (`RST-005`, `RST-008`).
- **No manual status switches.** No environment variable may mark payments `paid` or bypass
  verification (`RST-004`; `FR-198`).
- **No client-side gateway key is planned** because CaterPro uses the hosted page and never handles
  card fields. Do not add a gateway publishable key to `NEXT_PUBLIC_*`.
- **Refunds are not designed** (**Pending #8**). No refund credentials or variables are planned; if a
  refund workflow is ever approved, its provider permissions and variable names must be documented
  here first.
- **Credential rotation is independent** of the database, auth and AI keys; ownership and emergency
  procedure are **Pending SG-10**.
- **Raw gateway payloads, signatures, store passwords and secret keys are never logged, returned to
  the client or stored in plain form in responses.** Only sanitised transaction fields are stored and
  displayed (`PAYMENT_WORKFLOW.md` §12, §15).

---

## 9. AI Provider Configuration (If Applicable — Required for CaterPro)

### 9.1 Why this section applies

The assignment includes an **AI Catering Assistant** as a mandatory feature (`FR-200`–`FR-213`;
`AGENTS.md` §14), so AI provider configuration **is required** for the complete mandatory system —
"if applicable" does not make it optional. The provider is not yet chosen (**Pending #2**: Gemini API
or another suitable provider; `FR-209`), so exact values and some provider-specific parameter names
remain open.

All AI configuration belongs to the **Express API only**:

- Express calls the provider; the browser never talks to the provider directly. The chat UI calls
  `POST /api/v1/ai/chat` with the user's JWT (`AI_INTEGRATION.md` §8, §10).
- `AI_API_KEY` is a **secret** held only in the Express environment and used only by the AI adapter.
  It must never appear in the Next.js environment, `NEXT_PUBLIC_*`, the browser bundle, network
  responses, errors or logs (`FR-210`; `RST-013`; `SECURITY_GUIDELINES.md` §14).
- No client environment variable exists for AI. Never create `NEXT_PUBLIC_AI_API_KEY`,
  `NEXT_PUBLIC_AI_MODEL` or similar.

### 9.2 AI provider variables

| Name | Purpose | Used by | Public / Secret | Example placeholder format |
|---|---|---|---|---|
| `AI_PROVIDER` | Selects which provider adapter implementation is enabled (e.g. the Gemini adapter once #2 is decided) | Express AI configuration / provider adapter (`server/src/services/ai/provider.js`) | Server-side config (non-secret) | `<provider-name>` |
| `AI_API_KEY` | Credential used by the Express AI adapter to call the chosen provider on the server side | Express AI adapter only — **never** the browser, **never** the Next.js client environment | **Secret** | `<ai-provider-api-key>` — never a real key |
| `AI_MODEL` | Model identifier passed to the chosen provider | Express AI adapter | Server-side config (non-secret) | `<provider-model-id>` |
| `AI_TIMEOUT_MS` | Hard server-side timeout for a provider call, in milliseconds. A timeout produces the documented safe response (`504 "AI service took too long to respond"`) | Express AI adapter | Server-side config (non-secret) | `<timeout-in-milliseconds>` (value **Pending AI-2**) |
| `AI_MAX_OUTPUT_TOKENS` | Cap on the length of the model reply sent as a provider parameter | Express AI adapter | Server-side config (non-secret) | `<max-output-tokens>` (provider-specific parameter; **Pending #2 / AI-2**) |
| `AI_RATE_LIMIT_MAX_REQUESTS` *(provisional split of `AI_RATE_LIMIT_*`)* | Maximum assistant requests allowed per verified user within the window; exceeding it returns `429 "Too many requests. Please try again shortly."` | Express per-user limiter (`server/src/middleware/rateLimitAi.js`, planned) for `POST /api/v1/ai/chat` | Server-side config (non-secret) | `<positive-integer>` (value **Pending AI-1**; name **EV-2**) |
| `AI_RATE_LIMIT_WINDOW_MS` *(provisional split of `AI_RATE_LIMIT_*`)* | Length of the rate-limit window in milliseconds | Express per-user limiter (`rateLimitAi.js`, planned) | Server-side config (non-secret) | `<window-in-milliseconds>` (value **Pending AI-1**; name **EV-2**) |

### 9.3 Rules for AI configuration

- **Key protection:** `AI_API_KEY` lives only in the Express environment; it is read only inside the
  provider adapter, is never returned to the client, never logged, never placed in an error message,
  and never prefixed `NEXT_PUBLIC_` (`FR-210`; `RST-013`; `SECURITY_GUIDELINES.md` §14).
- **Missing or invalid configuration** fails at startup or returns the documented safe
  `502 "AI service is temporarily unavailable"` — never a message that reveals configuration details
  (`AI_INTEGRATION.md` §9.2, §11.1).
- **Rate limiter keyed by verified user id.** The limiter runs after `verifyToken` /
  `requireRole('customer')` and keys on `req.user.id`, never on a request-body field or raw IP
  (`AI_INTEGRATION.md` §12; `SECURITY_GUIDELINES.md` §12). Whether guests may use the assistant is
  **Pending A5** (current assumption: signed-in customers only); if guest access were approved, the
  limiter design (and any new variable) would need to be recorded here first.
- **Limiter mechanism and values are pending.** The mechanism (**A3**) and threshold/window
  (**AI-1**) are undecided, which is why the two variable names above are a **provisional split** of
  the wildcard `AI_RATE_LIMIT_*` used in earlier documents (**EV-2**). Do not hard-code threshold or
  window numbers in code once decided — configure them through these variables.
- **Provider-specific names and values are pending #2.** Provider name, model, timeout value, output
  cap and any provider-specific parameters are recorded when **#2**, **AI-2** and **AI-3** are
  resolved, then added to this document and `server/.env.example` (names only).
- **No prompt, grounding or package data in environment variables.** The system instruction is a
  server-side constant and package grounding is loaded from MongoDB per request
  (`AI_INTEGRATION.md` §9.3). Client-supplied model/system-prompt/package data is rejected by the
  strict request schema, not configured through env.
- **No conversation-logging or telemetry variables now.** Whether conversations or incidents are
  logged is **Pending AI-8**; provider data-retention terms are **Pending AI-4**. Adding a logging or
  tracing service would require recorded decisions and new variable names here first.
- **Key rotation and restrictions** (provider-side key restrictions, quotas) are **Pending SG-10** /
  provider terms **AI-4**; rotate `AI_API_KEY` independently of database, auth and gateway secrets.
- **Client and Next.js side:** the Next.js application holds **no** AI variables. The chat component
  calls the Express endpoint through `client/lib/api.ts` using the user's in-memory JWT; the API key
  never reaches the browser.

---

## 10. Deployment Configuration

### 10.1 Environments

| Environment | Where variables live | Value characteristics (placeholders only) |
|---|---|---|
| **Local development** | `client/.env.local` and `server/.env` (both gitignored) | Local origins (`http://localhost:3000`, `http://localhost:<api-port>/api/v1`), local or development MongoDB, local BetterAuth secret and development Google OAuth client, sandbox payment mode once #1 is decided, limited/dev AI key if available. **Never** production secrets. |
| **Automated test** (when T1/T2 are resolved) | Test runner environment / CI secret store; no values committed | Dedicated test MongoDB database; provider adapters faked where documented; no production data (`TESTING_STRATEGY.md` §20.1). |
| **Staging / preview** (only if used) | Staging hosting environment settings | Separate origins, separate database and secrets; sandbox gateway. Must not reuse production credentials. |
| **Production (live URL)** | Hosting-platform environment/secret settings only | HTTPS origins, production MongoDB with least-privilege user, production BetterAuth secret, production Google OAuth configuration, gateway configuration that satisfies `NFR-044`, production AI key/quota. No `localhost`, no wildcards, no development values. |

### 10.2 Which deployable needs which variable

| Variable | Next.js client deployment | Express API deployment | Reaches the browser? | Notes |
|---|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes — set at build time | No | **Yes — public** | Inlined into the browser bundle; change requires a client rebuild |
| `BETTER_AUTH_SECRET` | Yes — server runtime only | **No** | No | Never prefix `NEXT_PUBLIC_`; never give to Express |
| `BETTER_AUTH_URL` | Yes — server runtime | Yes | No | Same value in both deployments; Express builds `${BETTER_AUTH_URL}/api/auth/jwks` |
| `GOOGLE_CLIENT_ID` | Yes — server runtime only | No | No | Working name; BetterAuth Google provider |
| `GOOGLE_CLIENT_SECRET` | Yes — server runtime only | **No** | No | Never prefix `NEXT_PUBLIC_`; never give to Express |
| `MONGODB_URI` | Yes — server runtime only (BetterAuth adapter) | Yes (Mongoose) | No | Same database in both deployments; secret |
| `CLIENT_ORIGIN` | No | Yes (CORS) | No | Must be the exact Next.js browser origin; matches `BETTER_AUTH_URL` |
| `NODE_ENV` | Not required by CaterPro's Next.js code (Next.js uses its own build/start modes) | Yes — `production` | No | Prevents verbose error output from Express in production (`NFR-033`) |
| `PORT` | No (the hosting platform manages the Next.js server) | Yes, if the host requires it (not required on Vercel Functions with `VERCEL=1`) | No | Often assigned automatically by the platform |
| Payment gateway credentials (names **Pending #1**) | No | Yes — payment adapter only | No | Secret credentials; never in the Next.js app or browser |
| `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, `AI_TIMEOUT_MS`, `AI_MAX_OUTPUT_TOKENS`, `AI_RATE_LIMIT_*` | No | Yes — AI adapter/limiter only | No | `AI_API_KEY` secret; the rest config; values/names partly pending (§9) |

### 10.3 Local vs production placeholders and change behaviour

| Variable | Local placeholder format | Production placeholder format | Changing the value requires |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:<api-port>/api/v1` | `https://<api-host>/api/v1` | Rebuild and redeploy the Next.js client (value is inlined at build time) |
| `BETTER_AUTH_SECRET` | `<local-random-secret>` | `<production-random-secret>` (different value) | Restart/redeploy the Next.js app; existing sessions/tokens are invalidated |
| `BETTER_AUTH_URL` | `http://localhost:3000` | `https://<client-domain>` | Update both deployments and restart/redeploy them |
| `GOOGLE_CLIENT_ID` | `<local-google-client-id>` | `<production-google-client-id>` | Update the Next.js environment and restart/redeploy; keep the Google redirect URI in sync |
| `GOOGLE_CLIENT_SECRET` | `<local-google-client-secret>` | `<production-google-client-secret>` (different value) | Update the Next.js environment and restart/redeploy |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/<local-database-name>` | `mongodb+srv://<db-user>:<db-password>@<cluster-host>/<database-name>?retryWrites=true&w=majority` | Update **both** Next.js and Express environments and restart/redeploy both |
| `CLIENT_ORIGIN` | `http://localhost:3000` | `https://<client-domain>` | Restart/redeploy Express |
| `NODE_ENV` | `development` | `production` | Restart/redeploy Express |
| `PORT` | `<local-port>` | `<host-assigned-port>` | Restart/redeploy Express (usually managed by the host) |
| Payment gateway credentials | Sandbox placeholders `<sandbox-credential>` (once #1 is decided) | Production placeholders `<production-credential>` per #1 / `NFR-044` | Restart/redeploy Express |
| AI variables | `<development-ai-key>` and development values | `<production-ai-key>` and production values | Restart/redeploy Express (and ensure the key exists only in Express) |

All values in this table are format placeholders. No real hostnames, credentials, secrets or keys
are given.

### 10.4 How production configuration is applied

- Production values are set in the **hosting platform's environment/secret settings** for the Next.js
  deployment and the Express deployment respectively — never in committed files.
- `NEXT_PUBLIC_*` values are embedded when the Next.js app is built, so setting or changing
  `NEXT_PUBLIC_API_URL` in production requires a **new client build and deploy**.
- Server-side values (`BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_SECRET`, `MONGODB_URI`, gateway
  credentials, `AI_API_KEY`, etc.) are read at process start; change them in the hosting settings and
  restart/redeploy the affected service.
- Reverse-proxy and transport details (HTTPS termination, HSTS, proxy trust settings) are **Pending
  SG-5**; whether any of them are environment variables or hosting configuration is **EV-3**. Do not
  invent `TRUST_PROXY`-style variables before that decision.
- The submission requires the Admin e-mail and password for the deployed application (`SUB-001`);
  those credentials are reported only in the assignment submission form / README placeholders, are
  provisioned through the **Pending SG-6** bootstrap procedure, and are **never** environment
  variables or committed values.

### 10.5 Production configuration checklist (to be run in PH-12 — nothing checked yet)

- [ ] Every required variable listed in §3 is set in the correct hosting environment (§10.2) with
      values distinct from local development; no production secret exists in the repository or a
      local `.env` file.
- [ ] `client/.env.example` and `server/.env.example` exist in the repository and list **names and
      blank/placeholder values only**; `.env` files are gitignored and untracked (`SEC-20`, `ACC-16`).
- [ ] The deployed Next.js bundle and source maps contain no secret values — searching the build
      output and network traffic for `BETTER_AUTH_SECRET`, `MONGODB_URI`, `GOOGLE_CLIENT_SECRET`,
      gateway credentials and `AI_API_KEY` finds nothing (`SEC-13`, `SEC-20`, `SEC-33`).
- [ ] Only `NEXT_PUBLIC_API_URL` (an HTTPS URL, including the `/api/v1` base path per **EV-1**) is
      public; no other `NEXT_PUBLIC_*` variable exists.
- [ ] `BETTER_AUTH_URL` and `CLIENT_ORIGIN` equal the exact deployed HTTPS client origin; Google
      OAuth redirect URIs match the deployed origin; no `localhost`, wildcard origin or wildcard
      redirect exists in production (`NFR-040`, `SEC-21`, `SEC-33`).
- [ ] Express runs with `NODE_ENV=production`; a forced server error returns the generic `500`
      message with no stack trace, environment value or connection string (`NFR-033`, `SEC-31`).
- [ ] `${BETTER_AUTH_URL}/api/auth/jwks` is reachable by Express in production; login, Google
      sign-in, logout and private-route refresh work (`NFR-038`, `NFR-043`, `SEC-22`, `ACC-15`).
- [ ] Payment works in the deployed environment with the provider configuration required by #1 and
      `NFR-044`; payment credentials exist only in the Express environment.
- [ ] The AI assistant works in production with `AI_API_KEY` only in Express; the key is absent from
      browser requests, responses and logs (`FR-210`, `RST-013`, `SEC-13`).
- [ ] Missing or invalid required variables stop the affected service at startup with an error
      naming only the variable; environment objects are never logged (`ERR-16`, `SEC-30`).
- [ ] No default or committed Admin credentials exist as environment variables; the first Admin was
      created via the SG-6 procedure and the submitted credentials log in to the live site
      (`SUB-001`, `SG-6`).
- [ ] `README.md` contains setup steps and variable **names/placeholders only** — no values
      (`NFR-048`, `SUB-005`).
- [ ] If any secret was exposed during development or deployment, it was rotated at the provider
      and updated in the hosting settings (`SG-10`).

These checkboxes are future verification gates. None has been run, and no deployment currently
exists.

---

## 11. Variables Deliberately Not Used

These names or patterns must **not** be added to either application's environment. If a real need
arises, it is a documented decision first (this document, the owning design document and the
relevant `.env.example` change together).

| Variable or pattern | Why it is not used |
|---|---|
| `NEXT_PUBLIC_*` other than `NEXT_PUBLIC_API_URL` | Only one public variable is planned. Any additional `NEXT_PUBLIC_*` variable is browser-visible by design and needs an explicit documented decision. |
| `NEXT_PUBLIC_AI_API_KEY`, `NEXT_PUBLIC_BETTER_AUTH_SECRET`, `NEXT_PUBLIC_GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_MONGODB_URI`, `NEXT_PUBLIC_*` gateway credentials | Secrets must remain server-side. A `NEXT_PUBLIC_` prefix would publish them to every visitor (`RST-013`, `NFR-036`, `NFR-037`, `FR-210`). |
| `BETTER_AUTH_SECRET` or Google OAuth secrets in the Express environment | Express verifies BetterAuth JWTs through JWKS and never signs tokens; least privilege keeps auth signing secrets out of Express (§5.4). |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / default admin credentials | No default or committed admin password is acceptable. First-Admin creation is **Pending SG-6**; submitted Admin credentials are placed only in the assignment submission fields (`SUB-001`). |
| Price, amount, total or currency variables (`PRICE_*`, `AMOUNT_*`, `CURRENCY`, etc.) | Amounts are calculated and stored server-side from the package and guest count; payment uses the stored `booking.totalAmount`; BDT-only currency is **Pending Q10** (`RST-005`, `RST-008`). |
| Payment gateway publishable key or any gateway variable in the client / `NEXT_PUBLIC_*` | CaterPro redirects to the gateway-hosted payment page and never collects card data; the browser needs no gateway credential (§8). |
| Any AI variable (`AI_*`) in the Next.js environment or browser | The AI provider is called only from the Express backend; the key and model configuration never reach the browser (`FR-210`, `RST-013`; §9). |
| E-mail provider credentials (SMTP/API keys) | E-mail notifications are an optional feature (`OPT-002`) that has not been selected; the footer newsletter is UI-only (`RST-011`). Adding e-mail requires a recorded decision and new variables documented here first. |
| E-mail verification / password-reset service variables | E-mail verification is assumed disabled and password reset is not designed (`AUTHENTICATION.md` §14; `SECURITY_GUIDELINES.md` §20.3); no e-mail sending exists. |
| Image-storage / CDN service credentials | Image storage is **Pending #7**; image fields currently hold URL strings and no storage service has been chosen. New storage variables would need a recorded decision. |
| Logging / APM / error-tracking service keys | Logging implementation and whether an external tracking service is used are **Pending SG-4**; no such variables are defined. |
| Refund-specific gateway credentials or switches | Refund workflow is **Pending #8**; no refund endpoint or status transition exists. |
| Production or test credentials committed in `.env.example`, README, seed scripts or CI files | Secrets never belong in the repository; `.env.example` lists names only and tests use a dedicated test database, fakes or sandbox credentials (`SEC-20`). |
| A client-side MongoDB variable or browser MongoDB driver configuration | The browser never connects to MongoDB directly; only the server-side runtimes hold `MONGODB_URI` (§2.2, §6). |

---

## 12. Traceability and Verification

### 12.1 Requirement-to-section map

| Requirement / rule | Where this document addresses it |
|---|---|
| `NFR-036` — frontend configuration keys secured using environment variables | §2, §4, §10 |
| `NFR-037` — MongoDB credentials secured using environment variables | §2.2, §4.3, §6 |
| `FR-210` — AI API keys remain secure on the backend | §2.2, §9 |
| `RST-013` — no AI keys or other secrets exposed to the browser | §2, §4, §7, §9, §11 |
| `NFR-033` — unexpected server errors handled gracefully | §5.2 (`NODE_ENV`), §10.5 |
| `NFR-038`, `NFR-043` — auth/authorization in production and refresh persistence | §7, §10.5 |
| `NFR-040` — no CORS, 404 or 504 errors in production | §5.2 (`CLIENT_ORIGIN`), §7.2 (`BETTER_AUTH_URL`), §10.5 |
| `NFR-044` — payment works in the deployed environment | §8, §10.5 |
| `NFR-048`, `SUB-005` — README contents; no secret values | §2.3, §10.5 |
| `SUB-001` — Admin email/password submitted for the deployed application | §7.3, §10.5 (never environment variables) |
| `ERR-16` — missing environment variable at startup fails fast, no values printed | §5.1, §6.2, §9.3, §10.5 |
| `SEC-13`, `SEC-20` — no secrets in browser bundle or repository; `.env.example` names only | §1.2, §2, §4.4, §5.5, §10.5 |
| `SEC-21` — CORS allowlist | §5.2, §10.5 |
| `SEC-22` — token handling and secure cookie settings in production | §7.3, §10.5 |
| `SEC-30` — logging hygiene (no secrets or env objects in logs) | §2.2, §5.1, §10.5 |
| `SEC-33` — production transport/config | §10.3, §10.5 |
| `ACC-15`, `ACC-16` — production deployment checklist / submission deliverables | §10.5 |
| `AGENTS.md` §11, §15 — secrets in env vars only; `.env.example` documents keys without values | §2, §4, §5, §10 |
| `SECURITY_GUIDELINES.md` §10–§15 | §2 (rules and exposure), §5.2 (CORS), §6 (database), §7 (auth), §8 (payment), §9 (AI) |
| `AUTHENTICATION.md` §13–§14; `AI_INTEGRATION.md` §9.2, §12, §16; `PAYMENT_WORKFLOW.md` §6, §15, §17 | §7, §9, §8, §13 |

### 12.2 Per-variable review checklist (for when each variable is introduced)

- [ ] Name matches this document (or this document was updated first), and is listed in the correct
      `.env.example` with a blank value and no real secret.
- [ ] Purpose, owning application and exposure class (public / server-side config / secret) are
      documented here and consistent with the code reading it.
- [ ] No secret is prefixed `NEXT_PUBLIC_`; only `NEXT_PUBLIC_API_URL` reaches the browser.
- [ ] Server-side variables are read only in the owning application's server code and are never
      passed to Client Components, logged, returned in errors or placed in URLs.
- [ ] Startup validation reports the variable **name** only on failure.
- [ ] The variable is configured in each deployment environment with values distinct from local
      development.

---

## 13. Open Decisions and Limitations

### 13.1 New items opened by this document

| ID | Open item | Current assumption in this document | Why it is open | Needed by |
|---|---|---|---|---|
| **EV-1** | Exact format of `NEXT_PUBLIC_API_URL` — origin only or origin plus the `/api/v1` base path, and trailing-slash handling | Assumed to be the full API base URL including `/api/v1`, matching the illustrative base URL in `API_DOCUMENTATION.md` | Earlier documents say the API client uses a base URL from `NEXT_PUBLIC_API_URL` but do not state whether the `/api/v1` path is part of the variable; confirm when `client/lib/api.ts` is written | PH-03 |
| **EV-2** | Final variable names for the AI limiter threshold and window | Provisional split of `AI_RATE_LIMIT_*` into `AI_RATE_LIMIT_MAX_REQUESTS` and `AI_RATE_LIMIT_WINDOW_MS` | Limiter mechanism and values are **Pending A3 / AI-1**; earlier documents only use the wildcard `AI_RATE_LIMIT_*` | PH-10 |
| **EV-3** | Whether deployment proxy/TLS settings (e.g. proxy trust, HSTS) are environment variables or hosting configuration | Not defined as environment variables; treated as hosting/proxy configuration | Depends on hosting provider and **Pending SG-5**; an incorrectly trusted proxy would allow spoofed client IPs | PH-12 |
| **EV-4** | Payment callback/return URL, sandbox/production gateway URL and sandbox-mode configuration — exact variable names and which settings are Express environment variables versus gateway-dashboard configuration | `SYSTEM_ARCHITECTURE.md` §9 anticipates credentials and sandbox/production URLs as environment variables; only the callback route path `/api/v1/payments/callback` is fixed by the API contract | Payment provider is **Pending #1**; URL and mode configuration is provider-specific | PH-09 |

EV-1 to EV-4 are owned by this document and tracked in `AGENTS.md` §13.2. None is silently resolved;
the affected work waits for the decision or records it in the same change set.

### 13.2 Existing pending decisions that affect environment variables

| Ref | Open decision | Effect on this document |
|---|---|---|
| **#1** | Payment provider: SSLCommerz or Stripe | Credential names, sandbox flag, webhook/IPN verification variables and callback/return URL configuration are not final (§8, **EV-4**). Only capability placeholders are documented. |
| **#2** | AI provider: Gemini or another suitable provider; model; SDK; generation parameters | Exact provider/model names, provider-specific output-cap parameter and values are not final (§9). |
| **A3 / AI-1** | AI rate-limit mechanism and threshold/window | AI limiter variable names and values are provisional (§9, **EV-2**). |
| **AI-2** | Provider timeout value, output token cap, retry policy | `AI_TIMEOUT_MS` and `AI_MAX_OUTPUT_TOKENS` values are not set; only the variable names and purposes are documented. |
| **AI-3 / AI-4 / AI-8** | Provider quota status mapping; provider data-retention terms; AI conversation/incident logging | No additional variables are defined for these; logging/provider choices may add requirements later. |
| **A5** | Guest access to the assistant | Current assumption is signed-in customers only; guest access would change the limiter design and possibly variables. |
| **SG-3** + `AUTHENTICATION.md` §14 | BetterAuth version and option names; session/JWT lifetimes; issuer/audience; password minimum; cookie settings; email verification; built-in auth rate limits | These are code configuration values, not environment variables in this plan (§7.3). `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` are working names confirmed against the pinned BetterAuth version. Any setting moved into env must be documented here first. |
| **SG-4** | Logging implementation, redaction, retention, optional APM/error tracking | No logger or tracking-service environment variables are defined; any added later must be listed here. |
| **SG-5** | Deployment transport and proxy hardening (HTTPS, HSTS, proxy trust, edge protection) | Not defined as environment variables; recorded as **EV-3**. |
| **SG-6** | First Admin bootstrap and credential handling | No Admin credential environment variables exist; no default/committed admin password. Initial Admin creation is a future bootstrap procedure; submission credentials go in the submission fields (`SUB-001`). |
| **SG-7** | Data retention, deletion/export, backups | No environment variables are defined for these. |
| **SG-8** | MongoDB provider hardening; confirmation of the connection-string variable name (`MONGODB_URI` is a working name) | `MONGODB_URI` is documented as the single database variable; provider hardening (least-privilege user, network rules, TLS, backups, encryption) is pending and adds no variable names in this version. |
| **SG-10** | Secret rotation ownership, schedule and emergency procedure; provider-side key restrictions/quotas | Applies to every secret listed here (`BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_SECRET`, `MONGODB_URI`, gateway credentials, `AI_API_KEY`); ownership and procedure are not yet defined. |
| **#7** | Image storage | No image-storage service variables are defined; image fields are URLs. |
| **#8** | Refund workflow | No refund variables or endpoints are defined. |
| **#15 / `OPT-002`** | Optional features, including e-mail notifications | Not selected; no e-mail provider variables exist. |
| **T1 / T2** | Test tooling and test database/seed strategy | No test-specific environment variables are documented yet; tests will use a dedicated test database under `MONGODB_URI` and fake/sandbox providers. |
| **Q10** | Confirm BDT as the only currency | Currency is not an environment variable; it is fixed as BDT in the payment workflow pending confirmation. |

### 13.3 Honest status and limitations

- **Documentation only.** No application code, `.env` file, `.env.example`, hosting configuration or
  deployment exists. No variable in this document has been loaded by an application, validated at
  startup, tested or verified in production.
- **The assignment mandates protection, not specific names.** `NFR-036` and `NFR-037` require
  environment-variable protection for frontend configuration keys and MongoDB credentials; the
  variable names, placeholder formats and §10 matrices in this document are project conventions
  adopted from the planning documents.
- **Some names and values are open.** Payment-provider variable names (**#1**, **EV-4**), AI
  provider/model/timeout/cap values (**#2**, **AI-2**), AI rate-limit variable split and values
  (**A3**, **AI-1**, **EV-2**) and the exact `NEXT_PUBLIC_API_URL` format (**EV-1**) are not yet
  final. `CLIENT_ORIGIN`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `MONGODB_URI` are working
  names to be confirmed in the `.env.example` files created during PH-01/PH-02/PH-03.
- **Placeholders are not values.** No real credentials or invented API keys appear in this file.
  Never copy a placeholder into a deployment, and never paste a real value into this document or a
  commit.
- **Not a security guarantee or certification.** This document supports
  `docs/SECURITY_GUIDELINES.md`; it is not an audit, certification or guarantee of security. See
  `SECURITY_GUIDELINES.md` §20.3 for the documented limitations.
- **Hosting and provider documentation remain authoritative** for how environment variables are set
  on the chosen hosting platforms, for BetterAuth option names in the pinned version, and for the
  chosen gateway and AI provider's credential names; confirm and update this document at
  implementation.
- **No tests executed.** Security and deployment scenarios referenced here (`SEC-*`, `ERR-16`,
  `ACC-15`, `ACC-16`) are planned in `docs/TESTING_STRATEGY.md` and have not been run.

### 13.4 Maintenance rules

1. **One change set.** When a decision affecting a variable is resolved (for example #1, #2, A3,
   AI-1, AI-2, SG-3, SG-5, SG-8, EV-1 to EV-4), update this document, the relevant `.env.example`
   names and the owning design document (`PAYMENT_WORKFLOW.md`, `AI_INTEGRATION.md`,
   `AUTHENTICATION.md`, `SECURITY_GUIDELINES.md` §10.2, `DEVELOPMENT_ROADMAP.md`) together.
2. **New variable = documented first.** Every new environment variable must be added to §3 and the
   relevant section with name, purpose, owning application, public/secret class and placeholder
   format before it is used in code or `.env.example`.
3. **Never real values.** This file, `.env.example`, README and commits contain names and format
   placeholders only. Real values belong only in untracked local `.env` files or hosting secret
   settings.
4. **Exposure response.** If a secret is exposed, follow `SECURITY_GUIDELINES.md` §10.1 and §17.6:
   rotate at the provider, update the hosting settings, redeploy, and review logs/access as
   feasible (rotation ownership **Pending SG-10**).
5. **No silent additions.** Optional features (for example e-mail notifications, image storage or
   refunds) do not get environment variables until the feature is explicitly chosen and designed
   with recorded decisions.

---

*End of `docs/ENVIRONMENT_VARIABLES.md`. Status: planned configuration documentation only — no
`.env` files, `.env.example` files, credentials, API keys, configuration code, tests or deployments
exist yet.*

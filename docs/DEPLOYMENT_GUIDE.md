# CaterPro — Deployment Guide

**Scope of this document:** the production deployment strategy for CaterPro — production topology,
frontend and backend deployment, the candidate MongoDB Atlas setup, environment-variable
application, BetterAuth production configuration, payment callback configuration, CORS and domain
configuration, build/start commands, deployment verification, common deployment issues and
rollback/troubleshooting considerations.
**Derived from:** `Assignment-10.pdf` (Deployment Guideline and the 100% Marks checklist),
`AGENTS.md` (§3, §11, §12, §13, §15), and the approved planning documents:
`docs/ENVIRONMENT_VARIABLES.md`, `docs/SECURITY_GUIDELINES.md` (§7, §8, §10, §11, §13, §15, §17,
§20), `docs/SYSTEM_ARCHITECTURE.md`, `docs/AUTHENTICATION.md`, `docs/PAYMENT_WORKFLOW.md`,
`docs/AI_INTEGRATION.md`, `docs/DATABASE_SCHEMA.md`, `docs/API_DOCUMENTATION.md`,
`docs/TESTING_STRATEGY.md`, `docs/DEVELOPMENT_ROADMAP.md` (PH-12) and `docs/REQUIREMENTS.md`.
**Not covered here:** the variable-by-variable inventory, purpose and placeholder formats (see
`docs/ENVIRONMENT_VARIABLES.md`), hosting-account billing, domain purchase and the final secret
values (which are never written down in this repository). The document index is `AGENTS.md` §4.1.

> **Status: deployment plan only — nothing is implemented, configured or deployed.**
> The repository contains documentation only: there is no `client/` or `server/` application, no
> `package.json`, no lockfile, no `.env`/`.env.example`, no hosting project, no domain, no database
> cluster and no gateway or AI provider account. Every deployment step below is planned. No test,
> build, smoke check or production acceptance item has been run.
>
> **No hosting provider, domain or database provider has been selected.** This guide does not assume
> one. Provider-specific choices — hosting platforms, domain names, DNS/TLS setup, MongoDB hosting
> (including whether MongoDB Atlas is used), build/start commands, CI/CD and rollback mechanics — are
> marked **Pending** (new items **DG-1**–**DG-6** in §14.1, or existing **SG-5**, **SG-8**, **#1**,
> **#2**, **SG-6**). Where a provider category or an Atlas step is described, it is guidance for a
> choice still to be made, not a decision.
>
> **No real credentials, keys, hostnames or account details.** Every value is an angle-bracket
> placeholder such as `<client-domain>` or `<api-host>`; `*.example` hosts are reserved documentation
> domains and do not resolve to a deployment. No secret is reproduced or invented here.
>
> **The assignment's Deployment Guideline is pass/fail:** "If your deployment is not working
> correctly, you will receive 0 and may miss the opportunity for upcoming rewards." This guide
> therefore treats `NFR-038`–`NFR-044` and `SUB-007` as submission gates and marks every claim about
> production behaviour as unverified until §11 is actually executed.

---

## 1. How to Read This Document

### 1.1 Document map

| Section | Covers |
|---|---|
| §2 | **Production architecture** — components, trust boundaries, request flows, runtime model |
| §3 | **Frontend deployment** — Next.js client: what is deployed, build-time vs runtime configuration, hosting options (pending), refresh/deep links, previews, checklist |
| §4 | **Backend deployment** — Express API: what is deployed, runtime requirements, startup sequence, indexes, hosting options (pending), checklist |
| §5 | **MongoDB Atlas setup** — candidate Atlas setup path (provider not selected): users, network, connection string, indexes, pending items |
| §6 | **Environment variable configuration** — where values live, per-deployable matrix, agreement between services, rotation, startup validation |
| §7 | **BetterAuth production configuration** — `BETTER_AUTH_*`, Google OAuth, `trustedOrigins`, JWKS, cookies, first Admin bootstrap |
| §8 | **Payment callback configuration** — capability-level gateway configuration; **Pending #1** |
| §9 | **CORS and domain configuration** — exact-origin CORS, origin consistency matrix, HTTPS/TLS/proxy/headers |
| §10 | **Build and start commands** — expected commands clearly marked unverified; verification procedure once package configuration exists |
| §11 | **Deployment verification** — smoke checks, security checks, `ACC-15`/`ACC-16`, sign-off sheet — all **Not run** |
| §12 | **Common deployment issues** — symptom → likely cause → what to check/fix |
| §13 | **Rollback and troubleshooting considerations** — rollback by change type, triggers, procedure, never-do list |
| §14 | Open deployment decisions (**DG-1**–**DG-6**), existing pending items and honest limitations |
| §15 | Traceability and maintenance |

### 1.2 Placeholder conventions

| Placeholder | Meaning |
|---|---|
| `<client-domain>` | Hostname of the deployed Next.js client. Production client origin: `https://<client-domain>`. |
| `<api-host>` | Hostname of the deployed Express API. Production API base: `https://<api-host>/api/v1` (the exact `NEXT_PUBLIC_API_URL` format is **EV-1** in `ENVIRONMENT_VARIABLES.md`). |
| `<port>`, `<api-port>` | Port numbers. The API port is normally host-assigned; `http://localhost:3000` appears only as the local Next.js placeholder. |
| `<db-user>`, `<db-password>`, `<cluster-host>`, `<database-name>` | Parts of the MongoDB connection string (`MONGODB_URI`); see §5. |
| `<other-origin>` | A disallowed origin used in CORS negative checks (for example `https://untrusted.example`). |
| `<gateway-secret-key>`, `<ai-provider-api-key>`, `<long-random-secret>` | Format placeholders for secret values. They are **not** credentials and not realistic-looking keys. |
| `*.example` | Reserved documentation domain; not live. |

Substitute real values only in a terminal or in the hosting platform's settings — never in a file
that is committed, a screenshot or a chat message.

### 1.3 What is established and what is not

| Topic | Established | Not established (pending) |
|---|---|---|
| Deployment shape | Two deployables — Next.js client and Express API — and one MongoDB database shared by both (`SYSTEM_ARCHITECTURE.md` AD-01, AD-04) | Hosting platforms, regions, instance sizes (**DG-1**) |
| Production requirements | HTTPS only; no CORS/404/504 errors; live link loads without errors; refresh works on any route; signed-in users are not bounced to login on private-route refresh; auth/authz work in production; payment works in the deployed environment; config keys and MongoDB credentials secured through environment variables (Deployment Guideline; `NFR-036`–`NFR-044`) | How each is achieved on the chosen hosts |
| Domains | Client origin and API origin are HTTPS and must be known to each other | Domain names, DNS, TLS ownership, client/API hostname layout (**DG-2**) |
| Database | MongoDB via Mongoose on Express; BetterAuth MongoDB adapter in the Next.js server runtime on the **same** database; `MONGODB_URI` is the working variable name | Database provider (Atlas or another), tier, region, network rules, backups, encryption, variable-name confirmation (**SG-8**, **DG-1**) |
| Auth | BetterAuth hosted in Next.js at `/api/auth/*`; JWT plugin; Express verifies JWTs through `${BETTER_AUTH_URL}/api/auth/jwks`; Google OAuth through BetterAuth | BetterAuth version, JWT/session lifetimes, issuer/audience, password policy, cookie flags, first Admin bootstrap (**SG-3**, **SG-6**; `AUTHENTICATION.md` §14) |
| Payment | Pay-after-completion; `POST /api/v1/payments/callback`; server-side verification before any `paid` state | Provider (SSLCommerz or Stripe), credential names, callback/return URL configuration, sandbox/live flag (**Pending #1**; **EV-4**) |
| AI | Assistant is mandatory; the Express API calls the provider; `AI_API_KEY` is a server-side secret | Provider, model, timeout/cap values, limiter mechanism and values (**Pending #2**; **A3/AI-1**; **AI-2**) |
| Build and start commands | Both applications will be npm packages with lockfiles and pinned runtime versions (`DEVELOPMENT_ROADMAP.md` PH-01) | The actual scripts and runtime versions — no `package.json` exists yet (**DG-3**; §10) |
| Operations | Secrets live in hosting settings; exposed secrets are rotated (`SECURITY_GUIDELINES.md` §10.1, §17.6) | Logging, monitoring, backups/restore, retention, CI/CD, rollback mechanics and ownership (**SG-4**, **SG-7**, **SG-8**, **SG-10**; **DG-6**) |

### 1.4 Relationship to other documents

- **`docs/ENVIRONMENT_VARIABLES.md` is authoritative for variables.** It defines each variable's
  name, purpose, owning application, public/secret class and placeholder format. This guide applies
  those variables in deployment and does not redefine them. Names such as `CLIENT_ORIGIN`,
  `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`, `MONGODB_URI` and the AI limiter split remain working or
  provisional names until recorded as described there.
- **`docs/SECURITY_GUIDELINES.md`** defines the controls referenced here (§7 transport and headers,
  §8 database hygiene, §10 environment variables, §11 CORS, §13 payment security, §15 data handling,
  §17 logging/incident response, §20 pending items **SG-1**–**SG-10**).
- **`docs/DEVELOPMENT_ROADMAP.md` PH-12** lists the deployment work and completion criteria. This
  guide expands those topics into a deployment reference; it does not change the roadmap.
- **`docs/TESTING_STRATEGY.md`** §19–§20 define `ACC-15`, `ACC-16`, the security scenarios and the
  test environments. This guide adds deployment-specific smoke checks; none are executed.
- **`AGENTS.md`** §3 is authoritative for the stack and §15 for delivery requirements. If two
  sources conflict, `Assignment-10.pdf` wins, then `AGENTS.md`, then the approved documents.

---

## 2. Production Architecture

### 2.1 Production topology

```mermaid
flowchart LR
    U["User browser"]

    subgraph CH["Next.js client deployment (HTTPS)"]
        PAGES["Pages, Server Components, dashboards"]
        BA["BetterAuth handler /api/auth/*<br/>including public JWKS /api/auth/jwks"]
    end

    subgraph AH["Express API deployment (HTTPS)"]
        MW["/api/v1 middleware and feature modules"]
        PAY["Payments service + gateway adapter"]
        AI["AI service + provider adapter"]
    end

    DB[("MongoDB database<br/>BetterAuth + business collections")]
    GOOG["Google OAuth"]
    GW["Payment gateway<br/>SSLCommerz or Stripe — Pending #1"]
    AIP["AI provider<br/>Pending #2"]

    U -->|"HTTPS pages"| PAGES
    U -->|"HTTPS /api/auth/*"| BA
    U -->|"HTTPS /api/v1 + Bearer JWT"| MW
    MW -->|"HTTPS fetch of public keys"| BA
    BA -->|"MongoDB adapter"| DB
    MW -->|"Mongoose"| DB
    MW --> PAY
    MW --> AI
    PAY -->|"initiate and verify over HTTPS"| GW
    GW -->|"server callback POST"| MW
    U -.->|"OAuth redirect"| GOOG
    GOOG -.->|"redirect back"| BA
    U -.->|"hosted payment page"| GW
    AI -->|"server-side call with AI_API_KEY"| AIP
```

| Component | Deployment unit | Owns | Secrets / config it holds | Must never do |
|---|---|---|---|---|
| **Next.js client + BetterAuth** | Client deployment (`client/`) | Pages, dashboards, session cookie, JWT issuance, Google sign-in, server-side auth configuration | Server-side only: `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CLIENT_ID`, `BETTER_AUTH_URL`, `MONGODB_URI`. Public: `NEXT_PUBLIC_API_URL` | Hold gateway or AI credentials; accept a self-assigned role; treat client-side calculations as the money source of truth |
| **Express API** | Server deployment (`server/`) | Business rules, Zod validation, role and ownership checks, totals, payment initiation/verification, AI calls, aggregations | `MONGODB_URI`, gateway credentials, `AI_API_KEY`; non-secret `BETTER_AUTH_URL`, `CLIENT_ORIGIN`, `NODE_ENV`, `PORT`, AI config | Hold `BETTER_AUTH_SECRET` or Google secrets; trust client-supplied money/status; set `Paid` without server-side verification |
| **MongoDB** | Managed (Atlas candidate, §5) or self-hosted database; one database per environment | Identity collections (BetterAuth) and business collections (`categories`, `packages`, `bookings`, `transactions`, `reviews`) | Database user credentials inside `MONGODB_URI` | Be reachable from the browser or openly from the internet |
| **Google OAuth** | External service | Authenticating Google accounts | — | — |
| **Payment gateway** | External service (Pending #1) | Collecting money on its hosted page; sending server notifications | — | Be trusted without server-side verification |
| **AI provider** | External service (Pending #2) | Generating assistant replies from supplied context | — | Read the database or change platform state |

The browser is the only caller of the business API; Next.js does not call Express server-to-server for
business reads or writes (`SYSTEM_ARCHITECTURE.md` §3). Express makes one outbound read to the client
origin: the public JWKS keys.

### 2.2 Production endpoints model

| Endpoint | Production placeholder | Served by | Notes |
|---|---|---|---|
| Client origin | `https://<client-domain>` | Next.js deployment | All pages and BetterAuth `/api/auth/*`; the BetterAuth session cookie is scoped to this origin |
| API base | `https://<api-host>/api/v1` | Express deployment | Base path `/api/v1` (`AGENTS.md` §8); `NEXT_PUBLIC_API_URL` is expected to carry this value (**EV-1** confirms the exact format) |
| Server callback | `https://<api-host>/api/v1/payments/callback` | Express deployment | Public, gateway-originated `POST`, verified server-side (§8) |
| JWKS | `https://<client-domain>/api/auth/jwks` | Next.js / BetterAuth | Public keys only; Express derives it from `BETTER_AUTH_URL` |
| MongoDB | `mongodb+srv://<db-user>:<db-password>@<cluster-host>/<database-name>` | Database host | Never exposed publicly; both server runtimes connect to the same database (§5) |

Client and API may share a registrable domain through subdomains or live on separate hosts; the
layout is a deployment decision (**DG-2**). API calls use `Authorization: Bearer <JWT>` and no
cross-origin cookies, so no cross-origin cookie sharing is needed either way. What matters is that
`NEXT_PUBLIC_API_URL`, `CLIENT_ORIGIN` and `BETTER_AUTH_URL` are exact.

### 2.3 Production request flows

| Flow | Path in production | Reference |
|---|---|---|
| Public page load | Browser → `https://<client-domain>/<route>` → Next.js; data fetched through `lib/api.ts` → `https://<api-host>/api/v1/...` (public GET endpoints) | `NFR-041`, `NFR-042` |
| Email/password sign-up or login | Browser → BetterAuth `/api/auth/*` → MongoDB adapter → session cookie on the client origin; JWT requested and kept in memory | `FR-022`, `FR-025`, `FR-026` |
| Google sign-up or login | Browser → BetterAuth → Google OAuth (redirect URI on `https://<client-domain>`) → BetterAuth callback → MongoDB → session cookie | `FR-017`, `FR-020`; §7 |
| Protected API request | `lib/api.ts` sends `Authorization: Bearer <JWT>` → Express `verifyToken` fetches and caches keys from `${BETTER_AUTH_URL}/api/auth/jwks`, verifies the JWT, loads the user's current `role` and `isActive` from MongoDB → `requireRole` → service ownership checks | `FR-027`–`FR-029`; `AUTHENTICATION.md` §11 |
| Payment initiation | Customer browser → `POST /api/v1/payments/initiate` → Express creates a `pending` transaction, calls the gateway server-side → returns `gatewayUrl` → browser is redirected to the gateway's hosted page | `FR-183`–`FR-188`; §8 |
| Payment notification | Gateway → `POST https://<api-host>/api/v1/payments/callback` → Express verifies with the gateway (conditions V1–V9) → conditional `pending → paid` update → booking payment mirror | `FR-191`–`FR-199`; §8 |
| Payment browser return | Gateway redirects the browser to a client result page on `https://<client-domain>`; the page reads status from the API (`GET /bookings/:id` or `GET /payments/:id`). The redirect is never proof of payment | `FR-191`, `FR-192` |
| AI assistant | Customer chat → `POST /api/v1/ai/chat` with Bearer JWT → Express per-user limiter → loads visible package data → provider call → reply | `FR-200`–`FR-213` |
| Next.js → Express business writes | **None** — deliberately absent | `SYSTEM_ARCHITECTURE.md` §3 |

### 2.4 Least privilege between deployables

| Secret / config | Next.js deployment | Express deployment | Browser | Reason |
|---|---|---|---|---|
| `BETTER_AUTH_SECRET` | Yes — server runtime only | **No** | No | Express verifies via public JWKS and never signs tokens |
| Google OAuth client ID / secret | Yes — server runtime only | **No** | No | Only BetterAuth completes the OAuth exchange |
| `MONGODB_URI` | Yes — server runtime only (BetterAuth adapter) | Yes (Mongoose) | No | Same database; the browser never connects to MongoDB |
| `BETTER_AUTH_URL` | Yes | Yes | No | Same value in both; Express builds `${BETTER_AUTH_URL}/api/auth/jwks` |
| `CLIENT_ORIGIN` | No | Yes | No | Single allowed browser origin for CORS |
| `NEXT_PUBLIC_API_URL` | Yes — at build time | No | **Yes — public** | Only public variable; a URL, not a secret |
| Payment gateway credentials | **No** | Yes — payment adapter only | No | Hosted payment page; no browser gateway key |
| `AI_API_KEY` and AI config | **No** | Yes — AI adapter only | No | Provider is called only from Express |
| `NODE_ENV`, `PORT` | Hosting manages the Next.js mode | Yes | No | `NODE_ENV=production` on the API keeps errors generic (`NFR-033`) |

Full matrix: `ENVIRONMENT_VARIABLES.md` §10.2.

### 2.5 Runtime and transport model

- **HTTPS only in production** for the client, BetterAuth routes, the Express API, MongoDB, the
  gateway and the AI provider; plain HTTP requests to the public site redirect to HTTPS at the host;
  OAuth redirect URIs and payment URLs use HTTPS (`SECURITY_GUIDELINES.md` §7.1; `NFR-038`,
  `NFR-044`).
- **Next.js needs its server runtime.** BetterAuth route handlers (`/api/auth/*`), cookies and
  server-side secrets cannot be served by a static export. Whether that runtime is a managed
  Next.js platform or a self-hosted Node server is part of **Pending DG-1**.
- **Express needs an always-available process.** It must accept inbound HTTPS requests at any time,
  including gateway callbacks when no user is browsing. Hosting that sleeps idle instances, blocks
  inbound `POST`s or imposes very short request limits is unsuitable for the callback path; the host
  is **Pending DG-1**.
- **One database per environment.** Production, local development and tests use separate databases;
  production data is never copied into lower environments (`TESTING_STRATEGY.md` §20.1;
  `SECURITY_GUIDELINES.md` §8.1; **SG-8**).
- **Proxy and transport hardening are pending.** TLS termination, HSTS, reverse-proxy trust and edge
  protection depend on the hosting provider and are **Pending SG-5** (`ENVIRONMENT_VARIABLES.md`
  **EV-3**). No proxy-related environment variable is defined yet.
- **Headers, limits and logging are pending.** Security headers/CSP (**SG-1**), request size limits
  and general rate limiting (**SG-2**), and logging/redaction (**SG-4**) are not configured.
- **Build/start commands and runtime versions are pending.** No `package.json` exists; see **DG-3**
  and §10.

---

## 3. Frontend Deployment (Next.js Client)

### 3.1 What is deployed

- The Next.js App Router application in `client/` (scaffolded in PH-01; structure in
  `SYSTEM_ARCHITECTURE.md` §13): public pages, auth pages, the three dashboard route groups,
  loading/error/not-found boundaries, the typed API client `lib/api.ts`, the BetterAuth server
  configuration `lib/auth.ts`, the browser auth client `lib/auth-client.ts`, and the BetterAuth
  route handler `app/api/auth/[...all]/route.ts`.
- The deployment must run the **Next.js server runtime** so that `/api/auth/*`
  (register/login/Google callback/session/token/JWKS/logout) and server-side environment reads work.
  Do **not** deploy `client/` as a static export: BetterAuth and the server-only variables
  (`BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_SECRET`, `MONGODB_URI`) require server-side execution.
- The "client" deployment therefore holds server-side secrets even though it is not the API
  (`ENVIRONMENT_VARIABLES.md` §1.3, §4).

### 3.2 Build-time versus runtime configuration

| Setting | When read | Where set in production | Effect of changing |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Inlined into the browser bundle at build time | Next.js hosting environment settings **before the build** | Requires a new build and redeploy. Must be the HTTPS API URL (`https://<api-host>/api/v1` once **EV-1** is confirmed) |
| `BETTER_AUTH_SECRET` | Runtime (server) | Next.js hosting secret settings | Restart/redeploy; changing it invalidates existing sessions and issued tokens |
| `BETTER_AUTH_URL` | Runtime (server) | Next.js hosting environment settings | Restart/redeploy; must equal `https://<client-domain>`; the same value is set on Express |
| `GOOGLE_CLIENT_ID` *(working name)* | Runtime (server) | Next.js hosting environment settings | Restart/redeploy; keep the Google Cloud redirect URI in sync |
| `GOOGLE_CLIENT_SECRET` *(working name)* | Runtime (server) | Next.js hosting secret settings | Restart/redeploy |
| `MONGODB_URI` | Runtime (server) | Next.js hosting secret settings | Restart/redeploy; must point at the same production database as Express |

- Only `NEXT_PUBLIC_API_URL` is browser-visible. No server-side value may be prefixed
  `NEXT_PUBLIC_` (`RST-013`, `NFR-036`). The build output, JavaScript bundles and any source maps
  must be checked to contain none of the secrets (`SEC-20`).
- Many hosting platforms apply environment changes only when a new deployment is created. Treat
  every variable change as requiring a rebuild/redeploy and verify the new value took effect.

### 3.3 Hosting options (not selected — Pending DG-1)

| Option category | How it would serve Next.js | What to configure (generic) | Status |
|---|---|---|---|
| Managed Next.js platform (runs the Next.js build and server runtime) | Builds from the repository subdirectory; runs the Next.js server runtime including route handlers; manages TLS | Root directory `client/`; build/start settings from the verified `client/package.json` (§10); Node version (**DG-3**); environment variables (§6); domain (§9) | Candidate — provider not selected |
| General Node.js application platform or container host | Runs the Next.js production server as a Node process behind the platform's TLS proxy | Build step producing the production build; start command verified from `client/package.json`; host `PORT` handling; environment variables; always-on behaviour | Candidate — not selected |
| Self-managed server/VPS with reverse proxy | Runs the Node process under a process manager behind a reverse proxy that terminates TLS | Process supervision, certificates, proxy trust (**SG-5**), security headers (**SG-1**), OS patching | Candidate — not selected |

- No provider, plan, region, runtime version or price is assumed. Platform fields such as "build
  command", "install command" or "output directory" must be filled from verified package
  configuration (§10), never guessed.
- Whichever option is chosen: server runtime required; TLS mandatory; secrets in the platform's
  environment/secret settings (never in the repository); the root directory is `client/` if one
  repository holds both applications (repository layout is **Pending RM-1**).
- `next/image` remote images must be restricted to an explicit `remotePatterns` allowlist, and CSP
  `img-src` must allow only the image hosts used (`SECURITY_GUIDELINES.md` §15.3; **SG-1**). Image
  storage is **Pending #7**; until it is decided, image fields hold URL strings.

### 3.4 Refresh, deep links and private routes

- Every route — `/`, `/packages`, `/packages/<id>`, `/about`, `/contact`, `/login`, `/register`,
  `/unauthorized`, unknown paths and every `/dashboard/customer/*`, `/dashboard/manager/*`,
  `/dashboard/admin/*` page — must load on a **hard refresh** and deep link, served by Next.js rather
  than only by client-side navigation (`NFR-042`).
- On a private-route refresh the dashboard guard waits for the BetterAuth session to finish loading
  before deciding; a signed-in user must stay signed in and must not be redirected to `/login`
  (`NFR-043`, `FR-022`). A bounce to login on refresh is a session, cookie or origin problem
  (§12.2), not something to mask with a longer spinner.
- Unknown routes render `not-found.tsx` (`FR-043`); wrong-role access renders `/unauthorized`
  (`FR-044`); no default framework error page, directory listing or debug output appears in
  production.
- Hosting-level rewrites or redirects must not alter `/api/auth/*` or the dashboard routes.

### 3.5 Preview deployments

- If the chosen Next.js host creates preview deployments per branch or pull request, their URLs are
  **not** production origins. They must not be added to Express CORS (`CLIENT_ORIGIN`), BetterAuth
  `trustedOrigins`, or Google OAuth redirect URIs (`SECURITY_GUIDELINES.md` §11.2–§11.3; `SEC-21`),
  and they must not use the production database or production secrets.
- Whether preview or staging environments are used, and how they are isolated, is **Pending DG-5**.
- A preview build must use preview-specific (or dummy) environment values; `NEXT_PUBLIC_API_URL`
  baked into a preview must never silently point at the production API with test credentials, and a
  production build must never point at a preview API.

### 3.6 Frontend deployment checklist

- [ ] Next.js deployed with its server runtime; `/api/auth/jwks` returns public keys over HTTPS on
      `https://<client-domain>`.
- [ ] `NEXT_PUBLIC_API_URL` set to the production API base before the build; it is the only
      `NEXT_PUBLIC_*` variable.
- [ ] `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `BETTER_AUTH_URL`, `MONGODB_URI`
      set in the Next.js server environment only; none prefixed `NEXT_PUBLIC_`; none in the
      repository, build output or source maps (`SEC-20`).
- [ ] `BETTER_AUTH_URL` equals `https://<client-domain>`; `trustedOrigins` contains that exact origin
      as code configuration; the Google OAuth redirect URI matches it exactly (§7).
- [ ] Hard refresh on every route returns the page without 404 or 500; signed-in refresh on private
      routes stays signed in; unknown route shows the custom 404; wrong role ends on `/unauthorized`
      (`NFR-042`, `NFR-043`, `FR-043`, `FR-044`).
- [ ] Session cookie is `HttpOnly`, `Secure` and the chosen `SameSite` setting (**SG-3**); no JWT in
      `localStorage`, `sessionStorage` or URLs (`SEC-22`).
- [ ] No preview origin appears in production allowlists; preview environment policy recorded
      (**DG-5**).
- [ ] Build/start settings used by the host are copied from the verified `client/package.json` (§10)
      — nothing is assumed.
- [ ] Image hosts allowed through `remotePatterns` and CSP as decided (**SG-1**, **#7**); landing page
      has no console errors (`ACC-15`).

---

## 4. Backend Deployment (Express API)

### 4.1 What is deployed

- The Express API in `server/` (Node.js, JavaScript ES Modules; `AGENTS.md` §3;
  `SYSTEM_ARCHITECTURE.md` §13): `server/src/server.js` starts the HTTP server after the database
  connection; `server/src/app.js` configures the middleware pipeline; `server/src/config/env.js`
  validates environment variables at startup; `server/src/config/db.js` opens the single Mongoose
  connection; routers are mounted under `/api/v1`; unknown paths fall through `notFound` to the
  single global `errorHandler`.
- The deployment serves the whole `/api/v1` surface documented in `API_DOCUMENTATION.md`, including
  the public `POST /api/v1/payments/callback` (gateway-originated, no user JWT) and the customer-only
  `POST /api/v1/ai/chat` (JWT + per-user limiter).
- No separate worker, queue or scheduled process exists in the architecture (`SYSTEM_ARCHITECTURE.md`
  §14 "Deliberately not used").

### 4.2 Runtime requirements

| Requirement | Production expectation | Status / reference |
|---|---|---|
| Runtime | Node.js version pinned in `server/package.json` (`engines`, lockfile), ESM (`"type": "module"`) | Exact version **Pending DG-3**; version pin is part of PH-01 |
| Process model | Long-lived process accepting inbound HTTPS requests at any time, including gateway callbacks while no user is browsing | Hosting not selected (**DG-1**) |
| Outbound network | HTTPS to `https://<client-domain>` (JWKS), to MongoDB, to the gateway verification endpoint and to the AI provider | Required by design; provider endpoints depend on **#1** and **#2** |
| Inbound network | Public HTTPS `/api/v1/*`; the callback route must be reachable by the gateway without auth or redirects | §8; **EV-4** pending |
| Mode | `NODE_ENV=production` — generic error responses, no stack traces (`NFR-033`; `SECURITY_GUIDELINES.md` §7.1, §16) | Required |
| Port | Listen on the host-assigned `PORT` when the host provides one | Standard convention; exact host behaviour **DG-1** |
| Body parsing | JSON size limit from **SG-2**; raw-body preservation for signature checks only if the chosen provider requires it (**#1**) | Not configured yet |
| Proxy / TLS | HTTPS terminated at the host or reverse proxy; `trust proxy` set only when decided | **Pending SG-5** / **EV-3** — do not enable blindly |
| Health checking | No `/health` endpoint is specified; adding one would require updating `API_DOCUMENTATION.md` first | `DEVELOPMENT_ROADMAP.md` PH-02 task 9 |

### 4.3 Production configuration and startup sequence

1. The hosting platform injects variables from its environment/secret settings: `NODE_ENV=production`,
   `PORT` (if required), `CLIENT_ORIGIN`, `BETTER_AUTH_URL`, `MONGODB_URI`, gateway credentials (once
   **#1** is decided), and AI configuration (`AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`,
   `AI_TIMEOUT_MS`, `AI_MAX_OUTPUT_TOKENS`, `AI_RATE_LIMIT_*` — several names/values pending). Express
   must **not** receive `BETTER_AUTH_SECRET`, Google OAuth secrets, `NEXT_PUBLIC_API_URL` or any
   `NEXT_PUBLIC_*` variable (`ENVIRONMENT_VARIABLES.md` §5.4).
2. `env.js` validates the required variables at boot and fails fast with an error naming only the
   missing or invalid **variable** — never its value. A missing database connection string or auth
   configuration stops the affected service instead of starting half-configured (`ERR-16`;
   `SECURITY_GUIDELINES.md` §10.1 rule 5). Missing or invalid AI provider configuration fails at
   startup or produces `502 "AI service is temporarily unavailable"` (`AI_INTEGRATION.md` §9.2).
3. `db.js` opens one Mongoose connection using `MONGODB_URI` (cached across concurrent requests and,
   on a serverless host, across warm invocations of the same function instance; reset on failure so
   a later request can retry); the connection string is never logged. For a process host
   (`src/server.js`), the HTTP server starts after the database connection
   (`SYSTEM_ARCHITECTURE.md` §13). On a serverless host that imports the exported `src/app.js`
   directly (§4.5), the `ensureDatabase` middleware opens or reuses that connection before `/api/v1`
   routes run; the API must never serve business requests without a working database (a failed
   connection reaches `errorHandler` and returns the generic `500` envelope).
4. The HTTP server listens on `PORT` (not required on Vercel Functions, which invoke the exported
   app without a listening socket and set `VERCEL=1`). Startup and request logs contain no secrets,
   tokens, cookies, raw payloads or full environment objects (`SEC-30`; `SECURITY_GUIDELINES.md`
   §17).
5. First requests verify the pipeline (`SECURITY_GUIDELINES.md` §7.1): `express.json()` with the
   configured limit → single-origin CORS → request logging (redacted) → route middleware
   (`verifyToken` → `requireRole` → `validate`) → controller/service → `notFound` (JSON 404 for
   unknown `/api/v1/...` paths) → `errorHandler`.

Whether the hosting platform restarts the process after a failed boot or on database connection loss
is host behaviour; the requirement is that the API never serves business traffic in a broken state.

### 4.4 Database indexes and first-request readiness

- Before production traffic is served, the production database must contain the indexes defined in
  `DATABASE_SCHEMA.md` — in particular the unique indexes (category name, transaction ID,
  review per booking) and the **partial unique index `{ booking: 1 }` where `status: 'paid'`** (plus
  the gateway-reference partial unique index as documented) that make duplicate `paid` writes
  impossible (`FR-190`, `FR-199`; `SECURITY_GUIDELINES.md` §13.3 V8–V9).
- How indexes are provisioned and synchronised in production — relying on Mongoose automatic index
  creation or running an explicit sync step before or after deployment — has not been recorded
  (`DEVELOPMENT_ROADMAP.md` PH-02 task 7). It is **Pending DG-4**. Do not assume the partial unique
  index exists: verify it in the production database during deployment (§11) and record the chosen
  mechanism here before go-live.
- The application database user needs read/write on the CaterPro database only (least privilege,
  §5.2). BetterAuth-owned collections are created by the adapter in the same database and are never
  hand-created or hand-edited (`DATABASE_SCHEMA.md` §1).

### 4.5 Hosting options (not selected — Pending DG-1)

| Option category | How it would run Express | What to configure (generic) | Status / caveats |
|---|---|---|---|
| Node.js application platform (managed app host / PaaS) | Builds from the repository subdirectory and runs the start script; supplies HTTPS ingress and often `PORT` | Root directory `server/`; install/build/start from the verified `server/package.json` (§10); environment variables (§6); always-on/instance settings | Candidate — not selected. Confirm the platform does not sleep idle instances or cap request duration in a way that breaks gateway callbacks |
| Serverless function host (Vercel Functions, Express preset) | Imports the default-exported Express app from `src/app.js` as one function; the platform terminates TLS and scales instances on demand | Root Directory `cater-pro-server/` in the current repository (the `server/` target directory); Express preset auto-detected from `src/app.js`; environment variables (§6); `NODE_ENV=production`; `PORT` not required (`VERCEL=1`); no `vercel.json` rewrites needed | Candidate — serverless code path implemented, but no live deployment or verification yet; **DG-1** still open |
| Container host / orchestrator | Builds an image running the Node process; exposes an HTTPS service | Same environment variables; container port from `PORT`; TLS ingress and proxy trust (**SG-5**); replica count | Candidate — not selected. With more than one replica, in-memory AI limiter state is not shared — record the mechanism (**A3/AI-1**) before scaling |
| Self-managed VPS/server behind a reverse proxy | Runs the process under a process manager; the reverse proxy terminates TLS | Process supervision, certificates, proxy headers/trust (**SG-5**), firewall, OS updates | Candidate — not selected; more operational work and no managed TLS or backups |

- For every category: `NODE_ENV=production`; secrets in the hosting settings only; outbound network
  open to MongoDB, the client origin, the gateway and the AI provider; inbound HTTPS available for
  the callback route.
- Serverless/function hosts are not forbidden, but must be evaluated against the callback
  requirement (no sleeping, cold-start or timeout failures on `POST /api/v1/payments/callback`),
  outbound network access and the limiter-state decision (**A3/AI-1**). The choice is
  **Pending DG-1**.

**Serverless code support (implemented in `cater-pro-server/`, not deployed or verified):**

- `src/app.js` keeps its default Express export, which the Vercel Express preset detects and runs as
  a single function; `src/server.js` remains the process-host entry (`npm start`), and both paths
  share the same app and middleware pipeline.
- `src/middleware/ensureDatabase.js` is mounted on `/api/v1` before the router. It awaits the cached
  `connectDB()` in `src/config/db.js` for every API request, because a serverless invocation does
  not run `server.js` startup. Concurrent cold starts share one connection attempt; a failed
  connection goes through the global `errorHandler` (generic `500` envelope, no driver details) and
  the next request retries. Non-API paths (including `notFound`) do not open a connection.
- `src/config/env.js` treats `PORT` as optional only when `VERCEL=1`, which Vercel Functions inject
  at runtime (the config uses a numeric `3000` fallback that the serverless path never listens on).
  `PORT` remains required for `src/server.js` and process hosts, and the other required variables
  (`NODE_ENV`, `CLIENT_ORIGIN`, `BETTER_AUTH_URL`, `MONGODB_URI`) are still validated everywhere.
- Vercel project settings: Root Directory `cater-pro-server/`, Framework Preset Express
  (auto-detected from `src/app.js`), Node.js runtime matching `engines` in
  `cater-pro-server/package.json` (choose it explicitly if the default differs). Runtime environment
  variables: `NODE_ENV=production`, `CLIENT_ORIGIN`, `BETTER_AUTH_URL`, `MONGODB_URI`; `PORT` is not
  required; never add `BETTER_AUTH_SECRET` or Google secrets to this project. MongoDB Atlas network
  access must allow the function egress (Pending **SG-8**).
- No `vercel.json` rewrites are used: the earlier untracked `/(.*) → /api` rewrite had no matching
  `/api` function in this repository and was removed.
- Serverless caveats remain open with **DG-1**: cold-start latency before the first database-backed
  response, function duration/timeout limits (relevant to `POST /api/v1/payments/callback` and AI
  timeouts), per-instance-only in-memory state for the AI limiter (**A3/AI-1**), and Atlas
  connection limits under many concurrent instances. No live Vercel deployment is claimed.

### 4.6 Backend deployment checklist

- [ ] API deployed with `NODE_ENV=production`; startup logs show the server listening and contain no
      environment values, secrets or connection strings.
- [ ] Required variables present in the Express environment only: `MONGODB_URI`, `BETTER_AUTH_URL`,
      `CLIENT_ORIGIN`, `NODE_ENV`, `PORT`, AI configuration, gateway credentials (once **#1** is
      decided). No `BETTER_AUTH_SECRET`, Google secrets or `NEXT_PUBLIC_*`.
- [ ] `BETTER_AUTH_URL` = `https://<client-domain>`; `CLIENT_ORIGIN` = the same exact origin;
      `${BETTER_AUTH_URL}/api/auth/jwks` is reachable from Express.
- [ ] `GET https://<api-host>/api/v1/packages` returns the JSON success envelope over HTTPS; an
      unknown `/api/v1/...` path returns the JSON 404 envelope (not HTML).
- [ ] CORS preflight from `https://<client-domain>` succeeds; a request from another origin receives
      no `Access-Control-Allow-Origin` header (`SEC-21`).
- [ ] Missing-variable failure demonstrated **outside production** (staging/preview or a throwaway
      instance): the process exits with an error naming only the variable (`ERR-16`).
- [ ] Production database indexes verified, including the partial unique `paid` index; the
      provisioning mechanism is recorded (**DG-4**).
- [ ] Callback route reachable from outside without auth; a forged request cannot mark anything
      `paid` (§8).
- [ ] Start command and runtime version match the verified `server/package.json` and hosting settings
      (§10).
- [ ] If deployed as Vercel Functions: Root Directory is `cater-pro-server/`, the Express preset
      detected `src/app.js`, `PORT` is not set and `VERCEL=1` is present, and a cold request to
      `/api/v1/...` returns the JSON envelope (not a platform HTML error). When MongoDB is
      unreachable the response is the generic `500` envelope and logs name no credentials.

---

## 5. MongoDB Atlas Setup

### 5.1 Provider status

MongoDB is fixed by the assignment's stack and `NFR-037` requires its credentials to be secured
through environment variables. **MongoDB Atlas is a candidate host, not a selected provider:**
database provider selection and provider-level hardening — dedicated user, network allowlist, TLS
options, encryption at rest, backups, separate databases and confirmation of the `MONGODB_URI`
variable name — are **Pending SG-8** (`SECURITY_GUIDELINES.md` §8.1, §20.2;
`ENVIRONMENT_VARIABLES.md` §6.2); provider choice is also **Pending DG-1**. The steps below describe
the Atlas-oriented setup path requested for this guide. They are provider guidance for a choice still
to be made, not a decision, and none of them has been performed. If another provider is chosen, the
same requirements in §5.6 apply.

### 5.2 Atlas setup steps (candidate path — nothing provisioned)

| Step | What to do | Why / reference |
|---|---|---|
| 1. Create a production project and cluster | Create a dedicated Atlas project and cluster for CaterPro production. Choose the cloud region, tier and capacity together with the hosting regions (distance/latency) — region, tier and cost are deployment decisions, not assumptions (**DG-1**, **DG-2**) | Production database for both deployables (`SYSTEM_ARCHITECTURE.md` AD-01) |
| 2. Keep environments separate | Production, staging (if used), local development and automated tests use separate databases and separate credentials. Never copy production data into development or tests | `TESTING_STRATEGY.md` §20.1; `SECURITY_GUIDELINES.md` §8.1; **SG-8** |
| 3. Create a dedicated least-privilege database user | Create a database user scoped to the CaterPro database with read/write on that database only — sufficient for BetterAuth's adapter and Express/Mongoose, which share the database. Never use an organization/project owner, `atlasAdmin`, `dbAdmin`, `root` or any admin role. Use separate users per environment; supply the production user only through each deployment's server-side `MONGODB_URI` | Least privilege; `NFR-037`; `SECURITY_GUIDELINES.md` §8.1; rotation ownership **Pending SG-10** |
| 4. Restrict network access | Configure Atlas network access so only the Express and Next.js server runtimes can reach the cluster — ideally the hosting platforms' static egress IPs where available. If the chosen hosts have dynamic egress IPs and a static allowlist is impractical, record the broader rule chosen and why under **SG-8**; an open `0.0.0.0/0`-style rule must never be added silently. Private networking (peering/private endpoint) is an Atlas option that depends on both hosting providers — optional and **Pending SG-8** | Only server runtimes need database access; the browser never connects to MongoDB |
| 5. Configure the connection string and TLS | Use the `mongodb+srv://` Atlas connection-string form with TLS enabled; confirm driver options against the provider documentation when SG-8 is recorded. Percent-encode special characters in `<db-password>` if the generated password contains characters reserved in a URI | `MONGODB_URI` is a secret (§5.3); never logged or committed |
| 6. Encryption at rest and backups | Configure cluster encryption-at-rest and backup settings as decided; the retention/backup policy is **Pending SG-7 / SG-8**. Do not claim backups exist until they are configured and a restore has been tested | `SECURITY_GUIDELINES.md` §15.4, §20.2; §13 below |
| 7. Use one database for both applications | Both deployables use the database named in the `MONGODB_URI` path (`/<database-name>`). BetterAuth's adapter creates and owns its collections (`user`, `session`, `account`, `verification`, JWT key/JWKS collections); Express creates the business collections through the Mongoose models. Never hand-create, duplicate or hand-edit BetterAuth collections | `DATABASE_SCHEMA.md` §1–§2; `SYSTEM_ARCHITECTURE.md` §6 |
| 8. Ensure indexes exist before traffic | Verify and provision the indexes in §5.4, especially the partial unique `paid` index. The production provisioning/sync mechanism is **Pending DG-4** | `FR-190`, `FR-199`; `DATABASE_SCHEMA.md` §6, §9 |
| 9. Bootstrap the first Admin | Run the first-Admin procedure exactly as recorded in **Pending SG-6** against the production database. No default or committed admin password; no `ADMIN_PASSWORD`-style environment variable; submitted Admin credentials go only in the assignment submission fields (`SUB-001`); the README shows placeholders only. Do not seed demo/test fixtures into production | `AUTHENTICATION.md` §7, §14; `ENVIRONMENT_VARIABLES.md` §7.3 |
| 10. Connect and verify both deployments | Set the same `MONGODB_URI` in the Next.js and Express hosting settings, redeploy/restart both, then verify BetterAuth can create and read users and Express can read and write business collections. Confirm startup logs contain no connection string, permissions work with the least-privilege user, and indexes are present | `NFR-037`, `NFR-038`; §11 |

### 5.3 Connection string and environment variable

| Item | Rule |
|---|---|
| Variable | `MONGODB_URI` (working name; confirmation is part of **SG-8**). **Secret**; read by Express (Mongoose, `server/src/config/db.js`) and by the Next.js server runtime (BetterAuth MongoDB adapter) only. Never prefixed `NEXT_PUBLIC_`; never given to the browser |
| Production placeholder format | `mongodb+srv://<db-user>:<db-password>@<cluster-host>/<database-name>?retryWrites=true&w=majority` — a format template, not a credential |
| Local placeholder format | `mongodb://127.0.0.1:27017/<local-database-name>` |
| One variable only | Database user, password, host and database name are carried inside this single string. No separate `DB_NAME`, `DB_USER` or `DB_PASSWORD` variables are defined; if SG-8 later splits them, `ENVIRONMENT_VARIABLES.md` and both `.env.example` outlines change first |
| Same value in both deployments | The Next.js and Express deployments of a given environment point at the same database; a mismatch produces split identity and business data |
| Handling | Never logged, never returned in errors or responses, never placed in a URL, never committed. Startup failure messages name the variable only (`ERR-16`; `NFR-037`; `SEC-20`; `SEC-30`) |

### 5.4 Indexes to confirm before production traffic

These indexes are defined in `DATABASE_SCHEMA.md`; they must exist in the production database before
it serves traffic. How they are provisioned (Mongoose automatic index creation versus an explicit
sync step before or after deployment) is **Pending DG-4**.

| Collection | Index / constraint | Purpose | Reference |
|---|---|---|---|
| `transactions` | Partial unique index `{ booking: 1 }` where `status: 'paid'` | At most one `paid` transaction per booking, even under concurrent callbacks | `FR-190`, `FR-199`; `SECURITY_GUIDELINES.md` §13.3 V8–V9 |
| `transactions` | Unique `transactionId` | Unique transaction ID per payment | `FR-188`; `DATABASE_SCHEMA.md` §6 |
| `transactions` | Gateway-reference partial unique index | Uniqueness and lookup for gateway references, as documented | `DATABASE_SCHEMA.md` §6 |
| `reviews` | Unique `booking` | One review per completed booking | `FR-178`; `DATABASE_SCHEMA.md` §7 |
| `categories` | Unique `name` | Category names are unique | `FR-150`–`FR-152`; `DATABASE_SCHEMA.md` §3 |
| `user` (BetterAuth) | Unique email (BetterAuth-managed) | Account uniqueness | `DATABASE_SCHEMA.md` §2.1 |
| Lookup indexes | Packages (name, category, price), bookings (customer, manager, package, status), transactions (booking, status), and others in `DATABASE_SCHEMA.md` | Filtering, sorting and ownership lookups | `SYSTEM_ARCHITECTURE.md` §6 |

### 5.5 Atlas configuration checklist (only if Atlas is selected)

- [ ] Atlas project and production cluster created in the chosen region/tier (**DG-1**, **DG-2**);
      separate databases/users exist for every environment.
- [ ] Dedicated read/write database user on the CaterPro database only; no admin role; credentials
      distinct per environment.
- [ ] Network access restricted as far as the hosting platforms allow; any broader rule is recorded
      under **SG-8**.
- [ ] TLS-enabled `mongodb+srv://` connection string stored only in each deployment's secret
      settings; no admin/root user.
- [ ] Encryption at rest and backup settings recorded (**SG-8**, **SG-7**); a restore has been tested
      before relying on backups for rollback.
- [ ] Indexes from §5.4 verified in production, including the partial unique `paid` index; mechanism
      recorded (**DG-4**).
- [ ] First Admin created through the **SG-6** procedure (not seed/demo fixtures); submitted
      credentials log in to the live site (`SUB-001`).
- [ ] Both deployments connect to the same database; startup logs contain no connection string.

None of these boxes is checked.

### 5.6 If Atlas is not selected, and what remains pending

- Any managed MongoDB provider or self-hosted deployment must meet the same requirements: TLS,
  least-privilege database user, network access restricted to the server runtimes, encryption at
  rest, backups with a tested restore, separate databases per environment, and the indexes in §5.4.
  The concrete host, tier, region, network rules, backup schedule and restore procedure are
  **Pending SG-8 / SG-7 / DG-1**.
- No claim is made about Atlas or any provider's security or compliance beyond configuration guidance
  (`SECURITY_GUIDELINES.md` §1.3, §20.3). Choosing a managed provider does not remove the
  project's responsibility for users, network rules, backups and secrets.

---

## 6. Environment Variable Configuration

### 6.1 Authoritative variable reference

- **`docs/ENVIRONMENT_VARIABLES.md` is the single inventory:** variable names, purpose, owning
  application, public/secret class, placeholder formats, reserved names and its own pending items
  **EV-1**–**EV-4**. This section only covers how production values are supplied and kept consistent.
- Three exposure classes apply throughout:
  - **Public** — only `NEXT_PUBLIC_API_URL`; inlined into the browser bundle at build time.
  - **Server-side config** — non-secret values that still never belong in the browser bundle
    (`BETTER_AUTH_URL`, `CLIENT_ORIGIN`, `GOOGLE_CLIENT_ID`, `NODE_ENV`, `PORT`, AI model/timeout
    settings).
  - **Secret** — only in the owning application's server-side environment
    (`BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_SECRET`, `MONGODB_URI`, gateway credentials, `AI_API_KEY`).

### 6.2 Where production values live

- **Production values are stored in the hosting platform's environment/secret settings** for each
  deployment (Next.js client deployment and Express API deployment separately) — never in committed
  files.
- Local values live in untracked `client/.env.local` and `server/.env`. `.env`, `.env.local` and
  `.env.*` are gitignored except `.env.example`, which lists **names only** with blank or placeholder
  values (`SEC-20`, `ACC-16`; `AGENTS.md` §15).
- `README.md` shows variable names and placeholders only (`NFR-048`, `SUB-005`).
- Secrets never appear in URLs, query strings, logs, build output, source maps, error messages,
  screenshots, tickets or chat (`SECURITY_GUIDELINES.md` §10.1 rules 1, 8, 10).
- No `.env` or `.env.example` exists in this repository yet; creating them is planned in PH-01,
  PH-02, PH-03, PH-09 and PH-10.

### 6.3 Per-deployable production variable matrix

| Variable | Next.js deployment | Express deployment | Class | Production placeholder | Notes |
|---|---|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes — build time | No | **Public** | `https://<api-host>/api/v1` | Only public variable; exact format **EV-1**; rebuild on change |
| `BETTER_AUTH_SECRET` | Yes — server runtime only | **No** | **Secret** | `<long-random-secret>` | Unique per environment; changing it invalidates sessions/tokens |
| `BETTER_AUTH_URL` | Yes — server runtime | Yes | Server-side config | `https://<client-domain>` | Same value in both; origin only, no path or trailing slash |
| `GOOGLE_CLIENT_ID` *(working name)* | Yes — server runtime only | No | Server-side config | `<google-oauth-client-id>` | Confirm name against pinned BetterAuth version (**SG-3**) |
| `GOOGLE_CLIENT_SECRET` *(working name)* | Yes — server runtime only | **No** | **Secret** | `<google-oauth-client-secret>` | Never browser or Express |
| `MONGODB_URI` *(working name)* | Yes — server runtime only (BetterAuth adapter) | Yes (Mongoose) | **Secret** | `mongodb+srv://<db-user>:<db-password>@<cluster-host>/<database-name>?retryWrites=true&w=majority` | Same production database in both; §5; name confirmed with **SG-8** |
| `CLIENT_ORIGIN` *(working name)* | No | Yes | Server-side config | `https://<client-domain>` | Exact origin; no wildcard, path or trailing slash |
| `NODE_ENV` | Hosting manages the Next.js mode | Yes — `production` | Server-side config | `production` | Keeps API errors generic (`NFR-033`) |
| `PORT` | Managed by hosting | Yes, if the host assigns it | Server-side config | `<host-assigned-port>` | Usually assigned by the platform |
| Payment gateway credentials (names **Pending #1**) | No | Yes — payment adapter only | **Secret** | `<gateway-store-id>` / `<gateway-secret-key>` / `<webhook-signing-secret>` (capability placeholders) | Final names, sandbox/live flag and callback/return URLs confirmed with **#1** (**EV-4**); §8 |
| `AI_PROVIDER`, `AI_MODEL`, `AI_TIMEOUT_MS`, `AI_MAX_OUTPUT_TOKENS` | No | Yes — AI adapter only | Server-side config | `<provider-name>`, `<provider-model-id>`, `<timeout-in-milliseconds>`, `<max-output-tokens>` | Provider/model and values **Pending #2 / AI-2** |
| `AI_API_KEY` | No | Yes — AI adapter only | **Secret** | `<ai-provider-api-key>` | Never browser, Next.js, response or log (`FR-210`, `RST-013`) |
| `AI_RATE_LIMIT_MAX_REQUESTS`, `AI_RATE_LIMIT_WINDOW_MS` *(provisional split of `AI_RATE_LIMIT_*`)* | No | Yes — AI limiter only | Server-side config | `<positive-integer>`, `<window-in-milliseconds>` | Names provisional (**EV-2**); values **Pending A3 / AI-1** |

### 6.4 Values that must agree across services and third parties

| Value | Where it appears | Must match | If mismatched |
|---|---|---|---|
| Production client origin | `BETTER_AUTH_URL` (Next.js + Express), `CLIENT_ORIGIN` (Express), BetterAuth `trustedOrigins` (code), the origin of the Google OAuth redirect URI (Google Cloud), the base of gateway browser-return URLs | Exactly `https://<client-domain>` everywhere | CORS errors, login/Google callback failures (`redirect_uri_mismatch`), wrong payment return page, CORS-blocked refresh/API calls (`NFR-040`) |
| Production API base | `NEXT_PUBLIC_API_URL` (client build), deployed Express base `https://<api-host>/api/v1`, and the host of the gateway server callback `https://<api-host>/api/v1/payments/callback` | Client and gateway both target the deployed API origin | 404s, mixed-content blocks, callbacks never reaching the API |
| Production database | `MONGODB_URI` in both deployments | Same `<database-name>` on the same `<cluster-host>` | Login succeeds but API cannot resolve the user, or identity and business data split |
| BetterAuth JWKS source | `BETTER_AUTH_URL` on Express and on Next.js | Same client origin; `${BETTER_AUTH_URL}/api/auth/jwks` reachable from Express | Every protected API request returns `401` |
| JWT issuer/audience and verification parameters | BetterAuth JWT plugin configuration (Next.js) and Express `verifyToken` verification settings | Same accepted values on both sides | Valid tokens rejected with `401`; values/option names **Pending SG-3** |
| First Admin credentials | Production bootstrap procedure (**SG-6**) and the assignment submission form (`SUB-001`) | The submitted credentials are an existing Admin account in the production database | Submitted Admin cannot log in; `SUB-001`/`SUB-007` not satisfied |
| Environment parity | Each deployment's variable set (§6.3) | Production values distinct from local/test; both deployments in the same environment updated together | Broken auth/payment, secrets reused, data split across databases |

### 6.5 When changes take effect

- **`NEXT_PUBLIC_*`** is inlined at build time: changing `NEXT_PUBLIC_API_URL` requires a client
  rebuild and redeploy.
- **Server-side values** are read at process start (or per the hosting model): change them in the
  hosting settings and restart/redeploy the affected service. Many platforms apply changes only to
  new deployments, so verify the new value took effect.
- **`BETTER_AUTH_SECRET`** change invalidates existing sessions and issued JWTs — treat it as a
  rotation event and expect users to sign in again (`SECURITY_GUIDELINES.md` §3.3, §10.1; **SG-10**).
- **`MONGODB_URI`** change must be applied to both the Next.js and Express deployments, then both are
  restarted.
- **`BETTER_AUTH_URL`, `CLIENT_ORIGIN` or domain change** affects both deployments, `trustedOrigins`
  (code deployment), the Google Cloud redirect URI and any gateway return URLs — coordinate it as a
  single domain-migration change (§9.4).
- **AI configuration changes** (`AI_MODEL`, timeout, limiter values) require restart/redeploy of
  Express and produce no client change.

### 6.6 Secret rotation and exposure handling

- Use **separate secrets per environment** (local, test, staging if used, production); production
  credentials are never reused locally, and sandbox payment credentials are never mixed with live
  credentials (`SECURITY_GUIDELINES.md` §10.1 rules 6–7).
- If a secret is exposed — committed, pasted, logged, screenshotted or posted — **rotate it at the
  provider**, update the hosting settings, redeploy, and invalidate old values where the provider
  allows. Deleting the message or commit alone is not sufficient. Follow the procedure in
  `SECURITY_GUIDELINES.md` §17.6; ownership, schedule and emergency contacts are **Pending SG-10**.
- For `BETTER_AUTH_SECRET`, rotation invalidates sessions/tokens, which is the intended effect when
  the secret may be compromised; previously issued stateless JWTs remain valid until expiry unless
  the signing configuration changes (§3.3 of `SECURITY_GUIDELINES.md`).
- Never print environment values while debugging. Confirm presence, length or format without
  echoing the value; startup validation reports variable names only.

### 6.7 Startup validation behaviour

- Express `env.js` validates required variables at boot and fails fast with an error naming only the
  missing or invalid variable (`ERR-16`; `ENVIRONMENT_VARIABLES.md` §5.1).
- In the Next.js server runtime, a missing database connection string or auth secret must stop the
  affected service from starting; missing or invalid AI provider configuration fails at startup or
  returns `502 "AI service is temporarily unavailable"` (`AI_INTEGRATION.md` §9.2).
- A deployment whose process exits at boot because of configuration is a **failed deployment**: fix
  the variable in the hosting settings and redeploy. Do not bypass validation or add fallback
  secrets.
- Never log `process.env`, the whole config object or error objects that embed connection strings or
  keys (`SEC-30`; `SECURITY_GUIDELINES.md` §10.1 rule 10).

### 6.8 Environment configuration checklist

- [ ] Every variable in §6.3 is set in the correct deployment with production values distinct from
      local/test; none is in the repository, `.env.example`, README or build output.
- [ ] Only `NEXT_PUBLIC_API_URL` is public; build output, bundles and source maps are scanned for
      secrets (`SEC-20`).
- [ ] Values listed in §6.4 agree across the two deployments and third-party consoles (Google,
      gateway).
- [ ] `client/.env.example` and `server/.env.example` list names/placeholders only and `.env*` files
      are gitignored (`ACC-16`).
- [ ] Missing-variable failure behaviour is demonstrated outside production (`ERR-16`).
- [ ] Any exposure during setup was rotated and the new value deployed (**SG-10**).

---

## 7. BetterAuth Production Configuration

### 7.1 What runs in production

- BetterAuth is hosted inside the **Next.js deployment** at `/api/auth/*` (route handler
  `client/app/api/auth/[...all]/route.ts`), configured in `client/lib/auth.ts` with the MongoDB
  adapter, email/password, the Google social provider, the JWT plugin and the `role` / `isActive` /
  profile additional fields (`AUTHENTICATION.md` §3; `SYSTEM_ARCHITECTURE.md` AD-04).
- Express never creates sessions, accepts passwords or signs tokens. It verifies BetterAuth-issued
  JWTs locally using public keys fetched from `${BETTER_AUTH_URL}/api/auth/jwks` (cached remote key
  set), then reads the user's **current** `role` and `isActive` from MongoDB on every protected
  request (`AUTHENTICATION.md` §11.1; AD-05).
- BetterAuth routes and the session cookie live on the client origin; the session cookie is never
  sent to the Express origin. API calls authenticate with the Bearer JWT held in memory
  (`AUTHENTICATION.md` §7; `SECURITY_GUIDELINES.md` §11.2).

### 7.2 Production settings

| Setting | Where configured in production | Production requirement | Status / reference |
|---|---|---|---|
| `BETTER_AUTH_URL` | Next.js server env **and** Express env | `https://<client-domain>` — the exact deployed HTTPS client origin, origin only (no path, no trailing slash). Same value in both deployments; Express derives the JWKS URL as `${BETTER_AUTH_URL}/api/auth/jwks` | Adopted name; required |
| `BETTER_AUTH_SECRET` | Next.js server env only | Long random value generated for production and unique versus local/test; never `NEXT_PUBLIC_`, browser, Express or logs. Changing it invalidates existing sessions/tokens | **Secret**; rotation ownership **Pending SG-10** |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` *(working names)* | Next.js server env only | Credentials of the production Google OAuth client; names confirmed against the pinned BetterAuth version | Working names; **SG-3**; client secret is a **secret** |
| Google OAuth redirect URI | Google Cloud Console for the production OAuth client — **not** an environment variable | Points at the BetterAuth callback on `https://<client-domain>`; HTTPS; exact match; no wildcard. Localhost URIs exist only on the local OAuth client | `AUTHENTICATION.md` §4.2; `SECURITY_GUIDELINES.md` §11.3. The exact callback path is determined by the pinned BetterAuth version and must be copied from its provider configuration/documentation (**SG-3**) — do not guess it |
| `trustedOrigins` | BetterAuth code configuration (`client/lib/auth.ts`) — not an env var | Contains the deployed client origin `https://<client-domain>` exactly; the local origin exists only for local development. Must agree with `BETTER_AUTH_URL` and `CLIENT_ORIGIN`; production callbacks fail closed if the origin is missing | `ENVIRONMENT_VARIABLES.md` §7.3; `SECURITY_GUIDELINES.md` §11.3 |
| `MONGODB_URI` | Next.js server env (BetterAuth adapter) | Same production database as Express; BetterAuth's adapter owns its collections | §5; **SG-8** |
| JWT plugin (issuer, audience, expiry, algorithm, JWKS handling) | BetterAuth code configuration | Values and exact option names confirmed with the pinned BetterAuth version; Express verification must accept the same issuer/audience | **Pending SG-3** (`AUTHENTICATION.md` §14). No environment variable names are invented for these |
| Session lifetime, refresh behaviour and cookie flags (`HttpOnly`, `Secure`, `SameSite`) | BetterAuth code configuration | `HttpOnly`; `Secure` in production (HTTPS only); remaining flags and lifetime values recorded before coding. Cookie scoped to the client origin; never sent to Express | `HttpOnly`/`Secure` required in production; exact `SameSite`/lifetimes **Pending SG-3**; verify `SEC-22` |
| Password minimum/policy; email verification | BetterAuth code configuration | Minimum and policy recorded before coding. Email verification is assumed disabled (no email provider; `OPT-002` not selected) | **Pending SG-3**; `AUTHENTICATION.md` §14; no env vars |
| Built-in BetterAuth rate limits for `/api/auth/*` | BetterAuth configuration for the pinned version | Review and record thresholds; general API rate limiting is **Pending SG-2** | **Pending SG-3**; no env vars |
| First Admin account | Bootstrap procedure/script per decision — **not** an env var and not self-registration | Created in the production database through the recorded **SG-6** procedure; no default or committed password; submitted credentials reported only in the assignment submission (`SUB-001`); README placeholder only | **Pending SG-6** |

### 7.3 Production authentication flow check

1. The visitor opens `https://<client-domain>/login` or `/register`; the browser auth client
   (`lib/auth-client.ts`) calls BetterAuth on the same origin (`/api/auth/*`).
2. **Email/password:** BetterAuth creates or reads the `user` and `account` records through the
   MongoDB adapter; every new user is `role: "customer"` (`FR-002`, `FR-004`).
3. **Google:** BetterAuth redirects to Google using the production client ID and the redirect URI
   registered for `https://<client-domain>`; Google redirects back to the BetterAuth callback;
   BetterAuth creates or links the user and sets the session (`FR-017`, `FR-020`).
4. BetterAuth sets the session cookie on `https://<client-domain>` (`HttpOnly`, `Secure`, chosen
   `SameSite`).
5. The browser auth client obtains a JWT from the JWT plugin and keeps it **in memory only**
   (`AUTHENTICATION.md` §7).
6. `lib/api.ts` calls `https://<api-host>/api/v1/...` with `Authorization: Bearer <JWT>`.
7. Express `verifyToken` reads the JWT, uses cached public keys from
   `https://<client-domain>/api/auth/jwks`, verifies signature and claims, extracts `sub`, loads the
   user from MongoDB and reads the current `role` and `isActive`; a missing user gets `401`, an
   inactive user gets `403 "Account is deactivated"` (`AUTHENTICATION.md` §11.1).
8. `requireRole` checks the role; the service checks ownership and state (`AUTHENTICATION.md` §11.2–
   §11.3).
9. Logout calls BetterAuth's sign-out, deletes the session row and clears the cookie; the client
   clears its in-memory token (`FR-023`). Previously issued stateless JWTs remain valid until expiry
   unless the signing configuration changes (`SECURITY_GUIDELINES.md` §3.3).

### 7.4 BetterAuth production checklist

- [ ] `BETTER_AUTH_URL` is `https://<client-domain>` on both deployments;
      `https://<client-domain>/api/auth/jwks` returns public keys only over HTTPS.
- [ ] The production Google OAuth client has the exact HTTPS redirect URI for
      `https://<client-domain>` — no wildcard, no localhost URI in the production client. Google
      sign-up and login work from a clean browser (`FR-017`, `FR-020`, `ACC-15`).
- [ ] `trustedOrigins` contains the production client origin; auth callbacks from any other origin
      fail (`SECURITY_GUIDELINES.md` §11.3).
- [ ] Session cookie shows `HttpOnly` and `Secure` (and the decided `SameSite`); after login, a hard
      refresh on a private route keeps the user signed in and does not bounce to `/login` (`FR-022`,
      `NFR-043`, `ACC-05`).
- [ ] No JWT, session token or BetterAuth secret in `localStorage`, `sessionStorage`, URLs, page
      source or logs (`SEC-22`, `SEC-30`).
- [ ] Protected API calls: no token → `401`; tampered, expired or `alg: none` token → `401`; valid
      token with the right role → success; wrong role → `403` (`SEC-23`, `ACC-08`).
- [ ] Role or `isActive` changes take effect on the next request (a deactivated manager is rejected
      with `403`).
- [ ] The first Admin exists through the recorded **SG-6** procedure and the submitted Admin
      credentials log in to the live site with the Admin role (`SUB-001`); no default Admin password
      or `ADMIN_*` environment variable exists.
- [ ] Logout clears the session and private routes no longer show data.
- [ ] Any change to `BETTER_AUTH_SECRET` is handled as a rotation event with expected session
      invalidation.

---

## 8. Payment Callback Configuration

### 8.1 Provider status and boundary

- **The payment provider is not chosen — Pending #1** (SSLCommerz or Stripe; `AGENTS.md` §13;
  `PAYMENT_WORKFLOW.md` §17). Everything provider-specific is pending: callback mechanism (IPN
  versus signed webhook), payload field names, signature/raw-body handling, acknowledgement format,
  credential variable names, sandbox/live flag, verification endpoint, callback/return URL
  configuration (**EV-4**) and `paymentMethod` values (`PAYMENT_WORKFLOW.md` §6.3;
  `ENVIRONMENT_VARIABLES.md` §8.2). This section therefore documents **capabilities and rules**, not
  final variable names or gateway URLs.
- **Fixed by the API contract:** the server notification route
  `POST /api/v1/payments/callback` (`API_DOCUMENTATION.md` endpoint 20). It is public at the HTTP
  level (gateway-originated, no user JWT) and is authenticated by verification, never by trust
  (`FR-191`; `PAYMENT_WORKFLOW.md` §8.1).
- **Payment code runs only in the Express deployment**, behind the gateway adapter
  (`server/src/services/payments/gateway.js` plus the chosen provider implementation; AD-11). All
  gateway credentials are Express-only server-side secrets. The browser receives only `gatewayUrl`
  and is redirected to the gateway-hosted payment page; CaterPro never collects card data and the
  client environment needs no gateway variable (`ENVIRONMENT_VARIABLES.md` §8.1).
- **Sandbox versus live is selected per environment by configuration:** local/test/staging use
  sandbox credentials; production uses the provider configuration required by `NFR-044`. Never mix
  environments and never use live card data in tests (`SECURITY_GUIDELINES.md` §10.1 rule 6;
  `TESTING_STRATEGY.md` §20.2).

### 8.2 Gateway configuration capabilities

All rows are capability descriptions. Placeholder names are **not** adopted variable names; final
names and configuration locations are added to `ENVIRONMENT_VARIABLES.md` and `server/.env.example`
(names only) after **#1** and **EV-4** are recorded.

| Capability | Production configuration (placeholder) | Where configured | Status / reference |
|---|---|---|---|
| Server notification URL (IPN / webhook) | `https://<api-host>/api/v1/payments/callback` — `POST`, HTTPS, publicly reachable, no auth redirect | Gateway dashboard/settings and/or Express environment, depending on provider | Route fixed by the API contract; mechanism and configuration location **Pending #1 / EV-4**. Must be the deployed API origin |
| Payment verification endpoint | Provider's production verification API over HTTPS — `<gateway-verification-endpoint>` | Express gateway adapter (configuration/env) | **Pending #1**; never taken from callback input (`SECURITY_GUIDELINES.md` §13.3) |
| Gateway account identifier / store ID | `<gateway-store-id>` | Express hosting secret settings only | **Pending #1** (final name confirmed then) |
| Gateway API password / secret key | `<gateway-secret-key>` or `<gateway-store-password>` | Express hosting secret settings only | **Secret**; **Pending #1** |
| Webhook / IPN signing secret | `<webhook-signing-secret>` where the provider signs notifications (SSLCommerz-style IPN validation uses store credentials plus a verification call — confirm with #1) | Express hosting secret settings only | **Secret**; **Pending #1** |
| Raw-body / signature handling | Adapter-level; for providers that sign the raw body, that route must preserve the raw body before JSON parsing | Express app/adapter | Provider-specific; **Pending #1** (`PAYMENT_WORKFLOW.md` §8.1; `SECURITY_GUIDELINES.md` §13.3) |
| Sandbox vs live mode | `<true-or-false>`-style flag (SSLCommerz-style) or separate test/live credentials per environment (Stripe-style) | Express hosting environment settings | **Pending #1 / EV-4**; production must run the configuration required by `NFR-044` and must never silently run in the wrong mode |
| Browser return URLs (success / failure / cancel) | Client result pages on `https://<client-domain>` — `<client-result-url>` placeholder; exact paths decided with client routes | Gateway dashboard/settings and/or adapter | Provider-specific; **EV-4**. Presentation only — result pages show status read from the API (`FR-191`, `FR-192`) |
| Verification / gateway request timeout | `<timeout-in-milliseconds>` | Express gateway adapter | **Pending #1** (`SECURITY_GUIDELINES.md` §7.2) |
| Success acknowledgement | The acknowledgement response the provider expects (status/body) | Express adapter | **Pending #1** (`PAYMENT_WORKFLOW.md` §6.3) |

### 8.3 Callback processing rules the deployment must support

| Rule | Requirement in production | Reference |
|---|---|---|
| Verify before any state change (V1, V4) | For every callback, validate the provider's signature where offered **and** perform a direct server-to-server verification call to the configured gateway endpoint over HTTPS; the callback body alone never proves payment | `FR-191`; `PAYMENT_WORKFLOW.md` §7 |
| Transaction lookup (V2) | Look up by `transactionId`; unknown transaction → no state change (`404`, or `200` without processing if the provider expects it — **#1**) | `PAYMENT_WORKFLOW.md` §8.2 |
| Pending guard and idempotency (V3) | Only a `pending` transaction can become `paid`. Repeat or delayed success callback → `200` idempotent acknowledgement, no second write. Callback for an already `failed` transaction → no write through the pending guard; reconciliation is **Pending Q9** | `FR-190`, `FR-199` |
| Gateway confirmation (V4) | The verification response must confirm success for this transaction and reference; use the verification response, not callback fields alone | `PAYMENT_WORKFLOW.md` §7.1 |
| Amount and currency match (V5, V6) | Gateway amount must equal stored transaction amount and stored `booking.totalAmount`; currency must equal the stored currency (BDT — **Pending Q10**). Any mismatch is never accepted as partial or full payment: transaction `failed`, booking unchanged, incident flagged | `FR-196`; `PAYMENT_WORKFLOW.md` §7.1 |
| Booking still completed (V7) | Otherwise refuse settlement | `FR-186` |
| Single paid transaction (V8) | No other paid transaction for the booking; enforced by the partial unique index `{ booking: 1 }` where `status: 'paid'` — the index must exist in the production database (§5.4) | `FR-199`; `SECURITY_GUIDELINES.md` §13.3 |
| Single winning write (V9) | Conditional `pending → paid` update must modify exactly one document; only then is the booking payment mirror updated. Zero modified documents → idempotent acknowledgement, no write | `PAYMENT_WORKFLOW.md` §7.2; `SECURITY_GUIDELINES.md` §13.3 |
| Verified failure / cancellation | Transaction `pending → failed`, `booking.paymentStatus = "failed"`; the booking stays `completed` and remains unpaid — a new attempt follows the pending-attempt rules | `PAYMENT_WORKFLOW.md` §8.2; `FR-189` (status list) |
| Invalid signature, malformed or forged callback | No state change; `400`/`401`; incident logged without secrets or raw payloads | `SECURITY_GUIDELINES.md` §13.3; `SEC-27` |
| Verification endpoint unreachable | Transaction stays `pending`, booking unchanged; error response per adapter so the gateway may retry (`502`/adapter error) | `PAYMENT_WORKFLOW.md` §8.2; `SECURITY_GUIDELINES.md` §13.3 |
| Retries | Gateways may retry notifications; repeated valid callbacks must remain idempotent. Exact acknowledgement/retry behaviour is provider-specific | **Pending #1** (`PAYMENT_WORKFLOW.md` §6.3) |
| No manual override | No manager/admin endpoint and no environment variable can set `Paid` (`RST-004`, `FR-198`); no amount, price or currency environment variables exist; no refund configuration exists (**Pending #8**); no secret or raw callback is logged (`SECURITY_GUIDELINES.md` §13.4) | `PAYMENT_WORKFLOW.md` §15; `SECURITY_GUIDELINES.md` §13.4 |
| Abandoned pending attempts | How long a `pending` attempt stays active and how it is reconciled is **Pending Q8** — until decided, an abandoned attempt may block a new attempt with `409` | `PAYMENT_WORKFLOW.md` §17 |

### 8.4 Network and availability requirements for callbacks

- The callback URL must be reachable from the public internet over HTTPS with a valid certificate —
  no login page, no HTML redirect and no IP restriction that excludes the gateway (unless the
  provider publishes stable source ranges; provider-specific, **#1 / SG-5**).
- The Express host must **not** sleep idle instances, scale to zero or apply proxy timeouts shorter
  than the callback + verification path (verification runs inside the callback request up to the
  adapter timeout — **#1**). Hosting that cannot guarantee this is unsuitable (**DG-1**).
- The callback route must exist on the same API origin that the client uses and must stay stable
  across deployments. Do not create a separate "callback-only" host or path unless it is recorded in
  `API_DOCUMENTATION.md`, `PAYMENT_WORKFLOW.md` and this guide first.
- If the chosen host provides a WAF, DDoS protection or edge rules (**SG-5**), confirm they do not
  block the gateway's `POST` and do not rate-limit legitimate retries.
- The browser may return to the client origin before the callback has been processed. Result pages
  must display only the status reported by the API (pending/awaiting until verified) and must never
  infer success from the redirect or query string (`FR-191`, `FR-192`; `PAYMENT_WORKFLOW.md` §9).
- The browser return URLs in the gateway configuration must point at the deployed client origin; a
  return URL pointing at localhost or a preview deployment is a configuration defect.

### 8.5 Payment production verification checklist

- [ ] **#1** is recorded: credential names, sandbox/live flag, callback/return URL configuration,
      signature/raw-body handling and timeout are written into `PAYMENT_WORKFLOW.md`,
      `ENVIRONMENT_VARIABLES.md` and `server/.env.example` (names only) — including **EV-4**.
- [ ] The gateway's notification URL is exactly
      `https://<api-host>/api/v1/payments/callback` (HTTPS, `POST`).
- [ ] Browser return URLs point at the deployed client origin; the result pages show status from the
      API only.
- [ ] Production gateway credentials exist only in the Express environment — not in the Next.js
      environment, client bundle, repository, logs or README.
- [ ] One controlled end-to-end payment on the live deployment with the chosen provider
      configuration: Completed booking → Pay → gateway-hosted page → redirect back → callback
      received and verified server-side → `paid` only after verification → booking `paymentStatus`
      updated → visible in customer, manager and admin views (`NFR-044`, `ACC-15`, `PAY-29` once
      **#1** is unblocked).
- [ ] A failed/cancelled attempt results in a `failed` transaction for the booking and leaves the
      booking `completed` (`PAYMENT_WORKFLOW.md` §8.2; `FR-189`).
- [ ] Repeat or delayed valid callback → `200` idempotent, no second `paid`; concurrent callbacks
      leave exactly one `paid` (index present; V8–V9).
- [ ] In a controlled test configuration, a forged callback with an invented `transactionId` changes
      nothing, an amount/currency mismatch is never marked paid, and hand-editing the browser return
      URL changes nothing (`SEC-27`, `FR-191`).
- [ ] Logs, responses and the database contain no raw gateway payload, signature, store password,
      secret key or card data (`SEC-30`; `PAYMENT_WORKFLOW.md` §15).

---

## 9. CORS and Domain Configuration

### 9.1 Origins in production

- **CORS is a browser policy, not authentication.** It decides whether JavaScript loaded from the
  client origin may read responses from the API origin; scripts, curl and server-side tools ignore
  it. The real control is `verifyToken` → `requireRole` → ownership checks
  (`SECURITY_GUIDELINES.md` §11.1).
- **Two public HTTPS origins** exist in the planned topology: the client origin
  `https://<client-domain>` (Next.js pages + BetterAuth `/api/auth/*`) and the API origin
  `https://<api-host>` (Express `/api/v1/*`). Whether they are separate hosts or subdomains of one
  registrable domain is **Pending DG-2**; either layout works as long as every origin value below is
  exact.
- **API calls are cross-origin Bearer-token requests.** `lib/api.ts` sends
  `Authorization: Bearer <JWT>` and never sets `credentials: "include"`; the BetterAuth session
  cookie stays on the client origin and is never sent to Express (`AUTHENTICATION.md` §7;
  `SECURITY_GUIDELINES.md` §11.2). No cross-origin cookie sharing is configured or needed.
- **No wildcard origins anywhere:** not in Express CORS, not in BetterAuth `trustedOrigins`, not in
  Google OAuth redirect URIs, not in gateway return URLs. The production origin is exactly
  `https://<client-domain>` — never `http://`, never `localhost`, never a preview deployment URL,
  never a wildcard subdomain (`SECURITY_GUIDELINES.md` §11.2–§11.3; `SEC-21`).

### 9.2 Express CORS configuration

The Express CORS middleware (mounted before routes and error handling) follows
`SECURITY_GUIDELINES.md` §11.2:

| Aspect | Production requirement |
|---|---|
| Allowed origin | Exactly one origin, read from the server environment (`CLIENT_ORIGIN`, working name — `ENVIRONMENT_VARIABLES.md` §5.2): `https://<client-domain>`. Scheme + host + port must match exactly; no trailing slash, no path |
| Forbidden origin forms | `origin: "*"`, `origin: true`, reflecting the request's `Origin` header, substring/regex matching, wildcard subdomains, `localhost` or preview URLs in production |
| Allowed methods | `GET, POST, PATCH, DELETE` plus the automatic `OPTIONS` preflight only |
| Allowed headers | `Content-Type`, `Authorization` only; do not reflect arbitrary requested headers |
| Credentials | Do **not** enable `Access-Control-Allow-Credentials`; the API uses an explicit Bearer token, not cookies |
| Preflight | `OPTIONS` is answered by the CORS middleware without requiring a JWT and returns no data; the actual request still passes `verifyToken` |
| Error responses | CORS headers are present on `4xx`/`5xx` responses too, so the allowed-origin browser sees the JSON error envelope instead of an opaque CORS failure (`NFR-040`) |
| Disallowed origins | No `Access-Control-Allow-Origin` header is returned; browser requests from other origins are blocked by the browser, and non-browser requests are stopped by `verifyToken` |
| Local development | The local client URL (`http://localhost:3000`) is allowed only in the local environment, never in production |

The CORS configuration is Express-only. The Next.js deployment does not enable permissive CORS on
its own routes; BetterAuth origin checking is handled by `trustedOrigins` (§7.2).

### 9.3 Origin consistency matrix

Every row below must carry the same production origin or a value derived from it. A mismatch in any
row produces the symptoms in §12.2.

| Setting | Where it is set | Production value | Notes |
|---|---|---|---|
| `CLIENT_ORIGIN` *(working name)* | Express hosting environment | `https://<client-domain>` | Single CORS allowlist origin |
| `BETTER_AUTH_URL` | Next.js **and** Express hosting environments | `https://<client-domain>` | Origin only; Express derives `${BETTER_AUTH_URL}/api/auth/jwks` |
| BetterAuth `trustedOrigins` | Next.js code configuration (`client/lib/auth.ts`) | `https://<client-domain>` | Code setting, not an environment variable; local origin only in local dev |
| BetterAuth base URL inside the Next.js auth client | Code configuration / browser-relative calls | The client's own origin | Auth calls go to `/api/auth/*` on the same origin |
| Google OAuth **Authorized JavaScript origin** | Google Cloud Console, production OAuth client | `https://<client-domain>` | Exact match |
| Google OAuth **Authorized redirect URI** | Google Cloud Console, production OAuth client | `https://<client-domain>/api/auth/...` (exact callback path from the pinned BetterAuth version — **SG-3**) | No wildcard; no localhost path in the production client |
| `NEXT_PUBLIC_API_URL` | Next.js hosting environment **before the build** | `https://<api-host>/api/v1` (final format **EV-1**) | Public; inlined at build time; rebuild after change |
| Gateway server notification URL | Gateway dashboard/configuration (and/or Express env — **EV-4**) | `https://<api-host>/api/v1/payments/callback` | Fixed route; `POST` over HTTPS; **Pending #1** |
| Gateway browser return URLs | Gateway configuration (**EV-4**) | `https://<client-domain>/...` — result pages to be named with the client routes | **Pending #1**; presentation only |
| MongoDB connection | `MONGODB_URI` on both deployments | Same `<cluster-host>` and `<database-name>` | Not an HTTP origin; §5 |

### 9.4 Domains, HTTPS, TLS and proxy considerations

| Topic | Requirement / consideration | Status |
|---|---|---|
| Custom domains and DNS records | The client and API hostnames are chosen during PH-12 and pointed at the hosting platforms through their documented DNS records. Record values depend on the hosts | **Pending DG-1 / DG-2** — no domain or DNS record is assumed |
| TLS certificates | Valid certificates for `https://<client-domain>` and `https://<api-host>`; managed by the hosting provider or, on a self-managed server, provisioned and renewed explicitly. No self-signed certificate in production | Mechanism follows hosting choice (**DG-1**); HTTPS required |
| HTTP → HTTPS | Plain HTTP requests to the public site are redirected to HTTPS at the host; HTTPS-only everywhere (client, auth, API, JWKS, gateway, AI) | `SECURITY_GUIDELINES.md` §7.1 |
| Callback must not rely on a redirect | Configure the gateway notification URL with `https://` directly. Do not let the callback URL hit an HTTP→HTTPS redirect: redirected `POST` requests may be replayed as `GET` or lose their body/signature | §8.4; **#1** |
| HSTS | `Strict-Transport-Security` with `max-age` and `includeSubDomains` is recommended, but the exact value and where it is emitted depend on confirmed HTTPS coverage for every subdomain | **Pending SG-5**; do not set HSTS for hosts that are not yet HTTPS-only |
| Reverse proxy and client IP | Whether the hosting platform terminates TLS at a proxy and how Express learns the client IP (`trust proxy` or equivalent) must match the actual topology; enabling trust blindly lets clients spoof `X-Forwarded-*` headers and defeats IP-based limits | **Pending SG-5**; **EV-3** (proxy/TLS settings are hosting configuration unless stated otherwise) |
| Security headers | Recommended: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` or CSP `frame-ancestors 'none'`, a restrictive Content-Security-Policy, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`; remove `X-Powered-By`. Exact set, CSP and mechanism (manual headers vs. dependency) | **Pending SG-1**; not configured |
| Mixed content | No `http://` URL in production pages: API base, images (`next/image` and stored image URLs), scripts, fonts, styles must all be HTTPS. `remotePatterns` for `next/image` is an explicit allowlist of HTTPS hosts | `SECURITY_GUIDELINES.md` §7.1, §15.3; **#7**, **SG-1** |
| Redirects and rewrites | Hosting-level rewrites must not intercept `/api/auth/*` or dashboard routes; unknown `/api/v1/*` paths return the JSON 404 envelope (not HTML); unknown page routes return the custom 404 page | `API_DOCUMENTATION.md` §1; `FR-043`; `SECURITY_GUIDELINES.md` §7.1 |
| Edge rules | If the host offers WAF, DDoS or edge rate limiting, confirm it does not block the gateway callback or legitimate auth redirects | **Pending SG-5**; no such protection is configured or claimed |

### 9.5 Changing a domain or URL

Domain changes touch several systems at once. Follow this order, in reverse for a rollback (§13.3):

1. Record the new `<client-domain>` / `<api-host>` layout (**DG-2**).
2. Register the new exact production redirect URI (and JavaScript origin) on the production Google
   OAuth client; remove obsolete entries once the old origin is retired.
3. Update the gateway's notification URL and browser return URLs once **#1** is decided.
4. Update Next.js hosting variables (`BETTER_AUTH_URL`; `NEXT_PUBLIC_API_URL` if the API host changed),
   update `trustedOrigins` in code if the client origin changed, then rebuild and redeploy the client
   (`NEXT_PUBLIC_*` is baked in at build time).
5. Update Express hosting variables (`BETTER_AUTH_URL`, `CLIENT_ORIGIN`) and redeploy Express.
6. Re-run the §11 smoke checks and confirm §9.3 again.
7. Retire the old origin: remove it from hosting configuration, allowlists and provider consoles.
   Changing the client origin signs users out of cookies scoped to the old origin, which is expected.

### 9.6 CORS and domain checklist

- [ ] `CLIENT_ORIGIN`, `BETTER_AUTH_URL`, `trustedOrigins`, Google redirect origin and gateway return
      hosts all equal `https://<client-domain>` (matrix §9.3).
- [ ] Preflight `OPTIONS /api/v1/packages` from `https://<client-domain>` returns the configured
      origin, the allowed methods and only `Content-Type`/`Authorization`; no
      `Access-Control-Allow-Credentials`.
- [ ] A request with `Origin: https://<other-origin>` (for example `https://untrusted.example`)
      receives no `Access-Control-Allow-Origin` header and cannot read data through the browser
      (`SEC-21`).
- [ ] `4xx`/`5xx` responses to the allowed origin still carry the CORS header so the JSON error is
      readable (`NFR-040`).
- [ ] HTTPS works on both hosts with valid certificates; plain HTTP redirects to HTTPS; no mixed
      content or browser security warnings (`SEC-33`).
- [ ] Google login completes with the production redirect URI; callbacks with any other origin fail
      (`SECURITY_GUIDELINES.md` §11.3).
- [ ] Unknown API path returns JSON 404; unknown page path shows the custom 404; no directory listing
      or framework debug page (`FR-043`).
- [ ] Security headers, HSTS, proxy trust and edge rules implemented per the recorded **SG-1** /
      **SG-5** decisions and verified after implementation.

---

## 10. Build and Start Commands (Not Yet Verified)

### 10.1 Status

**No build, install or start command is verified.** The repository contains no `client/` or
`server/` application, no `package.json`, no lockfile and no runtime version pin — those are created
in PH-01 (`DEVELOPMENT_ROADMAP.md`) and the applications in later phases. The commands below are the
**expected conventional npm commands**, shown only so that the hosting settings can be prepared
once the real package configuration exists. They must not be recorded in the README, hosting
dashboard or this document as verified until the procedure in §10.3 has been executed against the
actual files (**Pending DG-3**).

### 10.2 Expected commands — unverified placeholders

| Application | Directory | Expected install | Expected build | Expected start | Expected local dev | Runtime / entry expectation | Status |
|---|---|---|---|---|---|---|---|
| Next.js client | `client/` | `npm ci` against a committed lockfile | `npm run build` (Next.js production build; production `NEXT_PUBLIC_API_URL` present at build time) | `npm run start` (serves the production build; host `PORT` where required) | `npm run dev` — local development only, never production | Node version pinned by `engines` (exact version **DG-3**); must run the Next.js server runtime so `/api/auth/*` works | **Unverified — DG-3** |
| Express API | `server/` | `npm ci` against a committed lockfile | No compile step expected (plain JavaScript ES Modules) — confirm whether the hosting platform expects a build script | `npm start` — expected to run `node src/server.js` | Dev script and watch tool not yet defined | `"type": "module"`; Node `engines` pinned; `NODE_ENV=production` set in hosting environment; listens on host-assigned `PORT` | **Unverified — DG-3** |

Notes on the table:

- The exact script names are whatever `client/package.json` and `server/package.json` actually
  contain when scaffolded. If a different name is defined (for example `start:prod` or a combined
  script), use the defined script — do not invent one.
- `npm ci` is the expected deterministic install from the lockfile for both applications; whether
  the hosting platform runs its own install step from the lockfile is host-specific (**DG-1**).
- No Node.js version is stated here as fact; the version is fixed by the `engines` field and the
  host runtime setting when the packages are created (**DG-3**).
- For Vercel Functions, the Express preset selects the default-exported app in
  `cater-pro-server/src/app.js` instead of running `npm start`; no compile step is needed. This
  serverless path is implemented (§4.5) but remains **Unverified — DG-3** on a live host.

### 10.3 Verification procedure — to run once package configuration exists

1. Read `client/package.json` and `server/package.json`: record `scripts`, `engines`, `type` (server)
   and the package manager, and confirm a lockfile is committed for each.
2. Confirm the runtime version selected on each hosting platform matches the `engines` field and the
   lockfile was generated with a compatible Node/npm version.
3. Client build: run the build locally with a production-shaped `NEXT_PUBLIC_API_URL`
   (`https://<api-host>/api/v1` placeholder) and confirm the build succeeds from a clean checkout
   after `npm ci`.
4. Client start: run the production start script locally and confirm pages load, `/api/auth/*`
   responds on the server runtime (including `/api/auth/jwks`), and the process honours the port the
   platform requires.
5. Server start: run the start script locally with a local `.env` and confirm it connects to the
   database before listening, honours the configured port, and exits naming the missing variable
   only when a required variable is removed (`ERR-16`).
6. Confirm no production script runs a development server, watch mode, debugger flag, `--inspect`,
   hard-coded secrets or `NODE_ENV=development`.
7. Confirm `NEXT_PUBLIC_*` build-time values are supplied to the client build, and that server-only
   secrets are **not** passed as build arguments.
8. Record the verified commands, runtime versions and hosting settings in §10.4 and in the README
   setup section (`NFR-048`, `SUB-005`); then resolve **DG-3**.

### 10.4 Record of verified commands

Nothing has been verified. Fill this table only from the actual package configuration and a
successful recorded run.

| Application | Install command | Build command | Start command | Node version | Date / commit | Verified by |
|---|---|---|---|---|---|---|
| Next.js client | Not verified — no `client/package.json` exists | Not verified | Not verified | Not verified (**DG-3**) | — | — |
| Express API | Not verified — no `server/package.json` exists | Not verified (no build step expected) | Not verified | Not verified (**DG-3**) | — | — |

### 10.5 Hosting-setting cautions

- Do not run `next dev` or a watch-mode server in production.
- Build and start are separate steps: the client is built once (with `NEXT_PUBLIC_API_URL` present)
  and then started; the API is started directly. Do not rely on a build step at API start-up.
- Use the lockfile (`npm ci`) for installs; avoid unpinned `npm install` on the production host.
- Pass server-only secrets as **runtime** environment variables, never as build arguments that can
  appear in build logs or image metadata.
- Changes to server environment variables require a restart or new deployment to take effect;
  changes to `NEXT_PUBLIC_*` require a rebuild (exact host behaviour — **DG-1**; §6.5).
- If the repository uses one repository for both applications (**Pending RM-1**), configure each
  deployment's root directory (`client/` or `server/`) according to its verified settings.
- Full setup steps in the README are written from verified commands and variable names, with
  placeholders only (`NFR-048`, `ACC-16`).

---

## 11. Deployment Verification

### 11.1 Status and evidence rules

- **Nothing in this section has been run.** No deployment exists; every check below is planned and
  its status is **Not run**. Ticking a box requires a recorded execution and evidence from the
  deployed environment during PH-12 (`DEVELOPMENT_ROADMAP.md`; `TESTING_STRATEGY.md` §20.3).
- Evidence (screenshots, log excerpts, command output, network captures) must contain **no secrets**:
  no tokens, cookies, environment values, connection strings, gateway payloads or card data
  (`SEC-30`; `SECURITY_GUIDELINES.md` §17). Redact before storing in documentation or the submission.
- Verification uses the deployed production origin in a clean or incognito browser window, plus
  command-line checks where a browser cannot show headers or bodies (`ACC-15`, `SEC-21`,
  `SEC-33`).
- Production data and accounts are the real production records; the first Admin comes from the
  **SG-6** procedure and test/demo fixtures are not seeded into production (§5.2). Payment
  verification runs in the deployed environment as configured for the chosen provider
  (`NFR-044`, `ACC-15`).
- A check that cannot be executed because of an unresolved item (for example final payment
  credentials pending **#1**) is recorded as blocked with the decision reference — never as passed.

### 11.2 Verification order

Run in this order so a failure at one step is diagnosed before later steps depend on it:

1. **Deployment logs** — client build/start logs and API start logs show successful starts and no
   secrets (`SEC-30`, `ERR-16`).
2. **Public API over HTTPS** — `GET https://<api-host>/api/v1/categories` and
   `GET https://<api-host>/api/v1/packages` return the JSON success envelope.
3. **API 404 contract** — an unknown path such as `GET https://<api-host>/api/v1/does-not-exist`
   returns the JSON 404 envelope, not HTML or a stack trace (`SECURITY_GUIDELINES.md` §7.1).
4. **JWKS** — `GET https://<client-domain>/api/auth/jwks` returns public key material over HTTPS
   (`FR-027`; never private keys).
5. **Landing page** — `https://<client-domain>/` loads with no console errors, no CORS/404/504
   failures, no mixed content and no framework error page (`NFR-041`, `ACC-15`).
6. **Public routes and refresh** — `/packages`, `/packages/<id>`, `/about`, `/contact`, `/login`,
   `/register` load and survive a hard refresh; an unknown path shows the custom 404 (`NFR-042`,
   `FR-043`).
7. **Auth** — register (email/password), login, Google sign-up/login with the production redirect,
   logout (`FR-013`–`FR-023`); registration creates only a `customer` account.
8. **Session persistence** — after login, hard-refresh each private route of the signed-in role;
   the user stays signed in and is not bounced to `/login` (`NFR-043`, `ACC-05`).
9. **Authorization** — wrong-role pages lead to `/unauthorized`; direct API calls with no token,
   wrong role, another owner's resource, tampered/expired/`alg: none` tokens return `401`/`403`
   (`NFR-038`, `SEC-23`, `ACC-04`, `ACC-08`).
10. **Customer journey** — browse/filter/sort/paginate packages, submit a booking request, see the
    server-calculated total, cancel while `Pending`, track status, review a completed booking.
11. **Manager journey** — create/edit an own package with embedded menu items, accept/reject
    requests, advance `Confirmed → Preparation → In Progress → Completed`, view own events and
    revenue.
12. **Admin journey** — manager/customer management, categories, packages, bookings, transactions and
    aggregation-based overview.
13. **Payment end to end** — Completed booking → pay → gateway-hosted page → browser returns to the
    client result page → gateway callback received and verified server-side → `Paid` only after
    verification → shown in customer, manager and admin views; a failed/cancelled attempt leaves
    the booking payable (`NFR-044`, `FR-184`, `FR-190`–`FR-199`, `PAY-29`, §8.5).
14. **AI assistant** — customer sends a message; reply is grounded and the loading state is shown; no
    key appears in browser network traffic; a provider failure returns the documented generic
    message (`FR-200`–`FR-213`, `AI-10`).
15. **CORS from the browser origin** — login, dashboards, booking, payment and AI requests show no
    CORS error; preflight and negative-origin checks match §9.6 (`SEC-21`, `NFR-040`).
16. **Cookies and transport** — session cookie is `HttpOnly` + `Secure` + chosen `SameSite`; site is
    HTTPS-only; no mixed content; no JWT in web storage (`SEC-22`, `SEC-33`).
17. **No secrets exposed** — scan the built client bundle, browser network responses and API/client
    logs for secrets and provider keys (`SEC-13`, `SEC-20`, `SEC-30`, `RST-013`); error responses are
    generic in production (`SEC-31`, `NFR-033`).
18. **Database integrity** — production indexes exist, including the partial unique `paid` index on
    `transactions` (§5.4, **DG-4**); a second paid write is rejected.

### 11.3 Requirement-linked checks

Command-line examples use placeholders only; run them from a trusted terminal and never paste
secrets into shared output.

| # | Check | Suggested method | Reference | Status |
|---|---|---|---|---|
| 1 | Live link loads without errors | Clean browser at `https://<client-domain>/`; console/network clean | `NFR-041`, `ACC-15` | Not run |
| 2 | No CORS errors in production | Browser flows from the client origin; preflight check with `curl -i -X OPTIONS https://<api-host>/api/v1/packages` with `Origin: https://<client-domain>` | `NFR-040`, `SEC-21` | Not run |
| 3 | Foreign origin receives no allow header | Same `curl` with `Origin: https://untrusted.example`; check response headers | `SEC-21`, `SECURITY_GUIDELINES.md` §11.2 | Not run |
| 4 | No 404 on valid routes/refresh | Hard-refresh every public and private route; deep-link directly | `NFR-040`, `NFR-042` | Not run |
| 5 | Unknown API path → JSON 404 | `curl -i https://<api-host>/api/v1/does-not-exist` | `SECURITY_GUIDELINES.md` §7.1 | Not run |
| 6 | No 504 on normal flows; AI timeout only documented 504 | Exercise public/private/booking/payment flows; AI timeout path returns documented `504` (`AI` service took too long) while provider failures return `502` | `NFR-040`, `AI-10` | Not run |
| 7 | Public API smoke | `curl -i https://<api-host>/api/v1/categories` and `/packages` return success envelopes over HTTPS | `API_DOCUMENTATION.md` endpoints 1, 5 | Not run |
| 8 | JWKS reachable, public keys only | Open `https://<client-domain>/api/auth/jwks`; confirm no private material/config | `FR-027`, `SECURITY_GUIDELINES.md` §11.3 | Not run |
| 9 | Register/login/logout work | Browser flows for email/password and Google with the production redirect | `FR-013`–`FR-023`, `NFR-038`, `ACC-15` | Not run |
| 10 | Signed-in refresh does not bounce to login | Login, hard-refresh each private route, confirm session continues | `NFR-043`, `ACC-05` | Not run |
| 11 | Role isolation (UI and API) | Visit other roles' URLs; call another role's/owner's API endpoints with the current token | `NFR-038`, `ACC-04`, `ACC-08`, `SEC-23`, `SEC-28` | Not run |
| 12 | Protected API rejects missing/bad/deactivated tokens | `curl -i` without `Authorization`, with tampered/expired token; deactivate a test manager and retry | `SEC-23`, `AUTHENTICATION.md` §11.1 | Not run |
| 13 | Customer/manager/admin journeys | Execute `ACC-01`–`ACC-03` on the live URL with production accounts | `ACC-01`–`ACC-03` | Not run |
| 14 | Payment works in deployed environment | Controlled end-to-end run per §8.5; booking remains "Awaiting Payment" until verified `paid` | `NFR-044`, `FR-184`, `FR-195`, `PAY-29`, `ACC-15` | Not run (blocked by **#1** until recorded) |
| 15 | Payment callback security | Controlled forged/mismatched/replayed callback checks; repeat callback idempotent | `FR-190`, `FR-191`, `FR-198`, `FR-199`, `SEC-27` | Not run |
| 16 | AI assistant works and is rate limited | Customer chat request; burst above configured threshold returns `429` with the documented message | `FR-200`–`FR-213`, `AI-10`, `AI-11`, `SEC-29` | Not run (threshold **AI-1** pending) |
| 17 | Session cookie attributes and HTTPS | Browser devtools: cookie `HttpOnly`, `Secure`, chosen `SameSite`; page and API over HTTPS; no mixed content | `SEC-22`, `SEC-33` | Not run |
| 18 | No secrets in bundle, responses or logs | Bundle/source-map grep; network inspection; API and Next.js logs; env audit | `SEC-13`, `SEC-20`, `SEC-30`, `RST-013` | Not run |
| 19 | Generic production errors | Force a `500`/malformed JSON; response has the envelope without stack trace or internals | `NFR-033`, `SEC-31` | Not run |
| 20 | Missing variable fails fast with name only | Remove a required variable in a non-production environment; process exits naming the variable only | `ERR-16` | Not run |
| 21 | Security headers / CSP | Inspect response headers against recorded **SG-1** / **SG-5** decisions; confirm `X-Powered-By` absent | `SECURITY_GUIDELINES.md` §7.4 | Not run (blocked by **SG-1**/**SG-5** until recorded) |
| 22 | Production indexes present | Inspect indexes in the production database (partial unique `{ booking: 1 }` where `status: "paid"`, unique `transactionId`, unique review `booking`, unique category `name`) | `FR-190`, `FR-199`, `DG-4` | Not run |
| 23 | No `/health` assumption | Do not probe a health endpoint; readiness is observed through the public endpoints/process logs unless an endpoint is added to `API_DOCUMENTATION.md` first | `DEVELOPMENT_ROADMAP.md` PH-02 task 9 | Not run |

### 11.4 Production acceptance sign-off (`ACC-15`, `ACC-16`, `SUB-001`–`SUB-007`)

This is the PH-12 gate. None of these items is checked.

- [ ] **Live link** — `https://<client-domain>` opens from a clean/incognito browser with no console
      errors, no CORS/404/504, no mixed content (`NFR-041`, `SEC-33`, `ACC-15`).
- [ ] **Refresh** — every public and private route survives a hard refresh and deep link
      (`NFR-042`).
- [ ] **Session persistence** — a logged-in user is not redirected to `/login` when refreshing a
      private route (`NFR-043`, `ACC-05`).
- [ ] **Auth + authorization in production** — email/password and Google auth work with deployed
      origins; logout works; role guards and Express authorization hold live for all three roles
      (`NFR-038`, `ACC-04`, `ACC-08`).
- [ ] **Payment in production** — completed booking paid end to end through the configured gateway
      with server-side verification and no duplicate `paid` (`NFR-044`, `SUB-007`).
- [ ] **AI assistant** — answers from live package data; key not exposed (`FR-210`, `RST-013`).
- [ ] **No secrets** — repository, client bundle, responses and logs contain none; `.env` files are
      not committed; `.env.example` lists names only (`SEC-20`, `ACC-16`, `NFR-036`, `NFR-037`).
- [ ] **README** — project name, purpose, live URL, key features, npm packages used, setup steps and
      Admin credential **placeholders** (`NFR-048`, `SUB-005`).
- [ ] **Commit history** — at least 20 meaningful client-side and 12 meaningful server-side commits
      with descriptive messages in the submitted repositories (`NFR-045`–`NFR-047`, `SUB-006`).
- [ ] **Submission fields** — Admin email, Admin password, live site link, GitHub repository link
      for the server and GitHub repository link for the client; the Admin credentials actually log
      in to the live site with the Admin role (`SUB-001`–`SUB-004`, `SUB-007`). Credentials go only
      in the submission form — never in the repository, README or this document.
- [ ] **Optional scope excluded** — no optional feature (`OPT-001`–`OPT-004`) is claimed unless
      explicitly selected and working (`AGENTS.md` §14).
- [ ] **Sign-off** — evidence recorded without secrets; open blockers listed honestly with decision
      references.

---

## 12. Common Deployment Issues

Symptom → likely cause → what to check and fix. No entry is a claim that the issue occurred; this is a
diagnostic checklist for when the deployed environment is tested in PH-12. Never paste secrets,
tokens, cookies, full connection strings or raw gateway payloads into logs, tickets or chat while
diagnosing.

### 12.1 Build, start and runtime issues

| Symptom | Likely cause | What to check / fix |
|---|---|---|
| Client build fails or the site calls the wrong API after deployment | `NEXT_PUBLIC_API_URL` missing or wrong at build time; variable changed after the build | Set `https://<api-host>/api/v1` (final format **EV-1**) in the Next.js build environment, rebuild and redeploy. It is inlined at build time; changing it at runtime does nothing (§3.2) |
| API exits immediately at start; log names one variable | Required environment variable missing or invalid in Express hosting settings | Set the named variable only (`ERR-16`); do not bypass validation or add fallback secrets; redeploy/restart |
| API exits at start naming a variable even though it looks set | Value set on the wrong deployment (Next.js instead of Express or vice versa), or a value with trailing slash, quotes or spaces for a URL/origin | Compare against the §6.3 matrix and §9.3; origins have no trailing slash or path; never print the value to debug |
| Live URL shows the hosting provider's placeholder or a 404 | Wrong root directory or wrong build/start settings for a monorepo layout (**RM-1**); commands guessed rather than read from `package.json` | Set the root directory to `client/` (or the decided layout) and use only verified commands (§10.3, **DG-3**) |
| API unreachable or host returns 502/503 for every request | Process not started, crashed on database connection, listening on the wrong port or bound to the wrong interface compared with what the platform routes to | Read start logs; confirm the app honours the host-assigned `PORT` and binds as the platform requires; confirm the start command is the verified one (§10) |
| Host-level 504 on API requests (outside the documented AI timeout) | Proxy/edge timeout waiting for the API: sleeping/scale-to-zero instance, hung database call, event loop blocked, or a gateway/AI call without the planned timeout | Confirm the host keeps the API always available and its request timeout fits the callback + verification path (§8.4); review logs for stalls; check configured timeouts (**AI-2**, **#1**). The API's documented gateway/AI failures return `502`; `504` is documented only for AI provider timeout (`API_DOCUMENTATION.md`) |
| Host-level 504/timeout on `POST /api/v1/payments/callback` | Callback path sleeps, scales to zero, or exceeds the host timeout while the gateway verification request runs | Treat the host as unsuitable unless fixed (§8.4, **DG-1**); keep the API warm/always-on; check adapter timeout (**#1**) |
| Stale behaviour after changing an environment variable | Many hosts apply environment changes only on a new deployment; server values may not be re-read in a running process | Create a new deployment/restart the affected service and verify; for `NEXT_PUBLIC_*` a rebuild is mandatory (§6.5) |
| Build/install fails with lockfile mismatch | Lockfile out of date with `package.json` or not committed | Run install locally, commit the updated lockfile; use `npm ci` in deployment (**DG-3**) |
| Node runtime warnings or failures | Host Node version differs from the version the packages were developed/pinned against | Pin `engines` in both packages and set the host runtime to match (**DG-3**) |

### 12.2 CORS, domain, HTTPS and authentication issues

| Symptom | Likely cause | What to check / fix |
|---|---|---|
| Browser console: no `Access-Control-Allow-Origin` header, or CORS error on API calls | `CLIENT_ORIGIN` missing or not an exact match: trailing slash, `http` vs `https`, `www.` vs apex host, different port, or Express not redeployed after the change | Set `CLIENT_ORIGIN` to exactly `https://<client-domain>` and redeploy Express; never change it to `*` or reflect origins |
| Preflight fails: header `authorization` not allowed | CORS allowed headers do not include `Authorization`, or the preflight is blocked before CORS middleware runs | Allow `Content-Type` and `Authorization` only; mount CORS before route/auth middleware and error handling (§9.2) |
| Browser shows only a CORS error instead of the expected 401/403/500 | CORS headers missing on error responses | Apply CORS headers consistently to error responses (`SECURITY_GUIDELINES.md` §11.2; `NFR-040`) |
| Requests from a preview deployment URL fail CORS or auth | Previews are not production origins and are intentionally not allowlisted | Do not add preview URLs to production allowlists; use a properly isolated environment decision (**DG-5**, `SECURITY_GUIDELINES.md` §11.2) |
| Mixed-content errors; API calls blocked on the HTTPS page | `NEXT_PUBLIC_API_URL` is `http://` or was built before the URL was corrected; an image or asset URL is `http://` | Use HTTPS for the API base and all assets; rebuild the client; check image URLs against `remotePatterns` allowlist (**#7**, **SG-1**) |
| Every protected API call returns `401` even with a freshly issued token | Express cannot reach `${BETTER_AUTH_URL}/api/auth/jwks` (wrong `BETTER_AUTH_URL`, path wrong, client unreachable), JWT issuer/audience/verification settings differ between BetterAuth and Express, or the client does not attach `Authorization` | Open `https://<client-domain>/api/auth/jwks` in a browser; confirm `BETTER_AUTH_URL` is identical on both deployments and is only the origin; confirm verification parameters match (**SG-3**); confirm `lib/api.ts` sends `Authorization: Bearer <JWT>` |
| Logged-in user is bounced to `/login` on a private-route hard refresh | Cookie not persisted or not sent: `Secure` cookie on an HTTP origin, cookie domain/path or origin mismatch (`BETTER_AUTH_URL` not equal to the deployed origin), `SameSite` setting incompatible with the flow, or the route guard redirects before the session finishes loading | Inspect the cookie in browser devtools (don't share it); set `BETTER_AUTH_URL` to the exact client origin; verify cookie flags from **SG-3**; make guards wait for the session state (`FR-022`, `NFR-043`; `SEC-22`) |
| Google login fails with `redirect_uri_mismatch` | Production OAuth client lacks the exact redirect URI on `https://<client-domain>`, or was given a localhost/wildcard URI; wrong `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` pair | Copy the exact callback redirect URI required by the pinned BetterAuth version (**SG-3**) into the production Google OAuth client; keep https, no wildcard; confirm credentials belong to that client |
| Auth callback rejected, origin/state error | `trustedOrigins` does not contain `https://<client-domain>`, or `BETTER_AUTH_URL` differs from the browser origin | Add the exact deployed origin to `trustedOrigins` (code), align `BETTER_AUTH_URL`, redeploy (§7.2; `SECURITY_GUIDELINES.md` §11.3) |
| Users unexpectedly signed out after a redeploy or on some requests | `BETTER_AUTH_SECRET` differs between instances/deployments, was regenerated, or was rotated | Keep one persistent production secret in the hosting settings; any change invalidates sessions/tokens, so treat as a deliberate rotation (§6.6, **SG-10**) |
| Refresh or direct deep link on `/dashboard/...` returns a 404, while in-app navigation works | The deployment is not serving the Next.js server runtime correctly (static-only serving or wrong routing/preset), or host rewrites intercept the route | Deploy as the Next.js server runtime with verified settings; no rewrites on `/api/auth/*` or dashboard routes (`NFR-042`, `NFR-043`) |
| A valid `/api/v1/...` path returns HTML or a host 404 instead of the API envelope | Reverse proxy/rewrite strips the `/api/v1` prefix or sends the path to the client app; or the route is not mounted at the same base path | Test known public endpoints; fix host routing so `/api/v1/*` reaches Express intact; unknown paths must hit `notFound` and return the JSON 404 envelope |
| Same-site works on `www` host but API rejects origin | The browsers use two host variants of the client and only one is allowlisted | Standardise on one canonical `https://<client-domain>`; redirect the other variant at the host if desired, never allowlist both silently (**DG-2**) |

### 12.3 Database, payment, AI and security issues

| Symptom | Likely cause | What to check / fix |
|---|---|---|
| API fails at startup connecting to MongoDB, or queries time out | `MONGODB_URI` wrong/missing, password special characters not URI-encoded, database user lacks read/write on the database, network allowlist does not include the deployment's egress IP, TLS/driver options wrong | Correct the connection string in the hosting secret settings (never log it); verify the least-privilege user, network rules and TLS per §5; confirm the DB host is reachable from the deployment's network |
| Login succeeds in the client but the API does not find the user, or dashboards look empty for valid data | The Next.js and Express deployments point at different databases | Set the same production `MONGODB_URI` in both deployments and redeploy both (§5.3, §6.4) |
| `500` on booking/review/category/payment writes, especially under concurrency | Required unique or partial unique indexes are missing or not provisioned in production (**DG-4**) | Verify indexes in the production database (§5.4); provision them via the recorded mechanism; confirm duplicate-key errors are mapped to `409` where documented |
| No Admin can log in on the live site | First-Admin bootstrap (**SG-6**) was not performed in the production database; a local/test admin exists only locally | Run the recorded **SG-6** procedure against production; never seed demo data or a default/committed password; submitted credentials must be real production Admin credentials (`SUB-001`) |
| `POST /api/v1/payments/initiate` returns `502` "Payment gateway is temporarily unavailable" | Gateway credentials missing, wrong, in the wrong mode for the environment, or the provider is unreachable/timed out | Verify Express payment config against the recorded **#1** names (without printing secrets); confirm outbound HTTPS to the provider; check adapter timeout (**#1**) |
| Payment completed on the gateway page but the booking stays "Awaiting Payment" / transaction `pending` | Callback never reached the API: gateway notification URL points to the wrong host/path, HTTP→HTTPS redirect converted the `POST`, auth/edge rule blocked it, host was asleep, or the verification call failed | Confirm the gateway notification URL is exactly `https://<api-host>/api/v1/payments/callback`; look for the callback in API logs; confirm public reachability and no redirect/auth on the route; confirm the verification request succeeds (§8.4) |
| Callback returns `400`/`401`/`502` or is rejected | Signature/raw-body handling wrong for the provider, verification mismatch (wrong credentials or sandbox/live mix), unknown `transactionId`, or verification endpoint unreachable | Fix the adapter/config per **#1**; **never disable verification or mark payments paid manually** (`FR-198`, `RST-004`); check logs contain no raw payload or secret (`SECURITY_GUIDELINES.md` §13.4) |
| Paid status not reflected on one dashboard | Stale browser state, split databases, or a UI that does not re-read the authoritative API status | Confirm the database record through the API/DB; ensure result pages read status from the API (`FR-191`, `FR-192`); apply `Cache-Control: no-store` on authenticated responses as recommended (`SECURITY_GUIDELINES.md` §7.3) |
| AI assistant returns `502` "AI service is temporarily unavailable" | `AI_API_KEY` missing/invalid, provider or model misconfigured, provider 5xx/timeout/auth failure, safety block, quota exhausted | Check Express logs for the failure category without printing secrets; verify `AI_PROVIDER`, `AI_MODEL`, `AI_TIMEOUT_MS`, output cap (**AI-2**); test in a controlled live smoke once the provider is chosen (`AI-16`) |
| AI assistant returns `504` "AI service took too long to respond" | Provider call exceeded the configured timeout | Check `AI_TIMEOUT_MS` (**AI-2**) and provider latency; the documented timeout response is `504` |
| AI assistant returns `429` "Too many requests. Please try again shortly." | Per-user AI limiter threshold reached, or provider quota mapped to `429` (**AI-3**) | Confirm the limiter threshold (**AI-1**) and whether a single process in-memory limiter is used (**A3**); when running multiple instances, limiter state is not shared — revisit **A3/AI-1** before scaling |
| Response shows a stack trace, SQL/NoSQL details or debug page | `NODE_ENV` not `production` on Express, or a framework debug/verbose error page is enabled | Set `NODE_ENV=production` on the API; confirm the global error handler returns the generic `500` envelope; check host debug settings (`NFR-033`, `SEC-31`) |
| `next/image` fails or returns an error for an image host | Remote image hostname not in the explicit `remotePatterns` allowlist, or URL is HTTP | Add only trusted HTTPS hosts to `remotePatterns` and CSP `img-src` as decided (**SG-1**, **#7**); prefer first-party/configured image URLs |
| A secret appears in the browser bundle or source maps | A server secret was named `NEXT_PUBLIC_*`, imported into a Client Component, or passed as a build argument exposed by the host | Remove it from client code/env, **rotate the exposed secret** (`SECURITY_GUIDELINES.md` §17.6, **SG-10**), rebuild and scan again (`SEC-13`, `SEC-20`) |
| Security header checks fail, or `X-Powered-By` is present | Headers/CSP/HSTS not yet implemented (they are pending decisions, not automatic) | Implement and verify per the recorded **SG-1** / **SG-5** decisions on both deployments; do not claim header hardening before it exists |
| `413`/`400`/stack traces on large or malformed request bodies | Body size limit and malformed-JSON handling not yet decided/configured; raw-body needs for callback signature are provider-specific | Record and implement **SG-2** and, for the callback route, **#1** raw-body handling; malformed JSON returns a `400` envelope with no internals |

---

## 13. Rollback and Troubleshooting Considerations

### 13.1 Status

- **No rollback has been executed or tested**, and no provider-specific rollback mechanism is
  selected. CI/CD, deployment history, release tagging, approval flow and rollback ownership are
  **Pending DG-6**; hosting is **Pending DG-1**.
- The steps below are provider-neutral principles to apply once providers are chosen and recorded.
  No uptime, recovery-time (RTO), recovery-point (RPO) or zero-data-loss guarantee is claimed.
- **Code rollback is not data rollback.** Rolling back a deployment does not undo database writes,
  payments already verified, uploaded URLs or BetterAuth sessions/keys. Think about each layer
  separately (§13.3).

### 13.2 Rollback triggers

Consider rolling back when a deployment causes any of the following and the cause is not immediately
fixable and verified:

- The live site fails an `ACC-15` gate: landing page errors, CORS/404/504 on normal flows, login or
  Google OAuth broken, signed-in users bounced to `/login` on refresh, auth/authorization failing, or
  payment no longer completing end to end after the deploy (`NFR-038`, `NFR-040`–`NFR-044`).
- A secret or credential appears in client bundles, logs, responses or the repository (handle as an
  incident first — §13.7).
- Data corruption, duplicate `paid` risk, or a broken index/constraint is suspected.
- A pre-deployment verification run was skipped and the new version behaves unpredictably.

Prefer rolling back to the last known-good, evidenced deployment over live debugging when users are
blocked, while preserving logs and records needed to diagnose.

### 13.3 Rollback by change type

| Change type | Rollback action | What is **not** rolled back / side effects | Notes |
|---|---|---|---|
| Client code deployment | Redeploy the previous known-good client commit/build from the host's deployment history; keep the environment values the previous build expects | Data already written through the API; cookies unless auth config changed | The previous build still has the old `NEXT_PUBLIC_API_URL` baked in — ensure it still matches the running API (same `/api/v1` base) |
| Express API deployment | Redeploy the previous known-good server commit/build in the Express host | Bookings, payments, reviews and other documents written since the deploy; callbacks already processed | Callback URL stays the same, so the gateway can keep notifying during the rollback; brief downtime may cause the gateway to retry (provider behaviour **Pending #1**). Never mark payments paid manually to compensate |
| Both applications released together | Redeploy both to the previous compatible pair; if only one is rolled back, confirm the API contract still matches the client | Same as above | Because the API base path is fixed at `/api/v1`, minor compatibility issues are avoided by not renaming endpoints/fields across a partial rollback |
| `NEXT_PUBLIC_API_URL` or other client build-time value | Restore the previous value in the hosting settings, then **rebuild and redeploy** the client | — | Editing the variable without rebuilding has no effect on the running build (§3.2) |
| Server non-secret config (`CLIENT_ORIGIN`, `BETTER_AUTH_URL`, AI config, `NODE_ENV`, `PORT`) | Restore the previous value and restart/redeploy Express (and the client if `BETTER_AUTH_URL` or origins are involved) | Provider-console settings (Google redirect URIs, gateway URLs) are not changed by redeploying — restore them in tandem if an origin/URL changed | Use the §9.5 procedure in reverse for domain-related changes |
| `BETTER_AUTH_SECRET` or another secret | Do **not** roll back to a secret that was exposed. If a rotation itself caused the incident and the previous value was never exposed, restoring it is possible but still signs users out; otherwise roll forward with a new secret | Sessions and issued tokens are invalidated by any secret change; previously issued stateless JWTs remain valid until expiry unless signing configuration changed (`SECURITY_GUIDELINES.md` §3.3) | Rotate at the provider, update the hosting settings, redeploy (§6.6, §13.7) |
| Database schema/index provisioning | No automated down-migration is documented; schema changes are expected to be additive per `DATABASE_SCHEMA.md`. Restoration from backup is a last resort under **SG-7/SG-8** | Everything written after the backup point; restored identity records may invalidate sessions | A backup restore must be tested before relying on it; the partial unique `paid` index must remain in place after any restore (**DG-4**) |
| Payment gateway configuration (**#1**) | Restore the previous gateway notification/return URLs and the matching Express credentials together, then redeploy Express | Verified `paid`/`failed` transactions remain as recorded; no manual status edits (`RST-004`, `FR-198`) | Keep the callback URL reachable without interruption; in-flight `pending` attempts may need manual reconciliation per **Q8**/**Q9** until those decisions are recorded |
| First Admin / **SG-6** procedure | Re-run the recorded bootstrap procedure to restore the Admin account; never fall back to a default or committed password | Records created by the procedure remain unless deliberately cleaned through the recorded process | The submitted Admin credentials (`SUB-001`) must still work on the live site; **SG-6** must be recorded before launch |

### 13.4 Provider-neutral rollback procedure

1. **Detect and record** — identify the failing check from §11, the time, the affected deployment(s),
   the last known-good version, and whether secrets, payment state or data integrity are involved.
   Save the failing logs (redacted).
2. **Contain** — if a secret may be exposed, start the incident steps (§13.7) before anything else;
   if payment callbacks are failing, keep `/api/v1/payments/callback` reachable rather than shutting
   the API down.
3. **Choose the target** — the previous known-good deployment/commit for the affected deployable(s)
   only. Do not roll back a healthy deployment unnecessarily; if both changed together, keep them a
   compatible pair.
4. **Restore consistent configuration** — align hosting variables and third-party consoles (Google
   OAuth URIs, gateway URLs) with the target as described in the relevant §13.3 rows.
5. **Redeploy in dependency order** — restore the API, then the client if it also changed or if
   `NEXT_PUBLIC_*` / origins changed and a rebuild is required.
6. **Verify** — run the §11 smoke order on the rolled-back state; confirm the previously working P0
   journeys pass and the reported symptom is gone; record the evidence without secrets.
7. **Record and follow up** — note what was rolled back, which data/provider settings were untouched,
   the suspected cause and the forward-fix plan. Never rewrite or force-push the commit history;
   the submitted repositories and commit counts must remain intact (`NFR-045`–`NFR-047`,
   `SUB-006`).

### 13.5 Rollback safety rules (never do)

- Never widen CORS to `*`/reflection, disable callback verification, skip authentication, or turn
  off validation to make an error go away (`SECURITY_GUIDELINES.md` §11, §13.3).
- Never mark a payment `Paid`, edit amounts, or change a booking/payment status by hand in the
  database or through an ad-hoc endpoint (`RST-004`, `FR-198`). Only verified gateway confirmation
  sets `Paid`.
- Never re-use or restore an exposed secret; rotate it at the provider and redeploy (SG-10).
- Never set `NODE_ENV=development` or enable debug stack traces in production as a workaround
  (`NFR-033`, `SEC-31`).
- Never add `localhost` or preview origins to production allowlists; never test fixes against the
  production database from a local/unreviewed build (`SECURITY_GUIDELINES.md` §11.2, §8.1;
  `TESTING_STRATEGY.md` §20.1).
- Never rewrite or delete commit history that forms part of the submission (`SUB-003`, `SUB-004`,
  `SUB-006`).

### 13.6 Troubleshooting order

Work through the layers in order and change one thing at a time; re-check after each change.

1. **Scope** — is the failure in the client, the API, or both? Confirm against the §11 checks.
2. **Host deployment logs** — build failures, install failures, crash loops, wrong start command
   (§10, §12.1).
3. **Start-up validation** — does the API exit naming a variable (`ERR-16`)? Fix the variable in the
   hosting settings only.
4. **Public API** — `GET /api/v1/categories` and `/packages` from outside; if these fail, nothing
   above them can work.
5. **Client landing page** — console errors, API base URL baked into the build, mixed content.
6. **CORS/preflight** — exact origin, methods and headers (§9.2, §12.2).
7. **Auth chain** — JWKS reachability from Express, token issue/attach, `verifyToken` result
   (`401` vs `403`), cookie attributes and session persistence (§7).
8. **Database** — connectivity with the least-privilege user, same database in both deployments,
   indexes present (§5.4).
9. **Payment** — initiation credentials, gateway notification URL reachability, callback logs,
   verification response, duplicate/idempotency behaviour (§8).
10. **AI** — provider config present and valid, timeout and limiter thresholds, generic error
    mapping (§12.3).
11. **Headers, cookies, secrets** — HTTPS-only, cookie flags, security headers per recorded
    decisions, no secrets in bundle/logs (§11.3).
12. **Record** — log the symptom, check, cause, fix and evidence (no secret values) so the next
    deployment can compare against this known-good state.

### 13.7 Exposed-secret handling (summary of `SECURITY_GUIDELINES.md` §17.6)

1. **Rotate at the source** — generate a new value in the provider/console (database password,
   Google OAuth client secret, gateway credentials, AI key, `BETTER_AUTH_SECRET`). Revoke the old
   value where the provider allows.
2. **Update hosting settings** — replace the value in the owning deployment only (per §6.3) and
   redeploy/restart so the new value is active.
3. **Understand session effects** — changing `BETTER_AUTH_SECRET` invalidates sessions and tokens,
   but stateless JWTs already issued remain valid until expiry unless the signing configuration is
   rotated (`SECURITY_GUIDELINES.md` §3.3). Record the exposure window.
4. **Assess records** — review relevant logs and payment records for misuse. Never correct payment
   state by hand (`RST-004`); use provider records and the documented verification flow.
5. **Fix the cause** — remove the secret from its source (code, document, build arg, log), scan the
   bundle/repository again (`SEC-20`), verify, and re-run the affected §11 checks.
6. **Record without secrets** — write down what was exposed, what was rotated and what was verified,
   never the secret value itself. Rotation ownership, schedule and emergency contacts are **Pending
   SG-10**.

### 13.8 Rollback readiness checklist

- [ ] Hosting deployment history/rollback mechanism identified and recorded (**DG-6**).
- [ ] A last known-good deployment per application is recorded with its §11 evidence.
- [ ] Database backup/restore configured and a restore tested (**SG-7**, **SG-8**); retention decided.
- [ ] Rollback and incident ownership/contacts recorded (**SG-10**).
- [ ] Rollback rehearsed in a non-production environment once one exists (staging decision
      **DG-5**).
- [ ] Provider-console steps to restore Google redirect URIs and gateway URLs are written into the
      runbook when **#1** is recorded.
- [ ] Secret rotation steps verified against each provider console in use (Google, MongoDB host,
      gateway **#1**, AI **#2**).

---

## 14. Open Deployment Decisions and Limitations

### 14.1 New items opened by this document

These items are owned by this guide and tracked in `AGENTS.md` §13.2. They are listed here so they
are not silently resolved.

| ID | Decision still open | Why it is open | Planning assumption used in this guide |
|---|---|---|---|
| **DG-1** | Hosting providers for the Next.js client, the Express API and MongoDB (managed — including whether Atlas is used — or self-hosted); regions, instance sizes, always-on behaviour, platform build settings | No provider or account has been selected; selection is part of PH-12 and depends on **SG-5**, **SG-8**, **SG-10** | No provider assumed. §3.3, §4.5 and §5 list option categories as candidates only; provider-specific settings are not final |
| **DG-2** | Domain names and hostname layout for the client and API (`<client-domain>`, `<api-host>`; separate hosts or subdomains of one domain); DNS and TLS ownership | No domain or DNS zone has been selected | Distinct HTTPS origins held as placeholders; all origins must match the §9.3 matrix |
| **DG-3** | Actual install/build/start/dev commands, runtime Node.js versions and package script names for both applications | No `package.json`, lockfile or runtime pin exists (PH-01 not started) | Expected npm commands in §10.2 are explicitly **unverified**; they are confirmed from the real package files and recorded in §10.4 |
| **DG-4** | Mechanism for provisioning and synchronising production database indexes (Mongoose automatic index creation versus an explicit sync step before or after deployment) | The index-sync approach is not recorded in PH-02; it depends on the database host and deployment workflow | The partial unique `paid` index and all documented indexes must exist before production traffic; verify them in production rather than assuming auto-creation |
| **DG-5** | Whether staging/preview environments are used, and how they are isolated (separate database, secrets, origins, payment sandbox mode) | Not required by the assignment; preview deployments are host-dependent | Not assumed. If introduced: separate database and secrets, preview URLs never in production allowlists, production data never copied down |
| **DG-6** | CI/CD pipeline, deployment history, release tagging, rollback approval/ownership and rollback mechanics | No CI/CD or hosting provider selected; PH-12 | Manual, provider-neutral rollback to the previous known-good deployment/commit (§13.3–§13.4); not tested |

### 14.2 Existing pending decisions that affect deployment

| Reference | Open decision | Effect on deployment |
|---|---|---|
| `AGENTS.md` **#1** | Payment provider (SSLCommerz or Stripe) | Blocks final credential names/mode, gateway dashboard configuration, callback/return URL settings and the production payment verification (`NFR-044`, §8; **EV-4**) |
| `AGENTS.md` **#2** | AI provider and model | Blocks final AI variables, key/quota setup and live AI smoke (**AI-16**; §6.3) |
| `AGENTS.md` **#7** | Image storage (URLs vs. storage service) | Affects `next/image` `remotePatterns`, CSP image hosts and image URLs in production data (§3.3, §9.4) |
| `AGENTS.md` **#8** | Refund workflow | No refund configuration exists or is defined; `Refunded` is a required status (`FR-189`) but no deployment setting handles it |
| `AGENTS.md` **#15** | Optional features (`OPT-001`–`OPT-004`) | Not selected; no deployment work, configuration or claim for them |
| **SG-1** | Security headers, CSP baseline and mechanism | Headers/CSP are not configured; §11 check 21 is blocked until recorded and implemented |
| **SG-2** | JSON body size limit, `413` handling, general rate limiting and query parser limits | Affects request handling and hosting/proxy limits; not configured |
| **SG-3** | BetterAuth concrete configuration: BetterAuth version, JWT issuer/audience/lifetimes, password minimum, cookie `Secure`/`SameSite`, auth limiter thresholds | Affects cookie/session verification, Express–Next.js verification compatibility and §11 checks 9, 10, 17 |
| **SG-4** | Logging implementation, redaction, retention/access and error-tracking tooling | Logs are planned to go to the hosting log facility; no logger package, retention period or APM service is selected or claimed |
| **SG-5** | TLS termination, HSTS value, reverse-proxy trust and edge rate limiting/DDoS posture | Provider-dependent; affects callback reachability and client IP handling (§4.2, §9.4) |
| **SG-6** | First Admin bootstrap and credential handling | Required to log in as Admin on the live site and to satisfy `SUB-001`; no default or committed password |
| **SG-7** | Data retention, backups and restore handling | Affects database backup/restore as a last-resort recovery (§13.3, §13.8) |
| **SG-8** | MongoDB provider-level hardening and confirmation of the `MONGODB_URI` variable name | Affects §5 setup (user, network, TLS, encryption, backups, separate databases) |
| **SG-9** | Formal security verification (penetration test, SAST/DAST/SCA, audit, certification) | None performed or planned in current scope; nothing in this guide is a security audit or certification |
| **SG-10** | Secret rotation ownership, schedule and emergency procedure | Affects §6.6, §13.7 and §13.8 |
| **RM-1** | Repository layout: one repository with `client/` and `server/`, or two repositories | Affects each deployment's root directory, the repository links `SUB-003`/`SUB-004` and the commit-count audit |
| **EV-1** | Exact format of `NEXT_PUBLIC_API_URL` (origin only vs. origin plus `/api/v1`, trailing slash) | The build-time value placed in the client hosting settings (§3.2, §6.3) |
| **EV-2** | Final names of AI limiter threshold/window variables | AI configuration names on Express (§6.3) |
| **EV-3** | Whether proxy/TLS settings are environment variables or hosting configuration | Affects how **SG-5** is applied; no proxy variable is defined |
| **EV-4** | Payment callback/return/sandbox URL variable names and which settings live on Express vs. the gateway dashboard | Affects §8 and §9.3 once **#1** is recorded |
| **A1** | How Server Components obtain the BetterAuth JWT | Current assumption: authenticated data fetching in Client Components through `lib/api.ts`; changing it affects runtime/auth flow |
| **A3** | AI rate-limiting mechanism | In-memory single-process limiter is assumed; multi-instance/container scaling would need shared state or another mechanism |
| **A5** | Whether the AI assistant is available to guests | Currently signed-in customer only; affects whether `/api/v1/ai/chat` requires a JWT in production |
| **AI-1 / AI-2 / AI-3** | Limiter thresholds, timeout/output caps, mapping of provider quota errors to `429`/`502` | Affects AI deploy-time configuration and the `502`/`504`/`429` behaviour verified in §11 |
| **Q8 / Q9 / Q10** | Abandoned `pending` attempts, late success after failure, currency fixed to BDT | Operational handling of in-flight or unusual payment states across deployments (§8.3, §13.3) |
| **T1–T4** | Test tooling, test database/seed, time zone, browser/device matrix | Affects how §11 verification and rollback rehearsals are actually executed and recorded |

### 14.3 Honest status and limitations

- **Planning only.** No application code, package configuration, environment file, hosting project,
  domain, database, gateway or AI account exists. No build, start, deployment, smoke check,
  acceptance scenario, rollback or restore has been executed. Every checklist box in this document
  is unchecked.
- **No hosting provider, database provider, domain, CI/CD tool or monitoring service is selected.**
  MongoDB Atlas is presented only as a candidate setup path under §5; provider-level hardening is
  **Pending SG-8**.
- **No invented endpoints or features.** No `/health` endpoint is defined; readiness is observed
  through documented public endpoints or process/DB checks unless `API_DOCUMENTATION.md` is updated
  first. No feature beyond the assignment scope is described as deployable.
- **No security certification, audit, penetration test or compliance claim** (no PCI-DSS claim for
  payments — CaterPro uses a hosted gateway page and claims no provider certification either).
  **No WAF, DDoS protection, SIEM, 24/7 monitoring, APM, uptime SLA or RTO/RPO guarantee is claimed
  or configured** (`SECURITY_GUIDELINES.md` §17.5, §20.3).
- **Stateless JWT caveat:** logout ends the BetterAuth session and clears the cookie, but a
  previously issued JWT remains valid until expiry unless the signing configuration is changed
  (`SECURITY_GUIDELINES.md` §3.3). No 2FA, email verification, password reset or account lockout
  flow is in scope (`AUTHENTICATION.md` §14).
- **Payments and refunds:** the provider is pending (**#1**); refunds have no defined workflow
  (**#8**); stuck-pending and late-success cases remain **Q8/Q9**; currency is BDT pending **Q10**.
- **Images** are stored as URLs until **#7** is decided, which is why host allowlisting must be
  treated as a configuration task when image hosts exist.
- **No deadlines or promises** are implied by the verification order or rollback steps; the
  actual timing and sequence belong to PH-12 once the prerequisites are resolved.
- **Maintenance dependency:** if any referenced pending item is resolved differently from the
  planning assumptions above, this guide must be updated in the same change set (§15.2).

---

## 15. Traceability and Maintenance

### 15.1 Requirement-to-section map

| Requirement / source | Where addressed in this guide |
|---|---|
| Assignment Deployment Guideline (deployment works in production; no CORS, 404 or 504 errors; live link loads cleanly; refresh works; logged-in users stay signed in on refresh; auth/authz work; payment works in production) | §2–§4, §7–§9, §11, §12 |
| `NFR-033` graceful server errors | §4.3, §6.7, §11.3, §12.3 |
| `NFR-036`, `NFR-037` frontend config keys and MongoDB credentials in environment variables | §5, §6 |
| `NFR-038` auth and authorization in production | §2.3, §7, §9, §11.2–§11.3 |
| `NFR-039` client cannot set money, role or status; no client-controlled monetary values | §2.1, §6 (no amount/price/currency environment variables), §8.3 |
| `NFR-040` no CORS, 404 or 504 errors in production | §3.4, §4.2, §8.4, §9, §11.3, §12 |
| `NFR-041` live link loads without errors | §3.1, §11.2–§11.4 |
| `NFR-042` refreshing any route does not error | §3.4, §11.2–§11.3, §12.2 |
| `NFR-043` signed-in users not redirected to login on private-route refresh | §3.4, §7.3, §11.3, §12.2 |
| `NFR-044` payment works in the deployed environment | §8, §11.2–§11.4, §12.3 |
| `NFR-045`–`NFR-047` meaningful commit history | §13.4–§13.5; §11.4 (submission audit) |
| `NFR-048` README content | §3.2, §6.2, §10.5, §11.4 |
| `RST-004` no manual payment status override | §8.3, §11.3, §13.3, §13.5, §13.7 |
| `RST-013`, `FR-210` AI keys/secrets stay on the backend | §2.4, §6.3, §11.2–§11.3, §12.3 |
| `FR-184`, `FR-186`, `FR-190`–`FR-199` payment verification, completed-only payment, duplicate prevention | §2.3, §5.4, §8, §11.3, §12.3 |
| `SUB-001`–`SUB-007` submission deliverables | §5.2, §11.4, §13.4, §14.2 |
| `AGENTS.md` §11, §13, §15 (security invariants, pending decisions, delivery requirements) | §1.3, §6, §7, §8, §9, §11.4, §13, §14 |
| `docs/SYSTEM_ARCHITECTURE.md` AD-01/AD-04/AD-11 and §13 layout | §2, §3.1, §4.1, §5.2–§5.3 |
| `docs/ENVIRONMENT_VARIABLES.md` (variables, matrix, **EV-1**–**EV-4**) | §5, §6, §7.2, §8, §9.3 |
| `docs/SECURITY_GUIDELINES.md` §7, §8.1, §10, §11, §13.3, §15.4, §17, §20 | §2.5, §3.2–§3.3, §4, §5, §6, §8, §9, §13, §14 |
| `docs/TESTING_STRATEGY.md` `ACC-15`, `ACC-16`, `SEC-13`, `SEC-20`–`SEC-23`, `SEC-27`–`SEC-31`, `SEC-33`, `ERR-16`, `PAY-29`, `AI-10`, `AI-11`, `AI-16` | §11 |
| `docs/DEVELOPMENT_ROADMAP.md` PH-01, PH-02, PH-03, PH-09, PH-10, PH-12 | Whole document; §10 (PH-01), §4.4/§5.4 (PH-02), §7 (PH-03), §8 (PH-09), §6, §14 |

### 15.2 Maintenance rules

- **Update in the same change set** as the related decision or implementation:
  - hosting/domain/database selection (**DG-1**, **DG-2**, **SG-5**, **SG-8**) — replace option
    categories with the recorded choices and fill the verified placeholders (still no real secrets);
  - package scaffold exists (**DG-3**, PH-01) — run §10.3 and record the verified commands;
  - index provisioning decided (**DG-4**, PH-02) — record the mechanism and how it runs during
    deployments;
  - staging/preview or CI/CD/rollback tooling chosen (**DG-5**, **DG-6**);
  - `#1`/`#2`/`EV-1`–`EV-4`/`SG-3`/`SG-6` resolved — update §7–§9, `ENVIRONMENT_VARIABLES.md`,
    `PAYMENT_WORKFLOW.md`/`AI_INTEGRATION.md` and the `.env.example` outlines (names only);
  - any requirement in §15.1 changes — update the mapping and affected sections.
- **`ENVIRONMENT_VARIABLES.md` remains authoritative for variable names.** If a variable is renamed,
  added or removed, update that document first and mirror the deployment tables here.
- **Never write secrets in this document:** no passwords, API keys, OAuth secrets, database
  passwords, full connection strings with credentials, session tokens or real Admin credentials.
  Submitted Admin credentials go only in the assignment submission form (`SUB-001`).
- **Checklists stay unchecked until executed and evidenced.** Record where the evidence lives and
  which environment/commit was tested. A blocked item names its pending decision instead of being
  marked done.
- **Pending items stay visible.** When an item resolves, note the resolution and where it is
  recorded instead of deleting the history of the uncertainty. New deployment decisions receive
  **DG-n** identifiers here and are recorded in `AGENTS.md` §13.2 in the same change set.
- **Authority order** remains `Assignment-10.pdf` → `AGENTS.md` → approved `docs/` → `README.md` →
  existing code. If this document conflicts with a higher source, the higher source wins and this
  document is corrected.

### 15.3 Closing status

This document is a **deployment plan only**. Nothing is built, configured or deployed; no hosting
provider, database provider or domain is selected; no build/start command is verified; no
verification or rollback step has been run; and no security certification, audit, uptime or
data-recovery guarantee is claimed. The next practical use of this guide is PH-12, once the
implementation phases exist: resolve the pending decisions listed in §14, perform the §5–§10
configuration steps on the chosen providers, record the verified commands in §10.4, and execute the
§11 checks with evidence recorded honestly.



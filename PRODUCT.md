# Product

<!-- impeccable:product-schema 1 -->

> Provenance: captured headlessly from the approved repository brief (`Assignment-10.pdf` via
> `docs/REQUIREMENTS.md`, `AGENTS.md`, `docs/PROJECT_OVERVIEW.md`, `docs/UI_UX_GUIDELINES.md`).
> No interactive interview round was available in this subagent run; every fact below is inferred
> from those approved documents. The visual direction "The Service Programme" and all final tokens
> were established after this file with the Impeccable workflow and are recorded in
> [`docs/DESIGN.md`](docs/DESIGN.md) (`UI_UX_GUIDELINES.md` D1, resolved 2026-12-17). This file
> remains a product-truth summary and does not restate or override token values.

## Platform

web

## Stack

Next.js App Router + TypeScript, Tailwind CSS, shadcn/ui, Motion (Framer Motion), React Hook Form +
Zod on the client; Node.js + Express.js (ES Modules), MongoDB + Mongoose, Zod on the server;
BetterAuth with MongoDB adapter, email/password + Google sign-in, JWT plugin; payment provider
SSLCommerz or Stripe (**Pending #1**); AI provider Gemini or another suitable provider
(**Pending #2**); chart library not chosen (**Pending #12**). Recorded in `AGENTS.md` §3.

## Users

- **Customers / event organisers** planning a wedding, birthday, corporate meeting, family
  gathering or outdoor event: compare packages quickly, see exactly what food is included, book
  without phone calls, track the event, and pay only after delivery.
- **Catering managers / catering businesses** handling inquiries across multiple channels: one
  queue of booking requests, a clear view of confirmed and in-progress events, package and embedded
  menu control, and a record of what has been earned.
- **Platform operator (Admin)**: governs who can sell, what categories exist, which packages are
  visible, and oversees all bookings and transactions.
- The platform must work on mobile, tablet and desktop, with dashboard tables usable on smaller
  screens.

## Product Purpose

**CaterPro** is an online catering service management platform connecting customers planning events
with professional catering businesses in one shared system. Customers discover packages, submit
booking requests, track event progress and pay the full amount after the service is delivered.
Managers publish packages (with menus embedded inside each package), accept or reject requests,
advance confirmed events to completion and track revenue. Admin governs managers, customers,
categories, packages, bookings and transactions.

Success means: discovery, booking, event tracking and payment all happen on one platform with one
consistent status model visible to both customer and business, with no price negotiation and no
payment taken before the service is delivered.

## Positioning

The defining characteristic is **pay-after-service-completion**: money moves only after the
catering has actually been delivered and the manager marks the event `Completed`. Combined with
fixed per-person package pricing, server-calculated totals (`pricePerPerson × guestCount`), menus
embedded inside packages, a clear request-to-completion lifecycle, and an AI assistant grounded only
in real package data, the platform removes the calls, screenshots and ambiguity of arranging
catering.

## Operating Context

- Assignment project (`Assignment-10_CAT_0015`) built and evaluated by an instructor; current
  repository state is **planning only** (approved documents under `docs/`, `AGENTS.md`, `README.md`,
  `Assignment-10.pdf`), with no application code yet.
- Customers browse while comparing options and later return to track bookings and pay after
  completion; managers work through request queues and event schedules daily from a dashboard;
  Admin performs oversight and configuration.
- Payment entry happens on the gateway's hosted page after completion; contact is handled through
  the site's public pages. Only English UI copy is assumed (**AI-6**).
- The project must be delivered as a deployed Next.js client and Express API with a working live
  URL, README and qualifying client/server commit history (`SUB-001`–`SUB-007`).

## Capabilities and Constraints

- Three roles only: Customer, Catering Manager, Admin. Registration always creates a Customer;
  manager/admin roles come only through Admin action, never self-assigned.
- Booking lifecycle: Pending → Confirmed (or Rejected, or Cancelled by customer only while Pending);
  Confirmed → Preparation → In Progress → Completed. Only the owning manager advances progress.
- Payment: full amount, single transaction, only after `Completed`; statuses Pending, Paid, Failed,
  Refunded; one paid transaction per booking; no manual `Paid` by Manager/Admin; completed unpaid
  bookings stay visibly "Awaiting Payment"; no advance, partial or installment payment; no
  quotation/price negotiation (working reading of "quotation" is the system-calculated booking
  amount summary — **Pending #3**).
- Packages: fixed `pricePerPerson`, `minGuests`, embedded `menuItems[]`, one manager and one
  category; no standalone menu page/route/collection.
- Catalogue search, category/price filtering, sorting and pagination execute in backend queries;
  dashboard statistics come from MongoDB aggregation pipelines; AI assistant is read-only, grounded
  in visible non-deleted packages, called only from the backend.
- Mandatory scope: full public site (Home, Packages, Package Details, About, Contact, Login,
  Register, Booking Details, 404, unauthorized), three role dashboards, auth + RBAC, booking/event
  lifecycle, payments, reviews, AI assistant, analytics, responsive/accessible professional UI.
- Optional features (PDF quotation, email notifications, wishlist, event calendar — `OPT-001`–
  `OPT-004`) are out of current scope.
- Pending decisions that block details: payment provider (#1), AI provider (#2), price snapshot
  (#4), manager onboarding (#5), Admin profile route (#6), image storage (#7), refunds (#8), issue
  reporting (#9), event types (#10), featured-package rule (#11), chart library (#12), package
  deletion (#13), guest-count validation (#14), optional features (#15), plus the document-series
  decisions listed in `AGENTS.md` §13.2.

## Brand Commitments

- Product name: **CaterPro**.
- The brief requires a professional, attractive, unique visual identity that is warm, trustworthy
  and photography-led for a catering/food-service platform, distinctive and original, not resembling
  previous module/session/assignment projects (`AGENTS.md` §10.2, `NFR-001`–`NFR-003`, `NFR-010`).
- Restraint is binding: avoid excessive gradients, unnecessary animations and cluttered layouts
  (`NFR-011`); one consistent token set, one button style, consistent radius/shadows/spacing across
  public site and all dashboards (`NFR-012`).
- Light theme only; dark mode is not required and not built (`UI_UX_GUIDELINES.md` D2).
- The visual direction **"The Service Programme"** and final visual tokens (palette, fonts,
  spacing/radius/shadow, motion, container widths, currency/date format) are recorded in
  [`docs/DESIGN.md`](docs/DESIGN.md) (`UI_UX_GUIDELINES.md` **D1**, resolved 2026-12-17). They are
  the single token source for implementation; do not invent off-system values in code or restate
  token values here.

## Evidence on Hand

- `Assignment-10.pdf` — requirement source of truth.
- `AGENTS.md` — operating contract; `README.md` — planning-stage overview.
- `docs/` — 17 planning documents including `DESIGN.md` (visual direction and tokens) and
  `DOCUMENTATION_AUDIT.md` (audit report); e.g. `REQUIREMENTS.md`, `PROJECT_OVERVIEW.md`,
  `UI_UX_GUIDELINES.md`, `ACCEPTANCE_CRITERIA.md`.
- `.impeccable/` — Impeccable tooling: `config.json`, ignore-placeholder work directories and the
  `.impeccable/design.json` sidecar generated from `docs/DESIGN.md`.
- Nothing else exists yet: no `client/`, no `server/`, no Tailwind/shadcn theme configuration, no UI
  components, no logo or brand assets, no product photography, no real testimonials, no sample data.
  These must not be fabricated; the UI must render only real backend data (`AGENTS.md` §17.9).

## Product Principles

1. **Backend is the single source of truth** for prices, totals, statuses, permissions and payment
   outcomes; the client renders server facts and never computes them as authority.
2. **Pay only after completion** — no payment is taken until the service has been delivered; trust
   comes from transparency about amount and status.
3. **One consistent system** — one status model, one component language, one token set across the
   public site and all three dashboards.
4. **States are part of the design** — loading, empty, error, success, disabled and permission-denied
   states are designed alongside the happy path; no blank pages or fake delivery.
5. **Mobile is the first canvas** — 360 px first, progressively enhanced for tablet and desktop,
   accessible to WCAG 2.1 AA practices with reduced-motion support.

## Accessibility & Inclusion

Target **WCAG 2.1 AA** practices across the app: semantic landmarks, one `h1` per page, keyboard
operability with visible focus, labelled controls and linked errors, body-text contrast ≥ 4.5:1
(large text ≥ 3:1, UI boundaries/focus ≥ 3:1), alt text, status conveyed by text not colour alone,
`aria-live` announcements, reduced-motion support, usable at 200% zoom and 320 px width, accessible
chart alternatives and table semantics (`docs/UI_UX_GUIDELINES.md` §16, `NFR-001`, `NFR-015`–
`NFR-018`).

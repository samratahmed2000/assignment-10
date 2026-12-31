# CaterPro — Project Overview

**Scope of this document:** product-level direction — what CaterPro is, who it serves, what it must do,
what it explicitly will not do, and what is deferred.
**Derived from:** `Assignment-10.pdf` (Assignment-10_CAT_0015) and `AGENTS.md`.
**Not covered here:** field-level data models, API contracts, RBAC mechanics and deployment steps —
those live in the dedicated `docs/` files listed in `AGENTS.md` §4.1.

---

## 1. Project Introduction

**CaterPro** is an online catering service management platform. It connects customers who are planning
events with professional catering businesses, and gives both sides one shared system instead of scattered
phone calls, messages and spreadsheets.

Customers browse catering packages, inspect the exact menu included in a package, submit a booking
request with their event details, follow the event through to completion, and pay the full amount
afterwards. Catering businesses publish packages, respond to requests, manage confirmed events and track
revenue from a dedicated dashboard. An Admin governs the platform — its managers, customers, categories,
packages, bookings and transactions.

The defining characteristic of the product is its **pay-after-service-completion** model: money moves
only after the catering has actually been delivered and the manager has marked the event `Completed`.

---

## 2. Problem Statement

Booking catering for a wedding, birthday, corporate meeting or family gathering is fragmented and
manual:

- **Customers** must contact several businesses to compare packages, ask what food is included, discuss
  prices and check availability. There is no reliable way to compare like-for-like, and no record of what
  was agreed.
- **Catering businesses** juggle inquiries across calls and chat apps, track event dates informally, and
  have no organised view of pending requests, confirmed events, completed work awaiting payment, or
  revenue.
- **Neither side** has a trustworthy record of the booking amount, the event status, or the payment
  outcome.

The result is wasted time, miscommunication, unclear pricing, missed events and unpaid work.

CaterPro addresses this by centralising discovery, booking, event tracking and payment in a single
platform with a consistent status model that both the customer and the business can see.

---

## 3. Vision and Objectives

**Vision:** become the default way event organisers and catering businesses transact — transparent
packages, a clear booking lifecycle, and payment that is fair to both parties.

**Objectives:**

1. **Centralise discovery.** One searchable catalogue of catering packages with category, price per
   person, minimum guest count and a complete menu — comparable at a glance.
2. **Make the booking process legible.** A single status pipeline from request to completed event, visible
   to both customer and manager.
3. **Remove price ambiguity.** Every package has a fixed price per person; the total is calculated by the
   server from price × guest count. No negotiation, no hidden variation.
4. **Protect the customer financially.** No payment is taken until the service has been delivered.
5. **Give businesses operational control.** Package and menu management, request handling, event progress
   and revenue visibility in one dashboard.
6. **Give the platform oversight.** Admin control over roles, categories, package quality and all
   transactions, backed by real aggregated statistics.
7. **Assist decision-making.** An AI assistant that helps customers choose a suitable package using the
   platform's real package data — never invented prices or availability.

---

## 4. Target Users

| Audience | Situation | What they need from CaterPro |
|---|---|---|
| **Event organisers** (individuals) | Planning a wedding, birthday, corporate meeting, family gathering or outdoor event | Compare packages quickly, understand exactly what food is included, book without phone calls, pay only after delivery |
| **Catering businesses** | Receiving inquiries across multiple channels, managing several events at once | A single queue of requests, a clear event schedule, package/menu control, and a record of what has been earned |
| **Platform operator** (Admin) | Responsible for marketplace quality and trust | Control over who can sell, what categories exist, which packages are visible, and full visibility of bookings and money |

The assignment requires the platform to work on mobile, tablet and desktop, with dashboard tables
remaining usable on smaller screens.

---

## 5. Main User Roles

Exactly three roles exist. No other role may be introduced.

| Role | Responsibility (per assignment) | Created how |
|---|---|---|
| **Customer** | Explores packages, submits booking requests, tracks progress, pays after completion, reviews the service | Self-registration (default role) or Google sign-up |
| **Catering Manager** | Manages their own packages with embedded menus, accepts/rejects requests, advances event progress, views payments and revenue | Only through the Admin's authorisation/approval process — never self-assigned |
| **Admin** | Manages managers, customers, categories, packages, all bookings and all transactions; oversees the platform | Platform-level role; may be assigned by an existing Admin |

**Invariant:** a user can never grant themselves Manager or Admin. Registration always produces a
Customer.

---

## 6. Core Features

Grouped by the stakeholder they serve. Every item below traces to the assignment.

### Customer-facing

- **Package discovery** — browse all packages in a responsive grid with image, name, short description,
  category, price per person, minimum guest count and a details action.
- **Search, filter, sort, paginate** — by name, category, price range, and price low/high, executed through
  backend queries, with a visible result count and a clear-filters action.
- **Package details** — full description, images, category, price per person, minimum guests, the complete
  menu (name, description, food category, image where available), additional information, and the
  catering business's details.
- **Booking request** — event date, location, guest count, event type and special requirements, with the
  total amount calculated by the server.
- **Booking management** — view all bookings with status and payment status, open details, cancel while
  still `Pending`, track confirmed events, pay once `Completed`, and review payment history.
- **Profile management** — update name, profile image and contact information.
- **AI Catering Assistant** — describe event type, guest count, budget and food preferences; receive
  package suggestions grounded in real platform data, with explanations of contents and pricing.

### Catering Manager-facing

- **Package CRUD** — create, read, update and delete own packages, including price per person, minimum
  guest count, image, category and additional information.
- **Embedded menu management** — add, edit and remove menu items inside a package while creating or
  editing it. There is no separate menu page or route.
- **Request handling** — review incoming requests with full customer, event and package context; accept
  or reject based on availability.
- **Event progress** — move confirmed bookings through `Preparation` → `In Progress` → `Completed`.
- **Payments and revenue** — payment records, total received revenue, pending payments, and completed
  bookings still awaiting customer payment.
- **Business profile** — business name, description, contact number, address and business image, plus
  personal profile details.
- **Analytics** — totals for packages, requests, confirmed bookings, completed events, revenue, and
  completed events awaiting payment.

### Admin-facing

- **Platform overview** — registered customers, managers, packages, bookings, completed events and total
  revenue received.
- **Manager management** — view all managers, authorise new ones, inspect details, activate/deactivate
  accounts, and review each manager's packages and bookings.
- **Customer management** — view all customers, search by name or email, inspect individual records, and
  change a customer's role to Manager or Admin.
- **Package oversight** — view, search and filter every package platform-wide, inspect menus, update
  information, remove misleading packages and manage visibility.
- **Category management** — full CRUD on catering categories (name, description, image or icon).
- **Booking oversight** — all bookings, searchable by customer and filterable by manager, event date,
  payment status and booking status; full details including payment status.
- **Transaction oversight** — all transactions with customer, manager, amount, method and status; filter
  by successful/pending/failed/refunded; monitor platform revenue; identify completed bookings with
  unpaid balances.

### Platform-wide

- **Authentication** — email/password and Google sign-in, persistent sessions across reloads, secure
  logout, clear success and error messaging.
- **Role-based access control** — enforced on the server for every protected route and API, plus
  object-level ownership checks.
- **Notifications** — toast feedback for operations, and booking/payment status updates surfaced in
  dashboards.
- **Loading, empty and error states** — skeletons and spinners for all data-bound areas, designed empty
  states, a custom 404 page and a meaningful access-denied page.
- **Validation** — every form validated on the frontend and the backend.

---

## 7. Major Application Modules

| Module | Purpose | Primary users |
|---|---|---|
| **Public site** | Home, package catalogue, package details, About, Contact, auth pages, 404 | Everyone |
| **Authentication & session** | Registration, login, Google sign-in, session persistence, logout | Everyone |
| **Authorization (RBAC)** | Role checks, ownership checks, protected routes and APIs | System |
| **Catalogue** | Categories, packages, embedded menus, search/filter/sort/pagination | Everyone (read), Manager/Admin (write) |
| **Booking** | Requests, accept/reject, cancellation, lifecycle transitions, total calculation | Customer, Manager |
| **Event operations** | Confirmed event list, progress updates, completion | Manager |
| **Payments & transactions** | Gateway initiation, server verification, status handling, transaction records | Customer, Manager, Admin |
| **Dashboards & analytics** | Role-specific overviews, statistics, charts, aggregation pipelines | Customer, Manager, Admin |
| **AI Assistant** | Conversational package guidance grounded in real data | Customer |
| **Profile & account** | Personal and business profile management | Customer, Manager |
| **Reviews** | Customer feedback on completed bookings | Customer (write), public (read) |
| **Shared UI system** | Design tokens, navbar, footer, dashboard shell, tables, cards, dialogs, toasts | Everyone |

---

## 8. Technology Stack and Responsibilities

| Layer | Technology | Responsibility |
|---|---|---|
| **Frontend** | Next.js (App Router), TypeScript | Routing, rendering, role-aware dashboards, forms, animations |
| | Tailwind CSS + shadcn/ui | Design system, responsive layout, consistent components |
| | Motion (Framer Motion) | Purposeful entrance, hover and scroll animation |
| | Zod | Client-side form validation |
| **Backend** | Node.js + Express.js (JavaScript, ES Modules) | REST API, business rules, orchestration |
| | Mongoose / MongoDB | Persistence for users, packages, bookings, transactions, reviews |
| | Zod | Server-side validation of every payload |
| | Aggregation pipelines | Dashboard statistics computed in the database |
| **Authentication** | BetterAuth + MongoDB adapter | Registration, login, Google sign-in, sessions |
| | BetterAuth JWT plugin | Token issuance and Express-side verification |
| **Authorization** | Custom middleware | Authentication, role and ownership enforcement |
| **Payments** | SSLCommerz **or** Stripe *(Pending Decision #1)* | Full-amount payment after completion, with server-side verification |
| **AI** | Gemini API or another suitable provider *(Pending Decision #2)* | CaterPro Assistant responses grounded in real package data; backend-only calls |

**Division of responsibility:** the frontend renders and collects input; the **backend is the single
source of truth** for prices, totals, statuses, permissions and payment outcomes.

---

## 9. Project Scope

### In scope

- The complete public site and all twelve required pages.
- Three fully separated role dashboards with the specified navigation and permissions.
- Package and embedded-menu management by managers, with admin oversight.
- The full booking lifecycle from request to completed event.
- Pay-after-completion payments with server verification and transaction history.
- AI Catering Assistant grounded in live package data.
- Server-enforced authentication, authorization and validation.
- Aggregation-based analytics for every dashboard.
- Professional, responsive, uniquely branded UI with complete loading, empty and error states.

### Out of scope

Excluded because the assignment forbids them or never describes them:

- Quotations, price negotiation, or manager–customer price discussion.
- Advance, partial or instalment payments; multiple transactions per booking.
- A standalone menu management page or menu route.
- Self-assigned Manager or Admin roles.
- Managers marking a booking as paid.
- Client-side authority over the booking amount.
- Multi-vendor carts, delivery logistics, inventory management, staff rostering, subscriptions.

> **Terminology note:** the assignment forbids negotiation yet also references a "Booking/Quotation
> Details Page", a notification when a quotation is submitted, and optional PDF quotation export. The
> working interpretation is that "quotation" means the system-calculated booking amount summary, with no
> negotiation. This remains **Pending Decision #3** in `AGENTS.md`.

---

## 10. Mandatory Assignment Features

These are graded. Omitting any of them is a defect, not a scope choice.

| Area | Mandatory |
|---|---|
| **Pages** | Home, All Packages, Package Details, About, Contact, Login, Register, Booking/Quotation Details, Customer Dashboard, Manager Dashboard, Admin Dashboard, 404 |
| **Auth** | BetterAuth + MongoDB adapter, email/password, Google sign-in, unique emails, password validation, default Customer role, admin-controlled manager creation, persistent sessions, secure logout |
| **Authorization** | RBAC for Admin/Manager/Customer, protected routes and APIs, JWT verification on Express, prevention of cross-user resource access |
| **Home** | Hero with primary and secondary CTAs, dynamic featured packages with loading and empty states, how-it-works steps, popular categories, why-choose-us, testimonials if available, partner CTA, Motion animations |
| **Catalogue** | Grid with required card fields, backend-driven search/filter/sort/pagination, result count, clear filters, full package details with menu and business info |
| **Booking** | Request submission with event details, server-calculated total, accept/reject, cancellation while pending, progress tracking, completion |
| **Manager** | Package CRUD, embedded menu items, request queue, confirmed events, four-step event workflow, payment/revenue overview, profile management |
| **Admin** | Overview statistics, manager management, customer role changes, package oversight, category CRUD, all bookings, all transactions |
| **Payments** | SSLCommerz or Stripe, pay after completion, full amount, unique transaction ID, statuses Pending/Paid/Failed/Refunded, duplicate prevention, server verification, history in dashboards |
| **AI** | CaterPro Assistant with conversational UI, grounded recommendations, secure backend key, loading indicators, graceful error handling |
| **Quality** | Loading/error/empty states, custom 404 and unauthorized pages, two-sided validation, toast notifications, responsive design, consistent visual identity, charts, confirmation dialogs |
| **Delivery** | ≥20 meaningful client commits, ≥12 meaningful server commits, README with name/purpose/live URL/features/npm packages, environment-secured secrets, working production deployment |

---

## 11. Future Possibilities

Listed by the assignment as **optional** — explicitly outside current scope. Each is only considered
after every mandatory feature is complete, and only if separately chosen and documented.

| # | Possibility | Value | Status |
|---|---|---|---|
| 1 | **PDF quotation export** — download the approved booking summary as a PDF | Convenience for corporate customers | Optional, not planned |
| 2 | **Email notifications** — on request submission, quotation, and completed payment | Reaches users outside the app | Optional, not planned |
| 3 | **Wishlist** — save favourite packages for later | Improves return visits | Optional, not planned |
| 4 | **Event calendar** — managers view upcoming confirmed events and schedules | Operational planning | Optional, not planned |

Beyond the assignment, no additional roadmap is claimed. Any future idea must be evaluated against the
current scope before it is described anywhere in this repository.

---

## 12. Key Project Constraints

**Product constraints**

1. Payment happens **only after** the manager marks the booking `Completed` — no deposit, no upfront
   charge, no partial settlement.
2. Exactly one successful payment per booking; the full amount, in a single transaction.
3. Prices are fixed per package. Managers cannot reprice an individual booking and cannot negotiate.
4. Booking totals are always computed by the server as `pricePerPerson × guestCount`.
5. Menu items exist only inside a package — no independent menu entity or route.
6. Roles are never self-assigned; Manager accounts originate from the Admin.
7. Deactivating or deleting must never corrupt historical booking and payment records.
8. Completed bookings with unpaid balances must remain identifiable as *Awaiting Payment*.

**Technical constraints**

9. The backend is the only authority on money, statuses and permissions; the frontend is untrusted input.
10. All protected APIs verify the JWT and role, and additionally verify resource ownership.
11. Search, filtering, sorting and pagination run in backend queries — not over pre-loaded arrays.
12. Dashboard statistics come from MongoDB aggregation pipelines — not frontend computation.
13. Payment confirmation is validated server-side; redirects and query strings are never trusted.
14. AI and payment provider keys live only on the backend, in environment variables.
15. Sessions must survive page refresh on private routes without forcing re-login.

**Delivery constraints**

16. Client (`client/`) and server (`server/`) code each carry the stated minimum commit counts with
    descriptive messages; the assignment submission asks for separate client and server repository links.
17. MongoDB credentials and frontend configuration keys secured through environment variables.
18. The deployed site must load cleanly with no CORS, 404 or 504 errors, on any refreshed route.
19. Authentication, authorization and payment must work in the deployed environment, not just locally.
20. The design must be original and professional — reuse of a previous assignment's design is a zero.

**Open decisions blocking implementation detail** (full list in `AGENTS.md` §13): payment provider,
AI provider, image storage, price snapshot on booking, manager onboarding mechanism, refund workflow,
booking-issue reporting, event type list, featured-package rule, charts library, package deletion
strategy, guest-count validation, admin profile page, optional feature selection.

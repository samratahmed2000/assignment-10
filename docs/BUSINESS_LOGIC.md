# CaterPro — Business Logic & Workflows

**Scope of this document:** the rules that govern what each role can do, how a package and a booking
move through their lifecycles, how payment and reviews are gated, which data belongs to whom, and how
edge cases are handled.
**Derived from:** `Assignment-10.pdf`, `docs/REQUIREMENTS.md` (cited as `FR-###`),
`docs/DATABASE_SCHEMA.md`, `docs/API_DOCUMENTATION.md`, `docs/SYSTEM_ARCHITECTURE.md` and
`AGENTS.md` §5–§6.
**Status:** every rule is traceable to a requirement or to an explicitly recorded project decision.
Anything the assignment leaves undefined is not turned into a rule — it is listed in §13.

---

## 1. Traceability Key

| Source tag | Meaning |
|---|---|
| `FR-###` | Functional requirement in `docs/REQUIREMENTS.md` |
| `NFR-###` | Non-functional requirement in `docs/REQUIREMENTS.md` |
| `AGENTS §5.x` | Non-negotiable business rule already approved in `AGENTS.md` |
| `AD-##` | Architecture Decision in `docs/SYSTEM_ARCHITECTURE.md` §14 |
| `D#` | Schema design decision in `docs/DATABASE_SCHEMA.md` §10 |
| `Pending #n` | Open decision in `AGENTS.md` §13 — **not** an enforced rule |
| `Pending A#` / `Pending AUTH` | Open decisions raised in later documents — **not** enforced |
| **Decision** | A project decision recorded in this or a companion document; marked wherever it is not directly mandated |

Rule IDs (`BR-###`) are stable references; commit messages and tests should cite them.

---

## 2. Role Capabilities

### 2.1 Capability matrix

| Capability | Customer | Catering Manager | Admin |
|---|:--:|:--:|:--:|
| Browse public packages, categories, package details, reviews | ✅ | ✅ | ✅ |
| Submit a booking request | ✅ | ❌ | ❌ |
| Cancel own pending booking | ✅ | ❌ | ❌ |
| Pay own completed booking | ✅ | ❌ | ❌ |
| Review own completed booking | ✅ | ❌ | ❌ |
| Create / update / delete **own** packages with embedded menu items | ❌ | ✅ | ❌ |
| Accept or reject requests for own packages | ❌ | ✅ | ❌ |
| Advance event progress on own bookings | ❌ | ✅ | ❌ |
| View own packages, bookings, events, payments, revenue | ❌ | ✅ | ❌ |
| Update own profile / business profile | ✅ (own) | ✅ (own) | ❌ (no admin profile page — Pending #6) |
| Add / authorise managers, activate / deactivate managers | ❌ | ❌ | ✅ |
| Change a customer's role to Manager or Admin | ❌ | ❌ | ✅ |
| CRUD catering categories | ❌ | ❌ | ✅ |
| View, search, update, hide or remove any package | ❌ | ❌ | ✅ |
| View all bookings and all transactions; platform statistics | ❌ | ❌ | ✅ |
| Change a booking's price, amount, dates or force a status | ❌ | ❌ | ❌ |
| Mark a booking or transaction Paid manually | ❌ | ❌ | ❌ |

### 2.2 Role rules

| ID | Rule | Source |
|---|---|---|
| BR-001 | Exactly three roles exist: `customer`, `manager`, `admin`. Registration and Google sign-up always create a `customer`; a manager account arises only through the Admin's authorisation/approval process; no user can self-assign a role. | `FR-001`–`FR-004` |
| BR-002 | The capability matrix is exclusive: a role never gets a capability listed ❌ for it, regardless of what the UI shows or what a request payload contains. | `FR-005`, `AGENTS §6` |
| BR-003 | Private pages and protected APIs require both an authenticated session and the correct role. | `FR-006`–`FR-008` |
| BR-004 | A role check is never sufficient on its own: the acting user must own the record (own package, own booking, own transaction, own profile) or be Admin. | `FR-009`, `FR-010`, `AD-06` |
| BR-005 | Each role lands on its own dashboard: `/dashboard/customer`, `/dashboard/manager`, `/dashboard/admin`. | `FR-012`, route map in `AGENTS §7` |
| BR-006 | No role can mark a booking Paid, change the price of an individual booking, quote a price or negotiate one. | `FR-121`, `FR-122`, `FR-127`, `FR-198`, `RST-001` |

---

## 3. Catering Package Lifecycle

### 3.1 State diagram

```mermaid
stateDiagram-v2
    [*] --> Active: manager creates package
    note right of Active
        isVisible true, isAvailable true, isDeleted false
        shown in public catalogue and search
    end note
    Active --> Hidden: admin sets isVisible false
    Hidden --> Active: admin sets isVisible true
    Active --> SoftDeleted: owner manager or admin deletes
    Hidden --> SoftDeleted: owner manager or admin deletes
    SoftDeleted --> [*]
    note right of SoftDeleted
        isDeleted true, deletedAt set
        hidden everywhere, history preserved
    end note
```

The `isAvailable` flag defaults to `true` and is displayed to the manager as availability status
(`FR-110`). Its effect on the public catalogue and on new booking requests is **not defined by the
assignment** — see §13 (Open Q1). This document therefore does not treat `isAvailable: false` as
blocking anything.

### 3.2 Package lifecycle rules

| ID | Rule | Source |
|---|---|---|
| BR-007 | A manager-created package starts `isVisible: true`, `isAvailable: true`, `isDeleted: false` and is therefore visible in the public catalogue immediately. There is no draft or approval state. | `DATABASE_SCHEMA` §4 defaults; `FR-065` |
| BR-008 | The public catalogue, search, package details and home "featured" queries show only packages with `isVisible: true` and `isDeleted: false`. | `FR-065`, `FR-067`, `FR-149` |
| BR-009 | An Admin can hide or restore any package with the dedicated visibility action. It takes effect immediately; existing bookings remain valid and manageable. | `FR-149`, `API_DOCUMENTATION` endpoint 42 |
| BR-010 | Deleting a package is always a **soft delete** (`isDeleted: true`, `deletedAt`). A package is never physically removed, so bookings that reference it keep their history. | `FR-114`, `DATABASE_SCHEMA.md` D7 (`Pending #13` for the exact strategy) |
| BR-011 | Soft-deleted packages are excluded from public listings, manager listings and further edits; only the Admin can still read them (oversight listing with `includeDeleted`, and admin detail). | **Decision** — `API_DOCUMENTATION` endpoints 10, 39, 40, 43 |
| BR-012 | A category that is referenced by any package — including soft-deleted packages — cannot be deleted. | `DATABASE_SCHEMA.md` D5, `FR-150` |
| BR-013 | There is no "featured" flag or featured rule until the selection rule is decided. | `Pending #11` |
| BR-014 | Whether a manager can toggle `isAvailable`, and what it blocks, is an open question. No workflow rule depends on it yet. | **Open Q1** (§13) — `FR-110` only requires that managers see an availability status |

---

## 4. Package Management Rules

| ID | Rule | Source |
|---|---|---|
| BR-015 | A package must contain: name, description, catering category (must exist), package image, price per person, minimum guest count, and additional information (optional). | `FR-102`, `FR-072` |
| BR-016 | Every package has a **fixed price per person** (> 0, BDT, at most 2 decimals) and a minimum guest count (integer ≥ 1). | `FR-102`, `FR-103`, `FR-180` |
| BR-017 | Menu items belong to the package. Each item has a name, an optional image, a short description and a food category. A package has at least one item. | `FR-104`, `FR-105` |
| BR-018 | Managers add multiple menu items, edit or remove individual items, and do so **only inside package create/edit**. There is no separate menu page, route or endpoint. | `FR-106`–`FR-109`, `FR-104` |
| BR-019 | On update, sending `menuItems` replaces the whole array; adding, editing and removing items are expressed through that one field. | **Decision** — `API_DOCUMENTATION` endpoint 9 |
| BR-020 | A manager can create, edit and delete only **their own** packages. `manager` is always the authenticated user and can never be set or changed through a request body. | `FR-101`, `FR-110`, `FR-113`, `FR-009` |
| BR-021 | A manager cannot change `isVisible`, `isDeleted` or the owner of a package. Visibility is Admin-only. | `FR-149`, `AD-06` |
| BR-022 | An Admin may view every package, search and filter them, inspect full menus, and update package information if necessary — on any manager's package. | `FR-144`–`FR-148` |
| BR-023 | The manager's package list shows all packages they created with package information, availability status and the complete menu. | `FR-110`, `FR-111` |
| BR-024 | Changing a package's price never changes the amount of an existing booking. Bookings store the agreed `pricePerPerson` and `totalAmount` at request time. | `FR-167`, `FR-196`, D-snapshot, `AD-08`, `Pending #4` (recommended design treated as governing until decided) |
| BR-025 | Menu items and other package content are displayed live from the package document. Only price and total are snapshotted on the booking. | **Decision** — reflects `DATABASE_SCHEMA` §5; broader snapshot scope is covered by `Pending #4` |
| BR-026 | Deleting an own package is a destructive action and must be confirmed in the UI before the call is made. | `NFR-027`, `FR-113` |
| BR-027 | Package name search, category filter, price-range filter, price sorting and pagination are executed by backend queries, not by filtering pre-loaded client data. | `FR-075`–`FR-083` |

---

## 5. Booking Lifecycle

### 5.1 State diagram

```mermaid
stateDiagram-v2
    [*] --> Pending: customer submits request
    state "Pending" as Pending
    state "Confirmed" as Confirmed
    state "Rejected" as Rejected
    state "Cancelled" as Cancelled
    state "Preparation" as Preparation
    state "In Progress" as InProgress
    state "Completed" as Completed

    Pending --> Confirmed: manager accepts
    Pending --> Rejected: manager rejects
    Pending --> Cancelled: customer cancels
    Confirmed --> Preparation: manager starts preparing
    Preparation --> InProgress: service begins
    InProgress --> Completed: manager marks completed
    Rejected --> [*]
    Cancelled --> [*]
    Completed --> [*]
    note right of Completed
        Payment becomes available to customer
        Paid is a payment status, not a booking status
    end note
```

### 5.2 Booking rules

| ID | Rule | Source |
|---|---|---|
| BR-028 | Only a Customer can submit a booking request. Managers and Admins cannot book packages through the API. | `FR-164`, `API_DOCUMENTATION` endpoint 11 |
| BR-029 | A booking records: customer (from the token), manager (copied from the package's owner), package reference, event type, event date, location, guest count, special requirements (optional), and the two statuses. | `FR-164`, `FR-165`, `FR-117`, `DATABASE_SCHEMA` §5 |
| BR-030 | `pricePerPerson` is snapshotted from the package at request time and `totalAmount` is computed by the server as `pricePerPerson × guestCount`. | `FR-167`, `FR-196`, `AD-08`, `AGENTS §5.2` |
| BR-031 | Monetary values, owner ids and statuses supplied by the client are rejected; they are always server-derived. | `FR-168`, `FR-196`, `NFR-039`, `AGENTS §5.2` |
| BR-032 | A new request starts as `bookingStatus: pending` with `paymentStatus: pending`. No payment is required or accepted at this stage. | `FR-169`, `AGENTS §5.1`, `FR-181` |
| BR-033 | Only the owning manager can accept or reject a `pending` request: accept → `confirmed`; reject → `rejected`. | `FR-119`, `FR-170`, `FR-171` |
| BR-034 | Only the owning customer can cancel, and only while the request is `pending` → `cancelled`. | `FR-091`, `FR-097`, `FR-172` |
| BR-035 | Once confirmed, the event advances strictly forward: `confirmed → preparation → in_progress → completed`, performed only by the owning manager. | `FR-125`, `FR-173`, `AGENTS §5.1` |
| BR-036 | Completion (`completed`) is the single event that unlocks customer payment. | `FR-098`, `FR-126`, `FR-182`, `FR-186`, `AGENTS §5.3` |
| BR-037 | `rejected`, `cancelled` and `completed` are terminal booking statuses. No further booking-status transition is possible from them. | `AGENTS §5.1`, `API_DOCUMENTATION` endpoints 14–16 |
| BR-038 | Every status transition is a conditional update on the expected current status. A stale or conflicting attempt changes nothing and returns `409`. | **Decision** — `DATABASE_SCHEMA` §9, `AD-16`, `AGENTS §5.1` |
| BR-039 | Booking status and payment status are independent. Completion never sets `paid`; a verified payment never changes `bookingStatus`. | `FR-126`, `FR-192`, `FR-198`, `AGENTS §5.3` |
| BR-040 | A booking is never deleted. Its cancellation or rejection is preserved as a terminal status. | **Decision** — `DATABASE_SCHEMA` §5, §9 |

### 5.3 Transition table

| From | To | Actor | Precondition | Endpoint | Side effects | Source |
|---|---|---|---|---|---|---|
| — | `pending` | Customer (owner) | Valid package + valid event fields | `POST /bookings` | Total calculated; manager copied; statuses set to `pending` | `FR-164`–`FR-169` |
| `pending` | `confirmed` | Owning manager | Booking still `pending` | `PATCH /bookings/:id/decision` (`accept`) | Customer notified; payment still not required | `FR-119`, `FR-170`, `FR-175` |
| `pending` | `rejected` | Owning manager | Booking still `pending` | `PATCH /bookings/:id/decision` (`reject`) | Customer notified | `FR-119`, `FR-171`, `FR-175` |
| `pending` | `cancelled` | Owning customer | Booking still `pending`; UI confirmation | `PATCH /bookings/:id/cancel` | — | `FR-172`, `NFR-027` |
| `confirmed` | `preparation` | Owning manager | Current status `confirmed` | `PATCH /bookings/:id/progress` | Customer sees progress | `FR-125`, `FR-174` |
| `preparation` | `in_progress` | Owning manager | Current status `preparation` | `PATCH /bookings/:id/progress` | Customer sees progress | `FR-125`, `FR-174` |
| `in_progress` | `completed` | Owning manager | Current status `in_progress` | `PATCH /bookings/:id/progress` | Payment option unlocked for the customer | `FR-125`, `FR-126`, `FR-186` |
| `completed` | `paid` (payment status only) | System, after verified gateway confirmation | Customer paid full amount | `POST /payments/initiate` + callback | `paymentStatus → paid`; history, revenue updated | `FR-184`, `FR-192` |

---

## 6. Event Lifecycle and Manager Responsibilities

The **event** is the operational phase of a confirmed booking. It begins at `confirmed` and ends at
`completed`.

| ID | Rule | Source |
|---|---|---|
| BR-041 | The manager's events view lists confirmed catering bookings, including upcoming, ongoing and completed events, with customer information, location, date, guest count, package and total amount. | `FR-123`, `FR-124` |
| BR-042 | The event status workflow is exactly: **Confirmed → Preparation → In Progress → Completed**. No other step or skip is allowed. | `FR-125`, `AGENTS §5.1`, `REQUIREMENTS` FR-125 |
| BR-043 | The manager updates progress only through `PATCH /bookings/:id/progress`; `completed` must be set explicitly after the service is delivered. | `FR-125`, `FR-173` |
| BR-044 | Marking the event `completed` enables the customer's full-payment option. It does not mark anything paid. | `FR-126`, `FR-182`, `AGENTS §5.3` |
| BR-045 | A manager cannot set `paymentStatus` to `paid` by any endpoint. | `FR-127`, `FR-198`, `RST-004` |

**Manager responsibilities — consolidated**

- Maintain accurate packages and embedded menus: create, read own, update, delete (BR-015–BR-026).
- Review incoming requests with the customer's event details and the package's fixed price and menu
  (`FR-117`, `FR-118`, `FR-120`).
- Accept or reject requests based on availability (`FR-119`).
- Never change a package price for an individual booking, never quote or negotiate, never mark Paid
  (`FR-121`, `FR-122`, `FR-127`).
- Prepare and deliver the event and keep progress current through the four-step workflow
  (`FR-125`).
- Monitor payments and revenue for own bookings, including completed events awaiting payment
  (`FR-128`–`FR-130`).
- Keep personal and business profile details current (`FR-131`–`FR-133`).

---

## 7. Payment Rules (Pay After Service Completion)

### 7.1 Flow

```mermaid
flowchart TD
    A["Customer opens a Completed booking"] --> B{"paymentStatus is paid"}
    B -- "yes" --> Z["No payment option shown"]
    B -- "no" --> C["Client calls POST /payments/initiate"]
    C --> D{"Server checks: owner, booking completed, not paid, no pending attempt"}
    D -- "fails" --> E["403 or 409 response; no transaction created"]
    D -- "passes" --> F["Amount taken from stored booking total; unique transactionId generated; transaction pending"]
    F --> G["Gateway hosted payment page"]
    G --> H["Gateway server callback to POST /payments/callback"]
    H --> I["Server verifies with gateway using stored amount and reference"]
    I -- "valid and paid" --> J["Conditional update pending to paid; booking paymentStatus paid"]
    I -- "invalid or failed" --> K["Transaction marked failed; booking remains completed with paymentStatus failed"]
    K --> L["Customer may retry; a new transaction is created"]
    E --> Z
    J --> M["History, manager revenue and admin views updated"]
```

### 7.2 Payment rules

| ID | Rule | Source |
|---|---|---|
| BR-046 | Payment model is **Pay After Service Completion**: the customer pays the full booking amount, in one transaction, only after the service is delivered and the booking is marked `completed`. | `FR-180`–`FR-186`, `AGENTS §5.3` |
| BR-047 | No quotation, negotiation, advance payment, partial payment or instalment exists anywhere in the system. | `FR-122`, `FR-185`, `RST-001`, `AGENTS §5.3` |
| BR-048 | A customer can initiate payment only when they own the booking, `bookingStatus === completed`, no `paid` transaction exists, and no `pending` transaction is active for that booking. | `FR-197`, `FR-199`, `API_DOCUMENTATION` endpoint 19 |
| BR-049 | The payable amount is always read from the stored booking `totalAmount` (never from the client) and must match what is sent to and verified with the gateway. | `FR-196`, `FR-168`, `AGENTS §5.3` |
| BR-050 | Every payment attempt gets a server-generated unique `transactionId`; a `pending` transaction is stored before the gateway is called. | `FR-187`, `FR-188` |
| BR-051 | Payment status becomes `paid` only after the callback is verified server-side with the gateway. Browser redirects and query strings are never proof of payment. | `FR-184`, `FR-191`, `FR-192`, `FR-198` |
| BR-052 | At most one successful payment per booking. Duplicate initiation is refused, callbacks are idempotent, and a partial unique index on `transactions` rejects a second `paid` record for the same booking. | `FR-190`, `FR-199`, `AGENTS §5.3` |
| BR-053 | A failed attempt becomes a `failed` transaction; the booking stays `completed` and may be paid again through a **new** transaction with a new transaction ID. | **Decision** — `DATABASE_SCHEMA` §6, `API_DOCUMENTATION` endpoint 20 |
| BR-054 | Payment statuses are `pending`, `paid`, `failed`, `refunded`. Refund handling exists only as a status: no actor, trigger or endpoint is defined. | `FR-189`, `Pending #8` |
| BR-055 | A `completed` booking whose payment status is not `paid` is identifiable as **Awaiting Payment**. This is a derived condition, not a stored status. | `FR-129`, `FR-163`, `FR-195`, `AGENTS §5.3` |
| BR-056 | Payment history is shown to the customer and the manager; the Admin monitors all transactions. | `FR-094`, `FR-128`, `FR-130`, `FR-159`–`FR-162`, `FR-193`, `FR-194` |
| BR-057 | On successful payment the customer sees a success notification and the payment status update. Payment processing shows loading feedback. | `FR-177`, `NFR-031` |
| BR-058 | No manager or admin endpoint can set `Paid`. Only the verified payment callback path writes paid status. | `FR-127`, `FR-192`, `FR-198`, `RST-004` |
| BR-059 | Dashboard revenue figures are computed from `paid` transactions via server-side aggregation, never from client-side sums. | `FR-214`, `FR-215`, `FR-220` |
| BR-060 | The exact distinction between "Total Revenue" and "Total Revenue Received", and whether "pending payments" is a count or an amount, is not defined by the assignment; both values are returned until clarified. | **Open Q2** (§13) — `Pending A7` |

---

## 8. Review Rules

| ID | Rule | Source |
|---|---|---|
| BR-061 | Only the customer who owns the booking can submit a review, and only after the booking status is `completed`. | `FR-178`, `AGENTS §5.1`, `REQUIREMENTS` step 11 |
| BR-062 | A booking can have at most one review. A second submission is a conflict (`409`). | `DATABASE_SCHEMA.md` D3, `DATABASE_SCHEMA` §7 |
| BR-063 | A review consists of an integer rating 1–5 and a comment (5–1000 characters). This field shape is a proposed design decision pending confirmation — the assignment only names the action. | `DATABASE_SCHEMA.md` D3, `FR-178` |
| BR-064 | The package reference on a review is copied from the booking by the server. | `DATABASE_SCHEMA` §7 |
| BR-065 | Public reviews expose only the reviewer's name and image alongside the package name — never email, phone or address. The home page shows testimonials when any exist. | `FR-060`, `API_DOCUMENTATION` endpoint 17 — **Decision** |
| BR-066 | Editing or deleting a review is not specified and no endpoint exists for it. | **Open Q3** (§13) |

---

## 9. Booking Validation Rules

| ID | Rule | Source |
|---|---|---|
| BR-067 | The selected package must exist, be visible and not soft-deleted, otherwise `404`. | `FR-164`–`FR-166`, `API_DOCUMENTATION` endpoint 11 |
| BR-068 | `eventType` is required (1–50 characters). The allowed value list is undefined; free text within the limit is accepted until decided. | `FR-117`, `FR-164`, `Pending #10` |
| BR-069 | `eventDate` is required, must be a valid ISO date and must not be in the past. The exact boundary (same day, time zone) is undefined. | `FR-166`, `Pending #14`, **Open Q4** (§13) |
| BR-070 | `guestCount` is a required integer ≥ 1 and must be at least the package's `minGuests`. The minimum-guest requirement is itself mandatory; whether falling below blocks the request is the recommended reading and is pending confirmation. | `FR-166`, `FR-102`, `Pending #14` |
| BR-071 | `eventLocation` is required (trimmed, 5–300 characters); `specialRequirements` is optional (max 1000 characters). | `FR-164`, `DATABASE_SCHEMA` §5 |
| BR-072 | Frontend and backend validate every form; the server schema is authoritative. Unknown or forbidden fields (`pricePerPerson`, `totalAmount`, `customer`, `manager`, statuses) are rejected with `400`. | `FR-166`, `FR-168`, `FR-034`, `NFR-039` |
| BR-073 | Invalid or incomplete submissions never create a booking; the user receives meaningful field-level messages. | `FR-166`, `NFR-034`, `FR-167` |
| BR-074 | The booking total is calculated exactly as `pricePerPerson × guestCount` (e.g. 500 BDT × 100 = 50,000 BDT) and stored. Rounding to at most 2 decimals is the schema rule. | `FR-167`, `DATABASE_SCHEMA` §1 |

---

## 10. Cancellation and Modification Rules

| ID | Rule | Source |
|---|---|---|
| BR-075 | A booking can be cancelled only by its owning customer, only while `bookingStatus === pending`. Every other status returns `409 "Only pending booking requests can be cancelled"`. | `FR-091`, `FR-097`, `FR-172`, `RST-014` |
| BR-076 | Cancellation is a conditional update on the pending status; the UI asks for confirmation before cancelling. | `NFR-027`, `DATABASE_SCHEMA` §9 |
| BR-077 | There is no customer "edit booking" capability. A submitted booking's event details cannot be changed; the customer's only options are to cancel while pending or leave it as submitted. | **Decision** — no modification requirement exists in the assignment or in `API_DOCUMENTATION` |
| BR-078 | A manager cannot modify a booking's event fields, guest count, price, total, customer or package. The manager may only accept/reject a pending request and advance progress. | `FR-121`, `FR-122`, `API_DOCUMENTATION` endpoints 15–16 — **Decision** |
| BR-079 | An Admin's booking access is oversight only: view, search, filter and read details. No endpoint lets an Admin edit a booking's content, amount or status. Handling reported issues is blocked until a reporting workflow exists. | `FR-153`–`FR-158`, `Pending #9`, `API_DOCUMENTATION` §13 — **Decision** |
| BR-080 | Editing a package never changes the price or total of existing bookings. Other package content (name, menu, images, additional info) is rendered live from the package document. | BR-024, BR-025, `Pending #4` |
| BR-081 | Hiding or soft-deleting a package does not cancel, reject, hide or block existing bookings. The owning manager continues to see and process those bookings (decisions and progress) and customers keep access to their booking details. | `FR-114`, BR-009, BR-010 — **Decision** |
| BR-082 | A manager's role change or deactivation never modifies or deletes their packages, bookings or payment records; only their ability to act changes. | `FR-138`, `DATABASE_SCHEMA` §9 — **Decision** |

---

## 11. Data Ownership and Access Rules

| ID | Rule | Source |
|---|---|---|
| BR-083 | Every scoped query derives its owner from the verified token: `customer = userId` for customer records, `manager = userId` for manager records. Query-string parameters can never widen scope. | `FR-009`, `FR-010`, `AGENTS §6`, `AD-06` |
| BR-084 | Records not owned by the caller are refused with `403`, whether the caller has the right role or not. | `AGENTS §11`, `API_DOCUMENTATION` §1 |
| BR-085 | A booking or transaction detail is readable by exactly three parties: the owning customer, the owning manager, and any Admin. | `FR-095`, `FR-118`, `FR-156`, `API_DOCUMENTATION` endpoints 13, 22 |
| BR-086 | Public data is limited to visible, non-deleted packages with their category, menu and manager business profile, categories, and review excerpts (name + image). | `FR-067`–`FR-073`, `FR-060`, BR-065 |
| BR-087 | Profiles are self-service only: a user reads and edits only their own record; only a manager may edit the `business` profile. Role and activation are never self-editable. | `FR-100`, `FR-132`, `FR-133`, `FR-004` |
| BR-088 | Each status has a single writer: booking statuses only through the booking service; payment statuses only through the payments service; `role` and `isActive` only through Admin endpoints; `isVisible` only through the Admin visibility endpoint. | `FR-198`, `FR-141`, `FR-149`, `AGENTS §11` |
| BR-089 | Documents are never hard-deleted: users are deactivated, packages are soft-deleted, bookings / transactions / reviews are kept permanently. | `FR-114`, `FR-138`, `DATABASE_SCHEMA` §9 — **Decision** |
| BR-090 | Only the Admin can read soft-deleted packages and platform-wide data; manager listings never include soft-deleted packages or other managers' records. | `FR-139`, `FR-144`, `AD-06` |

---

## 12. AI Assistant Rules (Mandatory Feature)

| ID | Rule | Source |
|---|---|---|
| BR-091 | The CaterPro Assistant answers customer questions about package contents and pricing, menu combinations, booking and payment FAQs, and platform services. | `FR-201`–`FR-206` |
| BR-092 | Recommendations must be based on the real, currently available packages loaded from the database at request time. | `FR-202`, `FR-207`, `FR-208`, `AD-12` |
| BR-093 | The assistant must never invent package prices or availability. If no package fits the stated budget or requirements, it says so. | `FR-208`, `RST-010` |
| BR-094 | The assistant is read-only: it cannot create, change or cancel bookings, payments, packages or user data. | `SYSTEM_ARCHITECTURE` §10 — **Decision** |
| BR-095 | The AI provider key lives on the server only. The client sends only the message and optional conversation history — never a model name, system prompt or key. | `FR-210`, `RST-013`, `SYSTEM_ARCHITECTURE` §10 |
| BR-096 | While generating, the chat UI shows a loading indicator; API failures produce a friendly message rather than a broken chat. | `FR-212`, `FR-213` |
| BR-097 | Guest access, conversation persistence and rate limiting are not yet decided; the endpoint's current design assumes a signed-in customer and client-held history. | `Pending A5`, `Pending A2`, `Pending A3` |

---

## 13. Important Edge Cases

| ID | Situation | Expected behaviour | Basis |
|---|---|---|---|
| EC-01 | Customer cancels while the manager accepts at the same moment | Both are conditional updates on `pending`; exactly one succeeds, the other receives `409`. | BR-038, `DATABASE_SCHEMA` §9 |
| EC-02 | Two managers' actions or repeated progress clicks | Only the transition matching the current status succeeds; repeats return `409`. | BR-035, BR-038 |
| EC-03 | Manager changes the package price after a booking exists | Existing booking keeps its stored `pricePerPerson` and `totalAmount`; new bookings use the new price. | BR-024, BR-080 |
| EC-04 | Manager edits the menu after a booking exists | Booking detail continues to show the package's current menu; only price and total are snapshotted. | BR-025 — open scope in `Pending #4` |
| EC-05 | Manager hides or deletes a package that has pending or confirmed bookings | Bookings stay valid and remain visible to customer, manager and admin; the package disappears from the public catalogue. | BR-009, BR-011, BR-081 |
| EC-06 | Manager tries to edit/delete another manager's package | `403`; ownership is part of the query. | BR-020, BR-084 |
| EC-07 | Customer tries to open or pay another customer's booking | `403`. | BR-084, BR-085 |
| EC-08 | Customer tries to pay a confirmed or in-progress booking | `409 "Payment is available only after the booking is completed"`; no transaction created. | BR-046, BR-048 |
| EC-09 | Customer opens two payment tabs for the same booking | First creates a `pending` transaction; second initiation receives `409 "A payment for this booking is already in progress"`. | BR-048, BR-050 |
| EC-10 | Payment gateway sends the callback twice | Second callback finds the transaction already finalised and acknowledges idempotently; no second write. | BR-051, BR-052 |
| EC-11 | Two callbacks race to mark the same booking paid | Conditional `pending → paid` update lets only one win; the partial unique index backs it at database level. | BR-052, `DATABASE_SCHEMA` §6 |
| EC-12 | Payment fails or is abandoned at the gateway | Transaction is `failed`; booking stays `completed` with `paymentStatus: failed`; customer may retry with a new transaction. | BR-053 |
| EC-13 | Completed booking is never paid | Stays visible as Awaiting Payment to manager and admin (derived condition). | BR-055, BR-046 |
| EC-14 | Payment redirect returns to the site before the callback arrives | Result page shows status fetched from the API (`pending`); it never treats the redirect as paid. | BR-051 |
| EC-15 | Customer tries to review a booking that is not completed or not theirs | `409` for a non-completed booking; `403` for another customer's booking. | BR-061 |
| EC-16 | Customer submits a second review for the same booking | `409 "This booking has already been reviewed"` via the unique index. | BR-062 |
| EC-17 | Category deletion while packages reference it | `409 "Category is used by existing packages and cannot be deleted"`. | BR-012 |
| EC-18 | Manager account is deactivated while they have pending requests | Their next API call returns `403 "Account is deactivated"`; bookings and packages are untouched. Requests wait until the Admin reactivates the manager. | `FR-138`, BR-082, `AUTHENTICATION` §11 |
| EC-19 | Admin promotes a customer who already has bookings | Role becomes `manager` from the next request; their old customer bookings stay in the data and remain visible to their owning managers and Admin. The new manager starts with no packages. | `FR-141`, BR-082, `AUTHENTICATION` §9 |
| EC-20 | Customer's token is valid but their role changed | The backend reads the current role from the database on every request, so old permissions end immediately. | `AUTHENTICATION` §11 |
| EC-21 | Manager creates a package with an empty menu or below-minimum fields | `400` validation error; nothing is saved. | BR-015–BR-017 |
| EC-22 | Booking request with a guest count below the package minimum or a past date | Rejected with `400` (derived rule — boundary pending confirmation). | BR-069, BR-070, `Pending #14` |
| EC-23 | Soft-deleted package is opened by its former public URL | `404` for the public; Admin can still read it; related bookings still render. | BR-011, BR-081 |
| EC-24 | Refund is requested | No refund flow exists; `refunded` remains an available status value only. | BR-054, `Pending #8` |
| EC-25 | Customer asks the AI for a package above their budget | Assistant says no available package fits; it never invents a lower price or a package. | BR-092, BR-093 |
| EC-26 | Two identical category names in different letter case | Unique category-name constraint returns `409`. | `DATABASE_SCHEMA` §3 |
| EC-27 | Non-owner manager lists bookings or payments | Results are always filtered to `manager = own id`, so another manager's records never appear; direct id access returns `403`. | BR-083, BR-084 |
| EC-28 | Admin's own account is deactivated by mistake | No self-deactivation path exists; Admin accounts are not managed by the manager activation endpoint. | `FR-138` scope (manager accounts only) |

---

## 14. Open Business Questions

Items the assignment does not resolve. None of these is enforced as a rule yet; each must be confirmed
and, where relevant, recorded in `AGENTS.md` §13 before the related code is written.

| Ref | Question | Where it bites |
|---|---|---|
| **Q1** *(new)* | What does a manager's availability status (`isAvailable`) do? Does `false` remove the package from the public catalogue, block new booking requests, or only display as status? Also, no documented endpoint currently lets a manager toggle it. | BR-014, public catalogue filter (`API_DOCUMENTATION` **A6**) |
| **Q2** *(= A7)* | The difference between "Total Revenue" and "Total Revenue Received"; whether "pending payments" is a count or an amount. | BR-060, `/analytics/manager` |
| **Q3** *(new)* | Can a customer edit or delete a review? | BR-066 |
| **Q4** *(new)* | Event-date boundary: is "today" allowed, and in which time zone? | BR-069 |
| **Q5** *(new)* | Are packages of a deactivated manager still visible/bookable to customers? | EC-18 |
| **Q6** *(new)* | Is a rejection reason captured on the manager's decision? | Transition `pending → rejected` |
| **Q7** *(new)* | Is a menu snapshot stored on the booking, or is the live package menu shown? (current: live) | EC-04, `Pending #4` |
| `Pending #4` | Price snapshot scope on booking | BR-024, BR-080 |
| `Pending #5` | Manager onboarding: promote an existing customer vs. admin-created account | BR-001 |
| `Pending #8` | Refund workflow, actor and trigger | BR-054, EC-24 |
| `Pending #9` | Reported booking issues / fraudulent bookings handling — no model or workflow exists | BR-079 |
| `Pending #10` | Allowed `eventType` values | BR-068 |
| `Pending #11` | Which packages are "featured" on the home page | BR-013 |
| `Pending #13` | Package deletion strategy (this document assumes soft delete) | BR-010 |
| `Pending #14` | Event-date and guest-count validation boundaries | BR-069, BR-070, EC-22 |
| `Pending A2/A3/A5` | AI history persistence, rate limiting, guest access | BR-097 |
| `DATABASE_SCHEMA.md` D3 / D6 | Review field shape (`rating` + `comment`) and allowed food-category list | BR-063, `DATABASE_SCHEMA` §10 |

---

## 15. Rule-to-Requirement Cross-Check

| Requirement area | Rules |
|---|---|
| Roles and permissions (`FR-001`–`FR-012`) | BR-001 – BR-006, BR-083 – BR-090 |
| Package management (`FR-101`–`FR-114`) | BR-007 – BR-027 |
| Booking and event lifecycle (`FR-091`–`FR-098`, `FR-117`–`FR-126`, `FR-164`–`FR-178`) | BR-028 – BR-045, BR-067 – BR-074, BR-075 – BR-082 |
| Payment (`FR-179`–`FR-199`) | BR-046 – BR-060 |
| Reviews (`FR-060`, `FR-178`) | BR-061 – BR-066 |
| AI Assistant (`FR-200`–`FR-213`) | BR-091 – BR-097 |
| Admin oversight (`FR-134`–`FR-163`) | BR-009, BR-022, BR-079, BR-088, BR-090 |

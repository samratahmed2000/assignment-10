# CaterPro — Payment Workflow

**Scope of this document:** the complete payment lifecycle — when a customer may pay, how a payment is
initiated, sent to the gateway, verified, finalised as success or failure, how statuses and transaction
records are managed, how duplicate payments are prevented, and how gateway callbacks and failures are
handled.
**Derived from:** `Assignment-10.pdf` (Payment Integration), `docs/REQUIREMENTS.md`
(`FR-179`–`FR-199`, `FR-128`–`FR-130`, `FR-159`–`FR-163`), `docs/DATABASE_SCHEMA.md` §5–§6,
`docs/API_DOCUMENTATION.md` §8, `docs/BUSINESS_LOGIC.md` §7, `docs/SYSTEM_ARCHITECTURE.md` §9 and
`AGENTS.md` §5.3.
**Status:** design. The payment provider (SSLCommerz or Stripe) is **not chosen yet**
(`AGENTS.md` Pending Decision #1). Everything provider-specific is written as a provider-neutral
requirement and marked **Pending Decision #1**; no gateway API detail is assumed. Refund logic is not
defined by the assignment and is marked **Pending Decision #8** throughout.

---

## 1. Core Model (Mandated)

CaterPro uses the **Pay After Service Completion** model.

| Rule | Statement | Source |
|---|---|---|
| PM-01 | A booking is confirmed **without any payment**. No advance, deposit or partial payment exists. | `FR-181`, `FR-185`, `AGENTS §5.3` |
| PM-02 | The customer pays the **full booking amount in a single transaction** only after the catering service has been delivered and the manager has marked the booking **`completed`**. | `FR-182`, `FR-183`, `FR-185`, `FR-186` |
| PM-03 | The amount is fixed when the booking is created: `totalAmount = package.pricePerPerson × guestCount`, computed by the server. No role can change it for an individual booking. | `FR-121`, `FR-167`, `FR-196` |
| PM-04 | The customer pays through **SSLCommerz or Stripe**. | `FR-179` — provider **Pending Decision #1** |
| PM-05 | Payment becomes `paid` only after the **backend verifies** the gateway's response. No manager, admin or client can set it. | `FR-191`, `FR-192`, `FR-198` |
| PM-06 | A booking has **at most one successful payment**. | `FR-190`, `FR-199` |
| PM-07 | The system stores every payment attempt as a transaction with a **unique transaction ID**. | `FR-187`, `FR-188` |
| PM-08 | Payment statuses are **Pending, Paid, Failed, Refunded**. | `FR-189` |
| PM-09 | A completed booking with no successful payment is identifiable as **Awaiting Payment**. | `FR-195`, `FR-129`, `FR-163` |

### What is explicitly not part of the model

Quotations, negotiation, advance payment, partial payment, instalments, cash-on-delivery or manual
"mark as Paid" (`FR-122`, `FR-185`, `FR-198`, `RST-001`, `RST-004`). No refund action exists until a
refund rule is decided (**Pending Decision #8**).

### Open decisions referenced in this document

| Ref | Decision | State |
|---|---|---|
| **Pending #1** | Payment provider: SSLCommerz or Stripe | Open — affects initiation payload, callback mechanism, acknowledgement format, `paymentMethod` values |
| **Pending #8** | Refund workflow, actor and trigger | Open — `refunded` exists only as a status value and admin filter |
| **Pending Q8** *(new)* | Expiry / reconciliation of a stuck `pending` payment attempt | Open — see §11 (L3), §13 scenario 5 |
| **Pending Q9** *(new)* | Handling a late gateway success for a transaction already marked `failed` | Open — see §13 |
| **Pending Q10** *(new)* | Whether currency is fixed to BDT | Assumed BDT from the assignment's examples; schema stores `currency: "BDT"` |

---

## 2. Actors and Ownership of State

| Actor | May do | May not do |
|---|---|---|
| **Customer** | Initiate payment for their own `completed`, unpaid booking; view own payment history | Pay before completion, pay an amount they supply, pay another customer's booking, pay twice |
| **Backend — payments module** | Create `pending` transactions, call the gateway, verify callbacks, move `pending → paid / failed`, update `booking.paymentStatus` | Mark paid without verification; change booking status; refund (until decided) |
| **Catering Manager** | View payments attached to their own bookings and resulting revenue | Initiate, cancel, mark paid, refund, re-price |
| **Admin** | View all transactions and platform revenue | Mark paid, edit amounts, refund |
| **Payment gateway** | Host the payment page; send the server callback; answer verification queries | Be trusted without server-side verification |

**Single-writer rule:** only the payments service writes `transactions.status`, `transactions.paidAt`,
`transactions.gatewayReference`, `transactions.gatewayResponse` and `bookings.paymentStatus`
(`AD-11`, BR-088). Every other module reads them.

---

## 3. Transaction Lifecycle

```mermaid
stateDiagram-v2
    [*] --> pending: initiate creates transaction and gateway session
    state "pending" as pending
    state "paid" as paid
    state "failed" as failed
    state "refunded" as refunded

    pending --> paid: verified callback confirms success
    pending --> failed: gateway reports failure, or initiation fails
    paid --> refunded: refund flow not designed yet (Pending #8)
    failed --> [*]
    paid --> [*]
    refunded --> [*]
    note right of failed
        A retry creates a NEW transaction
        with a new transactionId.
        No failed to paid transition.
    end note
```

| From | To | Trigger | Who performs it | Guard |
|---|---|---|---|---|
| — | `pending` | Customer calls `POST /payments/initiate` and gateway session is created | Payments service | Booking owned, `completed`, not paid, no active pending attempt (`FR-197`) |
| `pending` | `paid` | Gateway callback verified server-side | Payments service | Signature valid, gateway confirms success, amount and currency match the stored booking/transaction, no other paid transaction exists (`FR-191`, `FR-192`, `FR-199`) |
| `pending` | `failed` | Gateway reports failure/cancellation; initiation call to gateway fails; verification reports failure or a mismatch | Payments service | Transaction still `pending` |
| `failed` | — | Terminal. The customer retries by creating a **new** transaction | — | — |
| `paid` | `refunded` | **No flow exists** | — | Pending Decision #8 |
| `paid` | — | Terminal otherwise. `paid` can never return to `pending` or `failed` | — | — |

Every transition is a **conditional update on the current status** (`status: "pending"` in the filter).
Zero modified documents means the event was already handled or is stale; the service answers
idempotently or with `409` (§11).

---

## 4. Booking–Payment Relationship

| Aspect | Rule | Source |
|---|---|---|
| Cardinality | One booking has **0..N transactions** (one per attempt) and **at most 1 `paid` transaction**. | `FR-190`, `FR-199`, `DATABASE_SCHEMA` §6 |
| Payment availability | Payment is available **if and only if** `bookingStatus === "completed"` and `paymentStatus !== "paid"`. Exposed to the customer UI as `canPay` on booking details. | `FR-098`, `FR-186`, `FR-197`, `API_DOCUMENTATION` endpoint 13 |
| Amount source | The transaction `amount` is copied from the stored `booking.totalAmount`. The client never sends an amount. | `FR-196`, `FR-168` |
| Booking status vs payment status | Independent fields. Moving a booking to `completed` unlocks payment but changes nothing in `paymentStatus`. A verified payment changes only `paymentStatus`; the booking stays `completed`. | `FR-126`, `FR-192`, `AGENTS §5.3`, BR-039 |
| Booking snapshot used | `booking.totalAmount` and `booking.pricePerPerson`, which were fixed at request time — never the package's current price. | `FR-121`, BR-024 |
| Booking `paymentStatus` | A mirror of the latest transaction outcome, maintained only by the payments service for listing and filtering. | `DATABASE_SCHEMA.md` D2, `DATABASE_SCHEMA` §5 |
| "Awaiting Payment" | Derived condition: `bookingStatus === "completed" && paymentStatus !== "paid"`. **Not stored as a status.** | `FR-195`, BR-055 |
| Refund | No refund endpoint or relationship behaviour is defined. A refund would move `paid → refunded` and then book `paymentStatus = "refunded"`, but the surrounding rules are pending. | **Pending #8** |

```mermaid
flowchart LR
    B["Booking: completed"] --> C{"paymentStatus == paid?"}
    C -- "no" --> AP["Awaiting Payment<br/>canPay = true for owner"]
    C -- "yes" --> PD["Paid<br/>canPay = false"]
    AP --> I["POST /payments/initiate"]
    I --> T1["Transaction: pending"]
    T1 -- "verified success" --> T2["Transaction: paid<br/>booking.paymentStatus = paid"]
    T1 -- "failure / abandonment / error" --> T3["Transaction: failed<br/>booking.paymentStatus = failed"]
    T3 -. "retry creates new attempt" .-> I
    T2 --> PD
```

---

## 5. Payment Initiation

**Endpoint:** `POST /api/v1/payments/initiate` — Customer only (`FR-183`, `FR-186`, `FR-197`).
**Request body:** `{ "booking": "<booking ObjectId>" }` — any other field is rejected with `400`.

### 5.1 Preconditions verified by the server

| # | Check | On failure |
|---|---|---|
| 1 | Caller is authenticated with role `customer` | `401` / `403` |
| 2 | Booking exists | `404 "Booking not found"` |
| 3 | `booking.customer` equals the authenticated user | `403` — ownership (`FR-009`) |
| 4 | `booking.bookingStatus === "completed"` | `409 "Payment is available only after the booking is completed"` (`FR-186`, `FR-197`) |
| 5 | No `paid` transaction exists for the booking | `409 "This booking has already been paid"` (`FR-190`, `FR-199`) |
| 6 | `booking.paymentStatus !== "paid"` | same `409` (mirror check, defence in depth) |
| 7 | No active `pending` transaction exists for the booking | `409 "A payment for this booking is already in progress"` |
| 8 | Amount = `booking.totalAmount`, currency = `booking.currency`/BDT, both > 0 | `409` — data inconsistency; logged for investigation |
| 9 | Strict body validation: only `booking` is accepted | `400 "Validation failed"` |

A client-supplied `amount`, `pricePerPerson`, `totalAmount`, `status` or `transactionId` is **never
accepted** (`FR-168`, `FR-196`, `NFR-039`).

### 5.2 Initiation sequence

```mermaid
sequenceDiagram
    participant C as Customer browser
    participant E as Express payments service
    participant D as MongoDB
    participant G as Payment gateway

    C->>E: POST /payments/initiate with booking id and JWT
    E->>E: verifyToken, requireRole customer, validate body
    E->>D: Load booking
    E->>E: Check owner, status completed, not paid, no active pending
    E->>E: amount = booking.totalAmount, currency BDT
    E->>E: Generate unique transactionId
    E->>D: Insert transaction status pending with amount, customer, manager, booking
    E->>G: Create payment session with amount, currency, transactionId, callback URLs
    alt Gateway session created
        G-->>E: Session token and hosted page URL
        E->>D: Store gateway reference for the pending session
        E-->>C: 201 with transactionId, amount, currency, status pending, gatewayUrl
        C->>G: Browser redirected to hosted payment page
    else Gateway unavailable or rejects session
        E->>D: Conditional update transaction pending to failed
        E-->>C: 502 Payment gateway is temporarily unavailable
    end
```

**Response `201`:** `{ transactionId, booking, amount, currency: "BDT", status: "pending", gatewayUrl }`
(`API_DOCUMENTATION` endpoint 19). The client shows a processing state until the redirect begins
(`FR-183`, `NFR-031`).

**Design notes**

- The `pending` transaction is written **before** the gateway call so the attempt is recorded even if
  the process crashes mid-call (`FR-187`, `FR-188`).
- `transactionId` is generated by CaterPro's server, not the gateway; the gateway's own reference is
  stored separately as `gatewayReference` (`FR-188`).
- `customer` and `manager` are copied from the booking onto the transaction for direct history and
  revenue queries (`DATABASE_SCHEMA` §6).
- **Pending #1:** which gateway API creates the hosted session, which parameters carry the callback
  URLs, and what the session response contains are provider-specific and are implemented inside the
  gateway adapter (`services/payments/gateway.js`, AD-11).

---

## 6. Payment Provider Integration

### 6.1 Boundary

```
payments service  ──▶  gateway adapter (one provider chosen by Pending #1)  ──▶  SSLCommerz or Stripe
   business rules            createSession()   verifyPayment()   parseCallback()
```

- The provider is wrapped in a small adapter module. Business logic never calls a provider SDK or
  reads provider payloads directly (`AD-11`).
- Switching provider changes the adapter and environment variables, not the payment rules or the
  `transactions` schema.
- Credentials and endpoints (store ID / password, or secret key / webhook secret) come from server
  environment variables only and are never committed or sent to the browser.
- Sandbox vs. live endpoints are selected by configuration, so the flow works in both test and the
  deployed environment (`FR-044` deployment requirement: payment must work in production).

### 6.2 Provider-neutral contract the adapter must provide

| Operation | Inputs from the payments service | Outputs the adapter returns |
|---|---|---|
| **Create session** | `transactionId`, `amount`, `currency`, `customer`/`booking` descriptive fields, callback URLs | `gatewayUrl` (hosted payment page to redirect the customer to), optional `gatewayReference` |
| **Parse callback** | Raw request (body, query, headers as delivered by the gateway) | `transactionId`, signature validity, raw payload preserved verbatim in memory for logging |
| **Verify payment** | `transactionId` and the gateway reference / payload | `{ verified: boolean, outcome: "paid" \| "failed" \| "pending", amount, currency, gatewayReference, method }` |

The payments service decides what to do with the verification result. The adapter never writes to the
database.

### 6.3 What is provider-specific and therefore pending (Pending Decision #1)

| Topic | Why it is pending |
|---|---|
| Callback mechanism and field names | SSLCommerz sends an IPN to the server and also redirects the browser to success/fail/cancel URLs; Stripe uses webhooks with signed events and a Checkout redirect. Both fit the design, but field names, signature validation and acknowledgement differ. |
| Success acknowledgement format | The gateway must receive the response format it expects; this is handled by the adapter and is not part of the client API contract. |
| Browser success / cancel / failure URLs | The gateway needs URLs to return the customer after payment. The client result page reads the authoritative status from the API (`FR-191`), so the URL only needs to identify the transaction/booking. |
| `paymentMethod` values | Stored as reported by the gateway (e.g. card, mobile-banking channel); the exact set depends on the provider. |
| Sandbox workflow and test credentials | Decided with the provider. |

No endpoint, field, or rule below assumes a specific provider's payload shape.

---

## 7. Payment Verification

Verification is the **only** path to `paid`. It runs entirely on the server.

### 7.1 Verification conditions

All of the following must hold before a transaction is moved `pending → paid`:

| # | Condition | Requirement |
|---|---|---|
| V1 | Callback is demonstrably from the gateway: signature validated and/or payload confirmed by a direct **server-to-server verification request** back to the gateway | `FR-191`, `PAYMENT_WORKFLOW` §8 |
| V2 | A transaction exists with the given `transactionId` | `FR-188` |
| V3 | The transaction's `status` is still `pending` | duplicate/late callbacks (§11) |
| V4 | The gateway confirms the payment as successful for **this** transaction and reference | `FR-191` |
| V5 | The gateway-reported **amount** equals the transaction `amount`, which equals `booking.totalAmount` stored at initiation | `FR-196`, `FR-168` |
| V6 | The gateway-reported **currency** equals the transaction currency (`BDT`) | D-schema, Q10 |
| V7 | The linked booking is still `completed` | `FR-186` |
| V8 | No other `paid` transaction exists for the booking | `FR-190`, `FR-199` — also enforced by the partial unique index |
| V9 | The transaction's `pending → paid` conditional update affects exactly one document | `DATABASE_SCHEMA` §9 |

If V4 fails for a verified failure/cancellation, the transaction moves `pending → failed`.
If a verification/identity condition (V1, V2, V5, V6) fails, the server does **not** mark the
transaction `paid` and does not change the booking; the incident is logged for investigation and the
transaction stays or becomes `failed` per §9.3.

### 7.2 Order of operations on a valid success

1. Parse the callback and validate its authenticity (V1).
2. Load the transaction by `transactionId` (V2). If its status is already `paid`, acknowledge
   idempotently and stop.
3. Call the gateway's verification API with the stored transaction/reference (V1, V4).
4. Compare amount and currency against the stored transaction and booking (V5, V6).
5. Conditional update: `transactions.findOneAndUpdate({ _id, status: "pending" }, { $set: { status: "paid", paidAt: now, paymentMethod, gatewayReference, gatewayResponse: sanitised } })` (V3, V9).
6. Only if step 5 modified the document: set `bookings.paymentStatus = "paid"` (single writer, V7–V8).
7. Acknowledge the callback in the format the gateway expects.

Steps 5–6 are the only code in the system that writes `paid` (`FR-198`, BR-058).

---

## 8. Callback / IPN Handling

**Endpoint:** `POST /api/v1/payments/callback` (`API_DOCUMENTATION` endpoint 20). Both candidate
gateways support server-to-server payment notifications (IPN / webhooks), so this endpoint is part of
the design. Its payload and acknowledgement are provider-specific (**Pending #1**).

### 8.1 Authentication model

- The callback does **not** carry a user JWT. It is not a customer-facing endpoint.
- The caller is authenticated by **verification, not by trust**: signature validation where the
  provider offers it, plus a server-side verification call to the gateway before any state changes
  (`FR-191`). A forged POST with a made-up `transactionId` cannot produce `paid`.
- The raw request body may need to be preserved exactly for signature validation — whether that is
  required depends on the provider (`Pending #1`). The adapter handles this.

### 8.2 Handling rules

| Case | Behaviour | Result |
|---|---|---|
| Valid success callback, transaction `pending` | Run verification (§7), mark `paid`, update booking mirror, acknowledge | `200` |
| Valid failure/cancel callback | Verify with gateway, conditional `pending → failed`, set `booking.paymentStatus = "failed"` | `200` |
| Callback for a transaction already `paid` (repeat/delayed) | No writes; acknowledge | `200` (idempotent) |
| Callback for a transaction already `failed` | No writes through the pending guard; record for reconciliation | `200`; see Q9 |
| Unknown `transactionId` | No writes | `404` (or `200` without processing — adapter decides what the gateway expects) |
| Invalid signature, malformed payload, or gateway verification unavailable | No state change; log incident | `400` / `401` / `502` |
| Amount or currency mismatch (V5/V6) | **Not** marked paid; transaction marked `failed`; incident flagged for Admin review | `200` acknowledgement, no booking change |
| Concurrent duplicate callbacks | Both may run V1–V4; the conditional update lets only one win (V9); the other sees zero modified documents and acknowledges idempotently | `200` for both |
| Concurrent callbacks for two different `pending` transactions of one booking | Only one conditional update can set that transaction `paid`; the partial unique index `{ booking: 1 }` where `status: "paid"` rejects the second write | one `paid`, the other attempt fails safely |

### 8.3 What a callback is not

A browser redirect back to the client success page is **never** proof of payment. The client result
page only displays the status fetched from `GET /bookings/:id` or `GET /payments/:id`, which read the
server-verified state (`FR-191`, BR-051). A customer who edits the return URL learns nothing and
changes nothing.

### 8.4 Callback sequence

```mermaid
sequenceDiagram
    participant G as Payment gateway
    participant CB as POST /payments/callback
    participant P as Payments service
    participant D as MongoDB

    G->>CB: Server notification with transaction reference
    CB->>P: Adapter parses payload and checks authenticity
    P->>D: Find transaction by transactionId
    alt Already paid
        P-->>G: 200 idempotent acknowledgement
    else Pending transaction found
        P->>G: Server-side verification request with stored reference
        G-->>P: Verified outcome, amount, currency, method, gateway reference
        alt Verified success and amount matches
            P->>D: Conditional update pending to paid
            P->>D: Set booking.paymentStatus to paid
            P-->>G: 200 acknowledgement
        else Verified failure
            P->>D: Conditional update pending to failed
            P->>D: Set booking.paymentStatus to failed
            P-->>G: 200 acknowledgement
        else Invalid, mismatch or verification error
            P->>P: Log incident, no paid state
            P-->>G: Error or acknowledgement per adapter rules
        end
    end
```

---

## 9. Payment Success and Failure

### 9.1 Success

1. Gateway callback received and verified (§7).
2. Transaction `pending → paid` with `paidAt`; sanitised `gatewayReference`, `gatewayResponse` and
   `paymentMethod` stored.
3. `booking.paymentStatus` becomes `paid`; `bookingStatus` remains `completed`.
4. The customer sees a success toast and the updated status (`FR-177`, `FR-184`).
5. The payment appears in customer history, manager payments/revenue and admin transactions
   (`FR-193`, `FR-194`). Manager revenue and `successfulTransactions` include it; awaiting-payment
   lists no longer include the booking (`FR-195`, `FR-116`).
6. Retrying initiation for that booking now returns `409 "This booking has already been paid"`.

### 9.2 Failure reported by the gateway or by verification

- Transaction moves `pending → failed`; no `paidAt`.
- `booking.paymentStatus` becomes `failed`; the booking remains `completed` and payable.
- The customer may retry — each retry is a **new** transaction with a new `transactionId`; the failed
  record is kept as history.
- The customer sees a failure message on return to the result page.

### 9.3 Failure during initiation, or an invalid/mismatched callback

| Failure | Transaction result | Booking paymentStatus | Response / effect |
|---|---|---|---|
| Gateway unavailable when creating the session (timeout, 5xx, network) | `failed` (conditional from `pending`) | unchanged (`pending` or previous) | `502 "Payment gateway is temporarily unavailable"` |
| Gateway verification endpoint unreachable during callback | stays `pending` (not enough evidence to fail it) | unchanged | callback answered with error; gateway may retry |
| Signature invalid / forged callback | unchanged | unchanged | `400` / `401`; logged |
| Verified success for a different amount or currency | `failed` (never `paid`) | unchanged | acknowledged; flagged |
| Verified success for an unknown `transactionId` | none created | unchanged | `404`; logged |

### 9.4 What never happens

- No path sets `paid` from a request body, admin endpoint, manager endpoint or client redirect
  (`FR-198`).
- No path sets a booking or transaction to `paid` twice (`FR-199`).
- No partial amount is ever accepted — a gateway amount smaller or larger than the stored total fails
  verification (V5).

---

## 10. Payment Status Management

### 10.1 Two places, one writer

| Field | Location | Values | Written by | Purpose |
|---|---|---|---|---|
| `transactions.status` | transaction document | `pending`, `paid`, `failed`, `refunded` | Payments service only | Source of truth for each attempt |
| `bookings.paymentStatus` | booking document | `pending`, `paid`, `failed`, `refunded` | Payments service only | Fast listing/filtering mirror (`DATABASE_SCHEMA.md` D2) |

`bookings.paymentStatus` always reflects the outcome of the latest finalised transaction for that
booking. The full attempt history remains in `transactions`.

### 10.2 Status meanings

| Display label | Value | Meaning | Terminal? |
|---|---|---|---|
| Pending | `pending` | An attempt exists and is with the gateway or waiting for verified callback | No |
| Paid | `paid` | Verified successful full payment; the only successful final state | Yes (unless a refund is later implemented) |
| Failed | `failed` | The attempt did not complete successfully; a retry needs a new attempt | Yes |
| Refunded | `refunded` | Returned to the customer. **No process defines when or by whom this happens** (**Pending #8**) | Yes |

### 10.3 Derived states (never stored)

| Derived state | Definition | Used by |
|---|---|---|
| **Awaiting Payment** | `bookingStatus: "completed"` and `paymentStatus: { $ne: "paid" }` | Manager overview `completedEventsAwaitingPayment`, manager awaiting list via `GET /bookings?awaitingPayment=true`, admin booking filter, request analytics `completedBookingsAwaitingPayment` (`FR-129`, `FR-163`, `FR-195`) |
| **Pay now available** | Booking detail property `canPay` = owner customer ∧ `completed` ∧ not `paid` | Customer booking details and Pay button (`FR-098`) |

A booking whose payment `failed` is still **Awaiting Payment** — the failed attempt does not remove it
from that list.

---

## 11. Duplicate Payment Prevention

Prevention is layered; no single check is relied on.

| Layer | Mechanism | Stops |
|---|---|---|
| L1 — eligibility | Initiation refuses any booking that is not `completed` | Early/accidental payment (`FR-186`, `FR-197`) |
| L2 — already paid | Initiation checks both `bookings.paymentStatus === "paid"` and existence of a `paid` transaction → `409 "This booking has already been paid"` | Second payment after success (`FR-190`) |
| L3 — in-flight guard | Initiation refuses when a `pending` transaction already exists for the booking → `409 "A payment for this booking is already in progress"` | Double-click and two-tab double submission |
| L4 — single-use transaction | Callback only moves a `pending` transaction; a repeat callback finds no `pending` row and does not write again | Replayed / duplicate IPNs (idempotency) |
| L5 — conditional booking update | `booking.paymentStatus = "paid"` is written only after the conditional transaction update modified a document | Lost-update and race writes |
| L6 — database-level guarantee | **Partial unique index** on `transactions`: `{ booking: 1 }` unique where `status: "paid"` | Any race that slips past L1–L5 — only one `paid` transaction per booking can ever exist (`FR-199`) |
| L7 — gateway reference uniqueness | Partial unique index on `gatewayReference` where it is a string | The same gateway transaction being recorded twice |
| L8 — amount re-check | Verification compares gateway amount/currency with the stored transaction amount | Tampered or mismatched payment marked as settled |

**Race scenarios and outcomes**

| Scenario | Outcome |
|---|---|
| Customer double-clicks "Pay" | First request creates the `pending` transaction; the second is refused by L3. With a single pending transaction already stored, the second callback cannot create a second paid record (L6). |
| Two tabs start payment at the same time | Both pass the read checks; both may insert `pending` transactions. At settlement only one `paid` transaction per booking is possible (L6). The losing attempt cannot become `paid` as well; it is never counted in revenue. |
| Gateway sends the same IPN twice | First marks `paid`; second acknowledges idempotently (L4). |
| Admin/manager tries to set paid | No endpoint accepts `paymentStatus`; forbidden by strict validation and single-writer rule. |

**Why the partial index is essential:** application-level checks read before writing. Two concurrent
callbacks can both read "no paid transaction". The conditional update settles the race in the common
case; the unique partial index makes a second `paid` document impossible regardless of timing
(`AD-11`, `DATABASE_SCHEMA` §6).

---

## 12. Transaction Records

Each payment attempt is one `transactions` document (`DATABASE_SCHEMA` §6):

| Field | Content | Set when |
|---|---|---|
| `transactionId` | Server-generated unique ID shown to the user, e.g. `TXN-20260419-8F3K2A` | At initiation |
| `booking` | Booking reference | At initiation |
| `customer`, `manager` | Copied from the booking for direct history / revenue queries | At initiation |
| `amount`, `currency` | `booking.totalAmount` and `BDT` | At initiation |
| `status` | `pending` → `paid` / `failed` / `refunded` | Created `pending`; transitioned at verification |
| `paymentMethod` | Provider-reported method (e.g. `card`, `bkash`) | At verification (**Pending #1** for value set) |
| `gatewayReference` | Gateway's own transaction reference | From session creation / verification |
| `gatewayResponse` | Sanitised verified fields kept for audit and transaction detail views | At verification |
| `paidAt` | Moment verification marked the transaction paid | At `pending → paid` |
| `createdAt`, `updatedAt` | Timestamps | Automatic |

**Record rules**

- **Append-only history:** a transaction is created once and only its verification fields change.
  Records are never deleted, even when failed (`DATABASE_SCHEMA` §9).
- **Sanitisation:** `gatewayResponse` stores only the verified business fields needed for audit and
  the transaction-detail view. Card numbers, CVV, gateway passwords/secrets and raw credentials are
  never stored or logged.
- **Visibility:** customer sees own transactions; manager sees transactions of own bookings; admin
  sees all (`FR-094`, `FR-128`, `FR-130`, `FR-159`–`FR-162`). `gatewayResponse` internals are not
  exposed as-is in API responses (`API_DOCUMENTATION` endpoint 22).
- **Unique transaction ID:** `transactionId` has a unique index (`FR-188`).

---

## 13. Failure and Retry Scenarios

| # | Scenario | System behaviour | Customer / next step | Source / status |
|---|---|---|---|---|
| 1 | Customer closes the gateway page without paying | Gateway may send a cancel callback → transaction `failed`, or the attempt stays `pending` | Result page shows the true status fetched from the API | Provider callback behaviour **Pending #1** |
| 2 | Gateway says payment failed | `pending → failed`; booking `paymentStatus = failed`; booking stays Awaiting Payment | Customer clicks Pay again → new transaction, new `transactionId` | `FR-190`, BR-053 |
| 3 | Initiation call to gateway times out | Stored transaction marked `failed`; API returns `502` | Retry later; a new transaction is created | `API_DOCUMENTATION` endpoint 19 |
| 4 | Callback verification call fails/times out | Transaction stays `pending`; no `paid`; error returned to gateway | Gateway retry (if supported) or reconciliation | Verification rule V1; Q8 |
| 5 | Customer's attempt stays `pending` indefinitely because no callback ever arrives | **Undefined.** Because of L3, a new initiation is refused while the `pending` attempt is active | **Open — Pending Q8:** need a pending-attempt expiry and/or reconciliation job that queries the gateway | New |
| 6 | Gateway callback arrives **after** an attempt was marked `failed` (late success) | **Undefined.** The lifecycle has no `failed → paid` transition | **Open — Pending Q9:** decide whether late-verified success is reconciled (e.g. allow the gateway's confirmation to become the paid transaction after re-verification) or refunded | New |
| 7 | Two tabs, or retry after a slow network | L3 (in-flight) and L6 (one `paid` per booking) prevent a double charge from being recorded | One succeeds; the other is refused or not settled | `FR-199` |
| 8 | Gateway sends the success callback twice | Second callback acknowledged without writes | Nothing for the customer to do | `FR-191`, idempotency |
| 9 | Customer returns to the "success" URL without paying (e.g. edits the URL) | Result page reads status from API → shows `pending`/`failed`, never `paid` | Customer sees the real status | `FR-191` |
| 10 | Amount or currency in verification differs from the stored total | Not marked `paid`; transaction `failed`; incident logged for Admin | Customer sees failure; support follows up | `FR-196` |
| 11 | Customer tries to pay a booking that is not `completed` | `409 "Payment is available only after the booking is completed"`; no transaction created | Pay option only appears after `completed` | `FR-197` |
| 12 | Customer tries to pay an already paid booking | `409 "This booking has already been paid"` | Button hidden (`canPay: false`) | `FR-190` |
| 13 | Customer never pays after completion | Booking stays Awaiting Payment; manager & admin see it in awaiting lists; no automatic action is specified | Manager follows up outside the system (no reminder feature in scope) | `FR-195`, `OPT-002` not implemented |
| 14 | Gateway rejects session creation because of bad credentials/config | Transaction `failed`; `502`; the error is logged server-side | Ops fix configuration | Deployment requirement `FR-044` (payment works in production) |
| 15 | Customer's JWT expires while on the gateway page | Callback does not depend on JWT; result page refreshes token/session normally | No payment loss | `AUTHENTICATION` §10.3 |

---

## 14. Refund Handling

**The assignment does not define refunds.** The only related statement is that payment statuses must
include `Refunded` (`FR-189`) and that Admin transaction views must list refunded transactions
(`FR-160`). No actor, request, approval, gateway call or amount rule is described.

Therefore:

- The `refunded` status exists in both enums and can be filtered in admin transaction views.
- **No refund endpoint, button, workflow, partial-refund concept or automatic refund is designed.**
- The transition `paid → refunded` is documented in the lifecycle only as the shape a future flow
  would take. It is not implemented until **Pending Decision #8** is answered.
- Refund metadata (`refundedAt`, refund reference, reason) is intentionally not in the schema yet, for
  the same reason (`DATABASE_SCHEMA.md` D8).

Open questions bundled in #8: who may initiate a refund (Admin only or manager request), is it full or
partial, which gateway API is used, what happens to `booking.paymentStatus` and dashboard revenue
after a refund, and whether the customer is notified.

---

## 15. Security and Validation

| Area | Control | Source |
|---|---|---|
| **Price integrity** | Package price and booking total are read from the database; the client never submits an amount. Strict Zod schemas reject `amount`, `pricePerPerson`, `totalAmount`, `status`, `transactionId`, `paymentStatus` in any body. | `FR-168`, `FR-196`, `NFR-039`, `RST-005` |
| **Booking-price immutability** | No endpoint lets a manager, customer or admin change a booking's price or total. Card/package edits affect future bookings only. | `FR-121`, `FR-196`, RST-008 |
| **Timing** | Initiation refuses non-`completed` bookings; the callback verifies the booking is still `completed` before settling. | `FR-186`, `FR-197`, RST-006 |
| **Who initiates** | Only the owning customer, authenticated with a valid JWT and role `customer`; ownership checked from the token, never from the body. | `FR-009`, `FR-183` |
| **Who can set Paid** | Only the verification path after a server-to-server check. No manager/admin endpoint exists. | `FR-192`, `FR-198`, `RST-004` |
| **Callback authenticity** | Signature validation where offered by the gateway plus a direct server-to-server verification call. The callback payload is never trusted on its own. | `FR-191` |
| **Replay & duplicates** | Conditional status update + partial unique indexes (L4–L7). | `FR-190`, `FR-199`, RST-007 |
| **Amount verification** | Verified gateway amount and currency must equal the stored transaction amount (= booking total). Mismatch → not paid. | `FR-196`, V5–V6 |
| **Secrets** | Gateway store credentials / secret keys and webhook signing secrets live in server environment variables only; never in client bundles or logs. | `NFR-036`, `NFR-037`, RST-013 |
| **Redirect trust** | Browser return URLs only identify the transaction; the result page shows status from the API. | `FR-191` |
| **Data minimisation** | `gatewayResponse` keeps only sanitised verification fields; no card data or credentials stored or logged. Authorization headers, tokens and gateway secrets are not logged. | `AGENTS §11`, `DATABASE_SCHEMA` §6 |
| **Least privilege & scope** | Payment history endpoints are scoped by token: `customer = userId` or `manager = userId`; admin sees all. | `FR-094`, `FR-128`, `FR-159`, `AD-06` |
| **Error handling** | Gateway failures return a friendly `502`; internal details are never exposed to the client. | `NFR-032`, `NFR-033` |
| **Framework controls** | Auth, CORS allowlist, HTTPS in production, strict JSON body validation on every payment endpoint. | `AUTHENTICATION` §13, `AD-13`, `AD-15` |
| **Production** | The flow must be verified end-to-end in the deployed environment with the chosen gateway's live/sandbox configuration. | Deployment Guideline, `NFR-044` |

**Currency:** amounts are stored and verified in BDT, matching the assignment's examples; `currency` is
stored on the transaction so a gateway response in another currency fails verification. Confirming
BDT as the only supported currency is **Pending Q10**.

---

## 16. Requirement Traceability

| Requirement | Where addressed |
|---|---|
| `FR-179` SSLCommerz or Stripe | §1 PM-04, §6, §17 Pending #1 |
| `FR-180` fixed price and backend total | §1 PM-03, §5.2 |
| `FR-181` confirmation requires no payment | §1 PM-01 |
| `FR-182`, `FR-183` completion unlocks full payment | §1 PM-02, §4, §5.1, §5.2 |
| `FR-184`, `FR-191`, `FR-192` backend verification and update | §7, §8, §10, §15 |
| `FR-185` full single transaction; no advance/partial | §1 PM-01/02, "not part of the model" |
| `FR-186`, `FR-197` payment only after Completed | §5.1 checks 4 and 6, §15 |
| `FR-187` store transaction information | §12 |
| `FR-188` unique transaction ID | §5.2, §12 |
| `FR-189` statuses Pending/Paid/Failed/Refunded | §3, §10 |
| `FR-190`, `FR-199` duplicate prevention | §11 |
| `FR-193`, `FR-194` history and admin monitoring | §9.1, §12 |
| `FR-195` Awaiting Payment identifiable | §4, §10.3 |
| `FR-196` backend price lookup, no frontend manipulation | §5.1, §7.1, §15 |
| `FR-198` no manual Paid | §1 PM-05, §7.2, §9.4, §15 |
| `FR-128`–`FR-130`, `FR-159`–`FR-163` manager/admin payment views | §9.1, §12, §15 |
| `NFR-031`, `FR-177` processing feedback and success notification | §5.2, §9.1 |

---

## 17. Open Decisions

| Ref | Decision | Impact if unanswered |
|---|---|---|
| **Pending #1** | Choose SSLCommerz or Stripe | Callback parsing, signature checks, verification call, acknowledgement, session creation, `paymentMethod` values and environment variables are all adapter-level and blocked |
| **Pending #8** | Refund workflow, actor and trigger (and whether partial refunds exist) | No refund endpoint, no `refunded` transition, no refund metadata; status value remains unused |
| **Pending Q8** | How long a `pending` attempt stays active, and how abandoned attempts are expired or reconciled with the gateway | A customer who abandons the gateway page may be permanently blocked by the in-flight guard (`409 "A payment for this booking is already in progress"`) |
| **Pending Q9** | Whether a late verified success for a `failed` transaction is reconciled or refused | The `failed` state is terminal in the current lifecycle |
| **Pending Q10** | Confirm BDT as the only currency | Verification compares against the stored currency in any case |
| **Pending #4** | Price snapshot on booking | This document relies on the booking-stored `totalAmount` as the payable amount |
| **Pending #7** | Image storage | Not payment-related; listed only because the gateway session may include a product description/image |

*All items above are tracked as open; none is assumed as decided in this document.*

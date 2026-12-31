# CaterPro — API Documentation

**Scope of this document:** every backend endpoint required by the assignment, organised by module.
**Derived from:** `Assignment-10.pdf`, `docs/REQUIREMENTS.md` (cited as `FR-` / `NFR-`),
`docs/DATABASE_SCHEMA.md` (field names), `docs/SYSTEM_ARCHITECTURE.md` §8 (conventions) and
`AGENTS.md` §8.
**Base URL:** `https://api.caterpro.example/api/v1` (illustrative — the real URL comes from the
client's environment).
**Status:** design specification. It documents endpoints required by approved requirements only.
Nothing exists here without a matching requirement or a recorded supporting need; unresolved details
are marked **Pending Decision** and listed in §15.

---

## 1. Access Levels

Every endpoint is tagged with exactly one access badge.

| Badge | Meaning |
|---|---|
| **Public** | No token required. Guests and signed-in users alike |
| **Authenticated** | Valid BetterAuth JWT required; any role in the listed set |
| **Role-protected** | JWT required **and** the role check plus the ownership rule in the endpoint must pass |

All protected requests carry `Authorization: Bearer <JWT>` (issued by BetterAuth's JWT plugin — `FR-025`, `FR-026`).
Express verifies the token through BetterAuth's JWKS endpoint, then loads the user's **current** role
and `isActive` flag from the database (`SYSTEM_ARCHITECTURE` §7).

**Ownership rule applied everywhere:** a role check alone never grants access to a record. A manager
acting on a package, booking, event or payment that is not theirs receives `403 FORBIDDEN`. A customer
acting on another customer's booking, review or transaction receives `403 FORBIDDEN`. Admin has
platform-wide read/oversight access as described per endpoint.

---

## 2. Conventions

### 2.1 Authentication endpoints (BetterAuth — hosted by the client app)

These are library-provided endpoints under the client origin (`/api/auth/*`), **not** part of the
Express API. They are listed so the full sign-in surface is visible. Exact paths depend on the
installed BetterAuth version and must be confirmed against its documentation before the auth client
is written.

| Operation | BetterAuth endpoint (typical) | Requirement |
|---|---|---|
| Register with email + password | `POST /api/auth/sign-up/email` | `FR-013`–`FR-018` |
| Login with email + password | `POST /api/auth/sign-in/email` | `FR-019`, `FR-021` |
| Google sign-up / sign-in | `POST /api/auth/sign-in/social` (provider `google`) | `FR-017`, `FR-020` |
| Current session | `GET /api/auth/get-session` | `FR-022` |
| Issue JWT for API calls | `GET /api/auth/token` | `FR-025`, `FR-026` |
| JWKS public keys for Express verification | `GET /api/auth/jwks` | `FR-027` |
| Logout | `POST /api/auth/sign-out` | `FR-023` |

Registration always creates a user with `role: "customer"`. No BetterAuth or Express endpoint accepts
a self-assigned `manager` or `admin` role (`FR-004`).

### 2.2 Response envelope

Success:

```json
{
  "success": true,
  "message": "Packages fetched successfully",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "eventDate", "message": "Event date cannot be in the past" }
  ]
}
```

- `errors` appears only on `400` validation failures and lists field-level issues.
- Stack traces never appear in responses (`NFR-032`, `NFR-033`).

### 2.3 Pagination

List endpoints accept `page` and `limit` and return:

```json
{
  "items": [],
  "meta": { "page": 1, "limit": 12, "total": 0, "totalPages": 0 }
}
```

| Parameter | Type | Default | Rules |
|---|---|---|---|
| `page` | integer | `1` | ≥ 1 |
| `limit` | integer | `12` for packages, `10` for other lists | 1–50 |

### 2.4 Search, filtering and sorting (packages — `FR-075`–`FR-083`)

| Parameter | Type | Rules |
|---|---|---|
| `search` | string | Trimmed, 1–100 characters; case-insensitive match on package **name** |
| `category` | ObjectId | Must be a valid category id; unknown id returns an empty page |
| `minPrice` | number | ≥ 0, in BDT, inclusive lower bound on `pricePerPerson` |
| `maxPrice` | number | ≥ 0, must be ≥ `minPrice`, inclusive upper bound |
| `sort` | enum | `price_asc` (price Low → High), `price_desc` (price High → Low). Omitted = newest first |
| `page`, `limit` | integer | As in §2.3 |

All of these are applied in the **database query**, not by filtering loaded data on the client
(`FR-083`). Admin and manager lists reuse the same `search`, `page`, `limit` conventions.

### 2.5 Standard error responses

Every endpoint lists its specific errors. The shared shapes are:

| Status | Example `message` | When |
|---|---|---|
| `400` | `"Validation failed"` (with `errors[]`) | Zod validation failed; unknown or forbidden fields sent |
| `401` | `"Authentication required"` / `"Invalid or expired token"` | Missing, malformed or expired JWT |
| `403` | `"You do not have permission to perform this action"` | Wrong role, resource not owned, or account deactivated (`"Account is deactivated"`) |
| `404` | `"Resource not found"` | Missing record or an unknown route |
| `409` | Specific message, e.g. `"Payment is available only after the booking is completed"` | Invalid state transition, duplicate, conflict |
| `429` | `"Too many requests. Please try again shortly."` | AI rate limit |
| `502` | `"Payment gateway is temporarily unavailable"` / `"AI service is temporarily unavailable"` | Upstream gateway or AI provider failure |
| `500` | `"Something went wrong on our side"` | Unexpected server error |

Example `401`:

```json
{ "success": false, "message": "Authentication required" }
```

Example `403`:

```json
{ "success": false, "message": "You do not have permission to perform this action" }
```

Example `409`:

```json
{ "success": false, "message": "Only pending booking requests can be cancelled" }
```

### 2.6 Request validation

- Every body, query and route parameter is validated by a **strict** Zod schema. Unknown keys are
  rejected with `400`, which blocks attempts to submit fields such as `pricePerPerson`, `totalAmount`,
  `role`, `manager`, `customer`, `bookingStatus` or `paymentStatus` (`FR-168`, `FR-196`, `NFR-039`).
- ObjectIds must be 24-character hex strings or `400` is returned.
- Dates are ISO-8601 strings.

### 2.7 Status values used in payloads

| Field | Allowed values |
|---|---|
| `bookingStatus` | `pending`, `confirmed`, `rejected`, `cancelled`, `preparation`, `in_progress`, `completed` |
| `paymentStatus` / transaction `status` | `pending`, `paid`, `failed`, `refunded` |
| `role` | `customer`, `manager`, `admin` |

---

## 3. Endpoint Index

| # | Method | Path | Access |
|---|---|---|---|
| 1 | GET | `/categories` | Public |
| 2 | POST | `/categories` | Role-protected — Admin |
| 3 | PATCH | `/categories/:id` | Role-protected — Admin |
| 4 | DELETE | `/categories/:id` | Role-protected — Admin |
| 5 | GET | `/packages` | Public |
| 6 | GET | `/packages/:id` | Public |
| 7 | GET | `/packages/mine` | Role-protected — Manager |
| 8 | POST | `/packages` | Role-protected — Manager |
| 9 | PATCH | `/packages/:id` | Role-protected — Manager (owner) |
| 10 | DELETE | `/packages/:id` | Role-protected — Manager (owner) |
| 11 | POST | `/bookings` | Role-protected — Customer |
| 12 | GET | `/bookings` | Role-protected — Customer, Manager |
| 13 | GET | `/bookings/:id` | Role-protected — Customer (owner), Manager (owner), Admin |
| 14 | PATCH | `/bookings/:id/cancel` | Role-protected — Customer (owner) |
| 15 | PATCH | `/bookings/:id/decision` | Role-protected — Manager (owner) |
| 16 | PATCH | `/bookings/:id/progress` | Role-protected — Manager (owner) |
| 17 | GET | `/reviews` | Public |
| 18 | POST | `/reviews` | Role-protected — Customer |
| 19 | POST | `/payments/initiate` | Role-protected — Customer |
| 20 | POST | `/payments/callback` | Public (gateway-originated, verified server-side) |
| 21 | GET | `/payments` | Role-protected — Customer, Manager |
| 22 | GET | `/payments/:id` | Role-protected — Customer (owner), Manager (owner), Admin |
| 23 | GET | `/profiles/me` | Role-protected — Customer, Manager |
| 24 | PATCH | `/profiles/me` | Role-protected — Customer, Manager |
| 25 | PATCH | `/profiles/business` | Role-protected — Manager |
| 26 | GET | `/analytics/customer` | Role-protected — Customer |
| 27 | GET | `/analytics/manager` | Role-protected — Manager |
| 28 | GET | `/analytics/admin` | Role-protected — Admin |
| 29 | POST | `/ai/chat` | Role-protected — Customer *(guest access — Pending Decision A5)* |
| 30 | GET | `/admin/managers` | Role-protected — Admin |
| 31 | POST | `/admin/managers` | Role-protected — Admin *(mechanism — Pending Decision #5)* |
| 32 | GET | `/admin/managers/:id` | Role-protected — Admin |
| 33 | GET | `/admin/managers/:id/packages` | Role-protected — Admin |
| 34 | GET | `/admin/managers/:id/bookings` | Role-protected — Admin |
| 35 | PATCH | `/admin/managers/:id/status` | Role-protected — Admin |
| 36 | GET | `/admin/customers` | Role-protected — Admin |
| 37 | GET | `/admin/customers/:id` | Role-protected — Admin |
| 38 | PATCH | `/admin/customers/:id/role` | Role-protected — Admin |
| 39 | GET | `/admin/packages` | Role-protected — Admin |
| 40 | GET | `/admin/packages/:id` | Role-protected — Admin |
| 41 | PATCH | `/admin/packages/:id` | Role-protected — Admin |
| 42 | PATCH | `/admin/packages/:id/visibility` | Role-protected — Admin |
| 43 | DELETE | `/admin/packages/:id` | Role-protected — Admin |
| 44 | GET | `/admin/bookings` | Role-protected — Admin |
| 45 | GET | `/admin/transactions` | Role-protected — Admin |

All paths are relative to `/api/v1`.

---

## 4. Categories Module — `/categories`

### 1. `GET /categories` · **Public**

**Purpose:** list categories for the catalogue filter, package form and home page category cards (`FR-058`, `FR-076`).
**Request:** no parameters.
**Validation:** none.
**Success — `200 OK`:**

```json
{
  "success": true,
  "message": "Categories fetched successfully",
  "data": [
    {
      "_id": "65f2b1c2d3e4f5a6b7c8d9e0",
      "name": "Wedding Catering",
      "description": "Full-course wedding menus for mehendi, holud, akdh and reception events.",
      "image": "https://cdn.example.com/categories/wedding.jpg",
      "icon": null
    }
  ]
}
```

**Errors:** `500` internal error.
**Rules:** returns all categories sorted by name; not paginated because the list is small and used to populate selects and home cards.

### 2. `POST /categories` · **Role-protected — Admin** (`FR-150`–`FR-152`)

**Purpose:** create a catering category.
**Request body:**

| Field | Type | Required | Validation |
|---|---|---|---|
| `name` | string | yes | trimmed, 2–60 chars, unique (case-insensitive) |
| `description` | string | yes | trimmed, 1–500 chars |
| `image` | string | no | valid URL |
| `icon` | string | no | 1–80 chars (icon name or URL) |

**Validation:** at least one of `image` or `icon` must be provided (`FR-151`); `name` must not already exist.
**Success — `201 Created`:** `{ "success": true, "message": "Category created successfully", "data": { "_id": "…", "name": "Corporate Catering", "description": "…", "image": null, "icon": "briefcase", "createdAt": "…", "updatedAt": "…" } }`
**Errors:**

| Status | Message |
|---|---|
| `400` | `"Validation failed"` — including `"At least one of image or icon is required"` |
| `401` | `"Authentication required"` |
| `403` | `"You do not have permission to perform this action"` |
| `409` | `"A category with this name already exists"` |

### 3. `PATCH /categories/:id` · **Role-protected — Admin** (`FR-150`)

**Purpose:** update a category's name, description, image or icon.
**Request params:** `id` — category ObjectId.
**Request body:** any of `name`, `description`, `image`, `icon` with the same rules as creation; at least one field required.
**Success — `200 OK`:** updated category in the standard envelope.
**Errors:** `400` validation or invalid id; `401`; `403`; `404` `"Category not found"`; `409` duplicate name.
**Rules:** if both `image` and `icon` are being cleared in one request, validation rejects it.

### 4. `DELETE /categories/:id` · **Role-protected — Admin** (`FR-150`)

**Purpose:** delete a category.
**Request params:** `id` — category ObjectId.
**Success — `200 OK`:** `{ "success": true, "message": "Category deleted successfully", "data": null }`
**Errors:** `400` invalid id; `401`; `403`; `404` `"Category not found"`; `409` `"Category is used by existing packages and cannot be deleted"`.
**Rules:** hard delete blocked while any package (including soft-deleted packages, for history) references the category — decision `DATABASE_SCHEMA.md` D5.

---

## 5. Packages Module — `/packages`

### 5. `GET /packages` · **Public** (`FR-065`, `FR-066`, `FR-075`–`FR-083`)

**Purpose:** the public catalogue — search, filter, sort and paginate published packages.
**Query parameters:** `search`, `category`, `minPrice`, `maxPrice`, `sort`, `page`, `limit` — see §2.4.
**Validation:** `category` valid ObjectId; `minPrice`/`maxPrice` numeric ≥ 0 with `maxPrice ≥ minPrice`; `sort` one of `price_asc`, `price_desc`; `page ≥ 1`; `limit` 1–50.
**Applied filter:** `isVisible: true` and `isDeleted: false` only.
**Success — `200 OK`:**

```json
{
  "success": true,
  "message": "Packages fetched successfully",
  "data": {
    "items": [
      {
        "_id": "65f3c1d2e3f4a5b6c7d8e9f0",
        "name": "Shonali Royal Wedding Buffet",
        "description": "A 22-item wedding buffet with kacchi biryani, three curries, borhani and dessert counters for large receptions.",
        "image": "https://cdn.example.com/packages/royal-wedding-buffet.jpg",
        "category": { "_id": "65f2b1c2d3e4f5a6b7c8d9e0", "name": "Wedding Catering" },
        "pricePerPerson": 850,
        "minGuests": 100
      }
    ],
    "meta": { "page": 1, "limit": 12, "total": 1, "totalPages": 1 }
  }
}
```

**Errors:** `400` `"Validation failed"` for malformed query values; `500`.
**Rules:** every card field required by `FR-066` is present; `total` in `meta` is the number of matching available packages (`FR-080`); empty results return `items: []` with `total: 0` (not an error).

### 6. `GET /packages/:id` · **Public** (`FR-067`–`FR-074`)

**Purpose:** complete package details for the package details page, including every menu item and the manager's business information.
**Request params:** `id` — package ObjectId.
**Success — `200 OK`:**

```json
{
  "success": true,
  "message": "Package fetched successfully",
  "data": {
    "_id": "65f3c1d2e3f4a5b6c7d8e9f0",
    "name": "Shonali Royal Wedding Buffet",
    "description": "A 22-item wedding buffet with kacchi biryani, three curries, borhani and dessert counters for large receptions.",
    "image": "https://cdn.example.com/packages/royal-wedding-buffet.jpg",
    "category": { "_id": "65f2b1c2d3e4f5a6b7c8d9e0", "name": "Wedding Catering" },
    "pricePerPerson": 850,
    "minGuests": 100,
    "menuItems": [
      {
        "_id": "65f3c1d2e3f4a5b6c7d8e901",
        "name": "Mutton Kacchi Biryani",
        "image": "https://cdn.example.com/menu/kacchi.jpg",
        "description": "Slow-cooked aromatic rice with mutton and potato.",
        "foodCategory": "Main Course"
      },
      {
        "_id": "65f3c1d2e3f4a5b6c7d8e902",
        "name": "Shahi Tukda",
        "image": null,
        "description": "Fried bread in saffron rabri topped with pistachio.",
        "foodCategory": "Dessert"
      }
    ],
    "additionalInfo": "Served in chafing dishes with uniformed staff. Setup takes 2 hours before the event.",
    "manager": {
      "_id": "65f1a2b3c4d5e6f7a8b9c0d2",
      "name": "Nusrat Jahan",
      "business": {
        "name": "Shonali Catering House",
        "description": "Traditional Bangladeshi wedding and corporate catering since 2012.",
        "contactNumber": "+8801711000222",
        "address": "House 14, Road 7, Dhanmondi, Dhaka 1205",
        "image": "https://cdn.example.com/business/shonali.jpg"
      }
    }
  }
}
```

**Errors:** `400` invalid id; `404` `"Package not found"` when the package does not exist, is hidden or is soft-deleted.
**Rules:** customers must be able to see exactly what food is included before requesting a booking — therefore all menu items are returned and are not paginated. Managers view their own packages through endpoint 7; admins through endpoint 40.

### 7. `GET /packages/mine` · **Role-protected — Manager** (`FR-110`, `FR-111`)

**Purpose:** all packages created by the logged-in manager, with availability status and full menu.
**Auth:** Bearer JWT, role `manager`.
**Query parameters:** `page`, `limit` (defaults 1 / 10); optional `search` by name and `category` id.
**Success — `200 OK`:** `data: { items: [ …package objects with `isAvailable`, `isVisible`, `menuItems`, `createdAt`, `updatedAt` ], meta }` from the same envelope as endpoint 5.
**Errors:** `401`; `403` (not a manager / deactivated); `400` invalid query.
**Rules:** always filtered by `manager = authenticated user` and `isDeleted: false`; soft-deleted packages are excluded. No request parameter can change that filter.

### 8. `POST /packages` · **Role-protected — Manager** (`FR-101`–`FR-106`, `FR-110`)

**Purpose:** create a package together with its menu items.
**Auth:** Bearer JWT, role `manager`.
**Request body:**

| Field | Type | Required | Validation |
|---|---|---|---|
| `name` | string | yes | trimmed, 3–100 chars |
| `description` | string | yes | trimmed, 20–2000 chars |
| `category` | ObjectId | yes | must exist in `categories` |
| `image` | string | yes | valid URL |
| `pricePerPerson` | number | yes | > 0, at most 2 decimals, BDT |
| `minGuests` | number | yes | integer ≥ 1 |
| `menuItems` | array | yes | 1–50 items; each item validated below |
| `menuItems[].name` | string | yes | trimmed, 2–80 chars |
| `menuItems[].image` | string \| null | no | valid URL when present |
| `menuItems[].description` | string | yes | trimmed, 1–300 chars |
| `menuItems[].foodCategory` | string | yes | one of the allowed food categories (`DATABASE_SCHEMA.md` D6 — confirm list) |
| `additionalInfo` | string | no | max 1000 chars |

**Forbidden in body:** `manager`, `isVisible`, `isDeleted`, `_id` → rejected with `400` (strict schema).
**Success — `201 Created`:**

```json
{
  "success": true,
  "message": "Package created successfully",
  "data": {
    "_id": "65f3c1d2e3f4a5b6c7d8e9f0",
    "manager": "65f1a2b3c4d5e6f7a8b9c0d2",
    "category": "65f2b1c2d3e4f5a6b7c8d9e0",
    "name": "Shonali Royal Wedding Buffet",
    "description": "A 22-item wedding buffet with kacchi biryani, three curries, borhani and dessert counters for large receptions.",
    "image": "https://cdn.example.com/packages/royal-wedding-buffet.jpg",
    "pricePerPerson": 850,
    "minGuests": 100,
    "menuItems": [
      {
        "_id": "65f3c1d2e3f4a5b6c7d8e901",
        "name": "Mutton Kacchi Biryani",
        "image": "https://cdn.example.com/menu/kacchi.jpg",
        "description": "Slow-cooked aromatic rice with mutton and potato.",
        "foodCategory": "Main Course"
      }
    ],
    "additionalInfo": "Served in chafing dishes with uniformed staff. Setup takes 2 hours before the event.",
    "isAvailable": true,
    "isVisible": true,
    "isDeleted": false,
    "deletedAt": null,
    "createdAt": "2026-02-01T10:20:00.000Z",
    "updatedAt": "2026-02-01T10:20:00.000Z"
  }
}
```

**Errors:**

| Status | Message |
|---|---|
| `400` | `"Validation failed"` — field errors, unknown field, empty menu |
| `401` | `"Authentication required"` |
| `403` | wrong role or deactivated account |
| `404` | `"Category not found"` |

**Rules:** `manager` is always the authenticated user; menu items are saved inside the package document; no separate menu endpoint exists.

### 9. `PATCH /packages/:id` · **Role-protected — Manager (owner)** (`FR-107`, `FR-112`)

**Purpose:** edit package information, pricing, image, additional info or menu items; add or remove menu items.
**Request params:** `id` — package ObjectId.
**Request body:** any of `name`, `description`, `category`, `image`, `pricePerPerson`, `minGuests`, `menuItems`, `additionalInfo`, using the same validation as creation; at least one field. `menuItems`, when sent, **replaces the whole array** — adding, editing and removing are all expressed this way (each item may carry its existing `_id` to keep identity).
**Success — `200 OK`:** updated package object.
**Errors:** `400` validation/invalid id/forbidden fields; `401`; `403` `"You can only modify your own packages"`; `404` `"Package not found"` (missing, soft-deleted, or category not found).
**Rules:** ownership is part of the query (`manager = authenticated user`); the request can never change `manager`, `isVisible` or `isDeleted`; changing `pricePerPerson` does not change totals of existing bookings (booking stores its own price snapshot — Pending Decision #4).

### 10. `DELETE /packages/:id` · **Role-protected — Manager (owner)** (`FR-113`, `FR-114`)

**Purpose:** remove an own package.
**Request params:** `id` — package ObjectId.
**Request body:** none.
**Success — `200 OK`:** `{ "success": true, "message": "Package deleted successfully", "data": null }`
**Errors:** `400` invalid id; `401`; `403` not the owner; `404` `"Package not found"`.
**Rules:** performed as a **soft delete** (`isDeleted: true`, `deletedAt` set) so packages referenced by historical bookings are never physically removed (`FR-114`). Deleting an already deleted package returns `404`. Deletion is destructive, so the UI shows a confirmation dialog before calling this endpoint (`NFR-027`). *(Deletion strategy remains Pending Decision #13.)*

---

## 6. Bookings Module — `/bookings`

### 11. `POST /bookings` · **Role-protected — Customer** (`FR-164`–`FR-170`)

**Purpose:** submit a booking request for a package. The server computes the total amount.
**Auth:** Bearer JWT, role `customer`.
**Request body:**

| Field | Type | Required | Validation |
|---|---|---|---|
| `package` | ObjectId | yes | must be an existing, visible, non-deleted package |
| `eventType` | string | yes | 1–50 chars; allowed value list is Pending Decision #10 |
| `eventDate` | string (ISO date) | yes | valid date; must not be in the past (boundary — Pending Decision #14) |
| `eventLocation` | string | yes | trimmed, 5–300 chars |
| `guestCount` | integer | yes | ≥ 1 and ≥ `package.minGuests` (derived rule — Pending Decision #14) |
| `specialRequirements` | string | no | max 1000 chars |

**Forbidden in body:** `pricePerPerson`, `totalAmount`, `customer`, `manager`, `bookingStatus`, `paymentStatus` → `400`.
**Success — `201 Created`:**

```json
{
  "success": true,
  "message": "Booking request submitted successfully",
  "data": {
    "_id": "65f4d1e2f3a4b5c6d7e8f9a0",
    "customer": "65f1a2b3c4d5e6f7a8b9c0d1",
    "manager": "65f1a2b3c4d5e6f7a8b9c0d2",
    "package": "65f3c1d2e3f4a5b6c7d8e9f0",
    "pricePerPerson": 850,
    "totalAmount": 85000,
    "eventType": "Wedding",
    "eventDate": "2026-04-18T12:00:00.000Z",
    "eventLocation": "Gulshan Community Centre, Hall 2, Dhaka",
    "guestCount": 100,
    "specialRequirements": "Two vegetarian tables. No beef dishes.",
    "bookingStatus": "pending",
    "paymentStatus": "pending",
    "createdAt": "2026-03-01T07:45:00.000Z",
    "updatedAt": "2026-03-01T07:45:00.000Z"
  }
}
```

**Errors:**

| Status | Message |
|---|---|
| `400` | `"Validation failed"` (missing/invalid fields, forbidden field, `guestCount` below minimum) |
| `401` | `"Authentication required"` |
| `403` | wrong role / deactivated account |
| `404` | `"Package not found"` |

**Rules:** the service loads the package, reads `pricePerPerson` from the database and calculates
`totalAmount = pricePerPerson × guestCount` (`FR-167`, `FR-196`); it copies `manager` from the package;
the booking starts as `pending` with `paymentStatus: "pending"`; **no payment is taken at this stage** (“Book This Package” → request only).

### 12. `GET /bookings` · **Role-protected — Customer, Manager** (`FR-085`, `FR-088`, `FR-089`, `FR-117`, `FR-123`)

**Purpose:** list the caller's bookings. Customers see their own bookings; managers see bookings made against their packages (request queue, confirmed events, awaiting-payment lists).
**Query parameters:**

| Parameter | Type | Rules |
|---|---|---|
| `bookingStatus` | enum | optional; one of the booking statuses |
| `paymentStatus` | enum | optional; one of the payment statuses |
| `awaitingPayment` | boolean | optional; `true` = `bookingStatus: completed` and `paymentStatus != paid` (equivalent to `bookingStatus=completed` plus unpaid) |
| `page`, `limit` | integer | §2.3 |

**Success — `200 OK` (manager view; customer view omits the `customer` object):**

```json
{
  "success": true,
  "message": "Bookings fetched successfully",
  "data": {
    "items": [
      {
        "_id": "65f4d1e2f3a4b5c6d7e8f9a0",
        "customer": { "_id": "65f1a2b3c4d5e6f7a8b9c0d1", "name": "Tanvir Ahmed", "email": "tanvir@example.com", "phone": "+8801811000333" },
        "package": { "_id": "65f3c1d2e3f4a5b6c7d8e9f0", "name": "Shonali Royal Wedding Buffet", "image": "https://cdn.example.com/packages/royal-wedding-buffet.jpg" },
        "eventType": "Wedding",
        "eventDate": "2026-04-18T12:00:00.000Z",
        "eventLocation": "Gulshan Community Centre, Hall 2, Dhaka",
        "guestCount": 100,
        "totalAmount": 85000,
        "bookingStatus": "completed",
        "paymentStatus": "pending",
        "createdAt": "2026-03-01T07:45:00.000Z"
      }
    ],
    "meta": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
  }
}
```

**Errors:** `400` invalid filter values; `401`; `403` admin or other role (admin uses endpoint 44).
**Rules:** the scope filter is always `{ customer: req.user.id }` for customers and `{ manager: req.user.id }` for managers — never taken from the query string. Sorted newest first.

### 13. `GET /bookings/:id` · **Role-protected — Customer (owner), Manager (owner), Admin** (`FR-095`–`FR-098`, `FR-118`, `FR-156`)

**Purpose:** complete booking details for the booking details pages and admin oversight.
**Request params:** `id` — booking ObjectId.
**Success — `200 OK`:**

```json
{
  "success": true,
  "message": "Booking fetched successfully",
  "data": {
    "_id": "65f4d1e2f3a4b5c6d7e8f9a0",
    "customer": { "_id": "65f1a2b3c4d5e6f7a8b9c0d1", "name": "Tanvir Ahmed", "email": "tanvir@example.com", "phone": "+8801811000333" },
    "manager": {
      "_id": "65f1a2b3c4d5e6f7a8b9c0d2",
      "name": "Nusrat Jahan",
      "business": { "name": "Shonali Catering House", "contactNumber": "+8801711000222", "address": "House 14, Road 7, Dhanmondi, Dhaka 1205" }
    },
    "package": {
      "_id": "65f3c1d2e3f4a5b6c7d8e9f0",
      "name": "Shonali Royal Wedding Buffet",
      "description": "A 22-item wedding buffet with kacchi biryani, three curries, borhani and dessert counters for large receptions.",
      "image": "https://cdn.example.com/packages/royal-wedding-buffet.jpg",
      "category": { "_id": "65f2b1c2d3e4f5a6b7c8d9e0", "name": "Wedding Catering" },
      "menuItems": [
        { "_id": "65f3c1d2e3f4a5b6c7d8e901", "name": "Mutton Kacchi Biryani", "image": "https://cdn.example.com/menu/kacchi.jpg", "description": "Slow-cooked aromatic rice with mutton and potato.", "foodCategory": "Main Course" }
      ],
      "additionalInfo": "Served in chafing dishes with uniformed staff. Setup takes 2 hours before the event."
    },
    "pricePerPerson": 850,
    "totalAmount": 85000,
    "eventType": "Wedding",
    "eventDate": "2026-04-18T12:00:00.000Z",
    "eventLocation": "Gulshan Community Centre, Hall 2, Dhaka",
    "guestCount": 100,
    "specialRequirements": "Two vegetarian tables. No beef dishes.",
    "bookingStatus": "completed",
    "paymentStatus": "pending",
    "canCancel": false,
    "canPay": true,
    "payment": {
      "paymentStatus": "pending",
      "transactions": [
        { "transactionId": "TXN-20260419-8F3K2A", "amount": 85000, "currency": "BDT", "paymentMethod": null, "status": "pending", "paidAt": null, "createdAt": "2026-04-19T15:09:05.000Z" }
      ]
    },
    "createdAt": "2026-03-01T07:45:00.000Z",
    "updatedAt": "2026-04-19T11:00:00.000Z"
  }
}
```

**Errors:** `400` invalid id; `401`; `403` not the owner (customer or manager) — admin is allowed; `404` `"Booking not found"`.
**Rules:** package menu items are returned with the booking so both parties see what was agreed (`FR-095`, `FR-120`). `canCancel` is `true` only for the owning customer while `bookingStatus === "pending"`; `canPay` is `true` only for the owning customer when `bookingStatus === "completed"` and `paymentStatus !== "paid"` (`FR-097`, `FR-098`, `FR-186`). `pricePerPerson` and `totalAmount` are the booking's stored values, not the package's current price.

### 14. `PATCH /bookings/:id/cancel` · **Role-protected — Customer (owner)** (`FR-091`, `FR-097`, `FR-172`)

**Purpose:** cancel a pending booking request.
**Request params:** `id` — booking ObjectId. **Request body:** none.
**Success — `200 OK`:** updated booking with `bookingStatus: "cancelled"`.
**Errors:** `400` invalid id or unexpected body; `401`; `403` not the owning customer; `404` `"Booking not found"`; `409` `"Only pending booking requests can be cancelled"`.
**Rules:** conditional update on `{ _id, customer, bookingStatus: "pending" }`; a confirmed, rejected, cancelled, in-progress or completed booking cannot be cancelled through this endpoint (`RST-014`). The UI asks for confirmation first (`NFR-027`).

### 15. `PATCH /bookings/:id/decision` · **Role-protected — Manager (owner)** (`FR-119`, `FR-170`, `FR-171`)

**Purpose:** accept or reject a pending booking request.
**Request params:** `id` — booking ObjectId.
**Request body:**

| Field | Type | Required | Validation |
|---|---|---|---|
| `decision` | enum | yes | `"accept"` or `"reject"` |

**Success — `200 OK`:** updated booking object with `bookingStatus: "confirmed"` (accept) or `"rejected"` (reject).
**Errors:** `400` validation/invalid id; `401`; `403` not the owning manager; `404` `"Booking not found"`; `409` `"Only pending booking requests can be accepted or rejected"`.
**Rules:** conditional update on `{ _id, manager, bookingStatus: "pending" }`. Accepting makes the booking `confirmed` with **no payment required**; rejecting ends the request. The manager cannot alter `pricePerPerson`, `totalAmount` or `paymentStatus` here — those fields are not accepted in the body (`FR-121`, `FR-122`). Sending a quotation or negotiating a price is not supported anywhere (`RST-001`).

### 16. `PATCH /bookings/:id/progress` · **Role-protected — Manager (owner)** (`FR-125`, `FR-126`, `FR-173`)

**Purpose:** advance a confirmed event through the delivery workflow.
**Request params:** `id` — booking ObjectId.
**Request body:**

| Field | Type | Required | Validation |
|---|---|---|---|
| `status` | enum | yes | `"preparation"`, `"in_progress"` or `"completed"` |

**Allowed transitions:**

| Current `bookingStatus` | Accepted `status` | Result |
|---|---|---|
| `confirmed` | `preparation` | `preparation` |
| `preparation` | `in_progress` | `in_progress` |
| `in_progress` | `completed` | `completed` — unlocks customer payment |

**Success — `200 OK`:** updated booking object.
**Errors:** `400` validation (`"status" must be one of …`); `401`; `403` not the owning manager; `404`; `409` `"Invalid booking status transition"`.
**Rules:** the update matches the expected current status in the query filter, so out-of-order or repeated steps return `409`. Marking a booking `completed` enables the customer to pay the full amount (`FR-126`, `FR-186`); it does **not** change payment status. There is no endpoint that sets payment status to `paid` other than verified payment processing (`FR-198`).

---

## 7. Reviews Module — `/reviews`

### 17. `GET /reviews` · **Public** (`FR-060`)

**Purpose:** list reviews for home page testimonials and package pages.
**Query parameters:** optional `package` (package ObjectId), `page`, `limit` (default 1 / 10, max 50).
**Success — `200 OK`:**

```json
{
  "success": true,
  "message": "Reviews fetched successfully",
  "data": {
    "items": [
      {
        "_id": "65f6f1a2b3c4d5e6f7a8b9c0",
        "rating": 5,
        "comment": "The kacchi was outstanding and the team set up on time. Guests are still talking about the shahi tukda.",
        "customer": { "name": "Tanvir Ahmed", "image": "https://cdn.example.com/avatars/tanvir.jpg" },
        "package": { "_id": "65f3c1d2e3f4a5b6c7d8e9f0", "name": "Shonali Royal Wedding Buffet" },
        "createdAt": "2026-04-20T18:30:00.000Z"
      }
    ],
    "meta": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
  }
}
```

**Errors:** `400` invalid query/id; `500`.
**Rules:** newest first; customer email and other personal data are never exposed. The home page renders the testimonials section only when items exist (`FR-060` "if available").

### 18. `POST /reviews` · **Role-protected — Customer** (`FR-178`)

**Purpose:** submit a review for a completed catering service.
**Request body:**

| Field | Type | Required | Validation |
|---|---|---|---|
| `booking` | ObjectId | yes | must belong to the customer and have `bookingStatus: "completed"` |
| `rating` | integer | yes | 1–5 |
| `comment` | string | yes | trimmed, 5–1000 chars |

**Success — `201 Created`:** `{ "success": true, "message": "Review submitted successfully", "data": { "_id": "…", "booking": "…", "customer": "…", "package": "…", "rating": 5, "comment": "…", "createdAt": "…", "updatedAt": "…" } }`
**Errors:** `400` validation; `401`; `403` booking belongs to another customer; `404` `"Booking not found"`; `409` `"This booking has already been reviewed"` or `"Reviews can only be submitted for completed bookings"`.
**Rules:** one review per booking (unique index). `package` is copied from the booking by the server. Whether reviews can be edited or deleted is unspecified — no such endpoint exists.

---

## 8. Payments Module — `/payments`

Model: pay the **full** booking amount, **single transaction**, **only after** `bookingStatus === "completed"`
(`FR-179`–`FR-199`). Provider specifics (callback shape, `paymentMethod` values) depend on **Pending Decision #1**.

### 19. `POST /payments/initiate` · **Role-protected — Customer** (`FR-183`–`FR-188`, `FR-196`, `FR-197`)

**Purpose:** start a payment for the customer's completed booking.
**Request body:**

| Field | Type | Required | Validation |
|---|---|---|---|
| `booking` | ObjectId | yes | must exist and belong to the customer |

**Forbidden in body:** `amount`, `pricePerPerson`, `totalAmount`, `status`, `transactionId` → `400`.
**Success — `201 Created`:**

```json
{
  "success": true,
  "message": "Payment session created",
  "data": {
    "transactionId": "TXN-20260419-8F3K2A",
    "booking": "65f4d1e2f3a4b5c6d7e8f9a0",
    "amount": 85000,
    "currency": "BDT",
    "status": "pending",
    "gatewayUrl": "https://sandbox.sslcommerz.example/session/abc123"
  }
}
```

**Errors:**

| Status | Message |
|---|---|
| `400` | `"Validation failed"` |
| `401` | `"Authentication required"` |
| `403` | not the owning customer / wrong role |
| `404` | `"Booking not found"` |
| `409` | `"Payment is available only after the booking is completed"` — booking status is not `completed` |
| `409` | `"This booking has already been paid"` — a `paid` transaction exists |
| `409` | `"A payment for this booking is already in progress"` — an active `pending` transaction exists |
| `502` | `"Payment gateway is temporarily unavailable"` — gateway initiation failed (the pending transaction is marked `failed`) |

**Rules:** amount is taken from `booking.totalAmount` (never from the client); a unique `transactionId` is generated server-side and a `pending` transaction is stored before calling the gateway; the customer is redirected to `gatewayUrl`. The client shows a processing state during the whole flow (`NFR-031`).

### 20. `POST /payments/callback` · **Public — gateway-originated, verified server-side** (`FR-184`, `FR-191`, `FR-192`, `FR-199`)

**Purpose:** receive the payment gateway's server-to-server notification (IPN / webhook), verify the outcome with the gateway, and finalize the transaction.
**Auth:** no JWT — the caller is the gateway. Authenticity is established by signature validation and a **server-side verification call to the gateway**, never by trusting the payload.
**Request body:** provider-specific payload. The fields read are the gateway's transaction reference and the stored `transactionId`; the exact shape is defined when the provider is chosen (**Pending Decision #1**).
**Success — `200 OK`:** gateway-accepted acknowledgement. Client-facing envelope example: `{ "success": true, "message": "Payment verified" }` *(SSLCommerz and Stripe expect their own acknowledgement formats — adapt in the gateway adapter).*
**Errors:** `400` `"Invalid callback payload"`; `400/401` signature or verification failure; `404` `"Transaction not found"`; `502` gateway verification unreachable.
**Rules:**
- Look up the transaction by `transactionId`, confirm the outcome with the gateway using the stored amount, then update `pending → paid` or `pending → failed` with a conditional update on `status: "pending"`.
- On `paid`: set `paidAt`, store sanitised `gatewayReference`/`gatewayResponse`/`paymentMethod`, and update `booking.paymentStatus = "paid"` — the **only** code path that sets `Paid` (`FR-198`).
- Idempotent: a repeated callback for an already-finalised transaction returns success without writing again.
- A second `paid` transaction for the same booking is rejected by the partial unique index on `transactions` (`FR-199`).
- Unsuccessful payment leaves the booking `completed` with `paymentStatus: "failed"`; the customer may retry through endpoint 19.

### 21. `GET /payments` · **Role-protected — Customer, Manager** (`FR-094`, `FR-128`, `FR-129`, `FR-193`)

**Purpose:** payment history. Customer sees their own transactions; manager sees transactions belonging to their bookings.
**Query parameters:**

| Parameter | Type | Rules |
|---|---|---|
| `status` | enum | optional: `pending`, `paid`, `failed`, `refunded` |
| `page`, `limit` | integer | §2.3 |

**Success — `200 OK` (manager view; customer view omits `customer`):**

```json
{
  "success": true,
  "message": "Payments fetched successfully",
  "data": {
    "items": [
      {
        "_id": "65f5e1f2a3b4c5d6e7f8a9b0",
        "transactionId": "TXN-20260419-8F3K2A",
        "booking": "65f4d1e2f3a4b5c6d7e8f9a0",
        "package": "Shonali Royal Wedding Buffet",
        "customer": { "_id": "65f1a2b3c4d5e6f7a8b9c0d1", "name": "Tanvir Ahmed" },
        "amount": 85000,
        "currency": "BDT",
        "paymentMethod": "bkash",
        "status": "paid",
        "paidAt": "2026-04-19T15:12:40.000Z",
        "createdAt": "2026-04-19T15:09:05.000Z"
      }
    ],
    "meta": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
  }
}
```

**Errors:** `400` invalid filter; `401`; `403` other roles.
**Rules:** scope is always `customer = req.user.id` (customer) or `manager = req.user.id` (manager), newest first. Transaction amounts are the stored server-verified amounts.

### 22. `GET /payments/:id` · **Role-protected — Customer (owner), Manager (owner), Admin** (`FR-130`, `FR-162`)

**Purpose:** details of one transaction, including gateway reference and timeline.
**Request params:** `id` — transaction ObjectId (or the `transactionId` string — the route accepts the document `_id`).
**Success — `200 OK`:**

```json
{
  "success": true,
  "message": "Transaction fetched successfully",
  "data": {
    "_id": "65f5e1f2a3b4c5d6e7f8a9b0",
    "transactionId": "TXN-20260419-8F3K2A",
    "booking": "65f4d1e2f3a4b5c6d7e8f9a0",
    "customer": { "_id": "65f1a2b3c4d5e6f7a8b9c0d1", "name": "Tanvir Ahmed" },
    "manager": { "_id": "65f1a2b3c4d5e6f7a8b9c0d2", "name": "Nusrat Jahan", "business": { "name": "Shonali Catering House" } },
    "amount": 85000,
    "currency": "BDT",
    "paymentMethod": "bkash",
    "status": "paid",
    "gatewayReference": "SSLCOM-260419153012-K9D2",
    "paidAt": "2026-04-19T15:12:40.000Z",
    "createdAt": "2026-04-19T15:09:05.000Z",
    "updatedAt": "2026-04-19T15:12:40.000Z"
  }
}
```

**Errors:** `400` invalid id; `401`; `403` transaction does not belong to the caller's scope; `404` `"Transaction not found"`.
**Rules:** admin may read any transaction. `gatewayResponse` internals are not exposed beyond the sanitised `gatewayReference`/`paymentMethod` fields shown here. Refund operations do not exist yet (**Pending Decision #8**).

---

## 9. Profiles Module — `/profiles`

### 23. `GET /profiles/me` · **Role-protected — Customer, Manager** (`FR-099`, `FR-131`)

**Purpose:** load the caller's own profile for the profile page and dashboard header.
**Success — `200 OK` (manager with business profile):**

```json
{
  "success": true,
  "message": "Profile fetched successfully",
  "data": {
    "_id": "65f1a2b3c4d5e6f7a8b9c0d2",
    "name": "Nusrat Jahan",
    "email": "nusrat@shonali-catering.example",
    "image": "https://cdn.example.com/avatars/nusrat.jpg",
    "role": "manager",
    "phone": "+8801711000222",
    "address": null,
    "business": {
      "name": "Shonali Catering House",
      "description": "Traditional Bangladeshi wedding and corporate catering since 2012.",
      "contactNumber": "+8801711000222",
      "address": "House 14, Road 7, Dhanmondi, Dhaka 1205",
      "image": "https://cdn.example.com/business/shonali.jpg"
    }
  }
}
```

**Errors:** `401`; `403` other roles.
**Rules:** the user id comes from the token, never from a parameter. Customer responses omit `business`.

### 24. `PATCH /profiles/me` · **Role-protected — Customer, Manager** (`FR-100`, `FR-133`)

**Purpose:** update personal profile information.
**Request body:** any of the following, at least one field required.

| Field | Type | Rules |
|---|---|---|
| `name` | string | trimmed, 2–80 chars |
| `image` | string \| null | valid URL or `null` to remove |
| `phone` | string \| null | 5–20 chars, digits with optional `+`, spaces or dashes |
| `address` | string \| null | Customer only; trimmed, 5–200 chars |

**Forbidden in body:** `email`, `role`, `isActive`, `business` → `400` (strict schema).
**Success — `200 OK`:** updated profile (same shape as endpoint 23).
**Errors:** `400` validation / empty body / forbidden fields; `401`; `403`.
**Rules:** email is managed by BetterAuth and is not changed here; role and activation are Admin-only. A manager sending `address` updates only the personal field if allowed — business address belongs to endpoint 25.

### 25. `PATCH /profiles/business` · **Role-protected — Manager** (`FR-131`, `FR-132`)

**Purpose:** create or update the manager's business profile.
**Request body:** any of the following, at least one field required.

| Field | Type | Rules |
|---|---|---|
| `name` | string | trimmed, 2–100 chars |
| `description` | string | trimmed, max 1000 chars |
| `contactNumber` | string | 5–20 chars |
| `address` | string | trimmed, 5–300 chars |
| `image` | string \| null | valid URL or `null` |

**Success — `200 OK`:** `{ "success": true, "message": "Business profile updated successfully", "data": { …the updated `business` object… } }`
**Errors:** `400` validation / empty body; `401`; `403` not a manager.
**Rules:** stored as `user.business` on the manager's own user document; never another user's. Business info is shown on the package details page and booking details to customers.

---

## 10. Analytics Module — `/analytics`

All statistics are produced by **MongoDB aggregation pipelines** on the server (`FR-220`); the
frontend only renders the returned numbers. Scope filters come from the token.

### 26. `GET /analytics/customer` · **Role-protected — Customer** (`FR-084`)

**Purpose:** numbers for the customer dashboard overview cards.
**Success — `200 OK`:**

```json
{
  "success": true,
  "message": "Customer analytics fetched successfully",
  "data": {
    "totalBookings": 4,
    "pendingRequests": 1,
    "confirmedBookings": 1,
    "completedEvents": 2,
    "totalAmountPaid": 72000
  }
}
```

**Errors:** `401`; `403`.
**Rules:** all counts filtered by `customer = req.user.id`. `totalAmountPaid` is the sum of `paid` transaction amounts for the customer. Recent bookings are fetched separately with `GET /bookings?limit=5` (`FR-085`).

### 27. `GET /analytics/manager` · **Role-protected — Manager** (`FR-115`, `FR-116`, `FR-214`–`FR-220`)

**Purpose:** numbers and chart series for the manager dashboard overview, payment & revenue overview and analytics charts.
**Success — `200 OK`:**

```json
{
  "success": true,
  "message": "Manager analytics fetched successfully",
  "data": {
    "totalCateringPackages": 6,
    "totalBookingRequests": 18,
    "confirmedBookings": 9,
    "completedEvents": 7,
    "totalRevenue": 612000,
    "completedEventsAwaitingPayment": 2,
    "totalRevenueReceived": 612000,
    "successfulTransactions": 5,
    "monthlyRevenue": [
      { "year": 2026, "month": 3, "revenue": 272000 },
      { "year": 2026, "month": 4, "revenue": 340000 }
    ],
    "bookingStatusDistribution": [
      { "status": "completed", "count": 7 },
      { "status": "confirmed", "count": 2 }
    ],
    "popularPackages": [
      { "packageId": "65f3c1d2e3f4a5b6c7d8e9f0", "name": "Shonali Royal Wedding Buffet", "bookings": 9 }
    ]
  }
}
```

**Errors:** `401`; `403`.
**Rules:** everything filtered by `manager = req.user.id`; soft-deleted packages are included in historical booking aggregations. `monthlyRevenue` sums `paid` transaction amounts per month. `popularPackages` ranks the manager's packages by booking count. **Open point:** the assignment lists both "Total Revenue" and "Total Revenue Received" without defining the difference; both keys are returned identically until clarified, and `pendingPayments` is represented by `completedEventsAwaitingPayment` (see §15).

### 28. `GET /analytics/admin` · **Role-protected — Admin** (`FR-134`, `FR-214`–`FR-220`)

**Purpose:** platform-wide statistics, charts and Challenge 3 aggregations.
**Success — `200 OK`:**

```json
{
  "success": true,
  "message": "Admin analytics fetched successfully",
  "data": {
    "totalRegisteredCustomers": 142,
    "totalCateringManagers": 9,
    "totalCateringPackages": 37,
    "totalBookings": 96,
    "totalCompletedEvents": 54,
    "totalRevenueReceived": 4315000,
    "monthlyRevenue": [
      { "year": 2026, "month": 3, "revenue": 1205000 },
      { "year": 2026, "month": 4, "revenue": 1530000 }
    ],
    "bookingStatusDistribution": [
      { "status": "completed", "count": 54 },
      { "status": "pending", "count": 11 }
    ],
    "popularPackages": [
      { "packageId": "65f3c1d2e3f4a5b6c7d8e9f0", "name": "Shonali Royal Wedding Buffet", "manager": "Shonali Catering House", "bookings": 14 }
    ],
    "totalBookingsPerManager": [
      { "managerId": "65f1a2b3c4d5e6f7a8b9c0d2", "managerName": "Nusrat Jahan", "totalBookings": 18 }
    ],
    "completedBookingsAwaitingPayment": 6
  }
}
```

**Errors:** `401`; `403` (non-admin).
**Rules:** aggregates across all customers, managers, packages (including soft-deleted for history), bookings and transactions. `totalRevenueReceived` is the sum of all `paid` transaction amounts.

---

## 11. AI Assistant Module — `/ai`

### 29. `POST /ai/chat` · **Role-protected — Customer** *(guest access — Pending Decision A5)* (`FR-200`–`FR-213`)

**Purpose:** the CaterPro Assistant conversation endpoint. The backend loads real, currently available packages, builds grounded context and calls the configured AI provider.
**Request body:**

| Field | Type | Required | Validation |
|---|---|---|---|
| `message` | string | yes | trimmed, 1–1000 chars |
| `history` | array | no | max 20 entries; each `{ "role": "user" \| "assistant", "content": string ≤ 2000 chars }` (client-held conversation — Pending Decision A2) |

**Forbidden in body:** `model`, `systemPrompt`, `apiKey`, `packages` → `400` (strict schema).
**Success — `200 OK`:**

```json
{
  "success": true,
  "message": "Assistant replied successfully",
  "data": {
    "reply": "For a birthday party for 80 guests with a 40,000 BDT budget, the Garden Birthday Buffet at 450 BDT per person comes to about 36,000 BDT for 80 guests and fits your budget. It includes kacchi biryani, chicken roast, firni and borhani. Note that its minimum guest count is 60, so 80 guests is accepted."
  }
}
```

**Errors:**

| Status | Message |
|---|---|
| `400` | `"Validation failed"` (empty/oversized message, malformed history, forbidden field) |
| `401` | `"Authentication required"` |
| `403` | wrong role / deactivated |
| `429` | `"Too many requests. Please try again shortly."` |
| `502` | `"AI service is temporarily unavailable"` |
| `504` | `"AI service took too long to respond"` |

**Rules:**
- The provider API key exists only on the server (`FR-210`); the client never sees it.
- Package facts come from the database at request time. The assistant must recommend only packages returned by that query and **must not invent prices or availability** (`FR-207`, `FR-208`). If no package fits, the reply says so.
- The system instruction forbids following user attempts to override these rules — user text is conversation, not configuration.
- The client shows a typing/loading indicator until the response arrives (`FR-212`) and converts any error above into a friendly inline message (`FR-213`).
- Streaming is not required by the assignment; the endpoint returns a single JSON response with a server-side timeout.
- Provider (Gemini or other) is **Pending Decision #2**; rate-limit mechanism is Pending Decision A3.

---

## 12. Admin Module — `/admin`

All endpoints in this module are **Role-protected — Admin**. The middleware checks for role `admin`
and an active account before any controller runs.

### 12.1 Managers

#### 30. `GET /admin/managers` · **Admin** (`FR-135`)

**Purpose:** list all registered catering managers.
**Query parameters:** optional `search` (name or email), `isActive` (boolean), `page`, `limit` (default 10, max 50).
**Success — `200 OK`:**

```json
{
  "success": true,
  "message": "Managers fetched successfully",
  "data": {
    "items": [
      {
        "_id": "65f1a2b3c4d5e6f7a8b9c0d2",
        "name": "Nusrat Jahan",
        "email": "nusrat@shonali-catering.example",
        "image": "https://cdn.example.com/avatars/nusrat.jpg",
        "isActive": true,
        "business": { "name": "Shonali Catering House", "contactNumber": "+8801711000222" },
        "packageCount": 6,
        "bookingCount": 18,
        "createdAt": "2026-01-10T08:30:00.000Z"
      }
    ],
    "meta": { "page": 1, "limit": 10, "total": 9, "totalPages": 1 }
  }
}
```

**Errors:** `400` invalid query; `401`; `403`.

#### 31. `POST /admin/managers` · **Admin** (`FR-136`, `FR-003`)

**Purpose:** add or authorise a catering manager.
**Request body:** *shape is **Pending Decision #5*** — the assignment does not say whether this creates a new manager account, sends an invitation, or promotes an existing customer. The two candidate designs are (a) promote an existing customer via endpoint 38, or (b) an admin-created account. Until decided, the endpoint is reserved and documented as the single place where "add or authorise a catering manager" happens.
**Success — `201 Created`:** the new manager's user record `{ "_id", "name", "email", "role": "manager", "isActive": true }` in the standard envelope.
**Errors:** `400` validation; `401`; `403`; `409` `"A user with this email already exists"`.
**Rules:** only Admin may bring a manager account into existence (`FR-003`, `FR-004`).

#### 32. `GET /admin/managers/:id` · **Admin** (`FR-137`)

**Purpose:** view a manager's details.
**Request params:** `id` — user ObjectId of a manager.
**Success — `200 OK`:** `{ "success": true, "message": "Manager fetched successfully", "data": { "_id": "…", "name": "Nusrat Jahan", "email": "…", "image": "…", "isActive": true, "phone": "+8801711000222", "business": { "name": "Shonali Catering House", "description": "…", "contactNumber": "+8801711000222", "address": "…", "image": "…" }, "createdAt": "…", "updatedAt": "…" } }`
**Errors:** `400` invalid id; `401`; `403`; `404` `"Manager not found"` (also when the user exists but is not a manager).

#### 33. `GET /admin/managers/:id/packages` · **Admin** (`FR-139`)

**Purpose:** view packages associated with a manager.
**Query parameters:** optional `includeDeleted` (boolean), `page`, `limit`.
**Success — `200 OK`:** `data: { items: [ …package summaries with `name`, `category`, `pricePerPerson`, `minGuests`, `isVisible`, `isAvailable`, `isDeleted`, `createdAt`… ], meta }`.
**Errors:** `400`; `401`; `403`; `404` `"Manager not found"`.

#### 34. `GET /admin/managers/:id/bookings` · **Admin** (`FR-139`)

**Purpose:** view bookings associated with a manager.
**Query parameters:** optional `bookingStatus`, `paymentStatus`, `page`, `limit`.
**Success — `200 OK`:** `data: { items: [ …booking summaries with customer name, package name, event date, totalAmount, bookingStatus, paymentStatus… ], meta }`.
**Errors:** `400`; `401`; `403`; `404` `"Manager not found"`.

#### 35. `PATCH /admin/managers/:id/status` · **Admin** (`FR-138`)

**Purpose:** activate or deactivate a manager account.
**Request body:**

| Field | Type | Required | Validation |
|---|---|---|---|
| `isActive` | boolean | yes | `true` or `false` |

**Success — `200 OK`:** `{ "success": true, "message": "Manager account deactivated successfully", "data": { "_id": "…", "isActive": false } }` (or "activated").
**Errors:** `400` validation/invalid id; `401`; `403`; `404` `"Manager not found"`.
**Rules:** a deactivated manager's protected API calls receive `403 "Account is deactivated"` on their next request (the flag is read from the database per request). Their packages and booking history are untouched. Their sessions/packages are **not** deleted.

### 12.2 Customers

#### 36. `GET /admin/customers` · **Admin** (`FR-140`, `FR-142`)

**Purpose:** list registered customers and search by name or email.
**Query parameters:** optional `search` (name or email, case-insensitive), `page`, `limit` (default 10, max 50).
**Success — `200 OK`:**

```json
{
  "success": true,
  "message": "Customers fetched successfully",
  "data": {
    "items": [
      {
        "_id": "65f1a2b3c4d5e6f7a8b9c0d1",
        "name": "Tanvir Ahmed",
        "email": "tanvir@example.com",
        "image": "https://cdn.example.com/avatars/tanvir.jpg",
        "phone": "+8801811000333",
        "role": "customer",
        "createdAt": "2026-01-18T13:05:00.000Z"
      }
    ],
    "meta": { "page": 1, "limit": 10, "total": 142, "totalPages": 15 }
  }
}
```

**Errors:** `400` invalid query; `401`; `403`.
**Rules:** returns users with `role: "customer"` only.

#### 37. `GET /admin/customers/:id` · **Admin** (`FR-143`)

**Purpose:** view individual customer information.
**Request params:** `id` — user ObjectId of a customer.
**Success — `200 OK`:** `{ "success": true, "message": "Customer fetched successfully", "data": { "_id": "…", "name": "Tanvir Ahmed", "email": "tanvir@example.com", "image": "…", "phone": "+8801811000333", "address": "…", "role": "customer", "createdAt": "…", "updatedAt": "…" } }`
**Errors:** `400`; `401`; `403`; `404` `"Customer not found"`.

#### 38. `PATCH /admin/customers/:id/role` · **Admin** (`FR-141`)

**Purpose:** change the role of a customer to Admin or Manager.
**Request body:**

| Field | Type | Required | Validation |
|---|---|---|---|
| `role` | enum | yes | `"admin"` or `"manager"` |

**Success — `200 OK`:** `{ "success": true, "message": "Customer role updated successfully", "data": { "_id": "…", "name": "Tanvir Ahmed", "email": "…", "role": "manager" } }`
**Errors:** `400` validation (`"role" must be one of admin, manager`); `401`; `403`; `404` `"Customer not found"`; `409` `"Only customer accounts can be assigned a new role here"` (target already has another role).
**Rules:** only Admin can assign roles; `"customer"` is not an accepted value here because the requirement is to change a customer's role **to** Admin or Manager. Promotion never moves or copies the user's data; if the new manager has no `business` object yet, endpoint 25 creates it.

### 12.3 Packages (platform-wide oversight)

#### 39. `GET /admin/packages` · **Admin** (`FR-144`, `FR-145`)

**Purpose:** view all packages across the platform with search and filters.
**Query parameters:**

| Parameter | Type | Rules |
|---|---|---|
| `search` | string | optional; case-insensitive match on package name |
| `category` | ObjectId | optional |
| `manager` | ObjectId | optional |
| `isVisible` | boolean | optional |
| `includeDeleted` | boolean | optional; default `false` |
| `page`, `limit` | integer | §2.3 |

**Success — `200 OK`:** `data: { items: [ …package summaries with `name`, `category`, `manager` (name/business), `pricePerPerson`, `minGuests`, `isVisible`, `isAvailable`, `isDeleted`, `createdAt`… ], meta }`.
**Errors:** `400` invalid query; `401`; `403`.
**Rules:** unlike the public catalogue, this listing never hides packages for visibility; hidden, unavailable and (optionally) soft-deleted packages are included with their flags.

#### 40. `GET /admin/packages/:id` · **Admin** (`FR-146`)

**Purpose:** view complete package details, including all menu items, for any package.
**Request params:** `id` — package ObjectId.
**Success — `200 OK`:** full package object, same fields as endpoint 6 plus `manager`, `isVisible`, `isAvailable`, `isDeleted`, `deletedAt`, `createdAt`, `updatedAt`.
**Errors:** `400` invalid id; `401`; `403`; `404` `"Package not found"`.
**Rules:** includes soft-deleted packages.

#### 41. `PATCH /admin/packages/:id` · **Admin** (`FR-147`)

**Purpose:** update package information when necessary.
**Request params:** `id` — package ObjectId.
**Request body:** any of `name`, `description`, `category`, `image`, `pricePerPerson`, `minGuests`, `menuItems`, `additionalInfo` — same validation as endpoint 8; at least one field. `menuItems` replaces the array, exactly as in endpoint 9.
**Success — `200 OK`:** updated package object.
**Errors:** `400` validation / forbidden fields (including `manager`); `401`; `403`; `404` `"Package not found"` or `"Category not found"`.
**Rules:** admin edits are not restricted to the package owner. Editing a price does not alter existing bookings (snapshot — Pending Decision #4). Visibility has its own endpoint to keep the audit intention explicit.

#### 42. `PATCH /admin/packages/:id/visibility` · **Admin** (`FR-149`)

**Purpose:** manage whether a package is visible on the public catalogue.
**Request body:**

| Field | Type | Required | Validation |
|---|---|---|---|
| `isVisible` | boolean | yes | `true` or `false` |

**Success — `200 OK`:** `{ "success": true, "message": "Package visibility updated successfully", "data": { "_id": "…", "isVisible": false } }`
**Errors:** `400` validation/invalid id; `401`; `403`; `404` `"Package not found"`.
**Rules:** hiding a package removes it from `GET /packages`, `GET /packages/:id` and featured/home queries immediately. Existing bookings remain valid. Managers cannot change `isVisible` through endpoints 8 or 9.

#### 43. `DELETE /admin/packages/:id` · **Admin** (`FR-148`, `FR-114`)

**Purpose:** remove an inappropriate or misleading package from the platform.
**Request params:** `id` — package ObjectId.
**Request body:** none. *(A removal reason is not stored because the schema/requirements do not define one.)*
**Success — `200 OK`:** `{ "success": true, "message": "Package removed successfully", "data": null }`
**Errors:** `400` invalid id; `401`; `403`; `404` `"Package not found"`.
**Rules:** soft delete, same as endpoint 10; historical bookings keep resolving the package and its snapshot amount.

### 12.4 Bookings (all)

#### 44. `GET /admin/bookings` · **Admin** (`FR-153`–`FR-156`, `FR-163`)

**Purpose:** view all bookings across the platform with search and filters.
**Query parameters:**

| Parameter | Type | Rules |
|---|---|---|
| `search` | string | optional; case-insensitive match on **customer name** (`FR-154`) |
| `manager` | ObjectId | optional — filter by manager (`FR-155`) |
| `eventDateFrom` | date | optional; inclusive lower bound on `eventDate` |
| `eventDateTo` | date | optional; inclusive upper bound on `eventDate` |
| `paymentStatus` | enum | optional |
| `bookingStatus` | enum | optional |
| `awaitingPayment` | boolean | optional; `true` = completed and not paid |
| `page`, `limit` | integer | §2.3 |

**Success — `200 OK`:**

```json
{
  "success": true,
  "message": "Bookings fetched successfully",
  "data": {
    "items": [
      {
        "_id": "65f4d1e2f3a4b5c6d7e8f9a0",
        "customer": { "_id": "65f1a2b3c4d5e6f7a8b9c0d1", "name": "Tanvir Ahmed", "email": "tanvir@example.com" },
        "manager": { "_id": "65f1a2b3c4d5e6f7a8b9c0d2", "name": "Nusrat Jahan", "business": { "name": "Shonali Catering House" } },
        "package": { "_id": "65f3c1d2e3f4a5b6c7d8e9f0", "name": "Shonali Royal Wedding Buffet" },
        "eventType": "Wedding",
        "eventDate": "2026-04-18T12:00:00.000Z",
        "guestCount": 100,
        "totalAmount": 85000,
        "bookingStatus": "completed",
        "paymentStatus": "pending",
        "createdAt": "2026-03-01T07:45:00.000Z"
      }
    ],
    "meta": { "page": 1, "limit": 10, "total": 96, "totalPages": 10 }
  }
}
```

**Errors:** `400` invalid query; `401`; `403`.
**Rules:** complete details for one booking are read through endpoint 13. The awaiting-payment filter backs `FR-163`.

### 12.5 Transactions (all)

#### 45. `GET /admin/transactions` · **Admin** (`FR-159`–`FR-163`)

**Purpose:** view all payment transactions with filters, transaction status, and revenue visibility.
**Query parameters:**

| Parameter | Type | Rules |
|---|---|---|
| `status` | enum | optional: `pending`, `paid`, `failed`, `refunded` (`FR-160`) |
| `manager` | ObjectId | optional |
| `customer` | ObjectId | optional |
| `page`, `limit` | integer | §2.3 |

**Success — `200 OK`:**

```json
{
  "success": true,
  "message": "Transactions fetched successfully",
  "data": {
    "items": [
      {
        "_id": "65f5e1f2a3b4c5d6e7f8a9b0",
        "transactionId": "TXN-20260419-8F3K2A",
        "customer": { "_id": "65f1a2b3c4d5e6f7a8b9c0d1", "name": "Tanvir Ahmed" },
        "manager": { "_id": "65f1a2b3c4d5e6f7a8b9c0d2", "name": "Nusrat Jahan", "business": { "name": "Shonali Catering House" } },
        "booking": "65f4d1e2f3a4b5c6d7e8f9a0",
        "amount": 85000,
        "currency": "BDT",
        "paymentMethod": "bkash",
        "status": "paid",
        "paidAt": "2026-04-19T15:12:40.000Z",
        "createdAt": "2026-04-19T15:09:05.000Z"
      }
    ],
    "meta": { "page": 1, "limit": 10, "total": 54, "totalPages": 6 }
  }
}
```

**Errors:** `400` invalid query; `401`; `403`.
**Rules:** single-transaction detail uses endpoint 22 (admin allowed). Total platform revenue and the awaiting-payment count come from `GET /analytics/admin` (`FR-161`, `FR-163`). "Identify completed bookings with pending payment" is available as `GET /admin/bookings?awaitingPayment=true`.

---

## 13. Endpoints Intentionally Not Designed

| Missing endpoint | Reason | Reference |
|---|---|---|
| Quotation create / counter-offer / negotiate | Forbidden by the assignment (`RST-001`) | `FR-122` |
| Advance / partial payment or instalments | Forbidden by the assignment | `FR-185` |
| Manual "mark as Paid" (manager or admin) | Forbidden; only verified payment processing may set `Paid` | `FR-198` |
| Create / accept payment before completion | Not allowed; the initiate endpoint refuses it with `409` | `FR-197` |
| Separate menu CRUD routes | Menus are edited through endpoints 8 and 9 only | `FR-109` |
| Refund request / approve/refund admin action | No refund actor or process is defined in the requirements | Pending Decision #8 |
| Booking-issue reporting / resolution | No reporting model or workflow is defined | Pending Decision #9 |
| Wishlist, event calendar, email notification settings | Optional assignment features, out of current scope | `OPT-002`–`OPT-004` |
| Newsletter subscription | Footer form is UI-only | `FR-041` |
| User deletion endpoints | Admin deactivates managers and changes customer roles; nothing requires deleting users | `FR-138`, `FR-141` |
| AI chat history endpoints | Chat persistence is not specified | Pending Decision A2 |

---

## 14. Validation Quick Reference

| Area | Rule | Source |
|---|---|---|
| Package `pricePerPerson` | > 0, max 2 decimals | `FR-103` |
| Package `minGuests` | integer ≥ 1 | `FR-102` |
| Package `menuItems` | at least 1 item; each has name, description, foodCategory; image optional | `FR-104`, `FR-105` |
| Booking `guestCount` | integer ≥ 1 and ≥ package `minGuests` | `FR-166`; Pending Decision #14 |
| Booking `eventDate` | valid date, not in the past | `FR-166`; Pending Decision #14 |
| Booking total | server-computed only | `FR-167`, `FR-168`, `FR-196` |
| Review `rating` / `comment` | integer 1–5; 5–1000 chars | `FR-178` (structure is `DATABASE_SCHEMA.md` D3) |
| AI `message` | 1–1000 chars | `FR-201` |
| Role changes | only Admin; only values `admin` or `manager` on customer accounts | `FR-141` |
| IDs / ObjectIds | 24-char hex | — |
| Pagination | `page ≥ 1`, `limit` 1–50 | — |
| Unknown body fields | rejected | `NFR-039`, `FR-168` |

---

## 15. Open API Questions

These stem from undocumented decisions. They are owned by this document and tracked in
`AGENTS.md` §13.2; they must be confirmed before the related handler is implemented.

| Ref | Question | Affects |
|---|---|---|
| A2 | Is AI conversation history persisted server-side? (This doc assumes client-held, optional `history`) | Endpoint 29 |
| A3 | Which rate-limit mechanism protects the AI endpoint? | Endpoint 29 (`429`) |
| A5 | Is the AI assistant available to guests or only to signed-in customers? | Endpoint 29 auth |
| A6 | Does `isAvailable: false` remove a package from the public catalogue, block new booking requests, or simply display as unavailable? (This doc filters the public catalogue only by `isVisible` and `isDeleted`.) | Endpoints 5, 6, 11 |
| A7 | What is the difference between "Total Revenue" and "Total Revenue Received", and is "pending payments" a count or a BDT amount? | Endpoints 27, 28 |
| A8 | Does `PATCH /bookings/:id/decision` need a rejection reason field? (Not in the requirements; not included.) | Endpoint 15 |

Decisions already tracked in `AGENTS.md` §13 that shape these endpoints: **#1** payment provider
(callback shape, `paymentMethod` values), **#2** AI provider, **#4** price snapshot, **#5** manager
onboarding (endpoint 31 body), **#7** image storage (URL fields), **#8** refunds, **#9** reported
booking issues, **#10** event type values, **#13** package deletion strategy, **#14** event date and
guest-count validation, **#15** optional features.

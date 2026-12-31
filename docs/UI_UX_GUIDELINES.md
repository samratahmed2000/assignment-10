# CaterPro — UI/UX Guidelines

**Scope of this document:** implementation rules for a professional, modern and consistent CaterPro
interface across the public website and the three role dashboards.
**Derived from:** `Assignment-10.pdf` (Main Layout & Pages, Home, Packages, Package Details,
Dashboard UI Requirements, UI Design Requirements, Responsive Design, Loading/Error/Notification
requirements), `docs/REQUIREMENTS.md` (`FR-030`–`FR-064`, `FR-084`–`FR-163`, `NFR-001`–`NFR-035`),
`docs/SYSTEM_ARCHITECTURE.md` §4, §13, `docs/API_DOCUMENTATION.md`, `docs/BUSINESS_LOGIC.md`,
`docs/AUTHENTICATION.md`, `docs/AI_INTEGRATION.md` and `AGENTS.md` §3, §10.
**Status:** design guidance. The approved visual direction and token values are defined in
[`docs/DESIGN.md`](DESIGN.md) (**UI_UX_GUIDELINES.md D1**, resolved 2026-12-17). This document defines
the implementation rules; where a concrete value is stated below it is the approved value from
`docs/DESIGN.md`. Implementation has started — see the dated implementation-status notes for the
public shell, auth pages and Home hero; all acceptance criteria remain **Not verified**.

---

## 1. Design Workflow

`AGENTS.md` §3 requires the UI to be held to the **"Impeccable" quality bar from the project brief**.
The Impeccable skill and command are installed under `.opencode/` as project tooling; the direction
"**The Service Programme**" was established with that workflow and recorded in
[`docs/DESIGN.md`](DESIGN.md). The steps below operationalise the quality bar and the brief's
*UI Design Requirements* (`NFR-001`–`NFR-014`).

| Step | Activity | Output / gate |
|---|---|---|
| 1. **Requirements first** | List the page/component's purpose, required data, roles, states and FR IDs before opening a design tool or writing JSX. | Traceability note in the PR/commit (per `AGENTS.md` §16) |
| 2. **Design direction, not defaults** | Follow the approved "Service Programme" direction and tokens for the catering/food-service platform (photography-led, warm, trustworthy, generous whitespace). Record any visual change in `docs/DESIGN.md` **before** it is applied in code. | `docs/DESIGN.md` (**D1 resolved 2026-12-17**) |
| 3. **Design every state** | For each view design loading, empty, error, success, permission-denied and mobile states together with the happy path. | State checklist in §14 |
| 4. **Compose from the system** | Build with the shared tokens in `docs/DESIGN.md` and shadcn/ui primitives; create shared components instead of one-off styles. | Component rules in §8 |
| 5. **Review against requirements** | Verify against the mandatory UI checklists (§19), contrast, keyboard access, responsive breakpoints and `prefers-reduced-motion`. | DoD (`AGENTS.md` §16) |
| 6. **Polish honestly** | Screenshots at mobile, tablet and desktop; no placeholder text, broken images, lorem ipsum or console errors. | Production-ready UI |

**Non-negotiables carried from the brief:** unique visual identity (`NFR-002`), not resembling
previous module projects (`NFR-003`), no excessive gradients, unnecessary animations or cluttered
layouts (`NFR-011`), consistent radius/shadows/spacing (`NFR-012`).

**Technology set:** Next.js App Router + TypeScript, Tailwind CSS, shadcn/ui (Radix primitives),
Motion (Framer Motion) where it adds meaning, React Hook Form + Zod for forms, and the charting
library chosen once the decision (`AGENTS.md` Pending #12) is made.

---

## 2. Design Principles

| # | Principle | Practical meaning |
|---|---|---|
| P1 | **Appetite and trust first** | CaterPro sells food for important events. Real, high-quality food/event photography (`NFR-010`) and calm, legible layouts carry the identity; decoration stays minimal. |
| P2 | **One consistent system** | One button style, one card style, one table style, one form pattern, one status-badge system across the public site and all three dashboards (`NFR-006`, `NFR-007`, `NFR-012`, `NFR-024`). |
| P3 | **Clarity over cleverness** | Every screen answers: where am I, what is this, what can I do next? One primary action per view. Plain-language labels for statuses and money. |
| P4 | **Grounded in real data** | Prices, minimum guest counts, menus, booking and payment statuses are always shown from server data; the UI never estimates a payable amount or invents a package fact (`FR-196`, `FR-208`). |
| P5 | **Trust through transparency** | Booking amounts are shown as "calculated price"; pay-after-completion rules and "Awaiting Payment" are explicit; no payment result is shown as paid until the backend confirms it (`FR-191`). |
| P6 | **States are part of the design** | Loading, empty, error, disabled and success states are designed before a component is considered finished. No blank pages (`NFR-026`, `NFR-028`–`NFR-030`). |
| P7 | **Mobile is the first canvas** | Layouts are designed at 360 px width first and enhanced upward (§18). |
| P8 | **Accessible by default** | Keyboard reachable, visible focus, labelled controls, sufficient contrast, motion that can be reduced (§16, §17). |
| P9 | **Role clarity** | Each role sees only its own dashboard, navigation and actions. Hidden UI is never the security boundary, but it must not mislead (`AUTHENTICATION` §8, §10). |
| P10 | **Move with purpose** | Animation explains hierarchy or state change; it never delays a task (`NFR-011`, `FR-062`). |

---

## 3. Visual Hierarchy

1. **One H1 per page** stating the page's job ("All Catering Packages", "Booking Details",
   "Manage Catering Managers").
2. **Primary action:** the most important button on a screen uses the primary Button style and sits
   where the task ends (hero CTA, booking action, form submit). One per view; secondary actions use
   outline/ghost variants.
3. **Scannable cards:** package cards lead with the image, then name, category, key numbers (price
   per person, minimum guests) and a clear "View Details" action (`FR-066`).
4. **Numbers first on dashboards:** stat cards show the value in the largest type, the label beneath
   it, and optional supporting context. Charts appear below or beside summary stats.
5. **Status is never ambiguous:** every booking/payment status is a labelled badge with text (and
   optionally an icon), not colour alone.
6. **Progressive disclosure:** booking details summarise the key facts above the fold (package, date,
   guest count, total, status) and expand menus/instructions below; long forms are grouped into
   labelled sections (package info → pricing → menu items → additional info).
7. **Quiet chrome:** navigation and dashboard sidebars use muted surfaces so content and imagery
   dominate.

---

## 4. Layout Strategy

### 4.1 Global layout

- A shared root layout provides fonts and global providers; the public layout at
  `app/(site)/layout.tsx` wraps all `(site)` routes and provides the public Navbar
  (`components/layout/Navbar.tsx`) and Footer (`components/layout/Footer.tsx`); auth routes use a
  centred, distraction-free layout; dashboard routes use the dashboard shell (§11).
- Max content width for the public site is the **1200px container** defined in `DESIGN.md`: centred,
  with `16px` horizontal padding below `sm`, `24px` at `sm` and `32px` at `lg`. Full-bleed media and
  Deep Peacock fields may span the viewport, but their content aligns to this container.
- Vertical rhythm: sections are separated by consistent vertical spacing from the Tailwind spacing
  scale (§7); no ad-hoc margins.
- Dashboard pages are **full-width** (`NFR-021`): full-width content area with consistent page
  padding and a shared page-header pattern (title, description, primary action, breadcrumbs).

### 4.2 Grid rules

- Package grids and dashboard card grids are responsive CSS Grid with **equal-height, equal-width
  cards** (`NFR-009`) and **equal image dimensions** (`NFR-008`). Use the fixed **4:3** ratio for
  package card and package-detail hero media (`DESIGN.md` Layout), plus `h-full` flex column cards so
  actions align at the bottom.
- Desktop package grid: 3 columns at wide widths, 2 at tablet, 1 at mobile. Dashboard stat cards:
  1 column at mobile, 2 at tablet, 3–5 at desktop depending on count.
- Never let grid rows stagger in height because of differing description lengths — clamp
  descriptions (line-clamp) and keep a consistent card structure.

### 4.3 Dashboard shell layout

- Left sidebar (fixed/collapsible on desktop, off-canvas sheet on mobile) + top header + main.
- Header contains: mobile menu trigger, page context/breadcrumb, notification area if any, profile
  avatar menu.
- Profile section is reachable from the sidebar footer and the header menu (`NFR-023`).

---

## 5. Typography Guidelines

> **Approved type system (`docs/DESIGN.md`):** **Fraunces** for display, headings,
> prices and stat values; **Manrope** for body, UI, labels, tables and controls. Exact
> size/weight/line-height/tracking tokens are in `docs/DESIGN.md` Typography; do not add a third
> family or arbitrary sizes.
>
> **Typography revision (2026-12-31):** typography families changed to **Fraunces** + **Manrope**
> per project-owner direction; recorded in `docs/DESIGN.md` Typography. All other tokens unchanged.

### 5.1 Roles

| Role | Use | Notes |
|---|---|---|
| Display / Hero | Home hero heading and lead paragraph | One expressive display treatment, used sparingly |
| Page title (H1) | Top of every page/dashboard page | Same component (`PageHeader`) everywhere |
| Section heading (H2) | Home sections, dashboard sections, form sections | Consistent capitalization and weight |
| Card title (H3) | Package names, stat labels, dialog titles | Truncation/line-clamp rules apply |
| Body | Descriptions, paragraphs, table cells | Comfortable line-height; max ~65–75 characters per line for long prose |
| Label | Form labels, filter labels, table headers | Medium weight, distinct from body |
| Caption / meta | Helper text, timestamps, "per person" qualifiers | Muted colour token |
| Numeric / price | Prices, totals, guest counts, stat values | `tabular-nums` so figures align in tables and cards |
| Code / identifier | Transaction IDs, ObjectIds shown in UI | Manrope with `tabular-nums` and slight tracking inside a Woven Sand inline chip — no third monospace family (`DESIGN.md`) |

### 5.2 Rules

- Use the two approved families — **Fraunces** (display, headings, prices, stats) and
  **Manrope** (body, UI, labels, tables, controls) — loaded via `next/font/google` with
  `display: "swap"` and CSS variables (no external render-blocking requests).
- Use the shared type scale in `docs/DESIGN.md` Typography for H1–H3, titles, body, labels, table text
  and captions; no arbitrary pixel font sizes in components.
- Navbar wordmark, hero headings and section headings share the same typographic system
  (`NFR-007`): `CaterPro` in Fraunces 600, tracking `-0.02em`, followed by an 8px
  Marigold dot as a superscript at the top right (Ink on light surfaces, Service White on Deep
  Peacock).
- Headings are semantic HTML (`h1`…`h6`) in order — not styled `div`s.
- Avoid all-caps for long text; use `overline` only for short markers (max 3–4 words), with tracking
  as specified in `DESIGN.md`.
- Long package names and user names wrap or clamp rather than overflowing cards and tables.
- Currency: display `BDT 1,250` / `BDT 85,000` — uppercase `BDT`, non-breaking space, thousands
  separators, no decimals for whole taka; suffix `/person` only as a `caption` qualifier. Dates:
  `18 Apr 2026`; date-time: `18 Apr 2026, 12:00 PM`. Keep one format across cards, tables, forms and
  any receipts. If **Pending Q10** changes the currency, update `docs/DESIGN.md` and the shared
  formatter together.

---

## 6. Color System Guidelines

> **Approved palette (`docs/DESIGN.md`):** Programme Paper page ground, Service White elevated
> surfaces, Deep Peacock primary/brand fields, Marigold signal accent, Chili destructive, Ink and
> Muted Foreground text, plus the semantic status and chart tokens. Exact values and verified contrast
> ratios are in `docs/DESIGN.md` Colors. Map them once to the CSS variables below in implementation;
> do not invent brand colours or scatter raw hex values through components (`NFR-002`, `NFR-004`).

### 6.1 Required token architecture (names follow shadcn/ui conventions)

All colour usage goes through CSS variables mapped to Tailwind theme colours so `docs/DESIGN.md`
defines the values in one place.

| Group | Tokens (shadcn/ui convention) | Used for |
|---|---|---|
| Base surfaces | `--background`, `--foreground`, `--card`, `--card-foreground`, `--popover`, `--popover-foreground` | Page, cards, dialogs, menus |
| Brand / actions | `--primary`, `--primary-foreground`, `--secondary`, `--secondary-foreground` | Primary and secondary buttons, links, active states |
| Muted / structure | `--muted`, `--muted-foreground`, `--accent`, `--accent-foreground`, `--border`, `--input`, `--ring` | Secondary text, dividers, input borders, focus rings |
| Feedback | `--destructive`, `--destructive-foreground`, plus the status tokens defined in `docs/DESIGN.md` Colors | Errors, warnings, success, info, booking/payment status badges |
| Charts | `--chart-1` … `--chart-5` | Dashboard chart series (needs the charting library decision — Pending #12) |
| Sidebar | `--sidebar-*` group | Dashboard shell |

### 6.2 Status colour system (values defined in `DESIGN.md`)

The assignment requires specific statuses to be legible everywhere. Use the semantic status tokens
and `StatusBadge` mapping in `docs/DESIGN.md` Colors; never reuse arbitrary colours. One shared
`StatusBadge` component owns the mapping from API value to label, colour pair and optional icon:

| Domain | Values | Token mapping (`docs/DESIGN.md`) |
|---|---|---|
| `bookingStatus` | `pending`, `confirmed`, `rejected`, `cancelled`, `preparation`, `in_progress`, `completed` | `pending` = Marigold Soft / Marigold Ink; `confirmed` = Curry Soft / Curry Ink; `rejected` = Chili Soft / Chili Ink; `cancelled` = Neutral Soft / Neutral Ink; `preparation` = Prep Soft / Prep Ink; `in_progress` = Info Soft / Info Ink; `completed` = Deep Peacock / Service White |
| `paymentStatus` / transaction `status` | `pending`, `paid`, `failed`, `refunded` | `pending` = Marigold Soft / Marigold Ink; `paid` = Curry Leaf / Service White; `failed` = Chili Soft / Chili Ink; `refunded` = Plum Soft / Plum Ink (display/filter only while **Pending #8**) |
| Derived | **Awaiting Payment** (`completed` + not `paid`) | Strong `awaiting-payment` fill `#F6C453` / `awaiting-payment-ink` `#3D2A00` with `AlertTriangle`; visually distinct from `pending`, `paid` and `failed` |

Booking and payment statuses are rendered as two labelled badges or fields — never merged into one
badge. `completed` never implies `paid`, and `paid` never changes `bookingStatus`.

### 6.3 Rules

- **Contrast:** text/background combinations must meet WCAG AA — 4.5:1 for normal text, 3:1 for
  large text, UI components and focus indicators (`NFR-001`).
- **Never colour alone:** status badges include text labels (and an icon where helpful); form
  errors include text; required fields are marked with text/symbol plus `aria-required`.
- **Semantic usage only:** primary = main action; destructive = deletion/rejection/cancellation
  irreversibility; never use the destructive colour for decoration and never use primary colour for
  errors.
- **No raw colours in components:** no hex, `rgb()`, or off-system Tailwind palette classes
  (`bg-red-500`, `text-green-600`, …) in feature code — use the semantic tokens/utilities mapped once
  from `docs/DESIGN.md` (`bg-primary`, `text-muted-foreground`, `text-destructive`, `bg-card`,
  `border-border`, status tokens, chart tokens).
- **Images over overlays:** keep gradients minimal (`NFR-011`); text on photography sits only on a
  flat Deep Peacock panel/scrim at 82% opacity or denser with verified contrast, per `DESIGN.md`.
  Never place body copy directly on Deep Peacock (`DESIGN.md` Peacock Field Rule).
- **Charts:** series colours come from the chart tokens (`chart-1`–`chart-5` in `DESIGN.md`); each
  chart has legend/labels so series are identifiable without colour alone.
- **Dark mode:** not required by the assignment and not built. Light theme only (**D2**); do not add
  a partial dark theme.

---

## 7. Spacing System

> Spacing, radius and shadow tokens are defined in `docs/DESIGN.md` (Layout, Elevation & Depth,
> Shapes) and configured once in the Tailwind/shadcn theme. Use the shared scale and tokens; do not
> introduce one-off values.

| Aspect | Rule (`docs/DESIGN.md`) |
|---|---|
| Base unit | 4px base (`spacing.1`). Use the Tailwind spacing scale (`gap-4`, `p-6`, `space-y-8`) rather than arbitrary values (`p-[13px]`). |
| Section spacing | Public page sections use `64px` mobile / `80px` tablet / `112px` desktop; space above a heading exceeds space below it. No per-section overrides without reason. |
| Card padding | `20px` mobile / `24px` desktop for package, stat and dashboard cards; equal across a grid. Auth card is `24px` mobile / `32px` desktop. |
| Form spacing | `16px` between fields within a group; `24px` between form groups. Helper text sits `4px` below the control and `8px` before the error area. |
| Density | Public marketing pages: generous whitespace. Dashboards/tables: compact but comfortable, with a minimum `44px` row height; same density across all three dashboards. |
| Radius | Single `--radius` base of `12px`, derived as `sm` 8px (chips, inline code, small thumbs), `md` 10px (buttons, inputs, selects, sidebar items), `lg` 12px, `xl` 16px (cards, dialogs, sheets), `2xl` 20px (large feature panels only), `full` 9999px (status badges, category chips, avatars). |
| Shadows | `--shadow-card` for resting cards/popovers; `--shadow-overlay` for dialogs, sheets, dropdowns and toasts; focus rings use `#8C5A12` on light and `#F5C15A` on Deep Peacock. Try tone + 1px border before adding a shadow; no mixed shadow styles (`NFR-012`). |
| Borders | 1px Border Sand `#DCD2C0` on cards/dividers; 1px Input Line `#878A7C` on form controls; 2px Deep Peacock or Marigold for active/selection indicators. Never use Border Sand as the only input boundary. |
| Touch targets | Interactive controls are at least `44px` high/wide on touch, including icon buttons and table row actions (§15, §16). |

---

## 8. Component Usage Rules

All primitives come from **shadcn/ui** in `components/ui/` (`SYSTEM_ARCHITECTURE` §13). Feature
components compose them; they do not fork or re-skin them ad hoc.

### 8.1 Core primitives

| Need | shadcn/ui component | Usage rule |
|---|---|---|
| Actions | `Button` | Variants: `default` (primary action), `secondary`/`outline` (alternative), `ghost` (toolbar/icon/table row actions), `destructive` (delete/reject/cancel with consequences), `link` (inline navigation). Sizes: `sm` (tables, cards), `default`, `lg` (hero CTA), `icon`. One primary action per view. Loading state = disabled + spinner + preserved label. |
| Status/category labels | `Badge` | One shared `StatusBadge` component maps every booking and payment status to its token-based variant and text. Categories may use a subtle secondary badge. Never colour-only badges. |
| Content grouping | `Card` (+ `CardHeader`, `CardContent`, `CardFooter`) | Package cards, stat cards, dashboard panels, auth cards. Equal heights in grids (`NFR-009`). |
| Forms | `Form`, `Input`, `Textarea`, `Select`, `Checkbox`, `Switch`, `RadioGroup`, `Label` | Always via React Hook Form + shadcn `FormField`; labels visible; errors inline; see §12. |
| Dialogs | `Dialog` (forms/detail modals) and `AlertDialog` (confirmations) | Destructive/irreversible actions always use `AlertDialog` with explicit action label ("Delete package", "Cancel booking", "Accept request") and a cancel option (`NFR-027`). |
| Menus | `DropdownMenu` | Navbar profile menu, table row actions, overflow actions. |
| Mobile nav | `Sheet` | Public mobile menu and dashboard mobile sidebar. |
| Navigation links | `Breadcrumb`, `Tabs`, `Separator` | Breadcrumbs on dashboard detail pages; tabs only where sections are genuinely alternative views. |
| Data tables | `Table` + shared `DataTable` wrapper | See §13. |
| Loading | `Skeleton`, `Spinner`-style loader | Skeletons match the final layout; button spinners for actions. |
| Feedback | `Toast`/`Sonner` notifications, `Alert` | Toast for operation results (`NFR-035`); `Alert` for persistent inline warnings (e.g. "Payment is available only after completion" info, error banners). |
| Pagination | `Pagination` | Server-driven page numbers with previous/next and total count (§13). |
| Identity | `Avatar`, `AvatarFallback` | User profile image with initials fallback; never broken image icons. |
| Tooltips | `Tooltip` | Icon-only controls and truncated IDs; not for critical information alone. |
| Disclosure | `Accordion` | FAQs / additional package info on mobile where collapsing helps. |

### 8.2 Shared project components (`components/shared/`)

| Component | Purpose |
|---|---|
| `PageHeader` | Consistent page title (H1), optional description, breadcrumbs and primary action slot |
| `StatCard` | Dashboard metric with icon/label/value/helper; loading skeleton variant |
| `StatusBadge` | Single mapping of booking/payment status → badge appearance and label |
| `EmptyState` | Icon + title + description + optional action; used on every list/grid/table |
| `ErrorState` | Friendly message + retry button for failed fetches |
| `ConfirmDialog` | Standard destructive-action confirmation built on `AlertDialog` |
| `DataTable` | Shared table with loading/empty/error states, sorting, pagination |
| `PaginationControls` | Shared pagination wired to server queries |
| Package card (`components/packages/PackageCard`) | The single card used on Home featured, `/packages` and customer packages |
| `Price` / `Currency` formatter | One BDT formatting rule (§5.2) |
| `ImageWithFallback` | Consistent aspect ratio, `next/image` optimisation, graceful fallback if an image URL fails |

### 8.3 Rules

- **No duplicate button styles:** every button in the app is the shadcn `Button` with a variant;
  no custom-styled `<button>` (`NFR-006`).
- **Icons:** one icon set (lucide-react ships with shadcn/ui); consistent size within a context;
  decorative icons `aria-hidden`; icon-only buttons have an accessible label.
- **Images:** `next/image` with explicit dimensions/aspect ratio to avoid layout shift; high-quality
  catering/food/event imagery (`NFR-010`); placeholder or branded fallback while/if unavailable;
  alt text describes the dish/package. Image upload/storage is **Pending #7** — forms use URL
  fields until decided (`SYSTEM_ARCHITECTURE` A4).
- **No global state library for UI**; local component state + server data through `lib/api.ts`.
- **Compose, don't fork:** custom variants belong in `components/ui/` only through the component's
  `cva` variants so every consumer inherits them.

---

## 9. Navigation Patterns

### 9.1 Public navbar (`FR-030`–`FR-036`)

| State | Contents |
|---|---|
| Always | CaterPro logo + website name; links **Home**, **Catering Services** (→ `/packages`), **About Us**, **Contact**; sticky or non-sticky per `DESIGN.md`; active-link indicator |
| Anonymous | **Login** (outline/ghost) and **Register** (primary) buttons |
| Authenticated | **Profile image** + dropdown menu: profile/role info, **Dashboard** link to the role's home, **Logout** |
| Mobile | Hamburger trigger → `Sheet` slide-in menu with the same links and auth actions; closes on navigation; focus is trapped while open |

- Navbar logo/wordmark styling matches heading typography (`NFR-007`), defined once in `DESIGN.md`.
- Navbar reflects auth state from the BetterAuth session; while the session is loading show a
  neutral placeholder rather than flashing Login/Register (`AUTHENTICATION` §10.1).
- Role dashboards are never linked for a different role's dashboard.
- **Implementation status (31 December 2026):** the public Navbar is implemented in
  `components/layout/Navbar.tsx` using shadcn/ui `Button`, `Avatar`, `DropdownMenu`, `Sheet` and
  `Skeleton` primitives and the `DESIGN.md` tokens. Anonymous auth actions link to `/signin` and
  `/signup` (the implemented page paths; the route-name mismatch remains open per
  `AUTHENTICATION.md`). The `/packages`, `/about` and `/contact` pages and the role
  dashboards are not built yet, so their navbar links point to planned routes that currently
  404. The implementation is manually verified only; acceptance criteria remain **Not verified**.

### 9.2 Public footer (`FR-037`–`FR-041`)

- CaterPro logo + short description
- Quick links (Home, Categories/Services, About, Contact)
- Contact information and social links — use the **new X logo**, not the Twitter bird (`NFR-014`)
- Newsletter form is **UI only** (`FR-041`): submitting shows an inline acknowledgement and makes no
  backend request; do not wire it to an API
- Copyright line

**Implementation status (31 December 2026):** the public Footer is implemented in
`components/layout/Footer.tsx` and rendered by `app/(site)/layout.tsx`. It uses the `DESIGN.md`
tokens: Deep Peacock field, Service White text, Fraunces `title` column headings, 4 columns at `lg`
(brand/description/social, Quick Links, Contact, Newsletter), 2 columns at `sm` and stacked on
mobile, with the logo tile and `Wordmark`, quick links, contact details, social links (new **X**
mark, not the Twitter bird), copyright and a UI-only newsletter form. The newsletter form
(`components/layout/NewsletterForm.tsx`, Zod schema `lib/validators/newsletter.ts`) validates locally,
shows an inline `aria-describedby` error and a `role="status"` acknowledgement, clears the field, and
makes no network request. Contact details (`hello@caterpro.example`, phone, location) and social
links are placeholder brand values pending owner-confirmed handles. The copyright year is rendered
through the cached `CopyrightYear` component (`use cache`, `cacheLife("days")`) under Cache
Components. Footer page links target planned `/packages`, `/about` and `/contact` routes that
currently 404. Manual browser verification only; `AC-PUB-02`, `AC-PUB-03`, `AC-UI-06`, `AC-RST-11`
and all acceptance criteria remain **Not verified**.

### 9.3 Dashboard navigation

| Role | Sidebar items (route) |
|---|---|
| Customer | Overview (`/dashboard/customer`), Packages (`/packages`-style browse inside dashboard → `/dashboard/customer/packages`), My Bookings (`/dashboard/customer/bookings`), Profile (`/dashboard/customer/profile`) |
| Manager | Overview, Packages, Booking Requests (`/bookings`), Confirmed Events (`/events`), Payments & Revenue (`/payments`), Profile (`/profile`) under `/dashboard/manager` |
| Admin | Overview, Managers, Customers, Packages, Categories, All Bookings, Transactions under `/dashboard/admin` |

Rules:

- Active item is clearly highlighted (token-based background/foreground) and derived from the current
  route, including nested detail routes (`/bookings/[id]` keeps "My Bookings" active).
- Sidebar shows the role name and user profile block; a "Back to site" link returns to public pages.
- Logout is available from the profile dropdown; a confirmation is optional for logout but not a
  destructive dialog.
- On tablet/mobile the sidebar collapses into a `Sheet`; the header keeps the menu trigger and
  avatar.
- Detail pages (`/bookings/[id]`, `/transactions/[id]` if built) show a breadcrumb/back link to
  their parent list.
- Unauthorized attempts redirect to `/unauthorized` (meaningful access-denied page with a Home
  button); unknown URLs render the custom 404 with a Home button (`FR-043`–`FR-045`).

---

## 10. Public Website Layout

Pages required by `FR-042`: Home, All Catering Packages, Catering Package Details, About Us,
Contact Us, Login, Register, Booking/Quotation Details † (category detail = the booking details
page; "quotation" is read as the system-calculated amount summary — Pending #3), the three
dashboards, 404 and unauthorized pages.

### 10.1 Home — `/`

Sections in order, matching `FR-046`–`FR-064`:

1. **Hero** — catering/event banner image or composed visual, meaningful heading, short description,
   prominent primary CTA **"Explore Catering Services"** → `/packages`, secondary CTA
   **"Become a Catering Partner"** (→ `/about`/contact or register — destination decided at
   build), attractive layout (`FR-046`–`FR-050`).
2. **Featured Catering Packages** — dynamic backend data (`FR-051`), cards with the full
   `FR-052` field set, skeleton loading state (`FR-053`), empty state (`FR-054`), "View All
   Packages" button (`FR-055`). Featured selection rule is **Pending #11** — the UI renders whatever
   the backend returns.
3. **How CaterPro Works** — 3–4 steps with icons/illustrations/simple animation (`FR-056`,
   `FR-057`): explore packages → submit event requirements → confirm the quotation/amount summary †
   → enjoy the event. Wording must not promise price negotiation.
4. **Popular Catering Categories** — visually consistent category cards from the categories
   endpoint (`FR-058`), each linking to `/packages?category=…`.
5. **Why Choose CaterPro?** — verified catering partners, flexible packages, transparent pricing,
   easy booking management, secure online payments (`FR-059`).
6. **Customer Testimonials** — dynamic from public reviews; rendered **only when items exist**
   (`FR-060`); no fake testimonials when empty.
7. **Partner CTA** — encourages catering businesses to join (`FR-061`).
8. **Footer** (§9.2).

Home animations use Motion (`FR-062`), smooth scrolling and hover interactions (`FR-063`), and must
remain subtle and consistent (`FR-064`, `NFR-011`) — see §17.

**Implementation status (31 December 2026):** the **Home Hero** is implemented in
`components/homepage/Hero.tsx` and rendered at `/` by `app/(site)/page.tsx`. At `lg`+ it follows the
`DESIGN.md` asymmetric cover: a 5/12 Programme Paper programme panel (`bg-background`, matching the
auth pages; the Deep Peacock field was removed at project-owner request on 31 December 2026) with a
numbered `01` step, Ink display H1 "Catering for events, in perfect order.", short description,
"Explore Catering Services" primary CTA → `/packages`, "Become a Catering Partner" secondary CTA →
`/signup`, and a marigold "Pay after completion" seal, beside a 7/12 locally stored celebration
photograph that runs to the viewport's right edge; below `lg` the 16:9 photo sits above the panel so
the H1 and primary CTA remain in the first viewport. CTAs use the shadcn `Button` variants (default
primary, outline secondary) with the standard focus ring; the photo is Pexels photo 16884249 by
Jonathan Borba (Pexels License). `/signup` is the working secondary-CTA destination; manager accounts
remain Admin-approved only (**Pending #5**).
The remaining Home sections (featured packages, how it works, categories, why CaterPro,
testimonials, partner CTA, items 2–7 above) are not built yet, and Motion entrance choreography is
not implemented. Manual browser verification only; `AC-PUB-06` and all acceptance criteria remain
**Not verified**.

### 10.2 All Catering Packages — `/packages`

- **Header:** page title, total number of available packages (`FR-080`) — count comes from the API
  `meta.total`.
- **Search, filter, sort bar:**
  - search input by package name (`FR-075`),
  - category select populated from `GET /categories` (`FR-076`),
  - price range inputs/controls (`FR-077`),
  - sort select: newest(default), Price Low → High, Price High → Low (`FR-078`, `FR-079`),
  - **Clear filters** button (`FR-082`).
- **URL sync:** search/filter/sort/page state is reflected in the query string (shareable,
  survives refresh) and every change is sent to the backend (`FR-083`). Debounce text search
  briefly; show a loading state in the grid while keeping the filter bar interactive.
- **Grid:** responsive package cards with image, name, short description, category, price per
  person, minimum guest requirement and **View Details** button (`FR-066`). Equal-height cards
  (`NFR-009`).
- **Pagination:** server-driven pages with total count and page size consistent with the API
  (`FR-081`); scroll to grid top on page change.
- **States:** skeleton card grid while loading; designed empty state for "no packages match your
  filters" with **Clear filters** action; error state with retry.
- **Input validation:** invalid price range (`max < min`) is prevented/explained before calling the
  API; API `400` errors surface as friendly inline messages.

### 10.3 Catering Package Details — `/packages/[id]`

- Package name (H1), description, image(s)/gallery (`FR-067`, `FR-068`).
- Key facts: catering category, price per person, minimum guest requirement, plus available/not
  available status if returned (`FR-069`; availability behaviour pending — `API_DOCUMENTATION`
  A6/Q1).
- **Menu items:** complete list (`FR-070`), each with name, description, food category and image
  if available (`FR-071`) in a consistent card/list layout; mobile stacks cleanly.
- **Additional information** (`FR-072`).
- **Catering Manager / business information** (`FR-073`): business name, description, contact
  number, address, image from the package response.
- **Book This Package** primary CTA (`FR-074`) for customers:
  - customer → `/dashboard/customer/bookings/new` or a booking-request form with `package`
    preselected (route not fixed by the assignment; keep one chosen path);
  - unauthenticated visitor → prompt to log in/register with a clear explanation (return to the
    package afterwards where possible);
  - manager/admin → button hidden or disabled with a tooltip/explanation, because only customers
    can book (`AGENTS.md` §6).
- Hidden/soft-deleted/unknown package → render the not-found experience (`404`) with a link back to
  `/packages`.
- A small trust note on pay-after-completion can accompany the CTA ("You'll submit a request; the
  manager accepts or rejects it. Payment is only after the service is completed.").

### 10.4 About Us and Contact Us

- **About:** platform story, how CaterPro works, the three roles, partner CTA — consistent
  typography and spacing with Home section patterns.
- **Contact:** contact details, a contact form (React Hook Form + Zod; exact fields and whether it
  posts to an endpoint are not specified by the assignment — **Pending U1**). If no backend exists
  for contact messages, implement only the supported behaviour and do not pretend it sent an email.
  Newsletter in the footer remains UI-only.

### 10.5 Login and Register — `/login`, `/register`

- Centred auth card on a calm branded surface; logo links home; role-appropriate welcome copy.
- Login: email + password, submit button with loading state, inline errors, Google sign-in button
  (`AUTHENTICATION` §5). Error message is non-specific ("Invalid email or password").
- Register: name, email, password, optional profile fields per the registration decisions
  (`AUTHENTICATION` §4, §14), Google sign-up button, link to Login.
- Sign-in and sign-up share one layout (`AuthPageShell`: poster panel plus the auth card with
  Programme Rule and wordmark, and an explicit "Back to home" link to `/` directly above the card)
  and one set of reusable form primitives (`AuthForm` shell with heading, optional notice slot and
  alert/Retry, `AuthTextField`, `PasswordField`, `AuthSubmitButton`, `GoogleAuthButton`,
  `AuthSkeleton` in `components/auth/`). Login uses email + password with a
  non-specific "Invalid email or password" error (`AUTHENTICATION` §5); no password-reset flow is
  built. Register adds name, password confirmation, optional profile fields and the Customer-role
  notice.
- Both scaffold routes (`/signin` and `/signup`; `/login` and `/register` in the route map) use the
  poster panel that translates the brand cover artwork into live UI (bold uppercase statement,
  cream pill call-to-action to the form, squiggle/sparkle marks, curved Deep Peacock field with
  line-art cloche and round seal) instead of embedding the cover bitmap. On mobile the poster
  condenses into a compact masthead above the card. The form exposes optional phone and address
  fields (`user.phone`, `user.address`) on sign-up. Email sign-up ends the auto-created session and
  redirects to `/signin?registered=1` with an "Account created" notice; sign-in then redirects to a
  safe `next` path or `/` (role dashboards not built yet). Google and email actions share the same
  feedback surfaces: inline alert + field messages + toast. When Google credentials are not
  configured, the Google action reports that Google sign-up/sign-in is unavailable and points to
  email/password; it never fakes a redirect or account creation.
- Both pages show loading during authentication (`NFR-029`); a signed-in visitor opening either auth
  page is redirected to the safe `next` path or `/` (interim default until role dashboards exist).
- Password visibility toggle (in the shared `PasswordField`) is keyboard accessible; caps-lock hint
  optional.

### 10.6 Other public pages

- **404 (`not-found.tsx`):** friendly message, illustration/visual, **Back to Home** button
  (`FR-043`, `FR-045`).
- **Unauthorized (`/unauthorized`):** meaningful "access denied" message explaining the account's
  role lacks access, actions to go to their own dashboard or Home (`FR-044`, `FR-045`).
- Optional pages/features not in the assignment (wishlist, event calendar, PDF quotation) are **not
  presented** in the UI (§20, `AGENTS.md` §14).

---

## 11. Role-Specific Dashboard Layouts

All dashboards share the shell (§4.3), the page-header pattern, stat-card style, table style and
status badges (`NFR-020`, `NFR-024`). Each is **full-width** (`NFR-021`) and includes charts where
analytics exist (`NFR-022`) and a profile section (`NFR-023`).

### 11.1 Customer — `/dashboard/customer`

| Page | Layout | Requirement |
|---|---|---|
| Overview | Five stat cards: Total Bookings, Pending Requests, Confirmed Bookings, Completed Events, Total Amount Paid; recent bookings list with package, event date, total, status badges and a link to details; quick link to browse packages; AI assistant entry if placed in dashboard | `FR-084`, `FR-085` |
| Packages (`/packages` inside dashboard) | Reuse the public catalogue grid and details; "Book" action leads to the booking request form | `FR-086`, `FR-087` |
| My Bookings | List/table of the customer's bookings: package, event date, guest count, total amount, payment status, booking status, link to details; filters by status; empty state with "Explore Packages" CTA | `FR-088`–`FR-090` |
| Booking Details (`/bookings/[id]`) | Package info, included menu items, event date/location, guest count, special instructions, price per person, total, booking status and payment information; **progress tracker** (Confirmed → Preparation → In Progress → Completed); actions: **Cancel request** only while `pending` (confirmation dialog), **Pay now** only when `completed` and not paid, payment result status, payment history for the booking; review action when completed and not yet reviewed; "Awaiting Payment" state shown explicitly | `FR-091`–`FR-098`, `FR-095`–`FR-098` |
| Profile | Personal info form (name, profile image URL, phone/address/contact info) + account details (email read-only), loading/success/error feedback | `FR-099`, `FR-100` |

Payment interactions: the Pay button shows a processing/loading state (`NFR-031`), redirects to the
gateway, and the return page reads the true status from the API — it never claims success from the
redirect alone (`PAYMENT_WORKFLOW` §8.3).

### 11.2 Catering Manager — `/dashboard/manager`

| Page | Layout | Requirement |
|---|---|---|
| Overview | Stat cards: Total Catering Packages, Total Booking Requests, Confirmed Bookings, Completed Events, Total Revenue, Completed Events Awaiting Payment; **Payment & Revenue overview** distinguishing Total Revenue Received from Successful Transactions; charts for monthly revenue, booking-status distribution and popular packages (data from `/analytics/manager`) | `FR-115`, `FR-116`, `FR-214`–`FR-220` |
| Packages | List of own packages with image, name, category, price, min guests, availability status, **View menu** (full embedded menu), Edit and Delete actions; create button → package form. Delete uses confirmation `AlertDialog` and explains historical bookings are preserved. Empty state with "Create your first package" | `FR-101`, `FR-110`–`FR-114` |
| Package Create / Edit form | Sections: Basic info (name, description, category, image URL, additional info) → Pricing (price per person, minimum guests) → **Menu items editor** (repeatable item rows/cards with name, optional image, description, food category; add/edit/remove items inline; no separate menu page or route). Price is fixed per package; no per-booking price editing UI | `FR-102`–`FR-109`, `FR-112` |
| Booking Requests | Table/cards of incoming requests: customer name, event type, event date, location, guest count, package, total amount, status; row opens full booking details with the package's fixed price and included menu items; actions **Accept** and **Reject** with confirmation; **no price field, no quotation/negotiation UI**; filter by status; empty state | `FR-117`–`FR-122` |
| Confirmed Events | Confirmed bookings grouped/filterable by upcoming, ongoing, completed; each shows customer info, location, date, guest count, package, total; **progress control** reflecting the exact workflow Confirmed → Preparation → In Progress → Completed with only the next valid step enabled; completing the event explains that it unlocks customer payment and does **not** mark it paid | `FR-123`–`FR-127` |
| Payments & Revenue | Summary cards (total received revenue, pending payments, completed bookings awaiting payment), transactions table (customer name, amount, payment method, status badge, date, view detail); no "mark as paid" control anywhere | `FR-128`–`FR-130` |
| Profile | Business profile form (business name, description, contact number, address, business image) + personal profile form (name, image, phone) | `FR-131`–`FR-133` |

### 11.3 Admin — `/dashboard/admin`

| Page | Layout | Requirement |
|---|---|---|
| Overview | Stat cards: Total Registered Customers, Total Catering Managers, Total Catering Packages, Total Bookings, Total Completed Events, Total Revenue Received; charts (monthly revenue, status distribution, popular packages, bookings per manager) from `/analytics/admin` | `FR-134`, `FR-214`–`FR-220` |
| Managers | Table (name, email, business, packages, bookings, active status badge) with search; row/detail view shows manager details, associated packages and bookings; actions: **Add/Authorise manager** (form depends on **Pending #5**), **Activate/Deactivate** with confirmation | `FR-135`–`FR-139` |
| Customers | Table (name, email, phone, role, joined) with search by name/email; detail view; **Change role** action to Manager or Admin with confirmation explaining the effect | `FR-140`–`FR-143` |
| Packages | Platform-wide table/cards with search and filters (category, manager, visibility); detail view with full menu; edit form (same fields as manager package form); **visibility toggle** (visible/hidden) with clear state; **Remove package** with confirmation | `FR-144`–`FR-149` |
| Categories | CRUD table/cards: name, description, image or icon; create/edit form; delete blocked with a clear message when packages use the category | `FR-150`–`FR-152` |
| All Bookings | Table across platform with search by customer name and filters by manager, event date range, payment status, booking status, plus an **Awaiting Payment** filter; detail view read-only (admin oversight — no price, status or payment editing) | `FR-153`–`FR-156`, `FR-163` |
| Transactions | Table of all transactions: customer, manager, amount, payment method, transaction ID, status (successful, pending, failed, refunded), date; filter by status; detail view; platform revenue summary | `FR-159`–`FR-162` |

**Not designed yet:** handling reported booking issues / fraudulent activities (`FR-157`,
`FR-158`) has no reporting model, status or workflow (**`AGENTS.md` Pending #9**); no UI beyond
what is eventually decided. Refund actions depend on **Pending #8** and are not shown.

---

## 12. Forms and Validation UX

Forms use **React Hook Form + Zod** on the client with server-side Zod mirroring the same rules
(`NFR-034`). No form invents a field the API does not accept.

### 12.1 Layout & structure

- Single-column forms on mobile; at most two columns on desktop for short paired fields (e.g.
  price / minimum guests), never splitting related fields.
- Labels above inputs, always visible; optional fields marked "(optional)"; required fields
  indicated consistently; do not use placeholder text as a label.
- Helper text explains non-obvious rules before the user errs: guest count must be at least the
  package's minimum; price per person is fixed; payment is only after completion; images are
  entered as URLs until storage is decided (**Pending #7**).
- Group long forms into labelled sections with clear headings (package form: Basic Information,
  Pricing, Menu Items, Additional Information).
- Primary submit button at the end of the form (or in a sticky footer on small screens), plus a
  Cancel/Back action. Disable duplicate submission while pending and show a spinner with the
  label preserved.

### 12.2 Validation behaviour

| Moment | Behaviour |
|---|---|
| While typing | No aggressive errors; clear a field's error as soon as it becomes valid (onChange revalidation after first submit) |
| On blur | Validate the touched field and show its message under the input |
| On submit | Validate everything; focus the first invalid field |
| Server `400` | Map `errors[].field` back to the matching form fields; show a summary toast/alert for unmatched errors |
| Server `401`/`403` | Standard session/access handling — not shown as field errors |
| Network/server failure | Form values preserved, inline error banner + toast, retry possible |

- Error messages are specific and actionable ("Guest count must be at least 100 for this package",
  not "Invalid input"). Use `aria-invalid` and `aria-describedby` linking input to message.
- **Never send server-derived values as editable form fields:** totals, `pricePerPerson` on a
  booking, statuses, role on self-service forms. Booking total is shown as a read-only
  **calculated price** result ("Estimated total: ৳ 85,000 for 100 guests") derived from the
  displayed package price × guest count, while the server's returned `totalAmount` is the source
  of truth after submission.

### 12.3 Key form patterns

| Form | Fields & UX notes |
|---|---|
| Register / Login | See §10.5; loading state on submit (`NFR-029`); errors from BetterAuth shown inline + toast |
| Booking request | Package summary card (fixed price, min guests), event type, event date (date picker disallowing past dates), location, guest count (min validator tied to package `minGuests`), optional special requirements, read-only calculated total; submit shows loading; success toast + redirect to booking details |
| Package create/edit | Basic info, category select from `/categories`, image URL, price per person, minimum guests, additional info; **menu item editor**: add item button, each item card with name, image URL (optional), description, food category select, remove item (confirmation/inline undo), validation for at least one item |
| Profile forms | Personal (name, image URL, phone/address) and manager business (business name, description, contact number, address, image URL); save button per form with loading/success feedback |
| Category form (admin) | Name, description, image URL or icon, at least one visual; duplicate-name `409` shown inline on the name field |
| Status/role actions | Confirmation `AlertDialog` summarising the consequence (accept request, reject request, advance event status, change role, activate/deactivate, toggle visibility) |
| AI chat input | Single-line/textarea with send button; disabled while awaiting reply; char limit friendly; errors inline (§14) |
| Filters/search | Instant/optimistic with debounce for text; apply button optional; "Clear filters" always visible when a filter is active |

---

## 13. Tables and Data Presentation

### 13.1 Shared table behaviour (`DataTable`)

- Consistent header styling, row density, hover state, border tokens and empty/loading/error
  treatments across all dashboards (`NFR-024`).
- **Loading:** skeleton rows matching the column layout (not a spinner over an empty box).
- **Empty:** `EmptyState` inside the table area with a contextual action (e.g. "No booking requests
  yet"). With filters active, say so and offer **Clear filters**.
- **Error:** `ErrorState` with retry inside the table area.
- **Sorting:** sortable column headers with direction indicator where the API supports sort.
- **Pagination:** server-driven (`page`, `limit`, `meta.total`, `meta.totalPages`); "Showing X–Y of
  Z"; page-size selector only if needed; disable prev/next at bounds.
- **Search & filter bar:** above the table (`NFR-025`); layout wraps on mobile; active filters
  visible as chips or in the controls; **Clear filters** action.
- **Row actions:** 1 primary inline action where frequent (e.g. View), overflow actions in a
  `DropdownMenu`; destructive actions in the menu styled with destructive text and followed by
  `AlertDialog` confirmation.
- **Data formatting:** prices/amounts right-aligned and `tabular-nums`; dates in one readable
  format (`18 Apr 2026`; with time `18 Apr 2026, 12:00 PM` — `docs/DESIGN.md` Formatting & Data
  Display); transaction IDs in Manrope with `tabular-nums` inside a Woven Sand chip (no
  third monospace family); long text truncated with tooltip or expandable detail.
- **Detail access:** clicking a row/its View action navigates to the detail page (customer and
  manager booking details, admin booking/transaction/manager/customer details) — admin oversight
  is read-only where required.

### 13.2 Responsive table strategy (`NFR-016`)

Tables must stay usable on small screens using one of:

1. horizontal scroll container with a sticky first column (default for dense admin tables), or
2. priority-column hiding with the key identifiers and status always visible plus a detail view,
3. stacked card list below a chosen breakpoint for booking lists (preferred for customer and
   manager booking lists, where each card shows package, date, guests, total and both status
   badges).

Choice is per table and documented in the component; the page must never cause whole-page
horizontal scrolling.

### 13.3 Cards and charts

- **Stat cards:** label, large value, optional icon/context; equal height in a row; skeleton
  loading variant; value formatting consistent with tables.
- **Package cards:** identical structure everywhere (Home featured, catalogue, customer packages);
  fixed image aspect ratio; equal height; line-clamped description; category badge; price per
  person with "/person" qualifier; minimum guest line; full-width or aligned **View Details**
  button at the bottom (`FR-066`).
- **Charts:** chart container card with title, optional description, loading skeleton and empty
  state ("No revenue data yet"); each chart follows the request's metrics — monthly revenue,
  booking-status distribution, most popular packages, total bookings per manager
  (`FR-214`–`FR-219`). Include accessible alternatives: legend, value labels/tooltips and a
  screen-reader summary or data table. Charting library is **Pending #12**; colours come from the
  chart tokens (§6).
- **Awaiting Payment presentation:** on manager payments/events and admin bookings/transactions,
  completed-but-unpaid bookings are clearly labelled **Awaiting Payment** — visually distinct from
  `failed` and `paid` (`FR-129`, `FR-163`, `FR-195`).

---

## 14. Loading, Empty, Success and Error States

Every data-bound section and every list/grid/table implements all applicable states.

| State | Standard treatment | Requirement |
|---|---|---|
| **Page/section loading** | Skeletons matching the final layout (cards, table rows, stat cards, charts); keep filter bars/headers stable; no layout shift; no blank page | `NFR-026`, `NFR-028`, `NFR-030`, `FR-053` |
| **Action loading** | Button spinner + disabled state + preserved label (form submit, accept/reject, progress step, pay, login/register) | `NFR-029`, `NFR-031` |
| **Auth/session loading** | Neutral placeholder in navbar/dashboard guard; never flashes Login/Register or redirects a signed-in user before session loads | `NFR-043`, `AUTHENTICATION` §10 |
| **Payment processing** | Explicit processing state on the pay button and a payment result page that shows the API-confirmed status with clear pending/success/failure wording | `NFR-031`, `FR-191` |
| **AI response loading** | Typing/loading indicator in the chat and disabled send | `FR-212` |
| **Empty state** | Icon/illustration, clear explanation, helpful next action (e.g. "Explore Packages", "Create your first package", "Clear filters"); no blank table body | `NFR-026`, `FR-054` |
| **Success** | Toast confirmation (`NFR-035`) + inline confirmation where durable (e.g. updated status badge, success panel after submission); optional redirect to the new resource | `NFR-035` |
| **Validation error** | Inline field messages + focus first invalid field; summary alert for general failures | `NFR-034` |
| **API error (fetch)** | Inline `ErrorState` with friendly message and Retry; never raw stack trace or code; keep page shell intact | `NFR-032`, `NFR-033` |
| **Mutation error** | Error toast + inline message; form values preserved | `NFR-032`, `NFR-035` |
| **Unauthorized / forbidden** | `/unauthorized` page or redirect per `AUTHENTICATION` §12; deactivated-account and wrong-role messages are plain language | `FR-044` |
| **404** | Custom page with Home button | `FR-043`, `FR-045` |
| **Offline/network** | Friendly message with retry; no crash | `NFR-032`, `NFR-033` |

States must be designed for every dashboard table, package grid, chart, AI chat and form. The
loading skeleton, empty state and error state are part of the definition of done for each view
(`AGENTS.md` §16).

---

## 15. Responsive Behaviour

Tailwind's default breakpoints are the responsive framework: `sm` 640 px, `md` 768 px, `lg`
1024 px, `xl` 1280 px, `2xl` 1536 px. Verify every page at mobile (~360–390 px), tablet (~768 px)
and desktop (≥1280 px) — `NFR-015`, `NFR-018`.

| Area | Mobile | Tablet | Desktop |
|---|---|---|---|
| Public navbar | Hamburger → `Sheet` menu | Same, or compact inline links | Full inline links + auth actions |
| Home hero | Stacked: 16:9 photo above programme panel, then H1/CTAs; display-mobile scale | Stacked: photo above panel; CTAs inline | Full split: 5/12 programme panel + 7/12 photo to the viewport edge |
| Package grid | 1 column | 2 columns | 3 columns |
| Filter bar | Stacked fields; collapsible "Filters" optional | 2-column wrap | Single row/wrap clearly grouped |
| Package details | Single column; menu items list; CTA in a bottom bar or visible section | 2-column start for meta/menu if useful | Two-column: content + sticky summary/CTA card |
| Dashboard shell | Sidebar off-canvas `Sheet`; header with menu trigger + avatar | Same or collapsed icon rail | Persistent sidebar + header |
| Stat cards | 1–2 per row | 2–3 per row | 3–5 per row as count fits |
| Tables | Scroll or stacked cards (§13.2) | Priority columns/scroll | Full table |
| Forms | Single column, full-width controls, sticky submit optional | Single column or limited 2-col pairs | 2-col pairs for short fields |
| Charts | Full-width, stacked, readable labels | 1–2 per row | 2 per row |
| Dialogs | Near full-width sheet/dialog with internal scroll | Centred dialog | Centred dialog |
| Auth pages | Full-width card with page padding | Centred narrow card | Centred narrow card on branded panel |
| AI chat | Full-screen sheet or docked panel | Docked panel | Floating panel/drawer (placement — Pending AI-5) |

Responsive rules:

- Use mobile-first Tailwind classes (`base` then `sm:`, `md:`, `lg:` overrides); no fixed pixel
  widths for containers/cards.
- Touch targets ≥ 44×44 px for primary touch controls; adequate spacing between adjacent actions.
- No horizontal page scrolling at any supported width; tables manage their own overflow.
- Images use `sizes`/responsive sizing; text never clips or overlaps at narrow widths.
- Hover-only affordances need a touch equivalent (visible actions on touch layouts).

---

## 16. Accessibility

Target: **WCAG 2.1 AA** practices across the app (not a formal audit requirement in the
assignment, but implied by "professional", keyboard/focus and contrast expectations in `NFR-001`
and `AGENTS.md` §10).

| Area | Requirement |
|---|---|
| Semantics | Correct landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page, ordered headings, lists/tables used for structured content, buttons vs links used for their real purpose |
| Keyboard | Every interactive element reachable and operable by keyboard; logical tab order; no keyboard traps; `Sheet`/`Dialog`/`DropdownMenu` handle focus via Radix; focus returns to trigger on close |
| Focus | Visible focus ring using the `--ring` token on all interactive elements; never `outline: none` without a replacement |
| Forms | Programmatic labels for every field; required state conveyed in text/attributes; errors linked with `aria-describedby` and `aria-invalid`; error summary alerts announced |
| Contrast | Body text ≥ 4.5:1, large text ≥ 3:1, UI control boundaries and focus indicators ≥ 3:1 against adjacent colours; check both normal and hover/disabled states |
| Images | Meaningful alt text for food/package/event images; decorative images `alt=""`; icon-only buttons carry `aria-label`; avatars have accessible names |
| Status & errors | Status badges convey meaning via text; toasts/status regions announced with `aria-live` without stealing focus; loading indicators exposed (`role="status"`/`aria-busy`) |
| Motion | Respect `prefers-reduced-motion`: disable non-essential transforms/parallax/scroll animations and reveal content without movement |
| Charts | Provide legends, labels and an accessible summary/table alternative for the data |
| Tables | Proper `th` scopes, captions or headings, sortable headers announce sort state |
| Zoom/reflow | Layout remains usable at 200% zoom and 320 px width without loss of content or function |
| Language & copy | Plain language; consistent labels for the same action across screens (e.g. "Cancel request" for pending booking cancellation) |

---

## 17. Interaction and Animation Guidelines

Motion is provided by **Motion (Framer Motion)** and used only where it clarifies hierarchy,
feedback or state (`FR-062`, `NFR-011`, `NFR-013`).

### 17.1 Allowed and encouraged

| Use | Example |
|---|---|
| Home page entrance choreography | Subtle fade/rise of hero content and staggering of package/feature cards once on load (`FR-062`) |
| How-it-works emphasis | Simple step reveal/slide as the section enters view (`FR-057`) |
| Section reveals on scroll | One shared `whileInView` fade/slide utility with consistent timing; never repeated on every element at once |
| Hover/press feedback | Buttons (slight elevation/opacity), package cards (subtle image zoom or border/shadow change), links (underline/colour) — `NFR-013` |
| Status change feedback | Progress step advancing with a short transition or checkmark; badge updates |
| Loading indicators | Typing dots/skeleton shimmer (subtle), spinner on buttons; AI loading indicator (`FR-212`) |
| Dialog/sheet transitions | Built-in Radix/shadcn transitions, quick and unobtrusive |
| Smooth scrolling | Anchor links/back-to-top on Home (`FR-063`) |

### 17.2 Rules

- **Motion tokens** are defined in `docs/DESIGN.md` Overview (Motion grammar): `150ms` hover/press,
  `220ms` dropdowns/badges/small state changes, `280ms` section/card entrances and media hover zoom,
  `240ms` overlay enter / `160ms` overlay exit, `cubic-bezier(0.2, 0, 0, 1)` for entrances and state
  changes, `cubic-bezier(0.4, 0, 1, 1)` for exits, `60ms` stagger step for at most four items. Keep
  them in one shared `lib/motion.ts` config (single source of truth for variants/transitions) and
  matching CSS custom properties instead of scattering inline values.
- Respect `prefers-reduced-motion` globally (`useReducedMotion` / `MotionConfig reducedMotion="user"`):
  content must appear in its final state with no transform-based movement.
- No animation may block input, delay content longer than a brief entrance, loop indefinitely behind
  content, or animate layout properties that cause jank (prefer `transform`/`opacity`).
- No gratuitous gradients, parallax excesses, bouncing buttons or decorative particles
  (`NFR-011`).
- Avoid animating on every dashboard interaction; dashboards prioritise speed and clarity.
- Every hover interaction has a focus-visible equivalent of equal quality.

---

## 18. Mobile-First Design Principles

1. **Start at 360 px.** Design the single-column layout, priority content and primary action first,
   then progressively enhance with breakpoints (§15).
2. **Content priority:** on small screens show the essential facts first (package name, price per
   person, minimum guests, status); move secondary detail into expandable sections or the detail
   page.
3. **Thumb-friendly actions:** full-width primary buttons on mobile forms; bottom/sticky action bars
   only if they never cover inputs or content; one primary action per screen.
4. **Mobile navigation:** `Sheet`-based navbar menu and dashboard sidebar; close on selection; focus
   management handled by the primitive.
5. **Tables become cards or scroll:** never squeeze a desktop table into unreadable columns
   (`NFR-016`).
6. **Images are responsive and lightweight:** `next/image` with appropriate `sizes`, fixed aspect
   ratios for cards, optimised formats; no layout shift while loading.
7. **Tap, not hover:** all important actions are visible buttons on touch; hover effects are
   enhancement only.
8. **Mobile chat:** the AI assistant opens as a full-height sheet or docked panel, with the input
   anchored above the on-screen keyboard and the message list scrollable.
9. **Performance:** avoid heavy animation and large JS on mobile; lazy-load below-the-fold
   sections where practical; skeletons instead of full-page spinners.

---

## 19. Mandatory UI Requirement Coverage

| Requirement group | Where addressed in this document |
|---|---|
| Navbar & footer (`FR-030`–`FR-041`) | §9.1, §9.2 |
| Required pages, 404, unauthorized (`FR-042`–`FR-045`) | §10, §9.3, §14 |
| Home sections (`FR-046`–`FR-064`) | §10.1, §17 |
| Packages catalogue + search/filter/sort/pagination (`FR-065`–`FR-083`) | §10.2, §12.3, §13 |
| Customer dashboard (`FR-084`–`FR-100`) | §11.1, §13 |
| Manager dashboard & package CRUD (`FR-101`–`FR-133`) | §11.2, §12.3 |
| Admin dashboard (`FR-134`–`FR-163`) | §11.3, §13 |
| Booking/payment UX rules (`FR-164`–`FR-199`) | §10.3, §11.1, §11.2, §14 |
| AI chat UI (`FR-200`–`FR-213`) | §12.3, §14, §15, §18 |
| Visual design quality (`NFR-001`–`NFR-014`) | §2, §3, §5, §6, §7, §8, §17 |
| Responsive (`NFR-015`–`NFR-018`) | §15, §18 |
| Dashboard UI (`NFR-019`–`NFR-027`) | §4.3, §11, §13, §14 |
| Loading/error/validation/notifications (`NFR-028`–`NFR-035`) | §12, §14, §17 |
| Security-relevant UX (`NFR-036`–`NFR-039`) | §8.3 (no secrets in UI), §11.2/§11.3 (no paid/price editing), §12.2 (no server-derived fields editable) |

---

## 20. Design Decisions

**D1 is resolved.** The visual direction **"The Service Programme"** and the final design tokens
(colour palette, typography families/scale, spacing, radius, shadows, motion durations/easing,
container widths, currency/date format) are recorded in [`docs/DESIGN.md`](DESIGN.md). Resolution
recorded 2026-12-17; owning document: `docs/DESIGN.md`. Typography families were revised
2026-12-31 to **Fraunces** + **Manrope** (see `docs/DESIGN.md`); all other tokens are unchanged.
Implementation follows those tokens through the single shared token layer. The remaining rows below
are unresolved; implementation must not silently fill the gap.

| Ref | Decision | Current handling | Source |
|---|---|---|---|
| **D1** *(resolved 2026-12-17)* | **Final design tokens** — colour palette, typography families/scale, spacing/radius/shadow values, motion durations/easing, container widths, currency/date format. | **Resolved** — "The Service Programme" direction and tokens defined in [`docs/DESIGN.md`](DESIGN.md). No UI code implemented yet; criteria remain Not verified. | `docs/DESIGN.md`; `AGENTS.md` §10 |
| **D2** *(new)* | Dark mode support | Not required; not built. Light theme only. | Assignment silence |
| **D3** *(new)* | Where the "Booking/Quotation Details Page" sits in the route map | Treated as booking details (`/dashboard/customer/bookings/[id]`, manager/admin booking detail views) with the amount shown as the system-calculated summary — no quotation/negotiation wording. | `AGENTS.md` Pending #3 |
| **#12** | Charting library (e.g. Recharts) | Chart container built library-agnostically; library chosen before charts are implemented. | `AGENTS.md` §13 #12 |
| **#7** | Image storage | Image URL fields with preview and fallback until decided; no upload widget pretending to work. | `AGENTS.md` §13 #7 |
| **#11** | Featured package rule | Home featured section renders whatever backend returns; no client-side selection logic. | `AGENTS.md` §13 #11 |
| **#10** | Allowed event types | Event type field is free text/select as decided; currently 1–50 chars input. | `AGENTS.md` §13 #10 |
| **#5** | Manager onboarding mechanism | Admin "Add manager" action designed to host whichever form (promote vs create account) is decided. | `AGENTS.md` §13 #5 |
| **#6** | Admin profile page | No admin profile page; admin avatar menu shows account info and logout. | `AGENTS.md` §13 #6 |
| **#8** | Refunds | No refund UI or buttons; `refunded` appears only as a status badge/filter in admin transactions. | `AGENTS.md` §13 #8 |
| **#9** | Reported booking issues | No UI; admin booking views are read-only oversight. | `AGENTS.md` §13 #9 |
| **#13** | Package deletion strategy | UI labels deletion as removing from the catalogue while preserving booking history (soft delete assumed). | `AGENTS.md` §13 #13 |
| **#14** | Guest-count / date validation boundaries | Form shows the minimum-guest hint and disallows past dates; exact day boundary still pending. | `AGENTS.md` §13 #14 |
| **Q1 / A6** | `isAvailable` meaning and manager toggle | Availability shown as a status where returned; no toggle UI or catalogue effect assumed. | `BUSINESS_LOGIC` Q1; `API_DOCUMENTATION` A6 |
| **A7** | Total Revenue vs Total Revenue Received, pending payments count vs amount | Labels mirror API keys; presentation confirmed when clarified. | `API_DOCUMENTATION` A7 |
| **AI-5** | Chat interface placement | Reusable chat component; floating launcher vs dashboard panel decided separately. | `AI_INTEGRATION` §16 |
| **AI-6** | Language support | English UI copy assumed. | `AI_INTEGRATION` §16 |
| **U1** *(new)* | Contact form fields and whether a backend endpoint exists | Assignment lists Contact Us but specifies no message endpoint; build contact info and a form only if supported; do not fake delivery. | Assignment silence |
| **U2** *(new)* | Whether manager can toggle package availability (`isAvailable`) and where | Tied to Q1/A6; no UI until decided. | `BUSINESS_LOGIC` Q1 |
| **#15** | Optional features (PDF quotation, email notifications, wishlist, event calendar) | Not shown anywhere in the UI. | `AGENTS.md` §13 #15 |

Any later visual change to the approved tokens must be recorded in `docs/DESIGN.md` and reflected in
this document and every token-dependent section in the same change set (`AGENTS.md` §12). Resolving
a remaining pending decision follows the same change-set rule and records the answer, date, owner
and every document updated.

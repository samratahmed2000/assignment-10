---
name: CaterPro
description: Premium catering service management — the banquet warmth of a shared table with the precision of a service run sheet.
colors:
  programme-paper: "#F5F0E6"
  service-white: "#FFFDF7"
  ink: "#172522"
  deep-peacock: "#123F3D"
  deep-peacock-hover: "#0C3130"
  marigold: "#E6A21E"
  marigold-soft: "#FBEBC7"
  marigold-ink: "#6F4A00"
  woven-sand: "#ECE4D5"
  muted-foreground: "#58665F"
  border-sand: "#DCD2C0"
  input-line: "#878A7C"
  focus-ring: "#8C5A12"
  focus-ring-on-dark: "#F5C15A"
  chili: "#B03327"
  chili-hover: "#92281F"
  chili-soft: "#F9E2DD"
  chili-ink: "#8A251B"
  curry-leaf: "#1E6247"
  curry-soft: "#DDEEE4"
  curry-ink: "#14503A"
  info-soft: "#E1ECF5"
  info-ink: "#1D445C"
  prep-soft: "#E2ECEF"
  prep-ink: "#164E5A"
  neutral-soft: "#ECE9E1"
  neutral-ink: "#4F5A55"
  plum-soft: "#EEE3EC"
  plum-ink: "#593654"
  awaiting-payment: "#F6C453"
  awaiting-payment-ink: "#3D2A00"
  chart-1: "#1B5E4A"
  chart-2: "#A65C09"
  chart-3: "#1E6B75"
  chart-4: "#B34234"
  chart-5: "#6D4C7D"
typography:
  display:
    fontFamily: "Fraunces, Georgia, 'Times New Roman', serif"
    fontSize: "3.5rem"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-0.03em"
  display-mobile:
    fontFamily: "Fraunces, Georgia, 'Times New Roman', serif"
    fontSize: "2.5rem"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Fraunces, Georgia, 'Times New Roman', serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.14
    letterSpacing: "-0.025em"
  headline-mobile:
    fontFamily: "Fraunces, Georgia, 'Times New Roman', serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  section:
    fontFamily: "Fraunces, Georgia, 'Times New Roman', serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  section-mobile:
    fontFamily: "Fraunces, Georgia, 'Times New Roman', serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Fraunces, Georgia, 'Times New Roman', serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.012em"
  price:
    fontFamily: "Fraunces, Georgia, 'Times New Roman', serif"
    fontSize: "1.375rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
    fontFeature: "tnum"
  stat:
    fontFamily: "Fraunces, Georgia, 'Times New Roman', serif"
    fontSize: "2rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  body:
    fontFamily: "Manrope, Segoe UI, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  body-sm:
    fontFamily: "Manrope, Segoe UI, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "Manrope, Segoe UI, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0em"
  overline:
    fontFamily: "Manrope, Segoe UI, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "0.08em"
  caption:
    fontFamily: "Manrope, Segoe UI, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0em"
  table:
    fontFamily: "Manrope, Segoe UI, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0em"
  button:
    fontFamily: "Manrope, Segoe UI, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.01em"
rounded:
  sm: "8px"
  md: "10px"
  lg: "12px"
  xl: "16px"
  2xl: "20px"
  full: "9999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "6": "24px"
  "8": "32px"
  "12": "48px"
  "16": "64px"
  "20": "80px"
  "28": "112px"
components:
  button-primary:
    backgroundColor: "{colors.deep-peacock}"
    textColor: "{colors.service-white}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.deep-peacock-hover}"
    textColor: "{colors.service-white}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "0 20px"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.service-white}"
    textColor: "{colors.deep-peacock}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "0 20px"
    height: "44px"
  button-destructive:
    backgroundColor: "{colors.chili}"
    textColor: "{colors.service-white}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "0 20px"
    height: "44px"
  input:
    backgroundColor: "{colors.service-white}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "44px"
  card:
    backgroundColor: "{colors.service-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "24px"
  badge-awaiting-payment:
    backgroundColor: "{colors.awaiting-payment}"
    textColor: "{colors.awaiting-payment-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  sidebar-active-item:
    backgroundColor: "{colors.deep-peacock}"
    textColor: "{colors.service-white}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "44px"
---

# Design System: CaterPro

> **Status:** approved design direction and token system — resolves `UI_UX_GUIDELINES.md` **D1** on
> 2026-12-17. Planning only: no `client/`, Tailwind theme, shadcn configuration or UI component is
> implemented yet. Implementation must consume these tokens through the single shared token layer and
> must not invent local one-off values. Light theme only; dark mode is not built (**D2**).

## Overview

**Creative North Star: "The Service Programme"**

Picture an event morning in Dhaka: a printed programme card rests on warm linen beside a marigold
garland, while behind the scenes a crisp front-of-house run sheet sits clipped to the service pass.
The first object welcomes guests and sets the order of the day; the second keeps every course, table
and status moving on time. CaterPro lives where those two objects meet — generous hospitality in
front, quiet operational precision underneath.

The world is built from the printed **order of ceremonies** and the **service run sheet**: numbered
programme entries, double rules, clear state labels, a timeline that advances only when the work
advances. On public pages this becomes an editorial, photography-led invitation — deep peacock brand
fields, marigold signals, confident editorial display type and real food/event imagery. Inside the
dashboards the same system settles into a calm light workspace: programme paper, service-white cards,
woven-sand chrome, tabular numbers and consistent status badges. Pay-after-completion is not a
marketing badge bolted on at the end; it is the programme's final movement, visible in the booking
timeline.

This is deliberately **not** the category default: no generic warm-beige-and-terracotta restaurant
template, no dark neon SaaS dashboard, no glassmorphism, no grid of identical floating cards, no
stock handshake photography. Warmth comes from real imagery, paper tone, marigold signal, the warm
serif display voice and expressive headings; trust comes from strong contrast, crisp rules, plain
labels and data surfaces that behave like a well-run service.

**Key Characteristics:**

- Photography-led public surfaces with deep peacock fields, programme paper and a marigold signal.
- Two type voices: **Fraunces** for display, headings, prices and stats; **Manrope** for body, UI,
  labels, tables and controls.
- Restrained, light dashboards: tonal layering, 1px sand borders, low soft shadows, no decoration that
  competes with numbers or status.
- The **Programme Rule**, the marigold wordmark dot and the booking **Programme Timeline** are the
  recurring signatures; they appear sparingly, never on every element.
- One shared token set, one button style, one badge vocabulary, one card and table language across the
  public site and all three dashboards.
- Light theme only; BDT currency and the date patterns below; WCAG 2.1 AA contrast and keyboard focus
  built into the palette.

**Motion grammar.** Motion is brief, directional and functional — it confirms a change of state or
reveals hierarchy, never decorates idle time. Shared tokens: `duration-fast` `150ms` for hover,
press and colour feedback; `duration-standard` `220ms` for dropdowns, badges and small state
changes; `duration-entrance` `280ms` for section/card entrances and media hover zoom; `duration-overlay`
`240ms` enter and `160ms` exit for dialogs and sheets; `ease-standard` `cubic-bezier(0.2, 0, 0, 1)`
for all entrances and state changes; `ease-exit` `cubic-bezier(0.4, 0, 1, 1)` for exits; stagger
step `60ms` for at most four items. Animate only `transform` and `opacity` (plus colour/border
transitions); never animate layout properties or loop decorative motion. Under
`prefers-reduced-motion: reduce`, Motion's `MotionConfig reducedMotion="user"` plus CSS media queries
collapse durations to `0.01ms` and remove transforms, parallax and shimmer; content appears in its
final state. All values live in one shared `lib/motion.ts` config and CSS custom properties.

## Colors

A warm paper-and-ink palette anchored by deep peacock green, with marigold used as a signal rather
than a surface wash. All usage goes through the semantic tokens defined here (mapped to shadcn/ui CSS
variables in implementation); no raw hex values or off-system Tailwind palette classes in components.

### Primary

- **Deep Peacock** (`#123F3D`): primary actions, active sidebar items, the wordmark's brand fields,
  the public footer and partner CTA, completed-status solid fill and large editorial panels. Hover /
  active deepening: **Peacock Hover** (`#0C3130`). On-colour text is Service White (`#FFFDF7`) —
  11.44:1 contrast.
- **Ink** (`#172522`): default body and heading text on light surfaces — 15.59:1 on Service White and
  13.96:1 on Programme Paper.

### Secondary

- **Marigold** (`#E6A21E`): the signal accent — wordmark dot, active-nav rule, numbered step markers,
  the cap of the Programme Rule, featured tags, focus ring on dark surfaces and one chart series. On
  light surfaces it is never body text (2.16:1 on Service White); when used as a button fill its text
  is Ink (7.21:1) or a dark brown, never white. **Marigold Soft** (`#FBEBC7`) carries **Marigold Ink**
  (`#6F4A00`, 6.71:1) for soft pending/awaiting surfaces.
- **Chili** (`#B03327`, hover `#92281F`): destructive actions, validation errors, rejected/failed
  semantics. On Service White it reads at 6.16:1; white text on Chili is 6.16:1.

### Neutral

- **Programme Paper** (`#F5F0E6`): default page ground for public and dashboard content. A warm paper
  tone, not a saturated cream field.
- **Service White** (`#FFFDF7`): cards, inputs, popovers, dialogs and the public navbar. This is the
  quietest elevated surface.
- **Woven Sand** (`#ECE4D5`): muted sections, dashboard sidebar, table header row, secondary panels,
  skeleton bases and soft chips.
- **Muted Foreground** (`#58665F`): secondary text, captions, helper copy and placeholders — 5.31:1
  on Programme Paper and 5.93:1 on Service White.
- **Border Sand** (`#DCD2C0`): 1px dividers and decorative card borders only (never the only input
  boundary).
- **Input Line** (`#878A7C`): 1px boundary for form controls and checkboxes — 3.47:1 against Service
  White and 3.10:1 against Programme Paper, meeting the 3:1 UI-boundary minimum on both grounds.

### Focus

- **Focus Ring** (`#8C5A12`): default 2px focus ring with a 2px Service White / Programme Paper offset
  on light surfaces (5.76:1 on Service White).
- **Focus Ring on Dark** (`#F5C15A`): 2px ring with a 2px Deep Peacock offset on dark brand fields
  (7.02:1 on Deep Peacock).

### Status & Feedback

Status is always a labelled **StatusBadge** (text + optional icon, never colour alone). Soft
background + dark ink pairs meet or exceed 4.5:1; solid fills use white text. Display labels are
Title Case; API payload values remain the lowercase strings in `API_DOCUMENTATION.md`.

| State / token | Display label | Background | Text | Notes |
|---|---|---|---|---|
| `pending` | Pending | Marigold Soft `#FBEBC7` | Marigold Ink `#6F4A00` | Booking pending requests and payment pending attempts; 6.71:1 |
| `confirmed` | Confirmed | Curry Soft `#DDEEE4` | Curry Ink `#14503A` | Manager accepted; no payment implied; 7.78:1 |
| `rejected` | Rejected | Chili Soft `#F9E2DD` | Chili Ink `#8A251B` | Terminal manager rejection; 7.18:1 |
| `cancelled` | Cancelled | Neutral Soft `#ECE9E1` | Neutral Ink `#4F5A55` | Terminal customer cancellation; 5.92:1 |
| `preparation` | Preparation | Prep Soft `#E2ECEF` | Prep Ink `#164E5A` | Manager preparing the event; 7.69:1 |
| `in_progress` | In Progress | Info Soft `#E1ECF5` | Info Ink `#1D445C` | Service being delivered; 8.61:1 |
| `completed` | Completed | Deep Peacock `#123F3D` | Service White `#FFFDF7` | Terminal event status; unlocks payment; 11.44:1 |
| `paid` | Paid | Curry Leaf `#1E6247` | Service White `#FFFDF7` | Verified payment only; never a manual action; 7.14:1 |
| `failed` | Failed | Chili Soft `#F9E2DD` | Chili Ink `#8A251B` | Failed attempt; 7.18:1 |
| `refunded` | Refunded | Plum Soft `#EEE3EC` | Plum Ink `#593654` | Display/filter only until **Pending #8** defines a refund workflow; 8.09:1 |
| `awaiting_payment` (derived) | **Awaiting Payment** | Awaiting Payment `#F6C453` | Awaiting Ink `#3D2A00` | Completed booking with no `paid` transaction; must stay clearly distinct from `paid` and `failed`; pair with `AlertTriangle` icon; 8.46:1 |

**The State Ladder Rule.** Never collapse booking status and payment status into one badge. Render
them side by side (or one per labelled field) so a completed event can truthfully read "Completed" and
"Awaiting Payment" at the same time. `completed` never means `paid`; `paid` never changes
`bookingStatus`.

### Chart Tokens

Chart series use these five categorical tokens in order, each at least 4:1 against Service White:
`chart-1` `#1B5E4A` (deep green, 7.52:1), `chart-2` `#A65C09` (amber, 4.97:1), `chart-3` `#1E6B75`
(peacock teal, 6.05:1), `chart-4` `#B34234` (chili, 5.51:1), `chart-5` `#6D4C7D` (plum, 6.93:1).
Use flat fills, optional patterns/markers,
direct labels or a legend, and an accessible summary/table alternative; status-distribution charts use
the status tokens above in the fixed booking-lifecycle order. Charting library remains **Pending #12**
— the palette and container are library-agnostic.

### Named Rules

**The Peacock Field Rule.** Deep Peacock owns large public brand fields (partner CTA, footer) and
primary actions. The Home hero programme panel sits on **Programme Paper** (`bg-background`, the same
surface as the auth pages) beside the photograph, per project-owner direction recorded 31 December
2026, so the hero no longer carries a Deep Peacock field. Long body copy never sits directly on
Peacock; it always sits on Programme Paper or Service White with Ink or Muted Foreground text.

**The Marigold Signal Rule.** Marigold marks the thing to notice — the wordmark dot, the active
underline, one step marker, the Programme Rule cap, a focus ring on dark, or a highlighted metric.
It is rationed, never body text on a light surface, and never the only indicator of status.

**The Paper Contrast Rule.** Dashboards and all body copy live on Programme Paper or Service White.
Saturated fields are for brand moments, buttons and badges — not dashboard backgrounds.

## Typography

> **Typography revision (2026-12-31):** Per project-owner direction to use a more
> customer-attracting pairing for the event-management platform, the approved families are now
> **Fraunces** (display/headings) and **Manrope** (body/UI), replacing Bricolage Grotesque and
> Schibsted Grotesk. Colour, spacing, radius, shadow, motion and component tokens are unchanged.
> Updated in this change set: `docs/DESIGN.md`, `docs/UI_UX_GUIDELINES.md`, `.impeccable/design.json`,
> `cater-pro-client/src/app/layout.tsx`, `cater-pro-client/src/app/globals.css`.

**Display / Headings — Fraunces.** A warm, expressive soft serif with enough editorial character to
make a menu heading feel like an invitation, yet with optical-size control that keeps prices and
dashboard numbers clear. Used for display, H1–H3, package prices and stat values only. Fallback:
`Georgia, "Times New Roman", serif`.

**Body / UI — Manrope.** A clean, modern, highly legible sans-serif workhorse for paragraphs, forms,
tables, navigation, badges and buttons. Used for everything that is read at length or operated.
Fallback: `Segoe UI, system-ui, sans-serif`.

Load both through `next/font/google` with `display: "swap"` and CSS variables (no render-blocking
external stylesheets). Load Fraunces as a variable font with its optical-size (`opsz`) axis; do not
add a third family for IDs or code: use Manrope with `font-variant-numeric: tabular-nums` and a
restrained tracking value.

### Hierarchy

| Token | Family | Weight | Size / line-height | Tracking | Use |
|---|---|---|---|---|---|
| `display` | Fraunces | 600 | 3.5rem / 1.04 | -0.03em | Home hero H1 at `lg` and above |
| `display-mobile` | Fraunces | 600 | 2.5rem / 1.08 | -0.025em | Home hero H1 below `lg` (at 360 px, step to 2.25rem if the line exceeds 3 lines) |
| `headline` | Fraunces | 600 | 2.25rem / 1.14 | -0.025em | Page H1 on public inner pages and dashboard pages at `md`+ |
| `headline-mobile` | Fraunces | 600 | 1.875rem / 1.2 | -0.02em | Page H1 below `md` |
| `section` | Fraunces | 600 | 1.75rem / 1.2 | -0.02em | Section H2 at `md`+ |
| `section-mobile` | Fraunces | 600 | 1.5rem / 1.25 | -0.015em | Section H2 below `md` |
| `title` | Fraunces | 600 | 1.25rem / 1.3 | -0.012em | Card titles, dialog titles, H3 |
| `price` | Fraunces | 600 | 1.375rem / 1.2 | -0.01em | Package price per person, booking amount summary; `tnum` |
| `stat` | Fraunces | 600 | 2rem / 1.1 | -0.02em | Dashboard stat values; `tnum` |
| `body` | Manrope | 400 | 1rem / 1.6 | 0 | Paragraphs, descriptions, long-form content |
| `body-sm` | Manrope | 400 | 0.875rem / 1.5 | 0 | Table cells, form inputs, secondary descriptions |
| `label` | Manrope | 600 | 0.875rem / 1.4 | 0 | Form labels, badge text, compact control labels |
| `overline` | Manrope | 700 | 0.75rem / 1.3 | 0.08em | Short section kickers, programme step numbers, category labels (uppercase; max 3–4 words) |
| `caption` | Manrope | 400 | 0.8125rem / 1.45 | 0 | Helper text, metadata, timestamps, "/person" qualifiers |
| `table` | Manrope | 400 | 0.875rem / 1.45 | 0 | Table body; numeric cells add `tnum` |
| `button` | Manrope | 600 | 0.9375rem / 1.2 | 0.01em | All button labels, nav auth buttons, CTA labels |

**Rules:** one H1 per page using the semantic heading elements in order; Fraunces never sets body
copy, form labels or table cells; Manrope never sets hero display; line length for prose is
65–72 characters; long names clamp or wrap rather than overflow; all-caps is limited to short
`overline` labels, never paragraphs or long headings.

### Formatting & Data Display

- **Currency:** `BDT 1,250` and `BDT 85,000` — uppercase `BDT`, a non-breaking space, thousands
  separators, no decimals for whole taka; suffix `/person` only as a `caption` qualifier ("BDT 1,250
  /person"). Use `BDT` rather than the `৳` glyph so the two approved families render every amount
  consistently. Money is stored as a number in BDT; if **Pending Q10** changes the currency, update
  this rule and the single shared formatter together.
- **Booking amounts:** label as the system-calculated total or "Calculated total" — never "quote",
  "bid" or "negotiable" (**Pending #3**). Show `totalAmount` from the server as the source of truth;
  any pre-submit preview is labelled as an estimate and never written as authoritative state.
- **Dates:** `18 Apr 2026` for date-only; `18 Apr 2026, 12:00 PM` for date-time; `12:00 PM` for time.
  Day-month-year, English month abbreviations, 12-hour clock. Date-only inputs and API values remain
  ISO-8601; display uses the application time zone once **Pending T3** is decided.
- **Counts and percentages:** thousands separators; `100 guests`; `64%`; no trailing `.0` on integer
  guest counts.
- **Identifiers:** transaction and booking IDs use `table` type with `tnum` and `letter-spacing:
  0.01em`, visually distinct through a Woven Sand inline code chip (radius `sm`, padding 2px 6px) —
  not a third monospace family.

### Named Rules

**The Two Voices Rule.** Fraunces is for display, headings, prices and stat values;
Manrope is for every paragraph, control, label, table cell and badge. No exceptions and no
third family.

**The Tabular Numbers Rule.** Every price, total, guest count, percentage, stat value, date-time and
identifier uses `font-variant-numeric: tabular-nums`, right-aligned in tables and aligned in stat rows.

**The Programme Overline Rule.** Uppercase `overline` text is a short marker — `01 · Explore`,
`Wedding`, `Booking status` — never a sentence, never a substitute for a heading.

## Layout

**Breakpoints:** Tailwind defaults — `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px, `2xl` 1536px.
Design mobile-first at 360px; verify at 360, 390, 768, 1024, 1280 and 1440px (final browser/device
matrix remains **Pending T4**). Responsive behaviour is structural (stacking, collapsing navigation,
table strategy), not fluid clamp typography.

- **Public container:** max width `1200px`, centred, with `16px` horizontal padding below `sm`,
  `24px` at `sm`, `32px` at `lg`. Full-bleed photography and deep-peacock fields may span the
  viewport, but their content aligns to the same container.
- **Auth container:** centred card max width `440px` on Programme Paper, 16px page padding.
- **Prose measure:** 65–72 characters for descriptions and long copy.
- **Dashboard shell:** full-width content area (**NFR-021**) with a persistent `264px` sidebar on
  `lg`+, a `72px` icon rail option at `md`, and an off-canvas `Sheet` below `md`; header height
  `64px`; content padding `16px` base, `24px` `md`, `32px` `lg`. Dashboards do not use the public
  `1200px` marketing cap.
- **Public grid:** 12 columns at `lg`+, `24px` gutter. Package grid: 1 column mobile, 2 at `md`, 3 at
  `lg`, `16px` gap mobile / `24px` from `md`. Categories: 2 columns mobile, 3–5 from `lg`. Charts
  stack on mobile and 2-up at `lg`. Forms are single column; short paired fields may sit 2-up at
  `md`+.
- **Dashboard grids:** stat cards 1 per row mobile, 2 at `sm`, 3–5 at `xl` as the count fits; cards
  and panels share the same `16px`/`24px` gap rhythm.
- **Vertical rhythm:** spacing base 4px (`spacing.1`); section padding `64px` mobile / `80px` tablet
  / `112px` desktop; space above a heading exceeds space below it; card padding `20px` mobile /
  `24px` desktop; form field gap `16px` within groups and `24px` between groups.
- **Media sizes:** package card and package-detail hero media `4:3`; menu item thumbnail `1:1`;
  category card media `3:2`; avatars `1:1` circular. Equal image dimensions and equal card heights
  are mandatory in every grid (`NFR-008`, `NFR-009`).
- **Touch targets:** interactive controls at least `44px` high on touch; table row action targets
  `44px`; icon-only buttons `44×44px` hit area.
- **Home first viewport:** an asymmetric editorial cover — on desktop a `5`-column Programme Paper
  programme panel (leading `overline` step, display H1, short description, primary "Explore Catering
  Services" CTA and secondary "Become a Catering Partner" action, plus a marigold "Pay after
  completion" seal) beside a `7`-column full-height real catering/event photograph; on mobile the
  photograph sits above the programme panel so the H1 and primary CTA are visible within the first
  scroll. The composition is a programme cover with working navigation and actions, not a static
  poster. The panel surface is Programme Paper (`bg-background`), matching the auth pages, rather
  than Deep Peacock (project-owner direction, 31 December 2026).
- **No page-level horizontal scroll** at any width; dense admin tables manage overflow inside their
  own container.

### Named Rules

**The 1200 Container Rule.** Public editorial content aligns to the `1200px` container; nothing
invents a second page width.

**The Full-Width Dashboard Rule.** Dashboards use the full width available after the sidebar and
content padding; no marketing max-width narrows the work area.

**The 44px Touch Rule.** Every interactive control offers at least a 44×44px touch target, including
icon buttons and table row actions.

## Elevation & Depth

Depth is primarily tonal: Programme Paper page → Service White cards/popovers → Woven Sand secondary
panels/sidebar → Deep Peacock brand fields. Borders are 1px Border Sand; heavy drop shadows, glass
blur, neon glows and layered translucent panels are not part of the system.

**Shadow Vocabulary:**

- `--shadow-card: 0 1px 2px rgba(23, 37, 34, 0.06), 0 10px 24px -16px rgba(23, 37, 34, 0.18)` —
  cards, popovers at rest (optional on dense dashboard cards; borders may carry the structure alone).
- `--shadow-overlay: 0 24px 64px -20px rgba(23, 37, 34, 0.32), 0 4px 12px rgba(23, 37, 34, 0.08)` —
  dialogs, sheets, dropdowns, toasts.
- `--shadow-focus: 0 0 0 2px #FFFDF7, 0 0 0 4px #8C5A12` — default focus ring; on Deep Peacock fields
  swap offset to `#123F3D` and ring to `#F5C15A`.
- **Modal scrim:** `rgba(23, 37, 34, 0.55)` behind dialogs and sheets. For text over photography, use
  a flat Deep Peacock panel/scrim at 82% opacity or a single top-to-bottom scrim to Deep Peacock at
  80% — never decorative multi-stop gradients.

**Hover elevation:** cards lift only with a border shift to Deep Peacock at 40% and a `-2px`
translate; shadow stays `--shadow-card`. Motion is disabled under `prefers-reduced-motion`.

### Named Rules

**The Paper First Rule.** Try tone and a 1px border before adding a shadow; if a surface still needs
to separate from the page, use `--shadow-card` once.

**The One Shadow Rule.** Every floating surface uses `--shadow-overlay`; every resting card uses
`--shadow-card` or no shadow. No mixed or custom shadow styles.

## Shapes

Soft rectangles are the base vocabulary — approachable, orderly, never pill-shaped at card scale.
The shared `--radius` base is `12px` (`rounded.lg`), derived into: `sm` 8px (chips, inline code,
small thumbs), `md` 10px (buttons, inputs, selects, sidebar items), `lg` 12px (compact media, inline
notice), `xl` 16px (cards, dialogs, sheets, package media top corners), `2xl` 20px (large feature
panels only), `full` (status badges, category chips, avatars, step dots).

- **Borders:** 1px Border Sand on cards/dividers; 1px Input Line on form controls; 2px Deep Peacock
  or Marigold for selection/active indicators. No heavy 2px+ borders on cards.
- **Wordmark:** `CaterPro` set in Fraunces 600 (tracking `-0.02em`) followed by an 8px
  Marigold dot set as a superscript at the top right; Ink on light surfaces, Service White on Deep
  Peacock. This typographic wordmark with
  its dot is the brand mark until a designed logo asset exists — do not invent a separate mascot or
  seal illustration.
- **Programme Rule (signature ornament):** a short double rule — a 2px Deep Peacock line above a 4px
  gap and a 1px Marigold line, capped at the left by an 8px Marigold dot. Used once per section
  heading, in package/menu card headers and at the start of the Programme Timeline; never repeated on
  every card or control.
- **Numbered step markers:** 28px circles with a 1px Border Sand ring, `overline` numerals in Ink;
  the active step fills Deep Peacock with Service White numerals and a 2px Marigold outer ring.
- **Clipping:** no cut corners, ticket notches, blobs, skewed panels or decorative clip paths; the
  "ticket" feel comes from typography, rules and numbering, not gimmick cuts.

### Named Rules

**The Soft Rectangle Rule.** Cards, inputs and dialogs use rectangles from the shared radius scale.
Pills are reserved for badges, chips and avatars.

**The Once-Per-Section Rule.** The Programme Rule and numbered markers orient a section or timeline
once; repeating them on every row turns a signature into noise.

## Components

**Implementation status.** The specifications below are the approved token-bound contracts.
Shared shadcn/ui primitives are configured to these tokens in `components/ui/` and never forked
with one-off styling; implemented feature components are recorded in
[`docs/UI_UX_GUIDELINES.md`](UI_UX_GUIDELINES.md), and acceptance criteria remain **Not verified**
unless recorded evidence says otherwise.

### Buttons

One `Button` primitive for every action, with variants; no custom-styled `<button>` (`NFR-006`).

| Variant | Background | Text | Border | Use |
|---|---|---|---|---|
| `default` (primary) | Deep Peacock (`#123F3D`) | Service White | none | One primary action per view |
| `secondary` | Service White | Deep Peacock | 1px Input Line / Border Sand | Alternative actions, Cancel |
| `outline` | Transparent / page ground | Ink | 1px Input Line | Secondary controls on paper |
| `ghost` | Transparent | Ink / Deep Peacock | none | Toolbar, icon and row actions |
| `destructive` | Chili (`#B03327`) | Service White | none | Delete, reject, cancel with consequences |
| `link` | Transparent | Deep Peacock | none, underlined on hover | Inline navigation |

Shape: `rounded.md` (10px); `button` typography; padding `0 20px`; default height `44px`, `sm`
`36px` only inside dense desktop tables (touch layouts still 44px hit area), `lg` `48px` for the home
hero and auth submit, `icon` `44×44px`. States: hover deepens to Peacock Hover / Chili Hover or adds
Woven Sand tint for ghost; active darkens one further step and presses `translateY(1px)`; focus uses
the shared focus ring; disabled is 45% opacity with `cursor-not-allowed`; loading preserves the label
and adds a 16px spinner with `aria-busy="true"`, single request, button disabled. All primary buttons
are full width on mobile forms. No gradients, no glow, no icon-only button without an accessible name.

### Inputs and Form Controls

Inputs, textareas, selects and date pickers share `rounded.md`, Service White ground, 1px Input Line
border, `body-sm` text, `44px` minimum height (`textarea` min 96px), `12px` horizontal padding, and a
`label` above the control. Labels are always visible; optional is written "(optional)"; required is
conveyed in text plus `required`/`aria-required`; placeholders show examples only, never labels.
Focus: 2px Focus Ring with 2px offset; invalid: Chili border and error text (Chili Ink `#8A251B`) with
an `AlertCircle` icon and `aria-invalid` / `aria-describedby`; disabled: Woven Sand ground with Muted
Foreground. Checkboxes, radios and switches use Deep Peacock for checked/on state and a 44px label
row. Helper text is `caption` in Muted Foreground, 4px below the control, 8px before the error area so
layout does not jump. Group long forms into sections with H2/H3 and the Programme Rule at the section
head.

### Cards

Shared shape: Service White ground, 1px Border Sand, `rounded.xl` (16px), padding `20px` mobile /
`24px` desktop, optional `--shadow-card`; equal height and width in every grid (`NFR-009`).

- **Package card (the flagship menu card):** `4:3` image at the top with `rounded.xl` top corners,
  `ImageWithFallback`; body with category `overline` in Deep Peacock, H3 name (`title`), 2-line-clamped
  description (`body-sm`, Muted Foreground), price line (`price` "BDT 1,250" + `caption` "/person"),
  minimum guest line (`caption`, e.g. "Minimum 100 guests"), and a full-width `secondary` or `default`
  "View Details" button aligned to the bottom. No rating stars, no fake scarcity, no discount badge
  invented. Hover: border shifts to Deep Peacock 40%, image scales to 1.03 over 280ms, card lifts -2px
  (`--shadow-card`); disabled under reduced motion. One identical card on Home, `/packages` and the
  customer packages view.
- **Menu item card:** 1:1 thumbnail (optional, fallback dish mark), H3 name, 2–3 line description
  `body-sm`, `overline` food-category label; equal heights in grids; menus live inside the package
  page/flow, never a standalone menu route.
- **Stat card:** Woven Sand or Service White ground; `caption` label above, `stat` value in Ink,
  optional single-line context in Muted Foreground and a 40px icon tile in Woven Sand (not a rainbow
  icon circle); min-height 132px; loading skeleton mirrors the value/label footprint; no invented
  trend arrows unless the API returns real comparison data.
- **Chart card:** Service White card with H3 title, optional one-line explanation in `body-sm`,
  fixed-height chart frame, legend, and a "View data table" disclosure for accessibility. Empty and
  loading states are part of the card.
- **Auth card:** Service White, `rounded.xl`, `--shadow-card`, max-width 440px, 24px mobile / 32px
  desktop padding, Programme Rule and wordmark at the top; sign-in and sign-up share this shell
  (`AuthPageShell`). On both auth pages, the desktop poster panel translates the cover artwork's
  editorial composition into live UI rather than embedding the cover bitmap: an eyebrow and
  marigold squiggle, a bold uppercase Manrope display statement, a supporting sentence, a cream
  pill call-to-action that jumps to the form, doodle sparkles, a curved Deep Peacock field with a
  line-art cloche mark, and a round cloche seal beside "Pay after completion" copy in the
  supporting sentence. Below `lg` the same poster condenses into a compact masthead above the
  card. The auth submit and account-action buttons use the pill shape and uppercase label weight
  from the cover call-to-action, and both forms share the reusable `AuthForm` primitives.

### Status Badge

One `StatusBadge` component maps every API status to the label, colour pair and optional icon in the
Colors status table. Shape: pill (`rounded.full`), `label` typography, padding `2px 10px`, minimum
height 24px, `inline-flex items-center gap-6px`; icon 14px (`aria-hidden`); 1px border from the ink
token at 20% opacity. Text always present — never a colour-only dot. "Awaiting Payment" uses the
strong `awaiting-payment` fill (`#F6C453` / `#3D2A00`) plus `AlertTriangle`, so it cannot be mistaken
for the pale `pending` badge, the solid green `paid` badge or the soft red `failed` badge. Booking
and payment statuses appear as two labelled badges or two labelled fields, never merged.

### Navigation

- **Public navbar:** sticky top, Service White ground, 1px Border Sand bottom border, height `72px`
  desktop / `64px` mobile. Left: typographic wordmark with Marigold dot. Centre (horizontally
  centred in the bar): links (`Home`, `Catering Services`, `About Us`, `Contact`) in Manrope 500
  `0.9375rem`, Ink; active link
  gets Deep Peacock text and a 2px Marigold underline offset 6px. Anonymous: `Login` ghost/secondary
  and `Register` primary buttons. Authenticated: avatar + dropdown with account/role, `Dashboard`,
  `Logout`. Mobile: 44px menu trigger opens a right-side `Sheet` on Programme Paper with 44px rows and
  the same auth actions. Session loading shows a neutral Woven Sand avatar/button skeleton, never a
  flash of Login/Register.
- **Public footer:** Deep Peacock field, Service White text, headings in Fraunces `title`, links in
  `body-sm`; 4 columns at `lg`, stacked on mobile; wordmark with Marigold dot; quick links, contact,
  new **X** logo (not the Twitter bird), copyright and a UI-only newsletter form (no network request).
- **Dashboard shell:** sidebar `264px` on Woven Sand with 1px Border Sand right border; role name
  `overline` at the top; nav items 44px high, `rounded.md`, icon 18px + label; active item Deep
  Peacock background with Service White text and a 3px Marigold left bar; hover Woven Sand darkened
  or Service White 60%. Header `64px`, Service White, bottom Border Sand, with mobile menu trigger,
  breadcrumb/page context, optional notification affordance only if a real mechanism exists, and
  avatar dropdown. Sidebar footer holds the user profile block and "Back to site" link. Admin has no
  profile route (**Pending #6**). Mobile sidebar becomes a left `Sheet`; focus is trapped and returned
  to the trigger by the Radix primitive.

### Tables, Filters and Pagination

All dashboards use one `DataTable` wrapper: Service White container with Border Sand, `rounded.xl`,
1px border; header row Woven Sand, `label` text in Ink, sticky inside the scroll container; body rows
`table` type, minimum 44px height, 1px Border Sand row dividers, hover Programme Paper `#F5F0E6`; numeric cells
right-aligned with `tnum`; dates and IDs follow Formatting & Data Display; row actions use a ghost
icon/View action plus `DropdownMenu` overflow. Filters and search sit in a bar above the table
(Woven Sand or Service White depending on page ground), wrap on mobile, show active filter chips and
always expose **Clear filters** when a filter is active. Pagination shows "Showing X–Y of Z", page
controls and disabled bounds; no client-side slicing. Mobile strategy per table: horizontal scroll
with sticky first column for dense admin tables; stacked cards for customer and manager booking
lists; key identifiers and status never clipped. Loading = skeleton rows matching columns; empty =
`EmptyState` with next action; error = `ErrorState` with Retry.

### Dialogs, Sheets and Toasts

`Dialog` and `AlertDialog` use Service White, `rounded.xl`, `--shadow-overlay`, 24px padding, max-width
480px (wide confirm/detail 640px), 16px page margin on mobile with internal scrolling. Destructive
confirmation titles name the object and the confirm button uses the explicit action label ("Delete
package", "Cancel booking", "Reject request") in `destructive`; Cancel is `secondary` and retains
focus by default. `Sheet` is used for mobile navigation and mobile AI chat; right-side for menus,
left-side for the dashboard sidebar, full-height, Programme Paper or Service White ground. Toasts use
Service White, `--shadow-overlay`, `rounded.lg`, 1px Border Sand, a 20px status icon (Curry Leaf
success, Chili failure, Info teal info), title `label` and one-line description `body-sm`; positioned
bottom-right desktop / top-centre mobile, announced by `aria-live` without stealing focus, auto-dismiss
5s for success/info and persist until dismissed for errors. Overlays portal out of overflow containers.

### Programme Timeline (signature component)

One shared component expresses the booking lifecycle everywhere (customer booking details, manager
confirmed-event view, admin booking detail): a rail with nodes for **Pending → Confirmed → Preparation
→ In Progress → Completed**, using 28px numbered/checked nodes, `label` captions and connecting 2px
lines in Border Sand; completed/current segments use Deep Peacock and Marigold. Horizontal on `md`+,
vertical below `md`. The current step carries text ("Current: Preparation"); future steps stay muted
and never look clickable; `rejected` and `cancelled` terminate the rail with a clear terminal branch
in Chili or Neutral and the terminal label. Completing an event highlights the `Completed` node and
shows an explicit note that payment is now unlocked — it never renders a paid state. The timeline is
read-only except for the manager's single valid next-step button, placed beside/below the rail with a
confirmation dialog for `Completed`.

### Charts and Analytics

Chart containers are library-agnostic until **Pending #12** is resolved: card with title, optional
one-line explanation, fixed responsive frame, loading skeleton and empty state. Series use the chart
tokens in order with flat fills, subtle Border Sand gridlines, direct labels or a legend, and a
screen-reader summary/data table. Status charts map to status tokens in lifecycle order. Never rely on
colour alone (add labels, markers or patterns). No 3D charts, gradients, pie charts with more than
four slices, or animated chart-load choreography.

### AI Assistant

Use one reusable chat component regardless of placement (**Pending AI-5**). Panel or sheet on Service
White with Border Sand, `rounded.xl`, `--shadow-overlay`; header with wordmark dot + "CaterPro
Assistant" (`title`) and a concise grounded-assistant description; messages: user bubbles Deep Peacock
with Service White text, assistant messages Woven Sand with Ink text, both `body-sm`; suggestion chips
are pill outlined controls; composer at the bottom with a 44px input and 44px send icon button (or
primary button labelled "Send"), disabled while awaiting a reply; typing indicator uses three Marigold
dots with an `aria-live` "Assistant is typing" label; errors are inline with retry where safe; messages
render as plain text, never HTML. Guest access remains **Pending A5**.

### Feedback and State Patterns

- **Skeletons:** Woven Sand blocks with `rounded.sm`, matching final card/table/stat geometry; subtle
  shimmer allowed only under normal motion; static under `prefers-reduced-motion`; no blank page or
  layout shift.
- **Empty states:** centred within the surface, 48px Woven Sand tile with a Lucide icon in Deep
  Peacock, H3 title, one-line `body-sm` explanation and one next action (e.g. "Explore Packages",
  "Create your first package", "Clear filters"), optionally topped by a small Programme Rule. No
  generic "No data".
- **Error states:** friendly plain-language title + sentence, Retry `secondary` button, page shell
  intact; never raw stack traces, status codes or internal identifiers.
- **Inline alerts:** soft status background + ink text + 16px icon, `rounded.lg`, 12px/16px padding;
  info, success, warning and destructive variants map to the status tokens.
- **Success feedback:** toast (`NFR-035`) plus durable inline state (updated badge, progress step,
  success panel). Field-level errors stay inline and never live only in a toast.
- **Payment feedback:** Pay button shows spinner + disabled + "Processing…" with single request; the
  return page displays the API-confirmed state, never a redirect-only success; "Awaiting Payment" is
  the default for completed unpaid bookings.

### Imagery and Media

Real, high-quality catering/food/event photography is the primary visual asset: natural warm light,
honest colour, generous close crops of dishes, tables and celebration details; people shown naturally
rather than corporate stock handshakes. No stock photography URLs are committed until verified; no
fake food images, fake testimonial avatars or placeholder team photos. Use `next/image` with explicit
dimensions/sizes and the fixed aspect ratios above; apply no heavy colour filters over food. Text on
photography sits only on a flat Deep Peacock panel/scrim at 82% opacity or denser with sufficient
contrast. Missing/broken images use `ImageWithFallback`: Woven Sand panel with a 1px Border Sand
frame, small wordmark/dish mark and descriptive alt text — never a broken-image icon or a random
stock replacement. Upload/storage remains **Pending #7**; image inputs are URL fields with preview and
fallback, never a fake upload widget.

## Do's and Don'ts

### Do:

- **Do** use only the semantic tokens in this file (mapped to CSS variables and Tailwind theme
  utilities) for colour, type, spacing, radius, shadow, motion and focus.
- **Do** lead public pages with real food/event imagery and Deep Peacock/Marigold programme fields,
  keeping all body copy on Programme Paper or Service White.
- **Do** use Fraunces for display, headings, prices and stats, and Manrope for
  everything else; keep `tabular-nums` on all money, counts, dates and identifiers.
- **Do** format currency as `BDT 85,000`, date as `18 Apr 2026`, and date-time as
  `18 Apr 2026, 12:00 PM`; label booking amounts as the system-calculated total.
- **Do** use the Programme Rule, numbered step markers, marigold wordmark dot and Programme Timeline
  sparingly as consistent signatures.
- **Do** use one shared `StatusBadge` mapping with text + icon; render booking and payment status
  separately and label completed-unpaid bookings **Awaiting Payment**.
- **Do** use the single shadcn `Button` primitive with the variants above, one primary action per
  view, and full-width primary buttons on mobile forms.
- **Do** design every view's loading skeleton, empty, error, validation, success, disabled and
  permission-denied states, and verify at 360, 768 and 1280px with keyboard and reduced motion.
- **Do** keep the 1200px public container, full-width dashboards, 44px touch targets, 1px borders and
  the shared radius/ascending shadow tokens.
- **Do** keep the light theme only and preserve the server as the single source of truth for prices,
  totals, statuses and permissions.

### Don't:

- **Don't** use the generic cream/off-white + terracotta restaurant template with an off-system
  serif, or any previous module/session project style.
- **Don't** use dark neon SaaS dashboards, glassmorphism, blur panels, glow effects, decorative
  gradients, parallax excess, particles, bouncing buttons or 3D charts (`NFR-011`).
- **Don't** use raw hex values, `rgb()`, or off-system Tailwind palette classes (`bg-red-500`,
  `text-emerald-700`) in components; no arbitrary radii, shadows, fonts or spacing values.
- **Don't** set body copy, table cells or form labels in Fraunces, or set headings/hero in
  Manrope; don't use a third font family for IDs.
- **Don't** use marigold as body text on light surfaces or white text on marigold fills; never use
  colour alone for status, errors, charts or required fields.
- **Don't** repeat the Programme Rule on every card, add cut-corner/ticket-notch gimmicks, or turn the
  style into a costume of kitchen tickets and chits.
- **Don't** merge booking and payment statuses, show "Paid" before backend confirmation, offer a Pay
  action before `completed`, show a manual "mark as paid" control, or show refund actions while
  **Pending #8** is open; don't call amounts "quotes" or imply negotiation (**Pending #3**).
- **Don't** add client-side price/total/status editing, manager price-negotiation fields, standalone
  menu pages or routes, or any capability forbidden by `RST-001`–`RST-014`.
- **Don't** fabricate photos, testimonials, seeded content, upload widgets, contact delivery or
  newsletter backend behaviour; don't present optional `OPT-001`–`OPT-004` features.
- **Don't** build dark mode (**D2**), fix a charting library (**Pending #12**), or assume any other
  open Pending Decision from `AGENTS.md` §13 while implementing the system.

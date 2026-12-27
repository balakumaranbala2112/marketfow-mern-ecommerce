# MarketFlow Design System (`DESIGN.md`)

A crisp, modern SaaS e-commerce design system built on **Slate neutrals** and **Teal (`#0F766E`)** primary actions, using self-hosted **Geist** typography.

---

## 1. Color System

No other color families, purple gradients, glassmorphism, or decorative glows are permitted.

| Role | Token | Hex | Usage |
|---|---|---|---|
| **Background** | `bg-background` / `--background` | `#F8FAFC` | Page canvas |
| **Surface / Card** | `bg-surface` / `--card` | `#FFFFFF` | Cards, modals, tables, inputs, header |
| **Subtle Surface** | `bg-surface-subtle` | `#F1F5F9` | Table headers, secondary pills, hover fills |
| **Text (Primary)** | `text-text` / `--foreground` | `#0F172A` | Headings, primary copy, prices |
| **Text (Muted)** | `text-text-muted` / `--muted-foreground` | `#475569` | Descriptions, labels, secondary metadata |
| **Border** | `border-border` / `--border` | `#E2E8F0` | Card outlines, input borders, table dividers |
| **Primary** | `bg-primary` / `text-primary` | `#0F766E` | Primary CTAs, active nav, key links, focus rings |
| **Primary Hover** | `hover:bg-primary-hover` | `#115E59` | Hover/active state for primary buttons & links |
| **Primary Tint** | `bg-primary-tint` | `#F0FDFA` | Selected states, active sidebar item, soft highlights |
| **Success** | `text-success` / `bg-success-tint` | `#15803D` / `#F0FDF4` | Delivered, paid, active badges, success toasts |
| **Warning** | `text-warning` / `bg-warning-tint` | `#B45309` / `#FFFBEB` | Pending status, low-stock warnings |
| **Danger** | `text-danger` / `bg-danger-tint` | `#B91C1C` / `#FEF2F2` | Validation errors, destructive buttons, cancelled/blocked |

---

## 2. Typography

- **Font Family**: `"Geist Variable", "Geist", system-ui, -apple-system, sans-serif` (self-hosted via `@fontsource-variable/geist`).
- **Scale**:
  - **Display / Hero (`h1`)**: `text-3xl sm:text-4xl font-semibold tracking-tight text-text` (`30px`–`36px`)
  - **Page Title (`h1`)**: `text-2xl sm:text-3xl font-semibold tracking-tight text-text` (`24px`–`30px`)
  - **Section Heading (`h2`)**: `text-lg sm:text-xl font-semibold tracking-tight text-text` (`18px`–`20px`)
  - **Card Title (`h3`)**: `text-base font-semibold text-text` (`16px`)
  - **Body**: `text-sm leading-6 text-text` (`14px`)
  - **Muted / Caption**: `text-xs sm:text-sm text-text-muted` (`12px`–`14px`)

---

## 3. Spacing, Radius & Shadows

- **Spacing Grid**: `8px` base unit (`p-4` = `16px`, `p-6` = `24px`, `gap-4` = `16px`, `gap-6` = `24px`, `py-8` = `32px`).
- **Container**: `mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8`.
- **Border Radius**:
  - Buttons, inputs, selects, alerts: `rounded-lg` (`8px`).
  - Cards, panels, tables, dialogs: `rounded-xl` (`12px`).
  - Badges / pills: `rounded-full`.
- **Shadows**:
  - Cards & inputs: flat `1px solid #E2E8F0` with `shadow-xs` (`0 1px 2px rgba(15, 23, 42, 0.04)`).
  - Dropdowns, dialogs, toasts: `shadow-lg` (`0 10px 25px -5px rgba(15, 23, 42, 0.1)`).

---

## 4. Icons & Content Rules

- **Icons**: `lucide-react` only.
- **Emojis**: Zero emojis anywhere in UI, mock data (`homeData.js`), or seed scripts (`seed.js`).

---

## 5. Components (`shadcn/ui` + Common)

- **Button**: `primary` (`#0F766E` / hover `#115E59`), `secondary` (`#FFFFFF` + `#E2E8F0` border), `ghost`, `danger` (`#B91C1C`), `outline`.
- **Input / Select**: `h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:border-primary`.
- **Table**: `rounded-xl border border-border bg-surface`, `#F8FAFC` header row, `1px` `#E2E8F0` row dividers.
- **Card**: `rounded-xl border border-border bg-surface p-6 shadow-xs`.
- **Badge**: Semantic pills for `success`, `warning`, `danger`, `primary` (tint `#F0FDFA`, text `#0F766E`), and `neutral`.
- **Dialog / Dropdown / Tabs / Skeleton / Toast / EmptyState**: Built on `DESIGN.md` tokens with accessible keyboard focus and clean loading/empty/error states.

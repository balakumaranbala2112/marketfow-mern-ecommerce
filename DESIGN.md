# MarketFlow Design System (`DESIGN.md`)

A clean, high-contrast SaaS-commerce design system built on **MarketFlow Commerce Ink** (`primary-*`) and **MarketFlow Commerce Amber** (`accent-*`), derived directly from `client/src/index.css`.

---

## 1. Colors

### Core Palette (Keep)

| Role | Token(s) | Hex | Usage |
|---|---|---|---|
| **Primary (Ink)** | `primary-950` / `primary-900` / `primary-700` / `primary-600` | `#101820` / `#18222c` / `#35404b` / `#495663` | Primary buttons, navigation, headings, authority surfaces, dark auth split panel |
| **Primary Tints** | `primary-50` / `primary-100` / `primary-200` | `#f5f6f7` / `#e9ecef` / `#d6dbe0` | Subtle tinted badges, hover fills, secondary surface accents |
| **Accent (Amber)** | `accent-500` / `accent-600` / `accent-700` | `#f59a00` / `#d87b00` / `#b45d00` | Primary commerce CTAs, active focus rings, promotional highlights, links |
| **Accent Tints** | `accent-50` / `accent-100` / `accent-200` | `#fffaf0` / `#fff0c7` / `#ffdf8a` | Highlight banners, selection highlight, soft offer badges |
| **Surfaces** | `surface` / `surface-subtle` / `surface-muted` / `surface-inverse` | `#ffffff` / `#fafafa` / `#f3f4f4` / `#101820` | Cards (`surface`), table headers (`surface-subtle`), page canvas (`surface-muted`), dark header/footer (`surface-inverse`) |
| **Borders** | `border` / `border-strong` | `#d7dada` / `#b8bcbc` | Card outlines, input borders, table dividers |
| **Text** | `text` / `text-muted` / `text-soft` / `text-inverse` | `#111313` / `#565b5b` / `#7b8181` / `#ffffff` | Body copy, secondary descriptions, captions, inverse labels |
| **Success** | `emerald-50` / `emerald-500` / `emerald-700` | `#ecfdf5` / `#10b981` / `#047857` | Paid, delivered, active status badges, success toasts |
| **Warning** | `amber-50` / `amber-500` / `amber-700` | `#fffaf0` / `#f59a00` / `#b45d00` | Pending status, low-stock warnings |
| **Danger** | `red-50` / `red-500` / `red-600` / `red-700` | `#fef2f2` / `#ef4444` / `#dc2626` / `#b91c1c` | Validation errors, destructive buttons, cancelled/failed/blocked badges |

### Colors to Remove & Replacements

All off-palette Tailwind families in `client/src/index.css` and `client/src/` must be removed and replaced as follows:

| Color Family to Remove | Found In | Replace With |
|---|---|---|
| `gray-*` (57 uses) | `Button`, `Badge`, `FormInput`, `EmptyState`, `PageLoader`, `PageHeader`, admin & user pages | `surface`, `surface-subtle`, `surface-muted`, `border`, `border-strong`, `text`, `text-muted`, `text-soft`, `primary-*` |
| `slate-*` (1 use) | `App.jsx` bootstrap loader | `surface-muted` (`bg-surface-muted`) |
| `blue-*` (26 uses) | `Toast`, `AdminDashboardPage`, `AdminOrdersPage`, `AdminUsersPage`, `CheckoutPage` | `primary-*` (info/neutral actions, links) or `accent-700` (interactive links) |
| `sky-*` (3 uses) | `Badge` (`confirmed`, `customer`), `AdminOrdersPage` | `primary-50` / `primary-700` / `primary-500` |
| `violet-*` (2 uses) | `Badge` (`shipped`), `AdminDashboardPage` | `accent-50` / `accent-700` / `accent-500` (or `primary-100` / `primary-800`) |
| `purple-*` (`@theme`) | `index.css` | Remove from `@theme`; use `primary-*` or `accent-*` |
| `orange-*` (`@theme`) | `index.css` | Remove from `@theme`; use `accent-*` or `amber-*` |
| `yellow-*` (`@theme`) | `index.css` | Remove from `@theme`; use `accent-400` / `amber-400` for star ratings |
| `rose-*` (7 uses) | `LoginPage`, `RegisterPage`, `ForgotPasswordPage`, `ResetPasswordPage` | `red-50` / `red-300` / `red-500` / `red-600` / `red-700` |
| `green-*` (`@theme` + `Toast`) | `index.css`, `Toast.jsx` | Standardize on `emerald-50` / `emerald-600` / `emerald-700` |

---

## 2. Typography

- **Font Family**: Single sans-serif family `"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` (no secondary display or monospace fonts).
- **Scale & Weights**:
  - **Page Title (`h1`)**: `text-2xl sm:text-3xl font-bold tracking-tight text-primary-950` (`24px`–`30px`, `700`).
  - **Section Heading (`h2`)**: `text-lg sm:text-xl font-bold tracking-tight text-primary-950` (`18px`–`20px`, `700`).
  - **Card / Subheading (`h3`)**: `text-base font-semibold text-primary-950` (`16px`, `600`).
  - **Body**: `text-sm leading-6 text-text` (`14px`, `400`, line-height `1.5`).
  - **Muted / Helper Copy**: `text-sm text-text-muted` or `text-xs text-text-soft`.
  - **Table / Badge Labels**: `text-xs font-semibold` in sentence case (avoid unnecessary `ALL-CAPS` eyebrows).
- **Line Length**: Cap prose descriptions at `max-w-2xl` (~65–75 characters).

---

## 3. Spacing, Radius & Shadows

- **Page Container**: `mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8` with `py-6 sm:py-8`.
- **Section Rhythm**: `space-y-6` or `gap-6` between major blocks; `gap-4` inside grids; `p-5 sm:p-6` inside cards.
- **Border Radius**:
  - Inputs, buttons, small alerts: `rounded-lg` (`8px`).
  - Cards, panels, modals, tables: `rounded-xl` (`12px`).
  - Hero / auth split containers: `rounded-2xl` (`16px`).
  - Pills / status badges: `rounded-full`.
- **Shadows**: Keep elevation flat and crisp using `1px solid var(--color-border)`. Reserve shadows for floating overlays only:
  - Cards: `shadow-none` or `shadow-xs` (`0 1px 2px rgba(16, 24, 32, 0.04)`).
  - Dropdowns, modals, toasts: `shadow-lg` (`0 12px 32px rgba(16, 24, 32, 0.12)`).

---

## 4. Components

Reuse shared components in `client/src/components/common/` instead of duplicating markup:

- **Buttons (`Button.jsx`)**:
  - `primary`: `bg-primary-950 text-white hover:bg-primary-900` (or `bg-accent-500 text-primary-950 hover:bg-accent-400` for high-emphasis commerce checkout CTAs).
  - `secondary`: `border border-border bg-surface text-text hover:bg-primary-50 hover:border-border-strong`.
  - `ghost`: `text-text-muted hover:bg-primary-50 hover:text-primary-950`.
  - `danger`: `bg-red-600 text-white hover:bg-red-700`.
  - Focus ring: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/35 focus-visible:ring-offset-2`.
- **Forms (`FormInput.jsx`, `FormTextarea.jsx`)**:
  - Label: `text-[13px] font-semibold text-primary-800 mb-1.5`.
  - Input: `rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-text placeholder:text-text-soft focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20`.
  - Error state: `border-red-300 focus:border-red-500 focus:ring-red-500/15` with `text-xs font-medium text-red-600` helper text.
- **Tables**:
  - Outer wrapper: `overflow-hidden rounded-xl border border-border bg-surface`.
  - Header row: `bg-surface-subtle border-b border-border text-left text-xs font-semibold text-text-muted`.
  - Body rows: `divide-y divide-border text-sm text-text hover:bg-primary-50/50`.
- **Cards**:
  - Standard surface: `rounded-xl border border-border bg-surface p-5 sm:p-6`.
  - KPI stat cards: single metric value (`text-2xl font-bold text-primary-950`), concise label (`text-xs font-medium text-text-muted`), subtle `primary-50` icon container.
- **Badges (`Badge.jsx`)**:
  - Semantic dot + pill (`rounded-full px-2.5 py-0.5 text-xs font-semibold`) mapped strictly to `emerald` (success), `amber` (pending/warning), `red` (danger), and `primary` (neutral/processing).

---

## 5. Empty, Loading & Error States

- **Loading (`PageLoader.jsx`)**: Centered card (`rounded-xl border border-border bg-surface px-6 py-4`) with `Loader2` (`text-accent-600 animate-spin`) and `text-sm font-medium text-text-muted`. Use `bg-surface-muted` for full-screen auth hydration.
- **Empty (`EmptyState.jsx`)**: Centered container (`min-h-[40vh]`), `primary-50` icon tile, clear action-oriented title and 1-sentence guidance, and a single `Button` / `Link` CTA.
- **Error**:
  - Inline banner: `rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700` explaining what failed and how to retry.
  - Toast (`Toast.jsx`): `emerald` (success), `red` (error), `primary` (info) with `border-border` and `1px` progress bar.

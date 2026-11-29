# Obseka — Master Design System

> **Project:** Obseka — Centralized Event & Funeral Coordination Agency Platform
> **Art Direction:** Human-centered Editorial Elegance
> **Stack:** React 19 · Vite 8 · Tailwind CSS 4 · Lucide React · Motion
> **Status:** Approved Master Specification (Source of Truth)

---

## 1. Brand Design Principles

Obseka is a **centralized coordination agency**, never an open vendor marketplace. Obseka receives client requests, structures requirements, prepares proposals, orchestrates vetted partners, and supervises execution across three distinct domains:
1. **Funeral & Memorial Services**
2. **Family & Social Celebrations**
3. **Corporate & Institutional Events**

### Visual Direction Weighting
- **Editorial Elegance — 65%**
  - Distinctive editorial compositions: **50%** (asymmetric splits, deliberate whitespace, editorial pacing)
  - Warm visual material: **25%** (paper-like grounds, natural stone/sand dividers, human documentary photography)
  - Professional structure: **15%** (Swiss grid alignment, clear hierarchy, reliable states)
  - Characterful typography: **10%** (editorial serif headlines paired with crisp functional sans-serif)
- **Warm Minimalism — 15%** — Restraint, calm surfaces, zero decorative clutter.
- **Functional Design Fusion — 15%** — Clear intake, dossiers, missions, quotes, and operational timelines.
- **Trust & Authority — 5%** — Institutional reliability, transparent steps, grounded navy/ink accents.

### Hierarchical Override Model
- Read `design-system/obseka/MASTER.md` first as the global source of truth.
- When designing or implementing a specific surface, check `design-system/obseka/pages/<page>.md`:
  - `public-home.md` — Editorial agency showcase & 3-domain gateway
  - `operational-dashboard.md` — Coordinator, partner, logistics, and finance workspaces
  - `funeral-experience.md` — Compassionate, restrained funeral intake & memorial flows
- Page files document **contextual deviations only**. Everything else inherits from `MASTER.md`.

---

## 2. Color Tokens & Functional Roles

All candidate tokens were verified for WCAG 2.1 contrast (`>= 4.5:1` for normal text, `>= 3.0:1` for large text and interactive UI boundaries). Where a raw brand token fails `4.5:1` on a warm surface, a paired accessible text-safe shade is defined below.

### Core Surface & Text Palette

| Token Name | CSS Variable | Hex | Functional Role | Verified Contrast Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Warm Paper** | `--color-bg-paper` | `#FAFAF8` | Primary page canvas | Ground for Warm Ink (`17.15:1`) & Deep Taupe (`8.48:1`) |
| **White** | `--color-bg-surface` | `#FFFFFF` | Elevated forms, modals, operational panels, tables | Ground for all text tokens (`>= 4.64:1`) |
| **Soft Cream** | `--color-bg-cream` | `#F5F0E1` | Editorial band tint, callouts, quiet summary cards | Ground for Warm Ink (`15.74:1`) & Deep Taupe (`7.78:1`) |
| **Warm Ink** | `--color-text-primary` | `#171717` | Primary headings, primary copy, primary dark CTA fill | `17.15:1` on Paper, `15.74:1` on Cream, `17.93:1` on White |
| **Deep Taupe** | `--color-text-secondary` | `#4A4A4A` | Secondary copy, captions, metadata, table sub-labels | `8.48:1` on Paper, `7.78:1` on Cream, `8.86:1` on White |
| **Warm Border** | `--color-border-hairline` | `#E8E3D9` | Decorative hairlines, section rules, subtle card edges | `1.12–1.28:1` — **decorative only; never for form input boundaries** |
| **Stone Border** | `--color-border-interactive` | `#8A8377` | Interactive input borders, checkboxes, radio controls | `3.59:1` on Paper, `3.30:1` on Cream, `3.75:1` on White (`>= 3:1` SC 1.4.11) |

### Brand, Authority & Semantic Accents

| Token Name | CSS Variable | Hex | Functional Role | Verified Contrast & Usage Rules |
| :--- | :--- | :--- | :--- | :--- |
| **Trust Navy** | `--color-trust-navy` | `#1E3A8B` | Institutional authority, corporate domain anchor, focus ring option | `9.88:1` on Paper, `9.07:1` on Cream, `10.33:1` on White (`#FFFFFF` on Navy: `10.33:1`) |
| **Muted Gold** | `--color-accent-gold` | `#A16207` | Warm editorial highlight, celebration accent, CTA accent | `4.71:1` on Paper, `4.92:1` on White (`#FFFFFF` on Gold: `4.92:1`). **Fails AA normal (`4.32:1`) on Soft Cream** |
| **Deep Gold (Text)** | `--color-accent-gold-text` | `#854D0E` | Gold text links/eyebrows placed on `#F5F0E1` Soft Cream | `6.01:1` on Cream, `6.56:1` on Paper |
| **Muted Sage** | `--color-accent-sage` | `#6B7B3C` | Calm nature/confirmation fill (`#FFFFFF` text) & icons/borders | `#FFFFFF` on Sage: `4.64:1`. **Fails AA normal text (`4.44:1` on Paper, `4.08:1` on Cream) — never use directly as body/label text on Paper or Cream** |
| **Deep Sage (Text)** | `--color-accent-sage-text` | `#4B572A` | Accessible sage text for status labels/confirmations on Paper/Cream | `7.45:1` on Paper, `6.84:1` on Cream, `7.79:1` on White |
| **Deep Error** | `--color-destructive` | `#B91C1C` | Validation errors, blocking alerts, destructive actions | `6.19:1` on Paper, `5.68:1` on Cream, `6.47:1` on White (`#FFFFFF` on fill: `6.47:1`). Preferred over `#DC2626` (`4.24:1` on Cream) |

### Semantic Token Mapping
- `--color-bg`: `#FAFAF8`
- `--color-surface`: `#FFFFFF`
- `--color-surface-subtle`: `#F5F0E1`
- `--color-fg`: `#171717`
- `--color-fg-muted`: `#4A4A4A`
- `--color-primary`: `#171717` (on-primary `#FFFFFF`)
- `--color-authority`: `#1E3A8B` (on-authority `#FFFFFF`)
- `--color-accent`: `#A16207` (on-accent `#FFFFFF`)
- `--color-success`: `#4B572A` (fill `#6B7B3C` with `#FFFFFF` text, or `#4B572A` text on light tint)
- `--color-ring`: `#1E3A8B` (or `#171717` on editorial surfaces)

---

## 3. Typography System

Do **not** invert editorial and UI fonts. Display serif headlines establish editorial authority; geometric/neo-grotesque sans-serif carries interface clarity.

### Font Families
- **Editorial Display (`--font-serif`):** `"Playfair Display", Georgia, Cambria, serif` — Weights `400`, `500`, `600`, `700` (regular and italic for editorial emphasis/pull quotes).
- **Functional UI & Body (`--font-sans`):** `"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` — Weights `400`, `500`, `600`.
- **Technical Identifiers (`--font-mono`):** `"JetBrains Mono", ui-monospace, SFMono-Regular, monospace` — Weight `400`, `500` with `font-variant-numeric: tabular-nums`. Use **only** for dossier IDs (`OBK-2026-014`), timestamps, financial figures, and duration codes.

### Type Scale & Hierarchy

| Role | Family | Size (Mobile -> Desktop) | Weight | Line Height | Tracking |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Display (`h1`)** | Playfair Display | `2.25rem` -> `3.75rem` (`clamp(2.25rem, 4.5vw, 3.75rem)`) | `500`–`600` | `1.08` | `-0.02em` |
| **Section Title (`h2`)** | Playfair Display | `1.75rem` -> `2.5rem` | `500`–`600` | `1.15` | `-0.015em` |
| **Editorial Subhead (`h3`)** | Playfair Display | `1.25rem` -> `1.5rem` | `500` | `1.25` | `-0.01em` |
| **Pull Quote** | Playfair Display (Italic) | `1.25rem` -> `1.5rem` | `400`–`500` | `1.45` | `0` |
| **Workspace Title** | Inter (or Playfair `1.5rem` H1) | `1.25rem` -> `1.5rem` | `600` | `1.3` | `-0.01em` |
| **Body Prose** | Inter | `1rem` (`16px`) | `400` | `1.6` | `0` |
| **UI / Table / Form Label** | Inter | `0.875rem` (`14px`) | `500` | `1.4` | `0` |
| **Micro Eyebrow / Caption** | Inter | `0.75rem` (`12px`) | `500`–`600` | `1.4` | `+0.06em` (uppercase eyebrows only) |
| **Operational Code / Amount** | JetBrains Mono | `0.8125rem` (`13px`) | `400`–`500` | `1.4` | `0` (`tabular-nums`) |

### Prose Readability
- Constrain editorial and intake prose to `60ch–70ch` (`max-w-prose`). Apply `text-wrap: balance` on multi-line headings (`h1`, `h2`) to prevent orphan words.

---

## 4. Spacing & Sizing

Baseline follows a **`4px` micro / `8px` rhythm** aligned to `--density 5` (Standard), with page-level overrides for dense operations.

### Spacing Scale
- `--space-1`: `4px` (`0.25rem`) — Icon-to-label tight gap
- `--space-2`: `8px` (`0.5rem`) — Form label to input, compact badge padding
- `--space-3`: `12px` (`0.75rem`) — Dense list row gaps
- `--space-4`: `16px` (`1rem`) — Standard component internal padding & grid gutter (mobile)
- `--space-6`: `24px` (`1.5rem`) — Card/panel padding, form field vertical stack
- `--space-8`: `32px` (`2rem`) — Editorial column gap, section sub-block rhythm
- `--space-12`: `48px` (`3rem`) — Intra-section editorial separation
- `--space-16`: `64px` (`4rem`) — Major public section rhythm (scales up to `96px` on wide editorial bands)

### Sizing Rules
- **Containers:** Public editorial max-width `1280px` (`max-w-7xl`); focused intake/reading max-width `768px` (`max-w-3xl`); operational workspace max-width `1440px` (`max-w-[1440px]`) or fluid with pinned rail.
- **Interactive Touch Targets:** Minimum `44x44px` hit area on mobile/touch viewports for all buttons, tabs, icon actions, and form controls.
- **Border Radii:** Restrained architectural corners: `2px–4px` (`rounded-sm`) for inputs, badges, and buttons; `6px–8px` (`rounded-md`) for panels/drawers/cards; never `24px` bubbly SaaS pills on editorial containers.

---

## 5. Grid & Layout Principles

- **12-Column Swiss Foundation:** All layouts snap to a unified 12-column CSS grid (`grid-cols-4 md:grid-cols-8 lg:grid-cols-12`, gap `16px` mobile -> `24px–32px` desktop).
- **Asymmetric Editorial Splits (Public):** Prefer `5/7`, `7/5`, or `4/8` column compositions with intentional negative space (`col-start-2` offsets, sticky narrative column paired with scrolling imagery) rather than symmetric 3-column card grids.
- **Selective Bento Discipline:** Modular varied-span grids (`2x1` + `1x1`) may summarize domain capabilities or dossier overviews, provided they use hairline borders (`#E8E3D9`) and quiet surfaces (`#FFFFFF` / `#F5F0E1`) rather than uniform floating SaaS tiles.
- **Master-Detail Split (Operations):** Desktop dashboards pair a primary queue/table (`7–8 cols`) with a contextual dossier/detail panel or drawer (`4–5 cols`), avoiding excessive page reloads.

---

## 6. Image Treatment & Art Direction

- **Documentary Warmth:** Photography must feel human, respectful, and tactile—natural daylight, warm interiors, calm coordination moments, architectural venues, floral/material craft. Avoid over-saturated stock party imagery, neon lighting, or staged corporate handshakes.
- **Strict Aspect Ratio Reservation:** Always wrap media in explicit `aspect-ratio` containers (`aspect-[4/3]`, `aspect-[16/10]`, `aspect-[3/4]`) with `object-cover` and `max-w-full h-auto` to eliminate Cumulative Layout Shift (CLS).
- **Framing & Captions:** Use clean editorial crops (`0px–4px` radius) with optional `figure`/`figcaption` metadata in `Inter` `12px` `#4A4A4A`. Never overlay unreadable light text directly onto bright photography without a verified dark scrim (`>= 4.5:1` contrast).
- **Domain Isolation:** Keep imagery strictly segmented by context—never leak celebratory imagery into funeral routes or promotional photography into operational workspaces.

---

## 7. Buttons & Interaction Components

### Button Variants
- **Primary (`Warm Ink`):** `bg-[#171717] text-white hover:bg-[#2E2E2E]` (`17.93:1`), `min-h-[44px] px-5 py-2.5 text-sm font-medium rounded-sm`.
- **Authority (`Trust Navy`):** `bg-[#1E3A8B] text-white hover:bg-[#172E6E]` (`10.33:1`) — reserved for formal proposal validation, institutional CTAs, and authenticated submission.
- **Warm Editorial CTA (`Muted Gold`):** `bg-[#A16207] text-white hover:bg-[#854D0E]` (`4.92:1` -> `6.85:1`) — used selectively for primary public consultation triggers (never on funeral routes).
- **Secondary / Outline:** `bg-transparent text-[#171717] border border-[#8A8377] hover:bg-[#F5F0E1]` (`>= 3.30:1` border, `>= 15.74:1` text).
- **Ghost / Subtle:** `text-[#171717] hover:bg-[#F5F0E1]` for low-emphasis toolbar actions.
- **Destructive:** `bg-[#B91C1C] text-white hover:bg-[#991B1B]` (`6.47:1`) — requires confirmation step for irreversible actions.

### Interaction & Component Rules
- **Iconography (`Lucide React` only):** Consistent `strokeWidth={1.5}` (or `1.75` at `16px` inside dense tables). Decorative icons beside labels must carry `aria-hidden="true"`; standalone icon buttons must have `aria-label` and `cursor-pointer`.
- **Filter Chips / Segmented Controls:** Must be native `<button type="button" aria-pressed={isSelected}>` elements with visible focus rings—never clickable `<div>`s or hover-only actions.
- **Modals & Drawers:** Must trap keyboard focus while open, close on `Escape` and backdrop click (unless unsaved-change guard applies), use `aria-modal="true"` + `aria-labelledby`, and restore focus to the triggering element on close.
- **State Transitions:** Smooth `150ms–200ms` color/opacity/border transitions only; **never** apply hover scale (`scale(1.02)`) where it causes layout jitter or violates solemn contexts.

---

## 8. Forms & Validation

Obseka relies heavily on structured progressive intake and operational editing. Forms must feel calm, legible, and error-tolerant:

1. **Controlled React 19 Inputs:** Manage values predictably with explicit `<label htmlFor={id}>` above every field—never rely on `placeholder` as a label.
2. **Boundary Contrast:** Input borders use `#8A8377` (`>= 3.30:1` on Paper/Cream/White) and transition to `#1E3A8B` or `#171717` on focus (`focus-visible:ring-2 focus-visible:ring-[#1E3A8B] focus-visible:ring-offset-2`).
3. **Validation Timing:** Validate on `onBlur` for individual fields and on `<form onSubmit>` (`e.preventDefault()`). Never fire jarring error states on every keystroke before a user finishes typing.
4. **Dual Error Feedback (WCAG Critical):**
   - **Inline field error:** Rendered directly below the input in `#B91C1C` (`>= 5.68:1`) with an alert icon (`aria-hidden="true"`), linked via `aria-describedby` and `aria-invalid="true"`.
   - **Focusable Error Summary (multi-field forms):** On failed submit, render a top summary container (`role="alert" tabIndex={-1}`), move focus to it programmatically, and link each item (`<a href="#field-id">`) directly to its invalid field while retaining inline errors.
5. **Progressive Intake:** Break long multi-domain briefs into logical, saveable steps with clear step indicators and recovery paths ("Back", "Save Draft", "Contact Coordinator").
6. **Search & Filter Debouncing:** Use React 19 `useDeferredValue` for live dossier/partner filtering instead of blocking keystrokes.

---

## 9. Navigation Patterns

- **Public Header:** Single-row, uncluttered horizontal bar (`height 64–72px`, `bg-[#FAFAF8]/95 backdrop-blur-sm border-b border-[#E8E3D9]`). Contains brand wordmark, concise domain/process links (`3–5` max), discrete Portal sign-in, and one primary consultation CTA. Mobile uses a focus-trapped full-height drawer (`<button aria-expanded>`).
- **Domain Switch / Gateway:** Expose the three domains (*Funeral*, *Family & Social*, *Corporate*) clearly without forcing users into a complex mega-menu.
- **Operational App Shell:** Persistent left sidebar on desktop (`240px`, collapsible on tablet) + sticky context bar (`56px`) showing active role/workspace, breadcrumb, and primary action. On mobile PWAs, respect `.pb-safe` (`env(safe-area-inset-bottom)`) so fixed bars never collide with OS gesture areas.

---

## 10. Tables, Timelines & Operational Components

- **Tables:**
  - Wrap tables in `overflow-x-auto` (`max-w-full`) on tablet/mobile or collapse rows into structured key-value summary cards below `768px`.
  - Right-align monetary values and IDs using `font-mono tabular-nums`; keep row vertical padding comfortable (`12px–14px`) with `#E8E3D9` row dividers.
- **Status Badges:**
  - Always combine **text label + semantic Lucide icon + subtle tinted surface**—never convey status by color alone.
  - Reserve fixed badge slot widths where live counts update so toolbars never jump.
- **Missions & Run-of-Show Timelines:**
  - Use vertical step/milestone timelines with explicit timestamps (`JetBrains Mono`), assigned partner role, and non-hue state indicators (`solid`, `dashed`, `check`, `clock`).
  - If timeline/analytics charts are rendered, follow `charts.csv` guidance: distinguish series with line styles + direct labels and provide a visible table/summary fallback.
- **Async Loading:**
  - Use quiet `#E8E3D9` / `#F5F0E1` skeletons (`aria-busy="true"`) matching final layout dimensions; avoid flashing spinners on fast transitions.

---

## 11. Responsive Rules

- **Mobile-First Breakpoints:** Author default styles for `320px–375px`, enhancing at Tailwind `sm` (`640px`), `md` (`768px`), `lg` (`1024px`), `xl` (`1280px`), and `2xl` (`1536px`).
- **Representative Test Matrix:** Verify `320px`, `375px`, `414px`, `768px`, `1024px`, and `1440px` viewports.
- **Zero Horizontal Overflow:** Apply `max-w-full overflow-x-hidden` at page shell level and `min-w-0` on flex/grid children containing long titles, emails, or tables.
- **Single Component Tree:** Adapt layout via Tailwind responsive utilities (`hidden md:flex`, `grid-cols-1 lg:grid-cols-12`) rather than duplicating separate mobile and desktop React component trees.

---

## 12. Accessibility Requirements

- **WCAG 2.1 AA Compliance:**
  - Normal text `< 18px` (or `< 14px` bold): `>= 4.5:1` contrast.
  - Large text & interactive UI borders/icons: `>= 3.0:1` contrast.
- **Keyboard Navigation:** Full `Tab` / `Shift+Tab` / `Enter` / `Space` / `Escape` support across menus, tabs, filter chips, modals, and data tables.
- **Visible Focus:** Never strip outlines (`outline-none`) without a replacement; standardize `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF8]`.
- **Semantics & ARIA:**
  - Native `<button>`, `<a href>`, `<nav>`, `<main>`, `<header>`, `<section aria-labelledby>`.
  - `aria-hidden="true"` on decorative Lucide icons; descriptive `aria-label` on icon-only buttons.
  - `aria-live="polite"` for status updates and `role="alert"` for form validation summaries.
- **Carousel / Auto-Rotating Restraint:** Avoid auto-advancing carousels; if any proof strip rotates, provide pause/stop and prev/next keyboard controls and disable rotation under focus, hover, and `prefers-reduced-motion`.

---

## 13. Motion Principles

Use the installed **`motion`** library (`motion/react`) exclusively—**do not install or use GSAP**.

- **Subtle Baseline (`2/10` Intensity):** Motion exists to clarify spatial transitions (drawer opening, step progression, gentle editorial reveal), never to entertain or delay user input.
- **Timing & Distance:**
  - UI state transitions: `150ms–200ms`, `ease-out`.
  - Editorial viewport reveals: `250ms–350ms`, `opacity: 0 -> 1` with subtle `y: 8px–12px` offset (`ease-out`), maximum `1–2` animated regions per viewport, triggered `once: true`.
- **Mandatory Reduced Motion:**
  - Wrap app root in `<MotionConfig reducedMotion="user">` and inspect `useReducedMotion()` for custom transforms.
  - Preserve the existing CSS `@media (prefers-reduced-motion: reduce)` rule so all motion resolves immediately to its final readable state.
- **SEO & First-Paint Safety:** Below-the-fold editorial content must remain accessible in the DOM and readable without JavaScript scroll triggers failing.

---

## 14. Design Anti-Patterns

Strictly forbidden across all Obseka surfaces:
- **Brutalism & Stark Anti-Design** (raw `0px` jagged borders, instant jarring state jumps, `#7C3AED` electric purple, `#EA580C` neon orange).
- **Arbitrary Hot Pink / Agency Clichés** (`#EC4899`, Memphis patterns, neon gradients).
- **Generic AI SaaS Dashboards** (repetitive 3-column icon-in-circle feature cards, rainbow metric pills, cluttered floating gradients).
- **Marketplace & Urgency Tropes** (public vendor star ratings, bidding tickers, countdown timers, "Book Now!" urgency badges).
- **Excessive Motion** (scroll-jacking, continuous parallax on body content, `animate-bounce`, layout-shifting hover zooms).
- **Unapproved Dependencies** (no GSAP, no Phosphor Icons, no additional CSS frameworks).
- **Accessibility Shortcuts** (emojis used as structural UI icons, `<div onClick>` buttons, placeholder-only inputs, toast-only validation errors, color-only status indicators).

---

## 15. Technical Implementation Guidance (React 19 + Tailwind CSS 4)

### 1. Tailwind CSS 4 `@theme` Token Alignment
Obseka uses `@tailwindcss/vite` (`4.3.x`) with `@import "tailwindcss";`. Define semantic tokens in CSS `@theme` so utilities (`bg-paper`, `text-ink`, `border-interactive`, `font-serif`, `font-sans`, `font-mono`) map cleanly to `MASTER.md`:

```css
@import "tailwindcss";

@theme {
  --font-serif: "Playfair Display", Georgia, Cambria, "Times New Roman", serif;
  --font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;

  --color-paper: #FAFAF8;
  --color-cream: #F5F0E1;
  --color-surface: #FFFFFF;
  --color-ink: #171717;
  --color-taupe: #4A4A4A;
  --color-border-hairline: #E8E3D9;
  --color-border-interactive: #8A8377;
  --color-trust-navy: #1E3A8B;
  --color-gold: #A16207;
  --color-gold-text: #854D0E;
  --color-sage: #6B7B3C;
  --color-sage-text: #4B572A;
  --color-destructive: #B91C1C;
}
```

> **Repository Migration Note (Verified Read-Only):** Currently, `index.html` and `src/index.css` load `"Cormorant Garamond"` / `"Plus Jakarta Sans"` and use `#FCFBF8` / `#162421` / `#0F5146` from an earlier theme. When implementation begins, update `index.html` Google Fonts (`Playfair Display` + `Inter` + `JetBrains Mono`) and `src/index.css` `@theme` / `body` defaults to match the tokens above.

### 2. React 19 + TypeScript Discipline
- Type all component props explicitly via `interface <Component>Props` (no `any`).
- Keep components single-purpose (`StatusBadge`, `ErrorSummary`, `DossierTimeline`) and use React 19 `useDeferredValue` for live table/dossier filtering.
- Standardize a thin focus-ring utility class (e.g., `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-trust-navy focus-visible:ring-offset-2 focus-visible:ring-offset-paper`) across shared button, link, and input primitives.

### 3. Lucide React & Motion Integration
- Import icons solely from `lucide-react` with standardized sizing (`size={16}` in compact operational rows, `size={18}`–`20` in nav/buttons) and `strokeWidth={1.5}`.
- Wrap the application root in `<MotionConfig reducedMotion="user">` from `motion/react`. Extract shared subtle reveal/drawer variants into a single motion presets module rather than scattering inline animation configs.

# Public Home Page Overrides

> **Project:** Obseka
> **Scope:** Public agency landing & editorial showcase (`PublicHome`, domain overview bands)
> **Inherits:** `design-system/obseka/MASTER.md`

Only contextual overrides and page-specific decisions are listed below. All color contrast ratios, accessibility rules, React 19 patterns, and Tailwind 4 tokens remain governed by `MASTER.md`.

---

## 1. Layout & Editorial Composition Overrides

- **Section Rhythm:** Expand vertical section spacing to `64px–96px` (`py-16 lg:py-24`) to give photography and typography generous editorial breathing room.
- **Asymmetric Hero Split (`12-column grid`):**
  - Left (`lg:col-span-5`): Agency positioning statement (`Playfair Display` `clamp(2.5rem, 4.5vw, 3.75rem)`), concise value clarification (*centralized coordination from brief to supervision*), single primary CTA (*Request Coordination / Start a Brief*), and direct emergency/funeral link.
  - Right (`lg:col-span-7`): Single large documentary editorial photograph (`aspect-[4/3]` or `aspect-[16/10]`, `rounded-sm`), grounded without floating badge clutter.
- **Alternating Asymmetric Bands:** Follow the hero with alternating `4/8` and `7/5` editorial bands rather than stacked centered-heading + 3-equal-cards SaaS blocks.
- **Three-Domain Gateway (`Enterprise Gateway` Adaptation):**
  - Present the three Obseka domains (*Funeral & Memorial*, *Family & Social Celebrations*, *Corporate & Institutional*) in an asymmetric editorial index or `2x1 + 1x1` grid (`#FFFFFF` and `#F5F0E1` alternating surfaces, `#E8E3D9` hairline borders) where each domain routes into its tailored consultation/intake experience.

## 2. Color & Materiality Overrides

- **Canvas Cadence:** Alternate bands smoothly between `Warm Paper` (`#FAFAF8`) and `Soft Cream` (`#F5F0E1`) separated by subtle `1px solid #E8E3D9` architectural rules.
- **Editorial Accent Usage:**
  - Use `Warm Ink` (`#171717`) for the primary agency consultation CTA and `Muted Gold` (`#A16207` on `#FAFAF8`/`#FFFFFF`, or `#854D0E` on `#F5F0E1`) sparingly for eyebrow labels, thin rule accents, and celebration-domain highlights.
  - Anchor institutional/corporate proof blocks with `Trust Navy` (`#1E3A8B`).

## 3. Typography Overrides

- **Editorial Pull Quotes:** Enable `Playfair Display` italic (`1.375rem–1.625rem`, `#4A4A4A` on `#FAFAF8` or `#171717` on `#F5F0E1`) for human client testimonials and agency philosophy statements.
- **Section Eyebrows:** `12px` `Inter` uppercase (`tracking-[0.08em]`) with numeric editorial index markers (`01` / `02` / `03`) in `JetBrains Mono` (`tabular-nums`).

## 4. Photography & Media Rules

- **Strict Domain Separation in Previews:** Each of the three domain showcases uses imagery exclusive to its domain (`hero_funeral_dignity`, `domain_wedding_elegance`, `domain_corporate_afterwork`, etc.), framed cleanly with `max-w-full h-auto` and explicit `aspect-ratio` containers.
- **No Promotional Badges on Photos:** Do not place discount pills, star ratings, or floating metric overlays on top of photography.

## 5. Page-Specific Components & Motion

- **Agency Process Strip (`4-Step Editorial Sequence`):** *01. Structured Intake -> 02. Bespoke Proposal -> 03. Partner Orchestration -> 04. Supervised Execution*. Display as a crisp numbered editorial grid with hairline dividers, not bouncing icon circles.
- **Public Entry Actions:** Keep navigation to a single primary consultation CTA + discrete *Client / Partner Portal* access + dedicated urgent funeral assistance path.
- **Motion (`2/10` Ceiling):** Use `motion/react` for subtle viewport fade-reveals (`opacity: 0 -> 1`, `y: 12px -> 0`, `300ms`, `ease-out`, `viewport={{ once: true }}`) on at most `1–2` regions per viewport. Hero headline and primary CTA must render immediately visible on initial paint.

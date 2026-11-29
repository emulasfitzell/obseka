# Operational Dashboard Page Overrides

> **Project:** Obseka
> **Scope:** Internal & partner workspaces (`AgentDashboard`, `AgentFileWorkbench`, `AdminWorkspace`, `LogisticsWorkspace`, `FinanceWorkspace`, `PartnerWorkspace`, `ClientDashboard`, `ClientFileDetail`)
> **Inherits:** `design-system/obseka/MASTER.md`

Operational efficiency, scannability, and zero-ambiguity state tracking take precedence over decorative editorial composition on all authenticated workspace routes.

---

## 1. Layout & Density Overrides

- **Workspace Shell:** Switch from `1280px` editorial centering to a full-width app shell (`max-w-[1440px]` or fluid) with a persistent `240px` collapsible navigation rail (`hidden lg:flex`) and a `56px` sticky context header.
- **Compact Operational Density (`~7/10`):**
  - Reduce outer section padding from `48px–64px` down to `16px–24px` (`p-4 md:p-6`).
  - Use `12px–16px` grid gutters (`gap-3 md:gap-4`) and `16px–20px` panel padding.
  - Maintain `>= 44x44px` touch targets on mobile/tablet interactive controls despite tighter visual density.
- **Master-Detail Workbench:** On desktop (`>= 1024px`), pair scrollable request/dossier queues (`7–8 cols`) with a contextual detail workbench or slide-over inspector (`4–5 cols`) so coordinators can review briefs, assign partners, and inspect timelines without losing queue context.

## 2. Typography Overrides

- **Sans-Serif Primary Headings:** Replace large `Playfair Display` display headings with crisp `Inter` workspace headings (`1.25rem–1.5rem`, weight `600`, `tracking-[-0.01em]`). Reserve `Playfair Display` only if displaying a formal client-facing proposal preview header.
- **Mandatory Tabular Mono:** Enforce `JetBrains Mono` (`12px–13px`, `tabular-nums`) for all dossier references, mission IDs, SLA deadlines, invoices, and financial circuit totals.

## 3. Color & Surface Overrides

- **Suppress Ornamental Cream:** Use `Warm Paper` (`#FAFAF8`) as the app shell backdrop and crisp `White` (`#FFFFFF`) for data tables, workbenches, and forms—reserve `Soft Cream` (`#F5F0E1`) strictly for read-only contextual summaries or active row highlights.
- **Authority & Semantic Priority:**
  - `Trust Navy` (`#1E3A8B`) anchors primary operational actions (*Validate Proposal*, *Dispatch Mission*, *Approve Circuit*).
  - `Deep Sage` (`#4B572A` text / `#6B7B3C` fill with `#FFFFFF`) indicates completed milestones and confirmed partner assignments.
  - `Deep Gold` (`#854D0E` text on `#F5F0E1` or `#A16207` icon/border) flags *Pending Review / Awaiting Client* states.
  - `Deep Error` (`#B91C1C`) is reserved for overdue deadlines, blocked logistics, and failed validations.

## 4. Operational Components & Patterns

- **Restrained KPI Strip:** Maximum `3–4` high-signal summary metrics at the top of a workspace (e.g., *Active Dossiers*, *Pending Proposals*, *Missions Today*, *Urgent Alerts*) with fixed label/count widths so live updates never shift adjacent items.
- **Filter Toolbars:** Combine native `<button type="button" aria-pressed={...}>` domain/status filter chips with a `useDeferredValue`-backed search input (`<label>` or `aria-label` required).
- **Tables & Mobile Fallback:** Wrap all operational tables in `overflow-x-auto` (`max-w-full`) and provide clean stacked card rows below `768px`. Every row must carry a visible status badge (**icon + text**, never color alone).
- **Circuit Separation Clarity:** Visually group and label separated operational views (*Client*, *Agent*, *Partner*, *Logistics*, *Finance*, *Admin*) with explicit role headers and clear boundary dividers (`#E8E3D9`).
- **Dossier Timelines:** Render mission milestones vertically with explicit timestamps, responsible partner/role, and non-color state glyphs (`CheckCircle2`, `Clock`, `AlertCircle`).

## 5. Motion Overrides

- **Functional Only (`1/10`):** Disable all scroll-reveal animations and staggered list entrances inside operational views. Restrict `motion/react` exclusively to crisp `150ms` drawer/modal transitions and subtle `aria-busy` skeleton fades, respecting `reducedMotion="user"`.

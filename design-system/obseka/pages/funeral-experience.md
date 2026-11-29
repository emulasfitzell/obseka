# Funeral Experience Page Overrides

> **Project:** Obseka
> **Scope:** Urgent funeral requests, bereavement intake, memorial catalogue/repatriation info, and guestbook/tribute views (`EmergencyRequestView`, funeral flow in `ProgressiveRequestWizard`, `GuestBookPublicView`, funeral catalogue routes)
> **Inherits:** `design-system/obseka/MASTER.md`

Dignity, emotional stillness, human warmth, privacy, and effortless accessibility under stress take absolute precedence over visual flair.

---

## 1. Color & Emotional Tone Overrides

- **Suppress Celebratory Accents:** Do **not** use `Muted Gold` (`#A16207`) or terracotta/festive highlights anywhere on funeral or bereavement routes.
- **Restrained Quiet Palette:**
  - Ground: `Warm Paper` (`#FAFAF8`) and `Soft Cream` (`#F5F0E1`) for gentle sectioning.
  - Primary Ink & Controls: `Warm Ink` (`#171717`) and `Deep Taupe` (`#4A4A4A`).
  - Reassurance & Formalities: `Trust Navy` (`#1E3A8B`) for official administrative/repatriation guidance and primary submission controls; `Deep Sage` (`#4B572A`) sparingly for calm confirmation states (*"Your request has been received"*).
  - Gentle Error Tone: Keep `#B91C1C` for accessibility contrast on validation errors, paired with calm, supportive copy rather than alarming uppercase warnings.

## 2. Layout & Pacing Overrides

- **Unhurried Single-Column Focus:** Narrow interactive intake and reading containers to `max-w-2xl` or `max-w-3xl` (`672px–768px`) centered with generous vertical breathing room (`space-y-6` / `space-y-8`). Avoid dense multi-column sidebars or competing CTAs.
- **Immediate Human Reassurance Band:** Place a quiet, high-contrast human contact strip near the top of urgent funeral flows (direct 24/7 coordinator phone link + expected response timeframe) before asking a grieving family to complete multi-step digital fields.
- **Strict Content Isolation:** Never display family celebration, wedding, or corporate event cross-sell links, banners, or imagery on funeral or memorial pages.

## 3. Typography & Readability Overrides

- **Restrained Display Scale:** Reduce `Playfair Display` hero sizing slightly (`1.875rem–2.75rem`, weight `500`, `leading-[1.15]`) so headlines feel composed and respectful rather than poster-like.
- **Enhanced Body Legibility:** Bump primary instructional and form helper copy to `1rem–1.0625rem` (`16px–17px`) in `Inter` with `leading-[1.65]` to reduce cognitive strain for fatigued or elderly users.

## 4. Imagery & Media Overrides

- **Calm Stillness Only:** Use only quiet, dignified documentary imagery (soft daylight, understated florals, calm architectural spaces). Zero posed portraits with bright smiles, zero celebration motifs, zero stock urgency banners.
- **Optional Visual Mode:** Long intake forms and tribute/guestbook submission views should prioritize clean typography over large photography so key actions remain immediately visible above the fold on mobile.

## 5. Form, Privacy & Motion Overrides

- **Compassionate Progressive Intake:**
  - Group questions into gentle, clearly labeled steps (e.g., *Immediate Need & Contact -> Ceremony / Repatriation Context -> Preferences*).
  - Allow non-critical fields to remain explicitly optional (`"(Optional)"` in label text) and preserve entered state across steps.
  - Provide supportive, plain-language validation messages (*"Please enter a phone number or email so our coordinator can reach you"*).
- **Guestbook & Tribute Privacy:**
  - Clearly label visibility/moderation rules before a visitor posts a message in `GuestBookPublicView` (who can read it, whether family/coordinator moderation applies).
  - Never expose personal phone numbers, addresses, or dossier identifiers publicly on memorial or guestbook routes.
- **Near-Zero Motion (`0–1/10`):**
  - Disable all decorative scroll reveals, parallax, and hover scale transforms on funeral routes.
  - Use instant state rendering or minimal `150ms` opacity-only step transitions, strictly honoring `prefers-reduced-motion`.

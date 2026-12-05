---
version: alpha
name: HOMA
description: Persian-first AI furniture visualization and commerce
colors:
  story-olive: "#514B20"
  story-sage: "#819F9D"
  story-rose: "#EED1CE"
  story-wine: "#4B1822"
  story-header: "#C6C0AC"
  story-indicator: "#7D9ECE"
  brand-primary: "#E31E24"
  brand-secondary: "#F5E6D3"
  surface-page: "#F7F7F5"
  surface-default: "#FFFFFF"
  surface-elevated: "#FDFDFB"
  surface-muted: "#F2F2F7"
  surface-inverse: "#080808"
  content-primary: "#1A1A1A"
  content-secondary: "#6B7280"
  content-muted: "#9CA3AF"
  content-inverse: "#FFFFFF"
  border-subtle: "#E9E9E6"
  interactive-primary: "#111111"
  interactive-primary-hover: "#0B0B0B"
  interactive-primary-active: "#000000"
  destructive: "#FF383C"
  feedback-success: "#00312D"
  feedback-warning: "#FC6F20"
  feedback-error: "#5D0D02"
  feedback-info: "#0088FF"
  editorial-accent: "#9A8C74"
  editorial-stone: "#FAF9F6"
  editorial-charcoal: "#1C1C1A"
  editorial-paper: "#EEE8DE"
  editorial-sand: "#D9C6AE"
  editorial-terracotta: "#963916"
  editorial-cocoa: "#342C27"
  editorial-cream: "#F7F3EB"
  editorial-ink-muted: "#7A6A56"
typography:
  display:
    fontFamily: Vazirmatn
    fontSize: 48px
    fontWeight: 700
    lineHeight: 1.25
  heading-1:
    fontFamily: Vazirmatn
    fontSize: 36px
    fontWeight: 700
    lineHeight: 1.3
  heading-2:
    fontFamily: Vazirmatn
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.4
  heading-3:
    fontFamily: Vazirmatn
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.4
  heading-4:
    fontFamily: Vazirmatn
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: Vazirmatn
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  body-small:
    fontFamily: Vazirmatn
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: Vazirmatn
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.5
spacing:
  "0": 0px
  "1": 4px
  "2": 8px
  "3": 12px
  "4": 16px
  "5": 20px
  "6": 24px
  "8": 32px
  "10": 40px
  "12": 48px
  "16": 64px
  "20": 80px
  "24": 96px
  content-max: 1440px
  narrow-max: 680px
rounded:
  none: 0px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  3xl: 28px
  full: 9999px
components:
  button-primary:
    backgroundColor: "{colors.interactive-primary}"
    textColor: "{colors.content-inverse}"
    typography: "{typography.body-small}"
    rounded: "{rounded.md}"
    padding: 16px
    height: 36px
  button-primary-hover:
    backgroundColor: "{colors.interactive-primary-hover}"
  button-primary-active:
    backgroundColor: "{colors.interactive-primary-active}"
  card:
    backgroundColor: "{colors.surface-default}"
    textColor: "{colors.content-primary}"
    rounded: "{rounded.xl}"
    padding: 24px
  input:
    backgroundColor: "{colors.surface-default}"
    textColor: "{colors.content-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: 12px
    height: 36px
---

# HOMA Design System

## Build with the system

Run `npm run dev -- --host 127.0.0.1 --port 4174 --strictPort --open false`, then open `http://127.0.0.1:4174/design-preview.html`. Use the separate port to keep the catalog language preference isolated from app development. This dev-only entry uses the real components, fonts, and CSS with fixture data, without app providers, API calls, or service-worker registration.

| Need | Start here | Keep with the caller |
| --- | --- | --- |
| Basic action, text input, or card | `src/components/ui/` | Copy, page layout, routing, and task behavior |
| Label, hint, or validation for a single control | `src/components/ui/field.tsx` | Validation and the native input, textarea, or select |
| Collaboration inquiry in the SPA or a public document | `src/pages/Collaboration/PartnershipFields.tsx` | Submission state, page shell, and success view |
| Modal decision or contextual panel | `src/components/ui/dialog.tsx`, `sheet.tsx`, or `drawer.tsx` | Explicit title and description, safe dismissal, and a fallback focus target if the opener disappears |
| Fullscreen image or before/after comparison | `src/components/ui/image-comparison-dialog.tsx` | Image resolution and authorization, selected view, opener, and analytics |
| Pending work without known progress | `src/components/ui/loading.tsx` and `skeleton.tsx` | Localized status, request lifecycle, and a shape that matches the real content |
| Measured upload or operation progress | `src/components/ui/progress.tsx` | Accessible name, actual value and maximum; omit the value when indeterminate |
| Full content area is empty or failed to load | `src/components/ui/state-panel.tsx` | Localized text, heading level, retry, and navigation |
| One basket item on the page or in the drawer | `src/components/basket/BasketLine.tsx` | Basket state, API mutations, grouping, and checkout |
| Partial background failure or field error | Inline feedback near the affected control | Existing content, focus, and retry scope |

Search the catalog and existing imports before adding UI. Compose a primitive for one-off layouts; extract a pattern when two real callers share intent and behavior, not just appearance. Add a variant only for a named, supported difference (for example, drawer vs. full-page density). Replace the duplicates in the same change. A shared UI module must not depend on feature state or data fetching.

When changing shared UI, add a catalog example for affected states and a behavioral test for meaningful keyboard, accessibility, or state changes. Verify Persian RTL and English LTR, responsive wrapping at 320px, full labels, visible keyboard focus, and reduced motion where relevant. Catalog examples exercise components; they do not prove every screen meets these checks.

### Migration boundaries

- Use the content-width token where the shared 1440px cap is intended. Keep landmarks, gutters, and spacing local when they serve different layouts.
- Homepage editorial scroll, the Studio workspace and its photo/AI journey, and local Studio comparison tools have distinct interaction contracts. They use shared primitives where appropriate; keep their layout, motion, and domain controls local instead of adding variants to the component library.
- Public HTML remains readable without JavaScript. Share styles, content, and fields when both renderers need them; don’t force an authenticated shell or a portal into the static document.
- Layout and status are separate. A skeleton is decorative; announce pending work through a localized `LoadingStatus` or a persistent `LoadingAnnouncement`. Keep request handlers and focus management at the call site when content replacement changes where the user should land.

## Homepage redesign — 2026-11-16

### Second-section photographic narrative — 2026-11-17

The user's latest correction to `From Cluttered Living to HOMA Design.png`
supersedes the four-photo overview. Section two opens directly on the first
full-width photograph. The chapters are ordered right-to-left. Native vertical scroll advances into
the next photograph on the left across diagonal seams; the rail translates
right. Chapter navigation, arrows, swipes and reduced-motion scrolling follow
that same direction, without mirroring the photographs. Each chapter
has a reading pause; only its copy and HTML analysis/shopping overlays fade in
when it is in view. Preserve RTL Persian text. Keep just the site's existing
header, plus a connected five-step navigation and Studio CTA at the bottom;
do not introduce an additional HOMA header inside the section. Use the four
user-supplied photographs without regeneration. Responsive WebP compression
and CSS cover framing are permitted.

Desktop and mobile both start with a single full-width scene. Vertical scroll,
horizontal swipes, chapter links and arrows navigate the same sequence.
Reduced motion and short landscape screens use native horizontal scrolling
without scroll-driven movement. No fake prices or automatic measurement claims.
Use existing editorial cream/cocoa tokens and semantic inverse scrims.

The user's eight mobile screenshots supersede the previous split-hero concept.
The active entry is `HomeScrollExperience` with scoped `scroll-experience.css`.
Required patterns: three full-viewport room states revealed by native scroll with
stepped edges; a light frosted Studio preview with the cabin comparison and a shopping list of the visible design changes.
The floating header has 10px outer insets and 56px height. Section five is a
scroll sequence of four named examples. Each opens directly on a draggable
before/after image. Pair the design decision with one sourcing link to a
related product or a maker's quote page. Desktop uses a split layout and mobile
places the brief above the photograph. Short screens and reduced-motion users
can select examples without pinning. Keep routes,
tracking and translated labels intact. Generated room/product examples are
illustrative and do not represent a live model run or real catalogue offer.

This document defines design intent and usage. Its frontmatter is a portable
snapshot in the [DESIGN.md format](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md),
not a second runtime theme. For exact values use `src/styles/tokens.css`, and for
actual component variants use the source in `src/components/ui/`. Update affected
frontmatter when changing tokens. Page-specific visual contracts may extend the
shared system, such as the approved Studio workspace and homepage narrative;
they do not define new defaults for the rest of the app.

## Overview

HOMA is a Persian-first platform for visualizing furniture in a customer's
space, redesigning rooms with AI, exploring products, and purchasing from
stores. The primary audience uses Farsi on mobile devices; desktop, Arabic,
English, and Turkish remain supported.

The interface should feel calm, useful, and premium without becoming
decorative. It is image-led and warm-editorial: generous neutral surfaces let
room and product photography lead, near-black controls make actions clear, and
HOMA red supplies restrained brand emphasis.

Design priorities, in order:

1. Make the current task and next action obvious.
2. Preserve room and product imagery as the visual focus.
3. Make RTL behavior, loading, failure, and empty states feel intentional.
4. Reuse shared tokens and primitives before introducing local styling.
5. Prefer clarity and speed over ornamental effects.

### Studio discovery and progressive disclosure

Studio uses the Wayfair Next interaction benchmark recorded in
`docs/wayfair-next-ux-benchmark-2026-10-17.md`: a persistent room image beside
an independently scrollable desktop task panel, local alternative disclosures,
and a compact current-selection summary with a contextual mobile sheet. Keep
HOMA tokens and Persian-first copy; do not copy competitor branding or assets.
Only one of recommendations, analysis, basket or conversation is active at a
time. Optional guided intake edits the existing draft and never starts analysis
or fabricates a user message when a step is skipped.

Studio product recommendations use compact horizontal cards: complete product
image, short category, identity, price, and explicit basket and swap actions.
Open product details through the photo or name and display their descriptions
directly, without another disclosure. Keep product-specific feedback visible
on each main recommendation card, never on alternatives. Quantity controls
stay compact, with only the numeric stepper LTR; card content follows the active
language direction. Sourcing and layout sections use clear, readable item cards.
Keep
download, saved status, PDF and version/history tools in a single More disclosure.
Avoid duplicate hero utility buttons, conversation CTAs, recommendation headings
and selection sheets. External sourcing choices default to collapsed and never
show an error-image placeholder for a missing catalog image.
Alternatives and product-specific feedback open inline. Below 1200px the room
photo precedes the content and only the fixed bottom task navigation is visible;
desktop retains its image/sidebar layout and top task navigation. Above 1200px,
the task sidebar is clamped to 440–560px (34vw preferred), rather than stretching
to almost half of a wide monitor. The room image uses the remaining width.
Keep bottom
navigation fixed on the basket tab too, with safe-area and content clearance.

The connected Studio ends with one collapsed report for performance, prompts and
costs, available regardless of the active result section. Show measured timing
separately from reconciled billing; unknown costs must never imply zero. Keep
long technical documents behind disclosures, with readable LTR code blocks and
an explicit copy-full-text action that preserves prompt whitespace. Load private
report data only on expansion, and never generate an AI request to display it.

Offer a separate print/PDF report for the currently viewed design. Use A4 print
styles with before/after images, saved observed problems, proposed changes and
product lines. Distinguish selected products from recommendations and separate
layout work and execution services. Never print prompts, API costs or chat logs
in the customer report. Preserve full product imagery and mark missing images
and unknown prices explicitly; the report is not an invoice or a fresh quote.

Before the first result, show real findings as soon as the saved analysis is
available. Initial analysis reuses the original Studio `ProgressScreen` with
the uploaded room as a blurred background, the segmented journey, and live
service status. Live mode disables timed diagnostic claims and estimates. Do
not show educational cards or review steps until the initial analysis arrives.
After analysis, retain the interactive one-finding review. Never use
timer-driven completion percentages or diagnostic claims. Stop loading motion
on failure and respect reduced-motion preferences. Alternatives show up to ten
actual returned products, not duplicated placeholders. Analysis becomes
available. Keep the original room photo visible, present one observation and
its linked proposed change at a time, and let the user move back or skip the
review. Long explanations belong behind disclosure. Never fabricate a finding,
certainty score, user message, or artificial processing delay to fill this flow.

Reveal the saved positive diagnosis first when it exists, then let the user
explore the observations individually and their linked changes. Preserve the
current observation as later design data arrives. Announce a ready design in
the existing status area and promote the result action, without taking over
the user's reading. Use one short editorial reveal for the observation, the
ready announcement and the final room image; do not add a timed waiting screen.
On mobile, keep the status and navigation inside the viewport; only the reading
area scrolls. Opening the final design moves keyboard focus to its heading.

Image generation and product preparation continue during the review. A ready
result must be available immediately without requiring every finding to be read;
do not interrupt someone still reading. On the connected result page, show one
task section at a time: suggestions, analysis, or basket. Preserve the product,
service, sourcing, and invoice distinctions inside those sections. Optional
conversation must retain explicit user authorship. Reuse the saved mother
document for display rather than making another model call for narration.

## Colors

Use semantic roles rather than choosing colors by appearance.

- **Brand red (`brand-primary`)** identifies HOMA, selected brand moments, and
  rare emphasis. It is not the default button background and must not compete
  with product imagery.
- **Cream (`brand-secondary`)** adds warmth to secondary surfaces and
  highlights.
- **Near-black (`interactive-primary`)** is the default high-priority action
  color. Its hover and active tokens provide state changes.
- **Warm neutrals** form the page, card, modal, and muted surface hierarchy.
- **Content colors** distinguish primary, supporting, disabled, and inverse
  text. Use `content-secondary` for readable supporting copy. Reserve
  `content-muted` for non-essential decoration or inactive controls: its light
  value is only 2.54:1 on white. Do not reduce opacity on an entire state panel
  or row when it contains readable text or controls.
- **Feedback colors** communicate success, warning, error, and information.
  Always pair color with text or an icon.
- **Editorial colors** are reserved for the Studio result experience and other
  explicitly editorial surfaces. They are not a second global theme.

Dark mode may override semantic surface, content, and border tokens. Components
must use semantic tokens so the override works without component-specific
patches.

All normal text must meet WCAG 2.2 AA contrast. Large text and non-text controls
must meet their applicable WCAG thresholds. Check the rendered foreground and
background pair, including opacity and images.

## Typography

Vazirmatn is the default family and the source for the normative type scale.
Language-specific family overrides are:

- Persian (`fa`): Vazirmatn, RTL.
- Arabic (`ar`): Noto Sans Arabic with Vazirmatn fallback, RTL.
- English (`en`) and Turkish (`tr`): Inter with system fallbacks, LTR.
- Playfair Display may be used only for an existing editorial accent, never for
  controls, long text, or a new global heading style.

Use the semantic scale in the frontmatter or its matching CSS tokens. Keep
weights to 400, 500, 600, and 700. Use one clear page heading, preserve semantic
HTML heading order, and avoid uppercase transformations for Persian or Arabic.

Body copy defaults to 16px with a 1.5 line height. Text may shrink to 14px for
supporting copy and 12px for captions; interactive labels should remain
readable and must not depend on letter spacing for emphasis. Truncation is
acceptable only when the full value remains available through context or an
accessible disclosure.

## Layout

Use a mobile-first layout on the 4px spacing grid. Prefer Tailwind's existing
spacing utilities, which align with the canonical scale, over arbitrary values.
Use `1440px` for broad commerce and gallery content and `680px` for focused
forms, reading, and single-task flows.

Layouts must:

- Work from 320px wide without horizontal page scrolling.
- Keep the primary action visible or easy to reach on mobile.
- Use responsive grids that collapse to one or two columns before content
  becomes cramped.
- Reserve stable space for media to limit layout shift.
- Respect safe areas for fixed mobile controls.
- Use CSS logical properties or direction-aware utilities when placement has
  semantic meaning.

RTL mirrors navigation, reading order, drawers, progress direction, and
directional icons. Do not mirror product images, logos, media controls, phone
numbers, OTP fields, or other intrinsically directional content. Phone and
numeric-entry controls remain LTR.

## Elevation & Depth

Create hierarchy with surface color, spacing, and subtle borders before adding
shadow. Cards normally use `surface-default` over `surface-page`; popovers and
dropdowns use `surface-elevated`.

Use the existing `sm`, `md`, `lg`, and `xl` shadow tokens. Larger shadows belong
to modals, floating action surfaces, or direct-manipulation feedback—not every
card. Glass and backdrop blur are accents for transient overlays; content must
remain legible when blur is unsupported.

Overlays must use the shared z-index scale. Never add arbitrary values such as
`z-[9999]`.

## Shapes

The system is softly geometric. Use the radius scale consistently:

- `sm` and `md`: inputs, buttons, compact cards, and utility controls.
- `lg` through `2xl`: prominent cards, sheets, and media containers.
- `3xl`: exceptional hero or feature containers.
- `full`: avatars, chips, segmented controls, and icon buttons that are
  intentionally circular or pill-shaped.

Do not mix sharp and heavily rounded containers in the same component family.
Images should inherit the containing component's radius and clipping.

## Components

Use primitives from `src/components/ui/` and compose feature components around
them. Do not recreate a button, input, dialog, sheet, card, toast, or form
control locally when a shared primitive already fits.

### Buttons

- One visually dominant action is preferred per region.
- Primary actions use near-black with inverse text. HOMA red is reserved for a
  brand-led or specifically emphasized action.
- Secondary actions use a neutral fill or border; tertiary actions use ghost or
  link treatment.
- Icon-only buttons require an accessible name and a tooltip when the icon is
  not universally understood.
- Every button must define hover, focus-visible, active, disabled, and loading
  behavior. Loading must retain the label or an equivalent accessible name and
  prevent duplicate submission.

### Inputs and Forms

- Every input has a persistent label. Placeholder text is supplementary.
- Instructions appear before interaction; validation appears next to the
  affected field and is announced to assistive technology.
- Errors shown to users are in the active UI language. Persian is the default
  and English network errors must never leak into the interface.
- Keep entered values after recoverable errors.
- Use native input semantics and autocomplete attributes before custom widgets.

### Cards and Product Media

- Cards group related information; they are not decoration for every block.
- Product and room imagery keeps its natural subject visible through stable
  aspect ratios and `object-fit` choices.
- Product cards must provide product identity and price as text, not only inside
  an image. Interactive cards need a single clear hit area and visible keyboard
  focus.
- Before/after and zoom interactions must have keyboard-operable alternatives.

### Navigation, Dialogs, and Sheets

- Navigation exposes the current location and uses real links for navigation.
- Dialogs are for blocking decisions; sheets are preferred for contextual
  mobile tasks. Both need a visible title, focus management, Escape behavior
  when dismissal is safe, and focus restoration.
- Destructive confirmations state the object and consequence explicitly.

### Loading, Empty, Error, and Success States

Every data-driven surface defines:

- A shape-matched loading state that avoids layout jumps.
- An empty state that explains why it is empty and offers a relevant next step.
- A recoverable error with a concise localized message and retry path.
- A success acknowledgment proportional to the action.

Animation must never be the only status signal. Long-running AI tasks should
show understandable progress or staged status text without inventing precision.

## Do's and Don'ts

### Do

- Do use semantic Tailwind utilities or CSS variables from
  `src/styles/tokens.css`.
- Do update this file and `tokens.css` together when canonical design values
  change.
- Do reuse shared primitives and existing feature patterns.
- Do design Persian and RTL behavior as the default, then verify LTR languages.
- Do use Lucide icons at consistent size and stroke weight.
- Do keep visible focus on every interactive element.
- Do ensure pointer targets are at least 24×24 CSS pixels or satisfy the WCAG
  spacing exception; prefer 44×44 pixels for primary mobile actions.
- Do support `prefers-reduced-motion` by suppressing non-essential motion.
- Do test long translations, slow loading, missing images, empty data, and
  recoverable failures.

### Don't

- Don't add raw hex colors, arbitrary z-indexes, one-off shadows, or near-match
  spacing when a semantic token exists.
- Don't use HOMA red across large surfaces or for routine primary buttons.
- Don't create a competing page-level design system.
- Don't use color, animation, placeholder text, or icons as the only carrier of
  meaning.
- Don't hide focus indicators or rely on hover-only interaction.
- Don't mirror logos, media, phone numbers, or numeric inputs in RTL.
- Don't use pills for every container or heavy shadows for ordinary cards.
- Don't display raw backend, browser, or English error messages to Persian
  users.

Before merging UI work, verify token use, RTL and LTR layout, keyboard order,
focus visibility, contrast, responsive overflow, reduced motion, and all async
states.

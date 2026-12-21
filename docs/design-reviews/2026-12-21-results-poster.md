# Results poster review — 21 December 2026

## Scope

The completed-journey results experience was revised without changing routes, stored answers, scoring inputs, classifications, or share-card data.

## Implemented

- Flattened personality and score into one poster hero, with the score as the largest numeric element.
- Replaced outlined dashboard tiles with a dense 12-column desktop composition and two-column mobile stats.
- Consolidated result artwork into brand-palette gradient meshes with a shared grain treatment.
- Converted badges to horizontally scrollable chips and the category breakdown to a 48px disclosure row.
- Added a four-to-five-card reveal sequence with click, tap, Arrow keys, Space, Enter, Skip, automatic progression, count-up, and reduced-motion handling.
- Added a frosted mobile action bar and retained desktop actions inside the share surface.
- Removed repeated programme-memory copy from the visible share summary.
- Added result-specific scrollbar, background, hover, press, focus, and entrance treatments.

## Browser review

Requested viewport widths were exercised at 360, 390, 768, 1024, 1280, 1440, and 1920 CSS pixels. The browser test surface applies a 1.25 device scale and clamps its minimum rendered viewport, so its reported inner widths were 450, 487, 960, 1280, 1600, 1800, and 2400 respectively.

- PASS: no horizontal document overflow at any requested width.
- PASS: mobile hero, badge chips, two-column stats, and sticky actions remained readable and aligned.
- PASS: desktop hero maintained a stable left-aligned score and avoided title wrapping defects after correction.
- PASS: logo appears in the header on mobile and in the result hero on desktop, never both.
- PASS: reveal cards were visually inspected and keyboard progression was exercised.
- PASS: sticky action bar no longer inherits clipping or a transformed containing block.
- PASS: category disclosure, share controls, and visible focus affordances remain semantic controls.
- NOT VERIFIED: VoiceOver, NVDA, physical iOS Safari, and physical Android Chrome.

## Content and behaviour constraints

No result data, scoring rule, personality mapping, route, or persisted response schema was changed. The SLCian action continues to enter the existing challenge/rating route.

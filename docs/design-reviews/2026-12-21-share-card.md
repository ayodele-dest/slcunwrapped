# Share card review | 21 December 2026

## Scope

Added a locally generated portrait PNG recap card with optional nickname and score, plus the existing text-copy fallback. Only sanitised recap data enters the exporter. Private gratitude text and SLCian checklist selections are not accepted by the card contract.

## Verification

- 58 tests passed, including exact SVG dimensions, hidden-field omission and XML escaping.
- Typecheck, lint, production build and `git diff --check` passed.
- Browser-reviewed the controls at 390 x 844 and 1440 x 900.
- Downloaded an actual PNG through the browser and inspected it visually at full size.
- Verified the downloaded raster is PNG, 1080 x 1350 and 981,150 bytes for the exercised fixture.
- Verified the score toggle, responsive action layout, loading/success feedback and text-copy fallback controls.

## Privacy and limitations

- Nickname appears only when one was provided and the visitor keeps the include-name option selected.
- Score appears only for a rankable result and can be hidden.
- Reflection and legacy challenge answers are never passed to the card renderer.
- Native file sharing is not yet provided; download and text copy are the supported paths.
- Cross-browser and real-device download behaviour remains a release QA item.

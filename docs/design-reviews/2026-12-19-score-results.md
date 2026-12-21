# Score results review — 19 December 2026

## Scope

Connected the eligibility-aware scoring engine to the visitor recap. Programme attendance is represented as configured score items; live online and in-person participation earn equal credit. The optional SLCian Challenge is not passed into the score pipeline.

## Result behaviour

- A numeric score and rank appear only when the documented rankability rules pass.
- Unknown joining periods, guests, incomplete eligible prompts, and insufficient eligible content receive a supportive unranked result instead of a misleading number.
- Up to three earned badges are shown. Categories can be expanded for an accessible percentage breakdown.
- The score is labelled as a playful result based on eligible 2026 responses.

## Verification

- Automated: 52 tests passed; typecheck, lint, and production build passed.
- Browser: completed a ranked journey and inspected the rendered result at 390 × 844, 768 × 1024, and 1440 × 900.
- Checked heading hierarchy, contrast, card padding, responsive stacking, badge legibility, disclosure behaviour, progress completion, and keyboard-semantic controls.

## Outstanding content dependencies

- Event artwork remains on the existing graphic fallback until approved flyers are supplied.
- Several campaign records remain confirmed but not editorially approved; internal content safeguards remain unchanged.
- Share-card export is intentionally deferred to the next phase.

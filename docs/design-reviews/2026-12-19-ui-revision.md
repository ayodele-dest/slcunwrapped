# UI revision review | 19 December 2026

## Scope

Corrective review of the onboarding and story journey before further feature expansion. The review follows `SLC-Design-Governance`, the project governance merged into `AGENTS.md`, and the installed `ui-ux-design` skill.

## Design direction

The interface now uses an editorial split-screen campaign composition built around an original unfolding-year motif. Flat blue, gold, coral, cream and ink fields replace the former administrative panels and generic gradient treatment. Each onboarding prompt and memory question has its own screen. Chapter intermissions separate the story into programme memories, recall and life beyond Sunday.

No generic photography was introduced. Approved SLC photography was not present in the repository, so the implementation uses original geometry until permissioned assets are supplied. The supplied Moga files remain excluded because their bundled licence does not cover this public promotional use. See `docs/FONT_LICENSING.md`.

## Content and behaviour checks

- SLC Abuja and Other / Visiting are available as expression choices.
- Joining year choices cover 2019 through 2026, guest and unknown.
- The optional joining-month screen appears only for 2026 and uses month names.
- Pre-2026 members do not need a joining month for 2026 eligibility.
- Guest, unknown-year and 2026-with-unknown-month profiles are not treated as full-year for ranking.
- Mission, vision, values and history are represented in structured content with `approved: false` pending editorial review.
- Development and milestone terminology was removed from visitor-facing screens.

## Visual review record

Baseline captures at 390px and 1440px showed multiple onboarding questions inside a conventional bordered form, weak campaign hierarchy and navigation detached at the viewport edge.

First revised review covered 390 x 844 and 1440 x 900, including landing, expression, year, month and chapter-intermission states. It found two issues:

1. The mobile landing headline wrapped its final word onto an isolated line. The mobile display-size clamp was reduced.
2. The desktop campaign panel stretched with document height instead of remaining a viewport composition. Its desktop height was constrained to `100dvh`.

Final review must record the complete governed viewport matrix below after rerendering:

| Viewport | Status | Notes |
| --- | --- | --- |
| 320 x 568 | Passed with correction | Headline scale corrected; no horizontal overflow; primary action remains reachable by a short vertical scroll |
| 375 x 667 | Passed | Compact mobile intermission reviewed; no horizontal overflow |
| 390 x 844 | Passed | Landing, onboarding and intermission reviewed |
| 430 x 932 | Passed | Large-mobile composition and text bounds reviewed; no horizontal overflow |
| 768 x 1024 | Passed | Split tablet composition fits one viewport |
| 1440 x 900 | Passed with correction | Split layout reviewed; campaign stage fixed to the viewport |
| 667 x 375 | Passed with limitation | Landscape remains vertically scrollable; no horizontal overflow or unreachable controls |

## Automated evidence

The revised journey has unit coverage for conditional month routing, conservative unknown-period eligibility, pre-2026 eligibility and recap derivation. Test, typecheck, lint and production-build results are recorded in the delivery report and must pass after the final visual corrections.

## Limitations and remaining review

- Screen-reader walkthrough and real-device testing are not yet verified.
- Exact 200% text zoom and operating-system reduced-motion emulation were not available in this review environment. Reduced-motion CSS and the runtime animation guard are present, but manual verification remains required.
- Final personality, badge, scoring result and share-card screens remain Milestone 3 work. The current recap only displays values directly derived from the visitor's answers.
- Editorial approval, currentness review and image usage permission remain external content gates.

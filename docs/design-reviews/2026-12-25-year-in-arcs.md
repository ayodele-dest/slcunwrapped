# Year in arcs review | 25 December 2026

- Change: new visual direction across every screen and the share card. One stylesheet replaces `globals.css` plus `responsive-fixes.css`.
- Primary focal point: the question on question screens, the result on reveals. One primary action per screen.
- Browser: the desktop app's Chromium pane, using emulated sizes.

| Area | Result | Evidence |
|---|---|---|
| Hierarchy and typography | PASS | Screens inspected at 390x844 and 1440x900 |
| Responsive layout | PASS | 17 screens measured at 320x568, 390x844, 768x1024, 1440x900 and 740x360: no page overflow, clipped text or targets under 44px |
| Accessibility and contrast | PASS with limits | axe WCAG 2 A/AA at 390 and 1440 found no violations; a planted contrast fault was detected. axe could not judge some text over artwork |
| Interaction | PASS | Scripted run from landing to results, with back, skip and the full SLCian Challenge |
| Long and empty content | PASS | 30-character nickname, unranked result, one theme remembered, hidden name and score |
| Result export | PASS in Chromium | Actual PNG inspected: 1080x1350, web font embedded |
| Reduced motion | NOT VERIFIED | Rules are in place, not exercised with the setting on |
| 200% text zoom, 430x932 | NOT VERIFIED | |
| Real phones, Safari, screen readers | NOT VERIFIED | Safari font embedding in the exported card needs a real check |

The short-screen rules, long-name sizing and recap row widths changed after the measured sweep. The first two were rechecked by screenshot.

## Defects fixed
- Personality names broke mid-word on phones.
- The fixed header covered desktop questions, and the recap header lost its margins.
- The reflection counter collided with its note.
- SLCian screens showed two navigation bars. The outer Continue could reach the rating without saving it as completed.
- The Poster card design ran its last line off the bottom edge.
- The share card printed "0 programme memories" because that screen no longer exists.

## Behaviour changes
- Results no longer advance on a timer, in line with "No forced autoplay" in DESIGN.md.
- "Prefer not to answer" moves straight on for typed questions too.
- Hiding the score on the share card also hides theme recall.

## Follow-up: challenge order and share cards
- The SLCian Challenge now comes before results. Saved visits on the old rating screen open the results.
- All 15 design and colour combinations were exported as PNG and inspected. Poster was then corrected and rechecked in the live preview.
- Card text bounds were measured in all three designs with a 30-character nickname: nothing crossed the 64px side margin.
- axe found no violations on the recap at 320, 390 and 1440.
- The share button was tested with a simulated share sheet: it passes one PNG and no text. The real share sheet is NOT VERIFIED on any phone.
- Copy as text was removed at the user's request.

## Follow-up: personalities, badges and two questions
- Ran the two questions through to the recap at 390x844, typing the mission and vision on the keyboard.
- Fixed: typed answers were marked on their first letter, so they always scored zero.
- Fixed: question titles ran over the corner arcs. Measured clear on 10 screens at 320, 390 and 1440, with no overflow, small targets or axe violations.

Status: OPEN until the unverified rows are checked.

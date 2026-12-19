# Content management and confirmation workflow

## Source hierarchy
1. Latest explicit user/team confirmation of occurrence, names and dates.
2. Approved SLC publicity, event records, official flyers and statements.
3. SLC 2026 planning calendar, for candidate discovery only. Several programmes were rescheduled or may not have held.
4. Prior conversation notes, drafts and ideas, never definitive if uncertain.

## Status definitions
- confirmed: occurrence or wording explicitly supplied/verified. Still requires approved=true before production use.
- provisional: plausible but wording, occurrence, dates, scope or evidence are uncertain. Hidden from public quizzes and scoring.
- likely_cancelled: user indicated likely did not hold; exclude pending decision. Not the same as proven cancellation.
- cancelled: explicitly verified cancellation; exclude.
- upcoming: has not taken place by cut-off; exclude until confirmed.
- pending: no authoritative wording or data; hidden.
For every record keep actual dates separate from planning dates, source notes, scope, and scoreEligible. A reschedule is recorded by actualDate differing from scheduledDate with confirmed status, not a second event. Use month only if exact date unavailable.
Approval flag is editorial approval, distinct from factual confirmation; confirmed records in this draft are not automatically publication-approved. Have designated SLC editor mark approved=true after review.

## Updating content
1. Receive new information (event flyer, list, text or church statement).
2. Identify existing record by stable ID, update exact title/date/wording, scope and audience.
3. Record provenance and status; do not delete a provisional record simply because it is unverified.
4. Mark approved only when explicitly approved for inclusion.
5. Add quiz question or accepted aliases only from the verified source. Avoid ambiguous distractors, duplicate facts and future event questions.
6. Ensure source event/theme is confirmed and approved and the question is independently reviewed.
7. Validate JSON, references, answer keys and score bounds; bump contentVersion and record change before releasing.
8. Never retroactively recalculate completed scores silently; pin result to contentVersion.

## Currently outstanding
- Confirm exact January theme: Focus vs Theme Focus; February official wording or two accepted formulations.
- Obtain editorial approval for the supplied mission, vision, core values and history wording before enabling it in public scoring.
- Confirm final list of global programmes that actually held, dates, titles, audience and access.
- Confirm Lagos Night of Wonders and first anniversary, Ibadan Night of Wonders, UK Night of Wonders; verify dates and whether anniversary is separate.
- Confirm whether any internal HQ alias should remain in source metadata. The selectable public-facing name is SLC Abuja.
- Confirm whether targeted programmes were global or expression/audience specific.
- Confirm guest ministers only after their appearances are verified; obtain approved programme flyers and photographs.
- Church declarations are removed from critical path. Guest statements/sermon excerpts optional, no publication without exact approval.
- Upcoming Christmas Carol and Ibadan anniversary are excluded until they actually occur and are approved. Workers Hangout unknown. Departmental retreats lack records; omit. No announced cancelled-programme list; skip.
- Decide final public content cut-off and launch date; draft cut-off is 19 Dec 2026 for planning only.
- Approve original campaign branding, cards, score rubric, and deployment URL.

## Source notes and asset naming
Use content IDs for filenames, e.g. wots-2026-flyer.webp, wots-2026-photo-01.webp. Store asset source/usage permission, alt text, optional focal point. No unauthorised copying or stock photo masquerading as SLC.

## Change log
| Date | Change |
| --- | --- |
| 2026-12-19 | Initial draft using user-provided annual/monthly themes, calendar candidates and corrections. Editorial approval not assumed. |
| 2026-12-19 | Added supplied SLC DNA mission, vision, values and history as confirmed but not editorially approved records. Added SLC Abuja and Other / Visiting expression choices. |
| 2026-12-19 | Added the user-confirmed SLC Global seventh-anniversary source and the 28-item SLCian Challenge. The anniversary remains unscored and unapproved until its relationship to Annual Convention is resolved. January and February theme prompts were made inactive pending exact wording. |

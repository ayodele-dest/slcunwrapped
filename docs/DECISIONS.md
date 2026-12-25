# Decision register

## Confirmed by the user
- Campaign concept: interactive global SLC year recap with participation checklist, monthly theme recall, scores and personalised shareable cards.
- Annual theme: Kingdom.
- December official theme: Finishing Strong; focus was WOTS and Thanksgiving, so do not score it as a monthly theme.
- Include mission and vision completion challenges only once official wording is supplied.
- Scope is all SLC, not specifically Lagos. Selectable expressions include Lagos, Ibadan, UK, SLC Abuja, SLC Online Church and Other / Visiting.
- Trybe Sunday happened last Sunday of August (30 Aug 2026).
- Pastors Appreciation Sunday occurred in October; exact day pending.
- Wind of the Spirit occurred 11 December, not 5 December.
- Annual Thanksgiving held the Sunday after WOTS, 13 Dec per the user's recollection; date is provisional until explicitly verified.
- Leadership Conference, Workers Appreciation Dinner and Mothering Sunday likely did not hold; do not score.
- Ibadan first anniversary has not happened as of the conversation. End-of-year and unknown local programmes are not launch blockers.
- Night of Wonders occurred/was referenced for Lagos, Ibadan and UK; final dates require confirmation.
- Guest ministers and programme assets will be gathered. Declarations, unknown departmental retreats and detailed evangelism records are not critical.

- Visual direction: Year in arcs, chosen on 25 December 2026 over Wrapping paper and Light the tree. The campaign look is not limited to Christmas.

- Results are the end of the journey. The SLCian Challenge comes before them, stays optional, and its rating appears in the results and on the share card. It still does not affect the main score.
- The lowest SLCian rating (0 to 9) is "Just Getting Started", agreed on 25 December 2026, so it no longer repeats the lowest score rank, "The Story Continues".
- People share an image, not text. The card carries the SLC Experience logo and offers a few designs and colours.

- Personalities and badges: 11 and 12, as listed in PERSONALISATION.md, supported by two optional unscored questions. No programme badges.
- Typed answers are marked on the text present when the visitor first continues, not on the first letter typed.

## Proposed implementation defaults (require review)
- SLC Unwrapped 2026 as working name.
- 3-5 minute mobile-first flow, no compulsory account, no individual leaderboard.
- Global core score 25/20/20/15/10/10; eligibility-adjusted formula.
- Live physical and online equal; local programme memories unscored.
- Score labels and personalities in SCORING.md and PERSONALISATION.md.
- Initial content cut-off 19 December 2026, final release cut-off to confirm.
- Next.js / React / TypeScript, local-first, no analytics unless approved.
- Original editorial visual identity; no exact Spotify imitation.
- Minimum score evidence thresholds and export dimensions are proposed, configurable defaults.

## Outstanding decisions
| ID | Question | Default until resolved |
| --- | --- | --- |
| D01 | Official campaign name and public URL? | Working name; no fabricated URL on cards |
| D02 | Approved visual identity and brand assets? | Year in arcs chosen by the user; colours and typeface still need SLC approval |
| D03 | Is Abuja/HQ a distinct selectable expression, and exact naming? | Resolved for the experience as SLC Abuja; retain approval=false until editorial review |
| D04 | January and February exact themes? | Unscored/hidden for production until clarified |
| D05 | Final programme list, audience and dates? | Confirmed/approved registry only |
| D06 | Exact mission, vision and acceptable variants? | Supplied manual wording integrated as confirmed; keep approval=false until editorial review |
| D07 | Final cut-off and launch date? | Draft cut-off 19 Dec |
| D08 | Approved scoring/rank labels and minimum evidence? | Implement as configurable proposals |
| D09 | Data collection/analytics, consent and retention? | No server-side answers; analytics off |
| D10 | Hosting and production ownership? | Do not deploy without destination |
| D11 | SLC tagline and additional church facts verified? | Pending. No scoring guessed wording. |
| D12 | Final local event names/dates and guest ministers? | Provisional, excluded from score |
| D13 | Is SLC Global 7th Anniversary the same event as Annual Convention? | Keep the anniversary as a confirmed, unapproved, unscored source record; never count both until resolved |

Update this register when a decision is made, and record which documents or data files change.

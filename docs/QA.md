# QA and release acceptance

## Test matrix
| Scenario | Expected |
| --- | --- |
| Full-year regular member | All approved eligible global items, valid score when thresholds met |
| Joined July | No Jan-Jun programme or theme penalty |
| Joined last Sunday/December | Unranked New Chapter, actual recap still available |
| Guest/unknown join period | Unranked; no fabricated denominator |
| Online-only | Live online receives same credit as live physical |
| Multiple expressions, watch centre | Global event counted once; optional local memories separate |
| Local-only programme | Outside main score, shown only if approved and relevant |
| Worker vs non-worker | No automatic worker credit or penalty for inaccessible events |
| Targeted event with unknown eligibility | Excluded from score |
| Unverified, cancelled, upcoming programme | Hidden from production, not in denominator |
| Rescheduled programme | Actual date used, not old date; no duplication |
| December theme | Visible in recap if approved; never scored |
| Jan/Feb ambiguous wording | Hidden from production until resolved |
| Mission/vision pending | No fake statement or question; category handled transparently |
| All eligible answered 0 | 0 only if rankability rules met; supportive copy |
| All eligible answered full | 100 only if rankability rules met |
| Missing category | Proportional reweighting; no divide by zero |
| No eligible categories | Unranked, no numeric score |
| Explicit skip in scored eligible item | Earns 0 if choosing score; cannot become N/A |
| Unanswered required item | Provisional; resume or finish without score |
| Knowledge repeated after feedback | First attempt remains; no additional points |
| Theme text punctuation/case | Accepted aliases and normalization work |
| Wrong essential mission phrase | Not accepted; no permissive fuzzy score |
| Equal personality signals | Chosen preference tie-break or stable ordering |
| No meaningful personality evidence | New Chapter or fallback; no unsupported label |
| All-badge with 0 eligible items | Not awarded |
| Multi-answer duplicate | Stable IDs deduplicated; capped raw score |
| Changing membership profile | Recompute eligibility; obsolete answers ignored |
| Refresh in middle | Resume same content version and correct step |
| New content version | Safe reset/migration, no obsolete grading |
| Invalid local storage | Recover gracefully; no crash |
| Storage disabled | In-memory flow with transparent caveat |
| Long name, markup or inappropriate input | Safely render plain text, cap length; optional skip |
| Empty optional reflection | Omit copy/card element |
| Private testimony | Not on share output without explicit opt-in |
| Score hidden | Score absent in both preview and exported image |
| Reduced motion | All controls/results usable without animations |
| Small phone, keyboard, zoom | No clipping, hidden buttons, or page overflow |
| Slow network | Core question text works without media |
| Export unavailable | Retry and text/link fallback |
| User restarts | Clear old progress only after confirmation |

## Numerical fixtures
- Weights sum to 100.
- All six category ratios 0.8, 0.9, 0.7, 1, 0.5, 0.6 -> 78.
- Same but community is truly inapplicable -> 80.
- Same but community eligible and skipped -> 72.
- Verify rank boundaries 39/40, 59/60, 74/75, 89/90, 100.
- Do not assign rank when evidence thresholds fail even if raw ratio equals 1.
- Unknown, negative, over-max or duplicated input must not create a score outside 0-100.
- Check date boundaries and same-month join handling.
- Confirm source references point to real records; every enabled quiz has an approved unambiguous correct answer.

## Manual walkthrough
On Android-like 360px and iPhone-like 390px widths, tablet and desktop: complete at least full-year online and mid-year physical scenarios. Try guest and insufficient data. Follow back, refresh, verify keyboard navigation, focus, feedback and result accessibility. Test 320px, text zoom and reduced motion. Check result preview/export against actual answers. If a target device/browser is unavailable, report limitation.

## Release checklist
- [ ] SLC editor confirmed and approved content, scope, brand and final cut-off.
- [ ] No placeholders, guesses, future programmes or draft content in public route.
- [ ] All production quiz answers verified; optional mission/vision hidden or completed.
- [ ] Eligibility/scoring/badges/personality tests pass.
- [ ] Accessibility and responsive checks performed.
- [ ] Result cards contain only approved/selected data and correct campaign URL.
- [ ] Lint, typecheck, test and production build pass, or blocking issue fixed.
- [ ] Local reset works, no sensitive response logging, analytics disabled unless approved.
- [ ] Deployment link works on mobile, error states and fallback checked.

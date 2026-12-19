# Scoring specification | proposed v0.1

These are implementation defaults from the discussion, not a church-approved rubric. Keep configurable and testable. The score represents self-reported participation and factual recall, not spirituality or commitment. No individual leaderboard.

## Weighting
| Category ID | Category | Weight |
| --- | --- | ---: |
| programmes | Major global programmes | 25 |
| regular | Regular service and related engagement | 20 |
| themes | Monthly themes (Jan-Nov only) | 20 |
| identity | SLC DNA and identity | 15 |
| trivia | Programme/general factual trivia | 10 |
| community | Community and additional engagement | 10 |
| TOTAL | | 100 |

## Eligibility
- Freeze a published content version and cut-off per session.
- A scored item must be confirmed, approved, on or before cut-off, and have a positive max score.
- Programme items must be global and completed. No score for expression-only milestones, worker-only or targeted events unless a later approved eligibility model explicitly supports them.
- Attendance mode does not determine eligibility for global events. If a programme is only accessible to certain people and eligibility cannot be established, exclude from global score.
- Date-based membership: when user knows join month, include months from the join month onward. For an event earlier in that same month, ask "Had you started participating by this event?" if date is known; a verified no excludes it. If a profile says joined after event, automatically exclude it.
- Unknown joined date: do not infer January membership. Offer unranked guest-style experience; user may still answer optional factual questions.
- Explicitly missed eligible events score 0; unanswered required scored prompts keep result provisional. An explicit "Skip / prefer not to answer" on an otherwise eligible scored item is 0 if user chooses to receive a rank. Explain this before final submit, and offer a no-score mode.
- Not applicable is computed from profile + content, not a free way to drop missed eligible events.
- Never ask users to disclose health reasons for not fasting, work difficulties, finances, etc.
- If the whole user has no eligible scored items, show no numeric score. No arbitrary 0 or 100.
- Do not fabricate denominators. Incomplete draft categories can be absent in preview, but require approval before production.

## Raw points per eligible item
Standard one-event attendance: physical live, live online or watch centre = 10; replay = 7; highlights = 3; missed = 0. One status per event; if both live and replay selected, use highest single credit.
Multi-session events, where verified and asked: all sessions = 10, most = 8, some = 5, replay only = 4, highlights only = 2, none = 0. Never ask both full event and session scores. Default to standard attendance for MVP when session details are missing.
Recurring programme participation (e.g. prayer): throughout = 10, most = 8, some = 5, few = 2, none = 0. Use prayer participation rather than measuring food restriction; keep fasting voluntary and unjudged.
Regular frequency: almost every week/regularly = 10, most weeks = 8, sometimes = 5, rarely/a few times = 2, none = 0.
Message engagement: often = 10, occasionally = 5, once = 2, none = 0.
Community actions: regularly = 10, at least once = 5, not this year = 0. Worker status never yields points on its own.
Themes and standard factual questions: correct = 1, incorrect or explicit skip = 0. One scoring item per fact. Scoring must not reward repeated attempts.

## Mission and vision
Wait for exact official wording and accepted phrases. Default one fixed difficulty fill-in challenge each, correct = 1. For multi-blank approved questions, raw points = number of correct essential blanks; maximum = number of blanks. Accept explicit spelling variants, normalized whitespace, case and punctuation; maintain manually reviewed aliases. Do not use open-ended AI evaluation or permissive fuzzy matching. No credit for essential missing or wrong words. Optional harder challenge may unlock a badge but adds no overall points.

## Formula
For each category with at least one eligible scoring item:
- rawEarned = sum of its allowed item scores
- rawPossible = sum of max scores for eligible items
- ratio = rawEarned / rawPossible
- weighted = ratio * configured weight

Total = 100 * sum(weighted for applicable categories) / sum(applicable weights).
Keep full precision until the final display. Round to nearest integer once; use the displayed integer for rank thresholds. Return a category breakdown, eligibility counts, provisional status and reasons for exclusions. Do not divide by zero.

Example with all categories applicable: ratios [0.8, 0.9, 0.7, 1, 0.5, 0.6] yield 20+18+14+15+5+6 = 78/100.
Example if community has zero eligible items: same remaining ratios give 72/90*100 = 80. Identify the excluded category. A user who intentionally skips community questions has eligible items, so does not get this reweighting.

## Sufficient evidence and ranking
Proposed launch default: rank only for known join period, at least 2 distinct eligible calendar months through cut-off, >= 3 applicable categories, >= 8 eligible scored items, and all required prompts answered or explicitly skipped. User can choose no-score mode. These thresholds are tunable proposals, not approved facts. If insufficient: display "The New Chapter" for recent joiners; otherwise "Your story is still unfolding." Show actual recap stats without a numeric rank. For incomplete sessions, offer resume rather than a misleading final score. Guest/non-member mode is unranked.
During development, "preview" results may expose category calculations, clearly labelled, not a publishable rank.

## Ranks (proposed)
| Display score | Label | Copy |
| --- | --- | --- |
| 90-100 | SLC Hall of Fame | At this point, your 2026 needs its own SLC documentary. |
| 75-89 | Certified SLC Original | You showed up and made some incredible memories. |
| 60-74 | The Familiar Face | You were part of the story this year. |
| 40-59 | The Journey Maker | Every moment added something to your story. |
| 0-39 | The Story Continues | So many beautiful moments are still ahead. |

Show rank only as a playful label. User may download a card without score. Avoid language about faith levels, top percentiles, superiority or verified attendance.

# Product requirements | v0.1

## Objective
Give every SLC participant a fun, nostalgic, personalised recap of 2026, encouraging them to remember what happened, celebrate God, reflect on their journey and share a card inviting friends to participate.

## Audience
All expressions worldwide, SLC Online Church, multiple-location participants, workers, non-workers, guests and recent joiners. The user supplied Lagos, Ibadan, UK and online. Abuja/HQ naming and inclusion are pending confirmation. Never make local participation a prerequisite for a global score.

## Experience
- Standalone mobile-first campaign, approximately 3 to 5 minutes with optional sections.
- Start without an account; optional nickname, expression(s), when joined, and mode of participation.
- Personal programme checklist, monthly theme memory, SLC DNA (mission and vision completion), verified trivia, beyond-Sunday engagement, unscored reflection and fun questions.
- Results: programme count, correctly recalled themes, personalised personality, badges, overall score/rank when supported, and optional "year in one word".
- Result cards can be downloaded or shared; use actual answer data.
- Local save/resume, clear restart, back navigation, accessible progress.

## Core requirements
| ID | Requirement | Priority |
| --- | --- | --- |
| P01 | Responsive intro and accessible onboarding | MVP |
| P02 | Conditional question renderer with checklist, choice, and typed fill-in | MVP |
| P03 | Global, eligible, verified programme participation | MVP |
| P04 | Monthly theme recall, excluding December from score | MVP |
| P05 | SLC DNA challenge, gated on exact approved statement wording | MVP if data received |
| P06 | General programme trivia with verified answer key | MVP |
| P07 | Engagement, fun preference and optional reflection | MVP |
| P08 | Eligibility-aware, deterministic scoring and ranks | MVP |
| P09 | Deterministic personality and eligible achievement badges | MVP |
| P10 | Animated result sequence with reduced-motion alternative | MVP |
| P11 | Downloadable personalised PNG, share and copy-link fallbacks | MVP |
| P12 | Versioned content and validated publish status | MVP |
| P13 | Local session recovery and reset | MVP |
| P14 | Additional expression-specific memories | Optional, unscored |
| P15 | Anonymous aggregate campaign statistics | Later, separate approval |
| P16 | Audio trivia, visual timeline, friend challenges, admin dashboard | Later |

## Non-goals for initial release
Public rankings, competition about faith, mandatory sign-in, gathering contact details, actual church attendance tracking, user accounts, email reminders, public testimonies, rankings by expression, and a heavy media archive.

## UX and outcomes
Let users see results even if they are unranked. Never label someone a bad Christian. Show that points are derived from reported experiences and memory and that scores are only for fun. Use the smallest number of prompts needed; checklists group multiple events and avoid repetitive screens. Provide corrections after knowledge responses and preserve first-attempt scoring.

## Success criteria
- User can complete from a small mobile screen without assistance or sign-in.
- All published questions use approved data and never require knowledge of a different expression.
- Unconfirmed and future programmes never affect results.
- Results remain consistent across refresh/back navigation; save/export works on supported devices; fallback works otherwise.
- A new content editor can update a programme or theme using stable IDs without modifying scoring components.
- Production readiness requires approval of content and brand, scoring policy, accessibility, functional tests and deployment link.

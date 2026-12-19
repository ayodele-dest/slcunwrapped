# SLC Unwrapped | Agent Instructions

## Mission
Build SLC Unwrapped 2026, a mobile-first interactive retrospective for Supernatural Life Church (SLC), covering all expressions and online members. It celebrates the year of Kingdom through programme participation, knowledge, personal memories and optional sharing. It is entertainment and reflection, not an assessment of spiritual maturity.

## Before making changes
1. Read README.md and this file.
2. Read docs/PRODUCT.md, docs/EXPERIENCE.md, docs/SCORING.md and docs/CONTENT_WORKFLOW.md before changing product behaviour.
3. Read docs/DESIGN.md before UI work, docs/ENGINEERING.md before architecture work, and docs/QA.md before declaring work complete.
4. Inspect content/2026.json and content/questions.json. Treat their statuses as authoritative for inclusion, not the legacy planning calendar.
5. Read docs/DECISIONS.md for unresolved choices. Do not silently convert proposals into approved church facts.
6. Check existing implementation, git status and project scripts before editing. Preserve unrelated changes.

## Non-negotiable product rules
- Build one global SLC experience. Do not assume a Lagos-only audience.
- Use an original visual identity. Do not clone Spotify Wrapped's proprietary design.
- Keep church facts accurate. Never invent themes, dates, ministers, quotations, attendance totals, mission/vision wording or photographs. Pending content may appear only in clearly labelled internal previews.
- Include only confirmed, completed, approved programmes or questions in production scoring. Exclude future, cancelled, likely-cancelled and unverified items.
- December's theme is Finishing Strong, but December was primarily WOTS and Thanksgiving focused; do not score the monthly theme.
- Do not penalise someone for an ineligible event, expression, worker-only activity or period before joining. Online and physical live participation receive equivalent credit.
- Distinguish eligibility, missing answers, explicit non-participation and skipped answers. Never let users manufacture a perfect score by removing missed eligible questions.
- Personal faith, testimony, giving, health, life outcomes and prayer/fasting capacity are not measures of spiritual merit. No public individual leaderboard. Scores are self-reported engagement and knowledge, for fun.
- Reflection answers, nickname, and share actions are optional. No compulsory sign-in. Do not collect names, phone numbers, emails, precise location, or sensitive testimony on a server by default.
- Every result and share card must accurately distinguish actual selections from calculated results. Never claim a member is in the top percentile without a verified population and calculation.
- Text and UI should use concise, friendly British/Nigerian English, no em/en dashes, and respectful humour. Match official event names once verified.

## Implementation principles
- Prefer a small, testable, config-driven MVP. Implement deterministic pure scoring, eligibility, personality and badge functions separate from UI.
- Use stable IDs for content, results and answers. Do not hardcode event names, themes, answer keys or weights into components.
- If no code exists, use Next.js, React, TypeScript, and CSS or Tailwind as an initial recommendation. If an existing repo uses a suitable stack, keep it. Avoid unnecessary dependencies.
- Start with client-side state, local save/resume, accessible forms, and client-side card export. Backend, analytics and testimony storage are out of scope unless separately approved.
- Validate content and answer schemas. Sanitize text and cap lengths. Handle interrupted, outdated or corrupted saved sessions.
- Show actual progress, include back/skip where sensible, prevent duplicate submissions, preserve answers on back navigation, and expose retry/reset.
- Ensure keyboard navigation, visible focus, sufficient contrast, text resizing, accessible labels, reduced motion and low-bandwidth behaviour.
- Build responsive at 320px and up. No horizontal page overflow. Do not depend on audio/video for core functionality.
- Use only approved SLC materials or licensed/original artwork. Use plainly labelled placeholders in development. Do not use unrelated church photos as if they depict SLC.
- Run project lint, type checks, unit tests and production build as applicable. Test edge cases from docs/QA.md. Report checks actually run and limitations.

## Working process
1. Select the next small milestone in docs/DEVELOPMENT_PLAN.md.
2. State assumptions and blockers; ask only when genuinely needed.
3. Make the smallest coherent implementation with tests.
4. Verify with representative fixtures and mobile layouts.
5. Update the README, relevant docs and content change log if decisions change.
6. Summarise changes, exact test results, known missing content and next step.

## Done means
The scoped milestone works, tests pass or failures are disclosed, content is not misrepresented, no secrets or sensitive data are committed, and the next agent can understand/change the work. A preview can ship with mock data; a public release cannot expose mock church facts or rank users from hidden/insufficient data.

## Mandatory design governance
For every UI implementation or modification, read docs/DESIGN.md, docs/UI_UX_RULES.md, docs/DESIGN_TOKENS.md, docs/COMPONENT_STANDARDS.md, docs/DESIGN_QA.md and docs/DESIGN_REVIEW.md before coding. Treat design quality as a functional acceptance criterion. Use shared tokens and reusable components. Identify hierarchy, spacing, responsive behaviour and interaction states before implementation. After implementation, render and visually inspect the interface with available browser tools, fix discovered issues, rerun checks and record evidence. Screenshots, automated tests and code inspection complement one another. Never mark a visual gate passed solely from successful compilation or code inspection.

These files govern implementation quality rather than defining a new campaign identity. Preserve accessibility, functional correctness, approved brand direction and prior product decisions. Document material conflicts and request guidance rather than silently overriding them.

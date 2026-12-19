# Development plan | Rapid launch

Development can begin immediately while content is being verified. Public release waits for content and approval gates. This plan is a proposed three-day sprint, not a guarantee.

## Milestone 1: Foundation and domain logic
- Inspect repository and choose suitable tooling; scaffold if empty.
- Build validated content loader, separate internal preview and public filtering, stable types and schema.
- Implement eligibility, score, rankability, text grading, personality and badges as pure functions.
- Implement unit tests for score and eligibility scenarios from QA.md.
- Create development fixtures clearly marked mock; never persist invented SLC facts in production data.
- Add npm/pnpm scripts for dev, lint, typecheck, test and build according to project tooling.
Acceptance: domain test output and schema validation; no unapproved items scored.

## Milestone 2: Journey and initial design
- Build landing, onboarding, programme checklist, theme quiz, identity/trivia gates, regular/community, optional reflection.
- Add accessible controls, progress, local save/resume, back, reset, reduced motion and error states.
- Use original provisional visual system with content fallbacks; no imitation of other proprietary UI.
- Add integration tests for profile changes, preview flow, and empty content.
Acceptance: end-to-end journey works using confirmed/approved content or clearly labelled internal fixtures, including unranked guest.

## Milestone 3: Result and sharing
- Implement recap, personalities, badges, score and unranked screens.
- Implement accurate story sequence and summary; only show derived numbers.
- Build share card portrait preview, export, optional hide name/score, native share and fallback.
- Validate card with long text and small phone.
Acceptance: complete test flow, saved image reflects exactly what preview shows, share fallback works.

## Milestone 4: Content and launch
- Integrate confirmed official mission/vision, programme list, themes, event art and photos as available.
- Review content flags and dependencies; mark approved after explicit editor review.
- Fix all scoring and launch blockers, test production build and real mobile devices as possible.
- Get final approval and publish via selected hosting/repository.
Acceptance: complete release checklist in QA.md. Do not announce launch until actual public URL works.

## Deferred features
Full timeline, optional SLC bingo variation, audio/video quiz, friend challenge links, aggregate dashboard, admin UI, letter to future self, testimony archive. Add only after core journey and content are reliable.

## Suggested division of work
Content lead: verify programme and theme facts; approve wording, event types and assets.
Design lead: original campaign identity, mobile interaction, result card templates.
Development lead: schema, state, scoring, UI, export and deployment.
QA/reviewer: eligibility, factual review, responsive and accessibility walkthrough; final approval.
These are roles, not assignments to named individuals.

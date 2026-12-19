# Engineering guidance

## Recommended stack (adapt to existing project)
Next.js + React + TypeScript, CSS modules or Tailwind, static/client-side first, no backend required for MVP. Use existing package manager and scripts if present. Choose compatible installed versions, validate with the project's tooling. No needless network calls or dependencies.

## Suggested source layout after scaffold
```
app/ or src/app/
  page.tsx
  layout.tsx
src/
  components/        # reusable accessible UI
  features/unwrapped/
    flow/            # question routing and state
    domain/          # pure eligibility/scoring/personality/badges
    data/            # adapter and content validator
    results/         # derivation, templates, export
  lib/               # storage, text normalisation, share
content/
  2026.json
  questions.json
docs/
tests/               # unit, integration and e2e fixtures
```

## Runtime model
Implement typed contracts based on the content files. Prefer a validated content loader with explicit schema version, stable IDs and approval status. Treat draft data as a development artifact. Public production must either filter to approved publishable items or block release depending on launch gates.

- Campaign: year, annual theme, contentVersion, cutOffDate, proposed weight config, theme records, expression records, event records, mission/vision placeholders.
- Event: id, label, original calendar date, actual date (nullable), status, scope, expressionId (nullable), audience, approved, scoreEligible, scoring model, source note. Use ISO dates for actual known dates; avoid guessing exact date from partial month. The legacy scheduledDate field can hold an ISO date or slash-separated date range; it is informational only, never the actual date for eligibility. Local and targeted events are unscored by default.
- Theme: month 1-12, label, alternate wording, status, approved, scoreEligible.
- Question: id, category, format, prompt, options with stable IDs, correctOptionId/acceptedAnswers where applicable, eligibility references, status, approved, scoring maximum. An option is an object, not an index.
- Profile: nickname optional, expression IDs, joined month/year or unknown/guest, participation mode, optional service team indicator, scoreMode.
- Answer: questionId, selected option ID(s) or text, state (answered, skipped, unanswered), firstAttemptAnswer for knowledge; derived eligibility separate.
- Session: schemaVersion, contentVersion, step ID, profile, answers, created/updated timestamps, completed flag. Use stable IDs rather than only an array index. Keep private reflection optional and local unless permission changes.

## Domain contracts
- getEligibleItems(profile, campaign, questions, cutoff) -> items + exclusion reasons
- normalizeText(value, aliases) -> accepted comparable representation
- gradeItem(item, answer) -> rawEarned and rawPossible; never count attempts twice
- computeScore(eligibleItems, answerMap, weights) -> category breakdown + rankability + score/rank when applicable
- derivePersonality(profile, answers, breakdown) -> primary, optional secondary, reason
- deriveBadges(profile, answers, breakdown) -> eligible earned badges
- buildRecap(profile, answers, result) -> sanitized share-safe summary

Functions must be deterministic and side-effect free. Do not implement business logic inside presentational components.

## Routing and state
One route with a step state machine is enough. Steps may dynamically depend on profile. Re-evaluate eligibility if profile changes; do not silently grade obsolete answers. First-attempt factual answers remain fixed once feedback is shown; restart creates a fresh play session, not an incremental score boost. Optional answers are editable. Guard forward navigation accordingly.

## Persistence and version changes
Use namespaced browser storage, e.g. slc-unwrapped:2026:session. Save after meaningful changes. Catch unavailable storage (private browsing, quota etc.) and permit in-memory use. On schema/content version mismatch, offer reset or validated migration; never carry obsolete answer keys into a new version. Clearly show restart confirmation when progress is saved. Avoid server storage by default.

## Card export and sharing
Render cards from a sanitised derived state. Use a reliable browser image-render approach with fonts loaded and same-origin approved assets. Export at 1080x1350 (or 1080x1920 optional). Verify exact image dimensions, long text wrapping and mobile Safari/Android behaviour. Feature-detect share of files and links; use download + copy link fallback. Native sharing cannot guarantee delivery to a specific app. Provide readable recap if export fails. The image must not contain personal data excluded in the preview.

## Release and privacy
No account or server-side questionnaire responses by default. Local state may include religious participation and private reflections; add clear reset/delete local data. Never log raw testimony, nickname, or answers by default. If aggregate analytics is approved later, collect minimal anonymous completion events, define retention, consent, and deduplication boundaries, and document data processing before implementation.
Use HTTPS in production, no secrets in repo or client payload. Escape user text and avoid unsafe HTML. Factual answer keys in client assets are inspectable: self-reported entertainment, not secure competition. No individual leaderboard.

## Verification
Run lint, typecheck, unit tests, production build, and mobile walkthrough. Add tests for eligibility, category reweighting, score boundaries, persistence, card sanitisation and data filters. Check all console errors; don't claim unsupported browser testing.

## Implemented foundation
Milestone 1 uses Next.js App Router, React, TypeScript, Tailwind, Zod and Vitest. Domain logic lives under `src/features/unwrapped/domain` and has no dependency on React. Runtime content validation and public/preview filtering live under `src/features/unwrapped/data`. Public filtering requires confirmed and approved questions plus confirmed and approved source dependencies. Preview defaults remain proposals and are never presented as editorial approval.

## Implemented journey
Milestone 2 uses a client-side step model under `src/features/unwrapped/flow`. The route builds a serialisable journey configuration from filtered content. Profile changes rebuild conditional steps, while answer records remain keyed by stable IDs. Sessions are namespaced, version checked and stored locally with an in-memory fallback when storage is unavailable. The default route never exposes draft questions. Internal review uses `?preview=1` and is visibly labelled on every step.

GSAP is isolated to the journey component and animates only transform and opacity during step entrances. It uses the React adapter for scoped cleanup. The animation is skipped when `prefers-reduced-motion` is enabled. No scroll-jacking or continuous decorative loop is used.

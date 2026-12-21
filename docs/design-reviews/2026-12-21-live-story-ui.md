# Live story UI review | 21 December 2026

## Scope

Merged the supplied story UI into the main application, removed visible preview treatment, changed the root route to live delivery, and applied the master narrative direction without changing approved scoring weights.

The sequence now moves from personal context into mixed identity, history, trivia and theme recall; then life beyond Sunday; programme memories later in the journey; reflection; answer-derived recap; and the separate optional SLCian Challenge.

## Functional verification

- 55 unit and integration tests passed.
- TypeScript, ESLint, production build and `git diff --check` passed.
- Confirmed content appears in live mode. Pending, provisional, upcoming, cancelled and likely-cancelled records remain excluded.
- Former preview sessions are recovered into the live session when their content version is compatible.
- Live physical, live online and watch-centre event participation receive equal programme credit.
- The SLCian Challenge remains outside the main weighted score.

## Browser review

Reviewed the fresh journey and migrated recap at 390 x 844, 768 x 1024 and 1440 x 900 in the managed browser.

- Verified the live header contains no preview label.
- Verified Abuja and Other / Visiting in expression selection.
- Verified the first story transition is Where it all began rather than the former early programme questionnaire.
- Verified mixed identity, trivia and theme progression.
- Verified mobile answer surfaces, auto-advance, Back control, chapter transition, recap cards and desktop split composition.
- Fixed a stale-session notice that persisted after the visitor resumed interacting.

## Outstanding verification

- Real-device software keyboard, touch gesture, screen-reader, forced-colour and cross-browser testing remain open.
- Downloadable image-card export was completed in the following share-card milestone; the text-copy fallback remains available.
- Moga remains disabled because the supplied licence does not permit this public promotional web use without additional permission.
- Unconfirmed sermon, programme, history and media candidates remain outside the live bank pending the verification queue in the master content document.

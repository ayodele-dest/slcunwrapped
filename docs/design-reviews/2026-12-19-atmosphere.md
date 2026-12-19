# Design review: project atmosphere and typography source

- Change / screen: global background atmosphere and display-font token
- Intended user task: complete the journey with clear content focus against an original celebratory background
- Primary focal point / action: current question panel and Continue action
- Reviewer / date: Codex, 19 December 2026
- Browser and viewport sizes: in-app Chromium at 390x844 and 1440x900
- Screenshot evidence: browser captures inspected in-session, not stored as repository assets
- Tested states: resumed onboarding, selected expression, disabled Continue, mobile and desktop
- Automated checks: 28 Vitest tests, TypeScript, ESLint and production build passed before browser review

| Area | PASS / FAIL / NOT VERIFIED / N/A | Evidence or issue |
|---|---|---|
| Hierarchy and typography | PASS | Decorative fields remain behind the opaque question panel. The display-font token remains on a safe fallback pending licensing. |
| Grid, alignment and whitespace | PASS | Existing governed grid and 640px content boundary remain unchanged. |
| Responsive layout | PASS | Measured zero horizontal overflow at 390px and 1440px. |
| Accessibility and contrast | PASS | Content surfaces and semantic text tokens are unchanged; decorative layers are non-interactive and sit behind a 96% opaque panel. |
| Motion and performance | PASS | Background uses static CSS gradients and borders only, with no new runtime animation or image request. |
| Copyright and licensing | PASS | Inspiration images are not shipped. Moga files are not embedded or committed because the supplied licence is personal-use only. |

## Visual translation

The local inspiration was treated as reference rather than source artwork. The implementation abstracts its shared qualities into original CSS: deep ink, blue/cyan light fields, a restrained magenta bloom and large concentric arcs. No reference file path appears in application CSS or markup.

## Exceptions and outstanding checks

- Moga remains disabled until a promotional/web licence and distribution rights are documented.
- Re-run all governed viewport and export checks after enabling Moga because its font metrics will change line wrapping.

## Sign-off

Status: PASSED for the background change. Typography licence gate remains intentionally closed.

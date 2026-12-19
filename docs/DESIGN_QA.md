# Mandatory design QA gate

A functional screen is not necessarily a finished screen. Every UI change requires a conscious visual and interaction review. Do not claim checks were performed if browser or screenshot tools are unavailable.

## Procedure
1. Read UI_UX_RULES.md, DESIGN_TOKENS.md, COMPONENT_STANDARDS.md and existing DESIGN.md. Identify the intended focal point, primary action, and affected states before coding.
2. Implement using shared components and tokens. Run lint, type checks and relevant tests.
3. Render the actual application in a browser (use existing browser tooling or Playwright when available). Capture screenshots of affected screens at 320x568, 375x667, 390x844, 430x932, 768x1024 and 1440x900 CSS px. Include short landscape and 200% zoom/text scaling checks. For small changes, representative sizes may suffice if rationale is recorded; launch review covers all.
4. Inspect screenshots visually, not just DOM or test output. Check hierarchy, alignment, whitespace, internal padding, typography, contrast, clipping, touch targets and consistency. Inspect computed styles and bounding boxes for suspected defects.
5. Interact with controls using touch simulation and keyboard. Test default, focus, selected, invalid, disabled, loading, error and long-content states. Check virtual keyboard and safe-area behavior on real devices when available; emulation is not equivalent.
6. Run automated accessibility checks (axe or equivalent where available), plus manual keyboard, contrast and screen reader spot checks. Automated passes do not prove accessibility compliance.
7. Fix defects, rerender, compare screenshots and repeat until acceptance criteria pass. Record evidence in DESIGN_REVIEW.md or a dated review log. If tools are unavailable, report NOT VERIFIED and leave the visual gate open.

## Checklist
- [ ] One clear focal point and primary action; headings and supporting text distinguishable.
- [ ] Consistent outer gutters, grid alignment, section rhythm and component padding.
- [ ] Input text, icons, labels, helper text and error messages have correct spacing.
- [ ] All controls have usable targets and visible focus; selection is not colour-only.
- [ ] No horizontal page overflow, unintended overlap, clipping, awkward wrapping or hidden CTA.
- [ ] Long programme names, long nicknames, missing photos, skipped questions and unranked results work.
- [ ] Back/forward, refresh, reset, retry and keyboard interactions preserve intended state.
- [ ] Contrast verified for actual colours and interactive states; semantic headings and labels present.
- [ ] Reduced motion works; animations never block answers or cause disruptive shifts.
- [ ] Actual exported result cards inspected at full size and thumbnail size.
- [ ] Mobile, tablet and desktop layouts checked; no desktop-only assumptions.
- [ ] No unexplained token deviations or inconsistent duplicate components.

## Automation suggestions
Use Playwright screenshots and visual regression baselines after approval. Add tests for horizontal overflow, critical element visibility, accessible labels, keyboard navigation, long text, export dimensions and answer persistence. Use deterministic fixtures and wait for fonts/images before screenshots. Never blindly update visual baselines to hide regressions.

## Severity and completion
P0: unusable or inaccessible critical flow, data loss, privacy leak. P1: significant clipping, unreadable contrast, blocked action, broken responsive layout or export. P2: inconsistent spacing, weak hierarchy or polish defect. Fix P0/P1 before marking complete; resolve P2 or obtain explicit approval to defer. Unverified checks are not passes. Report remaining limitations and evidence paths.

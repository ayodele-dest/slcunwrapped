# Design and UX guidelines

## Direction
Create a proprietary SLC campaign identity, not a replica of another service's year-in-review. The proposed direction is playful, bold, editorial and celebratory, grounded in SLC's 2026 theme: Kingdom. Use SLC's approved logo and campaign assets when provided. Final colours and typography remain subject to brand approval.

## Visual concepts
- Motion-rich story-like transitions, expressive type, abstract original shapes inspired by unfolding paper, pathways and moments, with tasteful light/crown motifs if approved.
- For internal mockups only: deep ink/plum, cream, warm gold and a vivid accent; avoid pairing colours that reduce contrast. These are provisional art direction, not official brand colours.
- Use real, approved SLC event photography or original visuals. Until provided, use gradients and abstract treatments rather than fabricated event imagery. Do not present generic worship photography as SLC footage.
- Maintain strong hierarchy. One primary question, meaningful label, progress indicator and action per screen. No filler badges, decorative numbering or repetitive instructional paragraphs.
- All score/achievement title treatments must remain clearly legible and not overwhelm user data.

## Components
- Intro: emphatic campaign title, one sentence and a primary start button.
- Onboarding: accessible chips, choice cards, optional input and clear skip.
- Checklist: event title, optional verified per-event date, selection control/accessibility state. Group events; support longer official names.
- Quiz: option buttons, explicit submit or one-tap locked answer, correct/incorrect feedback in text and icon, not colour alone.
- Fill-in: labelled input, forgiving validation, accessible inline feedback, no native autocorrect dependence.
- Results: full-screen-ish story reveal, next/back, pause or tap-to-advance with a visible "See summary" escape hatch. No forced autoplay.
- Cards: portrait share preview, hide name/score options, download and share actions. Include approved logo/link, no private data unless opted in.
- Empty, loading, incomplete data and unranked states must be designed, not afterthoughts.

## Responsive requirements
Start at 320px, test 360, 390, 430, tablet and desktop. Use fluid layout, max-width for question panel and safe-area padding on mobile. Touch targets approximately 44px or larger. Avoid fixed-height rendering of long text or clipped options. The device keyboard must not obscure required controls. Desktop can show a centered campaign pane with decorative side space, not a scaled-down phone mockup.

## Accessibility and performance
- Semantic buttons, lists and forms; labels tied to inputs; keyboard tab order; visible focus; screen reader status for feedback.
- WCAG AA contrast targets. Do not communicate state only by colour, motion or sound.
- Respect prefers-reduced-motion, use fade/instant alternatives, no strobing. Keep essential result text accessible outside canvas.
- Use compressed modern images and lazy loading below the fold; core flow works without images, audio or video.
- Self-host or use system font fallback; avoid more than 2 font families and excessive font weights.
- Make transitions short and skippable. Never delay input for decoration.
- If card export fails, provide readable result summary/copy text and retry.

## Writing
Friendly Nigerian/British English, concise and human, playful without sarcasm about attendance or faith. Use "programme", "expression", "Kingdom", approved exact official names. Avoid em/en dashes. Use gentle feedback for wrong responses and unranked users. No comparative spirituality claims.

## Assets checklist
Approved SLC logo (SVG/PNG), official campaign wordmark, brand palette, typefaces/licences, original programme art, approved photographs, final public campaign URL. Keep assets indexed by stable programme ID; strip unnecessary metadata when publishing.

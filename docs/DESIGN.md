# Design and UX guidelines

## Direction
Create a proprietary SLC campaign identity, not a replica of another service's year-in-review. The proposed direction is playful, bold, editorial and celebratory, grounded in SLC's 2026 theme: Kingdom. Use SLC's approved logo and campaign assets when provided. Final colours and typography remain subject to brand approval.

## Chosen direction: Year in arcs (user choice, 25 December 2026)
- The fan of arcs is the campaign image. It is not seasonal, so do not add Christmas artwork.
- One arc stands for one eligible monthly theme. During the journey an arc fills once its theme is answered, right or wrong. In results only remembered themes are bright. Never light an arc in results that was not remembered, and always give the count in text.
- When there is no personal theme result, or the visitor hides their score, show the full fan with no count. It is then decoration.
- Night (#1e0620) is for opening, chapter, reflection and result screens. Questions use flat lilac, yellow or sky, set by category. Blue (#0b57d0) means selected.
- Type is Anybody only: narrow widths for long names, wide for numbers. Square corners and solid 2px rules, with no cards, glows or faded watermark numbers.
- Share cards come in three designs (Corner, Sunrise, Poster) and five colours (Night, Lilac, Yellow, Orange, Blue). The SLC Experience logo always sits on the Night header, because its lettering is white. Do not recolour it. The round SLC logo is also on every card: white on Night and Blue, black on Lilac, Yellow and Orange.
- Card hierarchy, from the user's mockups of 25 December 2026: personality and score first, results in bold second, labels in a lighter weight last. Everything shares one 80px left margin. Facts beside a score match the height of its digits. Hairlines separate sections on Sunrise, and a fading campaign line on Poster.
- Corner sets its supporting text at full width, with "out of 100" on the same left margin as everything else. The user's mockups are suggestions, not specifications.
- Card text is fitted with measured letter widths in `shareCard.ts`. Measure again if the typeface changes.
- Colours and typeface are proposals until SLC approves them (D02).

## Visual concepts (earlier exploration)
- Motion-rich story-like transitions, expressive type, abstract original shapes inspired by unfolding paper, pathways and moments, with tasteful light/crown motifs if approved.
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

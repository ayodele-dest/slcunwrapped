# Mandatory UI/UX rules

Scope: every SLC Unwrapped screen, component, state and result export. These rules are acceptance criteria, not suggestions. Read DESIGN.md for campaign art direction; this document governs implementation quality. Use approved brand assets and never invent official branding.

## Hierarchy and composition
- Establish one dominant focal point and one primary action per screen. Make the question or result the most prominent content, not the chapter label or decoration.
- Use size, weight, contrast, position and whitespace intentionally. Do not make all text bold or all elements equally prominent. Use semantic heading order.
- Group related elements by proximity; separate unrelated groups with visibly larger gaps. Align edges to a shared grid. Avoid accidental near-alignments and arbitrary centering.
- Use whitespace as structure. Do not fill empty areas with unnecessary icons, gradients, cards, badges or copy. Avoid cards nested inside cards unless interaction requires it.
- Keep question screens focused, with a predictable progress header, content region and action region. Allow expressive, varied compositions for reveal screens without compromising usability.
- Use consistent alignment for repeated options and fields. Center short display copy only where intentional; left-align long text and form labels.

## Interaction and usability
- Every control must have a clear purpose, accessible name, visible focus and feedback. Do not ship decorative controls that look interactive.
- Make primary, secondary and destructive actions visually distinct. Use explicit action labels. Preserve answers when navigating back. Do not advance automatically from multi-select questions.
- Provide a clear way to skip optional questions, distinguish unanswered from not applicable, and recover from errors. Never silently discard answers.
- Keep instructions close to the relevant control. Do not rely on placeholders as labels or colour alone to convey correctness or selection.
- Avoid unexpected layout shifts, overlapping elements, clipped text, scroll traps and inaccessible fixed footers. Allow content to grow naturally.
- Do not sacrifice usability for animation. Respect reduced-motion preferences; provide equivalent static reveals. Avoid flashing content.

## Responsive and accessible design
- Mobile-first. Support 320 CSS px width without horizontal page scrolling; use responsive layouts rather than scaling a desktop screen down.
- Target WCAG 2.2 AA: normal text contrast >=4.5:1, large text >=3:1, meaningful UI boundaries and states >=3:1 against adjacent colours where applicable. Aim for 44x44 CSS px interactive targets (project standard, above the general AA minimum of 24x24 subject to exceptions).
- Support keyboard-only use, logical focus order, semantic forms, accessible errors and 200% text zoom. Use native controls where appropriate. Announce quiz feedback and progress changes without excessive interruptions.
- Keep the experience usable on slow connections and older phones. Decorative imagery must not block core functionality.

## Project-specific rules
- Never equate a score with spiritual maturity. Avoid shaming language and misleading statistics.
- Design for long programme names, multiple expressions, recent members, guests, skipped questions and unranked results.
- Exported cards must be readable at phone thumbnail size and never disclose private reflections by default.
- Do not mark a UI task complete until DESIGN_QA.md has been followed and evidence recorded.

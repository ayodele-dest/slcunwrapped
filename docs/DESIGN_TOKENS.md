# Design tokens and layout standards

These are proposed implementation defaults, not approved SLC brand specifications. Use a central token source (CSS custom properties or existing theme configuration). Do not scatter magic numbers across components. Document deliberate exceptions.

## Spacing (CSS px)
Use a 4px base scale: 0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96. Optical corrections of 1–2px are allowed when justified. Prefer rem for typography and spacing that should scale with text.

| Relationship | Default |
|---|---|
| Icon to text | 8 |
| Label to field | 8 |
| Field to helper/error | 4–8 |
| Options in a group | 8–12 |
| Form field groups | 20–24 |
| Heading to supporting text | 8–12 |
| Section to section | 32–48 |
| Card internal padding | 16 mobile, 24 desktop |
| Screen horizontal gutter | 16 small mobile, 24 larger mobile, 32 desktop |
| Content to action region | 24–32 |

## Typography
Use one approved display family and one readable UI family at most, with fallbacks. Do not select a brand font without approval. Suggested scale (size/line-height in px at default zoom): caption 12/16, helper 14/20, body 16/24, label 14–16/20–24, subheading 20/28, heading 24/32, question 28–36/36–44, display 40–64/1.05–1.15. Use responsive clamp where suitable, not fixed heights. Avoid body text below 16px on mobile and input text below 16px (helps prevent unwanted iOS focus zoom). Keep long prose around 45–75 characters per line where space permits. Use tabular numerals for changing scores.

## Layout
- Question/form content max-width 560–640px; broader editorial layouts may use up to 1200px. Use fluid widths and consistent gutters.
- Suggested breakpoints: 480, 768, 1024, 1280px; add only when content requires it.
- Use min-height rather than fixed height for text-bearing controls. Prefer min-height: 100dvh with suitable fallback for full-screen experiences; account for safe-area insets and keyboard.
- Suggested radii: 8px small, 12px controls, 16px cards, 24px large panels, full only for pills. Use consistent border widths (normally 1px) and restrained elevation.
- Define semantic colour tokens for background, surface, text, muted text, border, primary, on-primary, focus, success, error, warning and selected. Test contrast for every actual pairing; no palette is automatically accessible.
- Motion defaults: 120–200ms control feedback, 200–350ms screen transitions; longer reveal sequences must be skippable. Reduced motion removes nonessential movement.

# Component standards

Use reusable primitives with shared tokens and documented variants. Inspect each state, not only the default.

## Inputs, selects and textareas
- Visible persistent label above the control, 8px gap. Optional/required indication in text when relevant.
- Minimum height 48px; horizontal padding 16px; vertical padding 12px; font 16px with 24px line-height; border-box sizing. Height must grow if content or zoom requires it.
- Leading/trailing icons: 20px typical, 8–12px separation; reserve space so text cannot overlap icons. Clear buttons need accessible names and adequate targets.
- Textarea: same padding, minimum 112px, allow vertical resize or auto-grow. Never clip typed text. Show character limits when meaningful.
- Helper/error text 4–8px below field; field groups 20–24px apart. Associate messages programmatically (aria-describedby, aria-invalid as appropriate). Errors explain how to fix the issue.
- States: empty, filled, hover, focus-visible, disabled, read-only, invalid, loading where relevant. Focus ring at least 2px with visible contrast; do not remove outlines without replacement.
- Native select or accessible custom combobox; support keyboard navigation and dismissal. Use correct input types, autocomplete and inputmode. Preserve values on error.

## Buttons
- Primary minimum height 48px, padding 12px 20px, 16px label, icon gap 8px. Secondary uses same geometry. Icon-only target >=44px square. Avoid fixed widths that clip labels.
- One dominant primary action per view. Full width on narrow form screens where appropriate. Back/skip secondary, clearly visible.
- Default, hover, pressed, focus, disabled and loading states. Prevent double submission without shifting button size. Disabled controls must not be the only explanation of unmet requirements.

## Answer options and checklists
- Entire option row clickable; min-height 48px, padding 12–16px, gap 12px between indicator and text. Align indicator to first line for multiline answers.
- Use radio semantics for single choice and checkbox semantics for multiple choice. Selected state includes indicator plus border or surface change, not colour alone.
- Allow long names to wrap; no truncation of essential answers. Provide clear selection count where helpful. Distinguish correct/incorrect feedback from selection state.

## Cards and media
- Default padding 16–24px; 12–16px internal gaps; consistent radius and border. Align repeated cards; avoid forcing equal height when it clips content.
- Images have defined aspect ratio, suitable object-fit and intentional focal crop. Meaningful images have alt text. Never use unrelated stock photos as verified SLC archives.

## Progress and navigation
- Stable placement across question screens; progress reflects actual eligible steps. Provide text alternative to progress bar. Back navigation retains state.
- Sticky action area only if it does not obscure content, errors, focus or keyboard. Reserve bottom padding equal to footer height plus safe area. Test short screens and landscape.

## Results and exports
- One main statistic per reveal, readable denominator and context. Do not show fabricated metrics. Support unranked and missing-data variants.
- Suggested exports: 1080x1350 and 1080x1920; keep essential content inside a 64px minimum safe margin, with additional platform-safe margins for story overlays as needed. Test actual raster exports, long names, long ranks, font loading and fallback. No clipped text, blank images or private data leakage.

## Empty, loading and error states
- Provide useful next action and plain-language explanation. Use skeletons only when they match final geometry. Avoid indefinite spinners. Retry should preserve user progress. Confirm destructive reset.

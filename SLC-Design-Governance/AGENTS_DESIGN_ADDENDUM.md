# Mandatory design governance (merge into root AGENTS.md)

For every UI implementation or modification, read docs/DESIGN.md and the following files before coding:
- docs/UI_UX_RULES.md
- docs/DESIGN_TOKENS.md
- docs/COMPONENT_STANDARDS.md
- docs/DESIGN_QA.md
- docs/DESIGN_REVIEW.md

Treat design quality as a functional acceptance criterion. Use shared tokens and reusable components. Before coding, identify hierarchy, spacing, responsive behaviour and interaction states. After coding, render and visually inspect the actual interface using available browser tools; screenshots, automated tests and code inspection complement one another. Fix discovered issues and rerun checks. Record evidence and explicitly disclose unavailable checks. Never mark a visual gate passed based solely on code inspection or successful compilation.

Preserve approved brand direction and product decisions. These files govern implementation quality, not a new campaign identity. Where requirements conflict, preserve accessibility and functional correctness, document the conflict and ask for guidance if it materially affects approved design. Do not replace existing AGENTS.md or DESIGN.md with this addendum. Merge it into the root instructions and retain all prior product constraints.

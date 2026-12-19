# SLC Unwrapped 2026

## Development

Milestone 1 provides the runnable Next.js foundation, validated content loading, public and preview filtering, and pure domain functions for eligibility, grading, scoring, rankability, personalities and badges.

```powershell
npm install
npm run dev
npm test
npm run lint
npm run typecheck
npm run build
```

The root route is an internal status preview, not the public experience. With the current draft content, public filtering intentionally returns zero questions because nothing has received editorial approval. Synthetic test fixtures are labelled as mock preview data and are not part of production content.

### Architecture

- `src/features/unwrapped/data`: runtime schemas, integrity checks and mode-aware filtering
- `src/features/unwrapped/domain`: deterministic eligibility, grading, scoring, rankability and personalisation
- `tests`: documented numerical and eligibility fixtures
- `content`: authoritative structured content, unchanged by the application scaffold

Animation libraries are deliberately deferred until Milestone 2. The project will select one runtime only when a transition requires more than CSS, with scoped cleanup and reduced-motion support.

## Journey preview

- `/` opens the clearly labelled preview journey using structured draft content. This is publicly reachable preview behaviour, not editorial approval.
- The production content filter remains available in the data layer for the later release gate.
- Progress is stored locally under `slc-unwrapped:2026:session` and is rejected when the schema or content version changes.
- Restart requires confirmation and removes saved questionnaire progress from the device.

Milestone 2 uses GSAP core plus `@gsap/react` only for scoped step entrances. CSS handles simple interaction states. Reduced-motion users receive the final state without the entrance transition.

## Design governance

UI work is governed by `docs/UI_UX_RULES.md`, `docs/DESIGN_TOKENS.md`, `docs/COMPONENT_STANDARDS.md`, `docs/DESIGN_QA.md` and `docs/DESIGN_REVIEW.md`. Semantic implementation tokens live in `src/app/globals.css`, reusable primitives live in `src/components/ui`, and dated review evidence lives in `docs/design-reviews`.

The original CSS atmosphere is informed by the local `inspo/` references without publishing or copying those images. Moga is recorded as the intended display font but remains disabled pending a promotional/web licence; see `docs/FONT_LICENSING.md`.

Codex-ready planning and development starter for an interactive global SLC year-in-review. This package contains agent guidance and content, not a runnable website yet.

## Start here
1. Extract this archive into a new repository, or copy its contents to the root of an existing SLC Unwrapped repository. Keep AGENTS.md at the project root.
2. Open the repository in Codex.
3. Give Codex the prompt below and let it begin Milestone 1. No waiting for all programme details.
4. As information is verified, edit the content files and record changes in docs/CONTENT_WORKFLOW.md.

### First Codex task
> Read AGENTS.md and the linked documentation in full. Inspect this repository. Implement Milestone 1 from docs/DEVELOPMENT_PLAN.md for SLC Unwrapped 2026. Use the content files as starting data, validate their schema, and build pure, unit-tested eligibility and scoring functions before implementing the interactive interface. Use only scored content marked confirmed and approved; allow a clearly labelled internal preview with incomplete data. Do not invent missing church facts. Preserve all current project files and report decisions, tests and blockers at the end.

## Project map

| File | Purpose |
| --- | --- |
| AGENTS.md | Persistent agent behaviour and constraints |
| docs/PRODUCT.md | Product goals, scope, requirements and success criteria |
| docs/EXPERIENCE.md | Screen flow, actual question copy, interaction and result structure |
| docs/SCORING.md | Calculation, eligibility, ranks, exclusions and examples |
| docs/PERSONALISATION.md | Personality logic, badge criteria, card content |
| docs/DESIGN.md | Original visual direction, mobile UI and accessibility |
| docs/ENGINEERING.md | Proposed architecture and state/data contracts |
| docs/CONTENT_WORKFLOW.md | Confirmation process, data status and update rules |
| docs/QA.md | Acceptance criteria, edge cases and test scenarios |
| docs/DEVELOPMENT_PLAN.md | Implementation sequence, MVP and release gates |
| docs/DECISIONS.md | Confirmed decisions, defaults and open questions |
| content/2026.json | Structured year, expressions, theme and programme registry |
| content/questions.json | Draft bank with source/status and answer keys |
| scripts/validate_content.py | Lightweight content structure validation |

## Validate content
Run `python scripts/validate_content.py` from the repository root. This checks structure, references, approval consistency, score weights and question keys, not factual correctness.

## Content status on 19 December 2026
Confirmed annual theme: Kingdom. January to November themes supplied; January and February wording need confirmation. December is Finishing Strong and unscored. Several events are confirmed, others are only calendar candidates. SLC mission and vision wording, final programme list, minister details and media are pending. This starter intentionally implements a content pipeline rather than pretending all information is ready.

## Project principles
Fast launch, mobile-first, accessible, easy to update, original visual design, cheerful but respectful results, no individual leaderboard, no compulsory account. Participation and memory results are playful, not judgments of a person's faith.

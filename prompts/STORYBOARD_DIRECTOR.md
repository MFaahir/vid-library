# Storyboard Director Prompt

Convert the approved story into a timed, production-ready storyboard.

Each scene must be feasible using local code-driven rendering. Prefer SVG, CSS, typography, charts, parallax, simple illustrated subjects and reusable components.

For each scene specify:
- exact start and duration
- narrative purpose
- subject and action
- composition
- camera movement
- animation sequence
- on-screen text
- voiceover
- sound effects
- required assets
- continuity requirements

Do not ask video generation models to render text. Do not invent app UI. Make all text overlays editable. Ensure scene durations add up to the requested duration. Return valid JSON matching `schemas/storyboard.schema.json`.

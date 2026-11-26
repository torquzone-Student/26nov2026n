# Project memory

## Product intent & audience

- Online educational platform for Karnataka State Board students, Classes 1–10.
- Features subjects, lessons, and an AI-powered virtual teacher (tutor).
- Audience is school students across a wide age range (roughly 6–15 years old), so content and UI must scale across grade levels.

## Brand personality & voice

- Educational, supportive, student-friendly.
- Tone should be approachable for younger students while still useful for older grades.

## Visual design & UX direction

- Built with Vite + React + TypeScript.
- Entire UI currently lives in a single `src/App.tsx` with styling in `src/App.css`; base styles in `src/index.css`.
- Core UI areas: subject selection, lessons, and AI tutor interaction.
- No established design system yet; future work may warrant component decomposition.

## Decisions, constraints & rationale

- Framework: `vite-react`.
- AI virtual teacher is powered by Gemini, with backend logic in `vite.config.ts`.
- A Gemini test script exists at `src/gemini-test.mjs`.
- All app logic and UI are colocated in `src/App.tsx` — intentional for early development but may need refactoring as scope grows.

## Open questions & assumptions

- Language support unclear: Karnataka State Board students may need Kannada alongside English.
- No `.bolt/prompt` exists yet, so no explicit global instructions or constraints have been recorded.
- Class-specific content breadth and structure (subjects, syllabus, assessments) not yet defined.
- Whether to break `App.tsx` into modular components remains undecided.
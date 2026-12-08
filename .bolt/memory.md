# Project memory

## Product intent & audience

- PREPORA (Project ID M03) — Academic Intelligence product; a Practice Question Generator for students.
- Core flow: generate a question set → practice (MCQ + written/self-marked) → results → history; per-student settings.
- Built incrementally in phases; Phase 1 (landing), Phase 2 (dashboard/practice flow), Phase 4 (auth + DB) are done. Phase 3 (Supabase client config) was claimed done but actually delivered during Phase 4.

## Brand personality & voice

- Professional, academic, clean tone; UI copy is concise and helpful (clear auth/save error messages, "Saved to your account" confirmations).

## Visual design & UX direction

- Design system to preserve as-is: UI primitives (Button, Card, Badge, Container, SectionHeading, Reveal), Manrope font, token-based difficulty/format types, shared `AppShell` layout wrapping all workspace routes.
- Public landing page; workspace routes are protected and require sign-in. Sign-out lives in the workspace sidebar alongside user name/email.
- Do not redesign or restyle existing screens; new screens (e.g., sign-in) must match the existing design system.

## Decisions, constraints & rationale

- Stack: React 19 + TypeScript + Vite + Tailwind, React Router v7, `@supabase/supabase-js`.
- Routes: `/`, `/dashboard`, `/generate`, `/practice`, `/results`, `/history`, `/settings`.
- State flows through a central `WorkspaceContext`; persistence was wired there (sets, questions, attempts, settings saved to Supabase).
- Auth: real Supabase email/password, session persistence; no fake/simulated auth allowed.
- DB: four tables (question sets, questions, attempts, settings) with full RLS — every row owner-only, verified; signed-out users can read nothing.
- In-memory pre-existing scoring/practice logic was correct and left untouched; graceful failure — if a save fails, session results still display.
- Guardrails from user: never overwrite `.env`/`.env.example`, never expose secret/service-role keys, never delete/replace existing functionality, no rebuilds, wait for approval before code changes, provide an inspection report first.
- Question generation remains the built-in sample bank; AI-generated questions are explicitly deferred to a future phase.
- Hosted environment supplies Supabase connection values (no `.env` file in repo; code reads env vars directly).

## Open questions & assumptions

- Signed-in end-to-end flow (sign up → practice → history after refresh) not yet manually verified by the user.
- AI/backend question generation scope and timing undecided.
- Future phases may extend auth, generation, or analytics; confirm with user before expanding scope.
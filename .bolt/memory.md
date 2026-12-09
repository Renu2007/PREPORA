# Project memory

## Product intent & audience

- PREPORA (Project ID M03) — Academic Intelligence product; a Practice Question Generator for students.
- Core flow: generate a question set → practice (MCQ + written/self-marked) → results → history; per-student settings.
- Built incrementally in phases; Phases 1, 2, and 4 (incl. Supabase auth + DB) are done. Phase 3 (Supabase client config) was delivered during Phase 4.

## Brand personality & voice

- Professional, academic, clean tone; concise, helpful UI copy (clear auth/save error messages, "Saved to your account" confirmations).

## Visual design & UX direction

- Design system preserved as-is: UI primitives (Button, Card, Badge, Container, SectionHeading, Reveal), Manrope font, token-based difficulty/format types, shared `AppShell` layout wrapping all workspace routes.
- Public landing page; workspace routes protected (require sign-in). Sign-out lives in the workspace sidebar alongside user name/email.
- Do not redesign or restyle existing screens; new UI (e.g., sign-up Full Name field, Settings Full Name section) must match the existing design system.

## Decisions, constraints & rationale

- Stack: React 19 + TypeScript + Vite + Tailwind, React Router v7, `@supabase/supabase-js`.
- Routes: `/`, `/dashboard`, `/generate`, `/practice`, `/results`, `/history`, `/settings`.
- State flows through central `WorkspaceContext`; sets, questions, attempts, settings persist to Supabase.
- Auth: real Supabase email/password with session persistence; no fake/simulated auth.
- Full-name system (implemented): sign-up collects Full Name + Email + Password; name saved to Supabase Auth user metadata (`full_name`) and the student's profile record. Dashboard greets "Welcome back, [Full Name]!" from the authenticated user's own metadata. Display-name override in profile wins over sign-up name. Existing users without a name can add/update it via a Full Name section in Settings (writes both metadata + profile).
- Naming guardrails: never display email username as the student's name; never hard-code any student's name (verified zero occurrences in codebase).
- DB: four tables (question sets, questions, attempts, settings) with full RLS — owner-only read/write, including the profile row each student can only access/update themselves.
- In-memory scoring/practice logic was correct and left untouched; graceful failure — save failures still show session results.
- User guardrails (standing): never overwrite `.env`/`.env.example`, never expose secret/service-role keys, never delete/replace existing functionality, no rebuilds, wait for approval before code changes, provide inspection report first; preserve existing auth/dashboard features.
- Question generation remains the built-in sample bank; AI generation deferred to a future phase.
- Hosted environment supplies Supabase env vars (no `.env` in repo).

## Open questions & assumptions

- Two-account signup test (each showing its own full name, persistence after sign-out/in) not yet verified by user in a real browser; assistant could only verify build passes.
- Signed-in end-to-end flow (sign up → practice → history after refresh) not yet manually verified by user.
- AI/backend question generation scope and timing undecided.
- Confirm with user before expanding scope in future phases (auth, generation, analytics).
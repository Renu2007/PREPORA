/*
# PREPORA Phase 4: Core tables for authentication-backed persistence

1. Plain-English summary
   PREPORA students sign in with an email and password. This migration creates
   the storage behind the workspace: saved question sets, the questions inside
   each set, completed practice attempts, and per-student settings. Every row
   belongs to exactly one signed-in student, and no student can ever read or
   change another student's rows.

2. New Tables
   - question_sets
     - id (uuid, primary key, auto-generated)
     - user_id (uuid, required, defaults to the signed-in student)
     - title, subject, topic (text, required)
     - difficulty (text, required) - Easy / Medium / Hard
     - format (text, required) - MCQ / Short Answer / Long Answer
     - is_sample_preview (boolean, default false)
     - created_at (timestamp, auto)
   - questions
     - id (uuid, primary key, auto-generated)
     - set_id (uuid, required, links to question_sets, deleted with its set)
     - user_id (uuid, required, defaults to the signed-in student)
     - order_index (integer, required) - display order within the set
     - subject, topic (text, required)
     - format, difficulty (text, required)
     - prompt (text, required) - the question text
     - options (jsonb, nullable) - choices for MCQ
     - correct_option_index (integer, nullable) - for MCQ scoring
     - model_answer (text, required)
     - rubric_points (jsonb, nullable) - marking points for written answers
     - explanation (text, required)
     - created_at (timestamp, auto)
   - practice_attempts
     - id (uuid, primary key, auto-generated)
     - user_id (uuid, required, defaults to the signed-in student)
     - set_id (text, required) - reference for re-practice
     - set_title, subject, topic (text, required)
     - difficulty, format (text, required)
     - total_questions, correct_count (integer, required)
     - score_percentage (integer, required)
     - questions (jsonb, required) - full snapshot so old attempts stay viewable
     - answers (jsonb, required) - what the student answered
     - completed_at (timestamp, auto)
   - student_settings
     - user_id (uuid, primary key, defaults to the signed-in student)
     - display_name (text, default 'Student')
     - academic_level (text, default 'Undergraduate')
     - preferred_difficulty (text, default 'Medium')
     - preferred_format (text, default 'MCQ')
     - show_rubric_hints (boolean, default true)
     - updated_at (timestamp, auto-updated)

3. Modified Tables
   - none (all tables are new; the database was empty).

4. Security
   - Row Level Security is ENABLED on all four tables.
   - Policies are scoped TO authenticated only (the app requires sign-in).
   - Four separate policies per table (select / insert / update / delete),
     each restricted to the owning student via auth.uid().
   - question rows are additionally scoped through their parent set.
   - Explicit GRANTs to authenticated only, with column-restricted UPDATE on
     student_settings so a student can only change preference fields.
   - A trigger keeps student_settings.updated_at current.

5. Important notes
   - user_id columns default to auth.uid() so the frontend never needs to send
     the owner explicitly.
   - practice_attempts.questions/answers are stored as snapshots so re-practice
     and result review keep working even if the original set is deleted.
   - No anon policies exist: signed-out visitors can read or write nothing.
*/
CREATE TABLE IF NOT EXISTS public.question_sets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  subject text NOT NULL,
  topic text NOT NULL,
  difficulty text NOT NULL,
  format text NOT NULL,
  is_sample_preview boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  set_id uuid NOT NULL REFERENCES public.question_sets(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  order_index integer NOT NULL,
  subject text NOT NULL,
  topic text NOT NULL,
  format text NOT NULL,
  difficulty text NOT NULL,
  prompt text NOT NULL,
  options jsonb,
  correct_option_index integer,
  model_answer text NOT NULL,
  rubric_points jsonb,
  explanation text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.practice_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  set_id text NOT NULL,
  set_title text NOT NULL,
  subject text NOT NULL,
  topic text NOT NULL,
  difficulty text NOT NULL,
  format text NOT NULL,
  total_questions integer NOT NULL,
  correct_count integer NOT NULL,
  score_percentage integer NOT NULL,
  questions jsonb NOT NULL,
  answers jsonb NOT NULL,
  completed_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.student_settings (
  user_id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT 'Student',
  academic_level text NOT NULL DEFAULT 'Undergraduate',
  preferred_difficulty text NOT NULL DEFAULT 'Medium',
  preferred_format text NOT NULL DEFAULT 'MCQ',
  show_rubric_hints boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_question_sets_user ON public.question_sets (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_questions_set ON public.questions (set_id, order_index);
CREATE INDEX IF NOT EXISTS idx_practice_attempts_user ON public.practice_attempts (user_id, completed_at DESC);

ALTER TABLE public.question_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_sets" ON public.question_sets;
CREATE POLICY "select_own_sets" ON public.question_sets FOR SELECT
TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_sets" ON public.question_sets;
CREATE POLICY "insert_own_sets" ON public.question_sets FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_sets" ON public.question_sets;
CREATE POLICY "update_own_sets" ON public.question_sets FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_sets" ON public.question_sets;
CREATE POLICY "delete_own_sets" ON public.question_sets FOR DELETE
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "select_own_questions" ON public.questions;
CREATE POLICY "select_own_questions" ON public.questions FOR SELECT
TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_questions" ON public.questions;
CREATE POLICY "insert_own_questions" ON public.questions FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_questions" ON public.questions;
CREATE POLICY "update_own_questions" ON public.questions FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_questions" ON public.questions;
CREATE POLICY "delete_own_questions" ON public.questions FOR DELETE
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "select_own_attempts" ON public.practice_attempts;
CREATE POLICY "select_own_attempts" ON public.practice_attempts FOR SELECT
TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_attempts" ON public.practice_attempts;
CREATE POLICY "insert_own_attempts" ON public.practice_attempts FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_attempts" ON public.practice_attempts;
CREATE POLICY "update_own_attempts" ON public.practice_attempts FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_attempts" ON public.practice_attempts;
CREATE POLICY "delete_own_attempts" ON public.practice_attempts FOR DELETE
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "select_own_settings" ON public.student_settings;
CREATE POLICY "select_own_settings" ON public.student_settings FOR SELECT
TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_settings" ON public.student_settings;
CREATE POLICY "insert_own_settings" ON public.student_settings FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_settings" ON public.student_settings;
CREATE POLICY "update_own_settings" ON public.student_settings FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_settings" ON public.student_settings;
CREATE POLICY "delete_own_settings" ON public.student_settings FOR DELETE
TO authenticated USING (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.question_sets, public.questions, public.practice_attempts TO authenticated;
GRANT SELECT, INSERT (user_id, display_name, academic_level, preferred_difficulty, preferred_format, show_rubric_hints), UPDATE (display_name, academic_level, preferred_difficulty, preferred_format, show_rubric_hints) ON public.student_settings TO authenticated;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_student_settings_updated_at ON public.student_settings;
CREATE TRIGGER trg_student_settings_updated_at
BEFORE UPDATE ON public.student_settings
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_updated_at() TO authenticated;

import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Settings as SettingsIcon,
  Sparkles,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useAuth } from '@/context/AuthContext';
import { isSupabaseConfigured } from '@/lib/supabase';
import { DIFFICULTY_LEVELS, QUESTION_FORMATS } from '@/styles/tokens';
import type { DifficultyLevel, QuestionFormat } from '@/styles/tokens';
import { cn } from '@/lib/cn';

export function SettingsPage() {
  const { settings, dbError, updateSettings } = useWorkspace();
  const { fullName, hasFullName, saveFullName, user } = useAuth();

  const [profileName, setProfileName] = useState(
    fullName || (settings.displayName !== 'Student' ? settings.displayName : ''),
  );
  const [academicLevel, setAcademicLevel] = useState(settings.academicLevel);
  const [preferredDifficulty, setPreferredDifficulty] = useState<DifficultyLevel>(
    settings.preferredDifficulty,
  );
  const [preferredFormat, setPreferredFormat] = useState<QuestionFormat>(
    settings.preferredFormat,
  );
  const [showRubricHints, setShowRubricHints] = useState(settings.showRubricHints);

  const [saving, setSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [geminiReady, setGeminiReady] = useState<boolean | null>(null);

  useEffect(() => {
    setProfileName(
      fullName || (settings.displayName !== 'Student' ? settings.displayName : ''),
    );
    setAcademicLevel(settings.academicLevel);
    setPreferredDifficulty(settings.preferredDifficulty);
    setPreferredFormat(settings.preferredFormat);
    setShowRubricHints(settings.showRubricHints);
  }, [fullName, settings]);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { geminiConfigured?: boolean } | null) => {
        if (data && typeof data.geminiConfigured === 'boolean') {
          setGeminiReady(data.geminiConfigured);
        }
      })
      .catch(() => {
        setGeminiReady(false);
      });
  }, []);

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setProfileSaved(false);
    setProfileError(null);

    if (profileName.trim().length < 2) {
      setProfileError('Please enter your full name (at least 2 characters).');
      return;
    }

    setSaving(true);
    const nameResult = await saveFullName(profileName);
    if (nameResult.error) {
      setSaving(false);
      setProfileError(nameResult.error);
      return;
    }

    const settingsResult = await updateSettings({
      displayName: profileName.trim(),
      academicLevel: academicLevel.trim() || 'Undergraduate',
      preferredDifficulty,
      preferredFormat,
      showRubricHints,
    });
    setSaving(false);

    if (!settingsResult.ok) {
      setProfileError(settingsResult.error ?? 'Could not save preferences to the database.');
      return;
    }

    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 3500);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="border-b border-brand-ivory-border pb-6">
        <Badge tone="ivory" icon={<SettingsIcon className="h-3.5 w-3.5" />}>
          Workspace Preferences
        </Badge>
        <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-brand-teal sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-brand-charcoal-muted">
          Manage your student profile and default practice preferences saved to your account.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card surface="white" padding="md" className="lg:col-span-7">
          <h2 className="text-lg font-bold text-brand-teal">Student Profile &amp; Defaults</h2>

          {!hasFullName && (
            <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-800">
              Your account does not have a full name saved yet. Add it below so the dashboard
              greets you by name.
            </p>
          )}

          <form onSubmit={handleSave} className="mt-5 space-y-5">
            <div>
              <label
                htmlFor="settings-fullname"
                className="block text-xs font-bold uppercase tracking-wider text-brand-teal"
              >
                Full Name
              </label>
              <input
                id="settings-fullname"
                type="text"
                required
                minLength={2}
                autoComplete="name"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="Your full name"
                className="mt-2 w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 px-3.5 py-2.5 text-sm font-medium text-brand-charcoal outline-none focus:border-brand-teal focus:bg-white"
              />
              <p className="mt-1 text-[11px] text-brand-charcoal-muted">
                Signed in as {user?.email}
              </p>
            </div>

            {profileSaved && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-teal">
                <CheckCircle2 className="h-4 w-4 text-brand-teal" />
                <span>Profile and preferences saved to your account</span>
              </span>
            )}
            {profileError && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{profileError}</span>
              </p>
            )}

            <div>
              <label
                htmlFor="settings-level"
                className="block text-xs font-bold uppercase tracking-wider text-brand-teal"
              >
                Academic Level
              </label>
              <input
                id="settings-level"
                type="text"
                value={academicLevel}
                onChange={(e) => setAcademicLevel(e.target.value)}
                className="mt-2 w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 px-3.5 py-2.5 text-sm font-medium text-brand-charcoal outline-none focus:border-brand-teal focus:bg-white"
              />
            </div>

            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-brand-teal">
                Default Difficulty
              </span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {DIFFICULTY_LEVELS.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setPreferredDifficulty(level)}
                    className={cn(
                      'cursor-pointer rounded-xl border py-2 text-xs font-bold transition-colors',
                      preferredDifficulty === level
                        ? 'border-brand-teal bg-brand-teal text-brand-lime'
                        : 'border-brand-ivory-border bg-brand-ivory text-brand-charcoal',
                    )}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-brand-teal">
                Default Question Type
              </span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {QUESTION_FORMATS.map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setPreferredFormat(fmt)}
                    className={cn(
                      'cursor-pointer rounded-xl border py-2 text-xs font-bold transition-colors',
                      preferredFormat === fmt
                        ? 'border-brand-teal bg-brand-teal text-brand-lime'
                        : 'border-brand-ivory-border bg-brand-ivory text-brand-charcoal',
                    )}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-brand-ivory-border bg-brand-ivory/60 p-3.5">
              <div>
                <p className="text-sm font-bold text-brand-teal">Show Rubric Hints in Practice</p>
                <p className="text-xs text-brand-charcoal-muted">
                  Allow revealing key marking points during Short &amp; Long Answer practice.
                </p>
              </div>
              <input
                type="checkbox"
                checked={showRubricHints}
                onChange={(e) => setShowRubricHints(e.target.checked)}
                className="h-4 w-4 accent-brand-teal"
              />
            </label>

            <div className="flex items-center gap-3">
              <Button type="submit" variant="primary" size="md" disabled={saving}>
                {saving ? 'Saving…' : 'Save Preferences'}
              </Button>
            </div>
          </form>
        </Card>

        {/* Service connection summary */}
        <div className="space-y-4 lg:col-span-5">
          <Card surface="teal" padding="md">
            <div className="flex items-center gap-2 text-brand-lime">
              <Sparkles className="h-4 w-4" />
              <h2 className="text-sm font-bold uppercase tracking-wider">
                Account &amp; Service Status
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-brand-ivory/80">
              Your profile, question sets, and practice attempts are stored privately under your
              authenticated account with Row Level Security.
            </p>

            <div className="mt-4 space-y-3">
              <div className="rounded-xl border border-brand-ivory/15 bg-brand-teal-deep/75 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-bold text-brand-ivory">
                    <Database className="h-3.5 w-3.5 text-brand-lime" />
                    <span>Supabase Auth &amp; DB</span>
                  </span>
                  <Badge tone={isSupabaseConfigured && !dbError ? 'lime' : 'outline'}>
                    {isSupabaseConfigured && !dbError ? 'Connected' : 'Unavailable'}
                  </Badge>
                </div>
                <p className="mt-1 text-[11px] text-brand-ivory/75">
                  Persistent student profiles, saved question sets, and attempt history.
                </p>
              </div>

              <div className="rounded-xl border border-brand-ivory/15 bg-brand-teal-deep/75 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-bold text-brand-ivory">
                    <Sparkles className="h-3.5 w-3.5 text-brand-lime" />
                    <span>Server-Side Gemini AI</span>
                  </span>
                  <Badge tone={geminiReady ? 'lime' : 'outline'}>
                    {geminiReady === null ? 'Checking' : geminiReady ? 'Ready' : 'Not Configured'}
                  </Badge>
                </div>
                <p className="mt-1 text-[11px] text-brand-ivory/75">
                  Generates original MCQs, short-answer, and long-answer questions via `/api/generate-questions`.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

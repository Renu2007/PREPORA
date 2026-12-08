import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Loader2, Lock, Mail } from 'lucide-react';
import { BrandMark } from '@/components/navigation/BrandMark';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/cn';

type Mode = 'sign-in' | 'sign-up';

export function AuthPage() {
  const navigate = useNavigate();
  const { signIn, signUp } = useAuth();

  const [mode, setMode] = useState<Mode>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);

    const result = mode === 'sign-in' ? await signIn(email, password) : await signUp(email, password);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    if (mode === 'sign-up') {
      setNotice('Account created. You are now signed in.');
      navigate('/dashboard', { replace: true });
      return;
    }

    navigate('/dashboard', { replace: true });
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setNotice(null);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-ivory px-4 py-10 text-brand-charcoal">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <BrandMark showSubtitle to="/" />
        </div>

        <Card surface="white" padding="md">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-teal text-brand-lime">
              <GraduationCap className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-brand-teal">
                {mode === 'sign-in' ? 'Welcome back' : 'Create your account'}
              </h1>
              <p className="text-xs text-brand-charcoal-muted">
                {mode === 'sign-in'
                  ? 'Sign in to reach your practice workspace.'
                  : 'Sign up to save sets, scores, and settings.'}
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl border border-brand-ivory-border bg-brand-ivory/70 p-1.5">
            {(['sign-in', 'sign-up'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                className={cn(
                  'cursor-pointer rounded-lg py-2 text-xs font-bold transition-colors',
                  mode === m
                    ? 'bg-brand-teal text-brand-lime shadow-sm'
                    : 'text-brand-charcoal-muted hover:text-brand-teal',
                )}
              >
                {m === 'sign-in' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-bold uppercase tracking-wider text-brand-teal"
              >
                Email
              </label>
              <div className="relative mt-2">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-charcoal-muted" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 py-2.5 pl-10 pr-3.5 text-sm font-medium text-brand-charcoal outline-none transition-colors focus:border-brand-teal focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-bold uppercase tracking-wider text-brand-teal"
              >
                Password
              </label>
              <div className="relative mt-2">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-charcoal-muted" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 py-2.5 pl-10 pr-3.5 text-sm font-medium text-brand-charcoal outline-none transition-colors focus:border-brand-teal focus:bg-white"
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
              >
                {error}
              </p>
            )}
            {notice && (
              <p className="rounded-xl border border-brand-teal/25 bg-brand-lime/20 px-3.5 py-2.5 text-xs font-semibold text-brand-teal">
                {notice}
              </p>
            )}

            <Button type="submit" variant="primary" size="md" fullWidth disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Please wait…</span>
                </>
              ) : mode === 'sign-in' ? (
                'Sign In'
              ) : (
                'Create Account'
              )}
            </Button>
          </form>
        </Card>

        <p className="text-center text-[11px] text-brand-charcoal-muted">
          Your sets, scores, and preferences stay private to your account.
        </p>
      </div>
    </div>
  );
}

import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Loader2, Lock, Mail, RefreshCw, User as UserIcon } from 'lucide-react';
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
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isNetworkError, setIsNetworkError] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const checkBackendReachable = async (): Promise<boolean> => {
    try {
      const url = new URL('/auth/v1/health', import.meta.env.VITE_SUPABASE_URL);
      await fetch(url.toString(), { headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY } });
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsNetworkError(false);
    setNotice(null);
    setSubmitting(true);

    const result =
      mode === 'sign-in'
        ? await signIn(email, password)
        : await signUp(fullName, email, password);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      if (/Could not reach the authentication service/i.test(result.error)) {
        setIsNetworkError(true);
      }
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
    setFullName('');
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
            {mode === 'sign-up' && (
              <div>
                <label
                  htmlFor="auth-fullname"
                  className="block text-xs font-bold uppercase tracking-wider text-brand-teal"
                >
                  Full Name
                </label>
                <div className="relative mt-2">
                  <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-charcoal-muted" />
                  <input
                    id="auth-fullname"
                    type="text"
                    required
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Priya Sharma"
                    className="w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 py-2.5 pl-10 pr-3.5 text-sm font-medium text-brand-charcoal outline-none transition-colors focus:border-brand-teal focus:bg-white"
                  />
                </div>
              </div>
            )}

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
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
              >
                <p>{error}</p>
                {isNetworkError && (
                  <button
                    type="button"
                    onClick={async () => {
                      setIsNetworkError(false);
                      setError(null);
                      const reachable = await checkBackendReachable();
                      if (reachable) {
                        setError(null);
                        setNotice('Connection restored. Please try signing in again.');
                      } else {
                        setError(
                          'Still unable to reach the authentication service. Please check your internet connection, disable any ad blockers for this page, and try again.',
                        );
                        setIsNetworkError(true);
                      }
                    }}
                    className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-[11px] font-bold text-red-700 transition-colors hover:bg-red-50"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Retry connection</span>
                  </button>
                )}
              </div>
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

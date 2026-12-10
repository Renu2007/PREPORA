import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, CheckCircle2, KeyRound, Loader2, Mail } from 'lucide-react';
import { BrandMark } from '@/components/navigation/BrandMark';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/context/AuthContext';
import { isSupabaseConfigured } from '@/lib/supabase';

export function ForgotPasswordPage() {
  const { connectionError, requestPasswordReset } = useAuth();

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentToEmail, setSentToEmail] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSentToEmail(null);

    const trimmed = email.trim();
    if (!trimmed) {
      setError('Please enter your registered email address.');
      return;
    }

    setSubmitting(true);
    const result = await requestPasswordReset(trimmed);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setSentToEmail(trimmed);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-ivory px-4 py-10 text-brand-charcoal">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <BrandMark showSubtitle to="/" />
        </div>

        {connectionError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-800 shadow-sm"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
            <div>
              <p className="font-bold">Database Connection Unavailable</p>
              <p className="mt-1 leading-relaxed text-red-700">{connectionError}</p>
            </div>
          </div>
        )}

        <Card surface="white" padding="md">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-teal text-brand-lime">
              <KeyRound className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-brand-teal">
                Forgot your password?
              </h1>
              <p className="text-xs text-brand-charcoal-muted">
                Enter your registered email and we&apos;ll send a recovery link.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="forgot-email"
                className="block text-xs font-bold uppercase tracking-wider text-brand-teal"
              >
                Registered Email
              </label>
              <div className="relative mt-2">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-charcoal-muted" />
                <input
                  id="forgot-email"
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

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
              >
                {error}
              </div>
            )}

            {sentToEmail && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-xl border border-brand-teal/25 bg-brand-lime/20 px-3.5 py-3 text-xs font-semibold text-brand-teal"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  If an account is registered for <strong>{sentToEmail}</strong>, a password
                  recovery link has been sent. Open the link in your email to set a new password.
                </span>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              fullWidth
              disabled={submitting || !isSupabaseConfigured}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Sending reset link…</span>
                </>
              ) : (
                'Send Password Reset Link'
              )}
            </Button>
          </form>

          <div className="mt-5 border-t border-brand-ivory-border pt-4 text-center">
            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-teal hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { BrandMark } from '@/components/navigation/BrandMark';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/context/AuthContext';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const {
    session,
    initializing,
    isPasswordRecovery,
    connectionError,
    updatePassword,
    clearPasswordRecovery,
    signOut,
  } = useAuth();

  const [verifyingLink, setVerifyingLink] = useState(true);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [updated, setUpdated] = useState(false);

  const exchangeAttemptedRef = useRef(false);

  useEffect(() => {
    if (!supabase) {
      setVerifyingLink(false);
      return;
    }

    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));

    const urlError =
      searchParams.get('error_description') ||
      hashParams.get('error_description') ||
      searchParams.get('error') ||
      hashParams.get('error');

    if (urlError) {
      setLinkError(
        'This password reset link is invalid or has expired. Please request a new reset email.',
      );
      setVerifyingLink(false);
      return;
    }

    const code = searchParams.get('code');
    const tokenHash = searchParams.get('token_hash');
    const typeParam = searchParams.get('type');

    if (exchangeAttemptedRef.current) {
      return;
    }

    if (code) {
      exchangeAttemptedRef.current = true;
      supabase.auth
        .exchangeCodeForSession(code)
        .then(({ error }) => {
          if (error) {
            setLinkError(
              'This password reset link is invalid or has expired. Please request a new reset email.',
            );
          }
          setVerifyingLink(false);
        })
        .catch(() => {
          setLinkError('Could not verify your password recovery link. Please try again.');
          setVerifyingLink(false);
        });
      return;
    }

    if (tokenHash && typeParam === 'recovery') {
      exchangeAttemptedRef.current = true;
      supabase.auth
        .verifyOtp({ token_hash: tokenHash, type: 'recovery' })
        .then(({ error }) => {
          if (error) {
            setLinkError(
              'This password reset link is invalid or has expired. Please request a new reset email.',
            );
          }
          setVerifyingLink(false);
        })
        .catch(() => {
          setLinkError('Could not verify your password recovery link. Please try again.');
          setVerifyingLink(false);
        });
      return;
    }

    if (!initializing) {
      setVerifyingLink(false);
    }
  }, [initializing]);

  const hasRecoverySession = Boolean(session) || isPasswordRecovery;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    if (newPassword.length < 6) {
      setFormError('Your new password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setFormError('Passwords do not match. Please enter the same password twice.');
      return;
    }

    setSubmitting(true);
    const result = await updatePassword(newPassword);
    setSubmitting(false);

    if (result.error) {
      setFormError(result.error);
      return;
    }

    setUpdated(true);
    setNewPassword('');
    setConfirmPassword('');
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
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-brand-teal">
                Reset your password
              </h1>
              <p className="text-xs text-brand-charcoal-muted">
                Choose a strong new password for your PREPORA account.
              </p>
            </div>
          </div>

          {verifyingLink || initializing ? (
            <div className="py-10 text-center">
              <Loader2 className="mx-auto h-6 w-6 animate-spin text-brand-teal" />
              <p className="mt-3 text-xs font-semibold text-brand-charcoal-muted">
                Verifying your password recovery session…
              </p>
            </div>
          ) : updated ? (
            <div className="mt-6 space-y-4">
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-xl border border-brand-teal/25 bg-brand-lime/20 px-4 py-3 text-xs font-semibold text-brand-teal"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Your password has been updated successfully. You can continue directly to your
                  student workspace or sign in again.
                </span>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Button
                  variant="primary"
                  size="md"
                  fullWidth
                  onClick={() => {
                    clearPasswordRecovery();
                    navigate('/dashboard', { replace: true });
                  }}
                >
                  Open Dashboard
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  fullWidth
                  onClick={async () => {
                    await signOut();
                    navigate('/auth', { replace: true });
                  }}
                >
                  Sign In Again
                </Button>
              </div>
            </div>
          ) : linkError || !hasRecoverySession ? (
            <div className="mt-6 space-y-4">
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
              >
                {linkError ??
                  'No active password recovery session was found. Please open this page from the reset link sent to your email, or request a new link.'}
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Button variant="primary" size="md" fullWidth to="/forgot-password">
                  Request New Reset Link
                </Button>
                <Button variant="outline" size="md" fullWidth to="/auth">
                  Back to Sign In
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="reset-password"
                  className="block text-xs font-bold uppercase tracking-wider text-brand-teal"
                >
                  New Password
                </label>
                <div className="relative mt-2">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-charcoal-muted" />
                  <input
                    id="reset-password"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 py-2.5 pl-10 pr-3.5 text-sm font-medium text-brand-charcoal outline-none transition-colors focus:border-brand-teal focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reset-confirm-password"
                  className="block text-xs font-bold uppercase tracking-wider text-brand-teal"
                >
                  Confirm New Password
                </label>
                <div className="relative mt-2">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-charcoal-muted" />
                  <input
                    id="reset-confirm-password"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    className="w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 py-2.5 pl-10 pr-3.5 text-sm font-medium text-brand-charcoal outline-none transition-colors focus:border-brand-teal focus:bg-white"
                  />
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
                >
                  {formError}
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
                    <span>Updating password…</span>
                  </>
                ) : (
                  'Save New Password'
                )}
              </Button>
            </form>
          )}

          {!updated && (
            <div className="mt-5 border-t border-brand-ivory-border pt-4 text-center">
              <Link
                to="/auth"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-teal hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Sign In</span>
              </Link>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

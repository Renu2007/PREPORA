import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase, supabaseConfigError } from '@/lib/supabase';

interface AuthResult {
  error: string | null;
  needsEmailVerification?: boolean;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  fullName: string;
  hasFullName: boolean;
  initializing: boolean;
  isPasswordRecovery: boolean;
  connectionError: string | null;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (fullName: string, email: string, password: string) => Promise<AuthResult>;
  resendConfirmation: (email: string) => Promise<AuthResult>;
  requestPasswordReset: (email: string) => Promise<AuthResult>;
  updatePassword: (newPassword: string) => Promise<AuthResult>;
  clearPasswordRecovery: () => void;
  saveFullName: (fullName: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function toFriendlyAuthError(message: string): string {
  if (/failed to fetch|networkerror|load failed|fetch failed/i.test(message)) {
    return 'Could not reach the authentication service. Check your internet connection and Supabase configuration, then try again.';
  }
  if (/already registered/i.test(message)) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (/invalid login credentials/i.test(message)) {
    return 'Incorrect email or password. Please try again.';
  }
  if (/email not confirmed/i.test(message)) {
    return 'This email has not been confirmed yet. Please verify your inbox or resend the confirmation email.';
  }
  if (/same password|different from the old password/i.test(message)) {
    return 'Your new password must be different from your current password.';
  }
  if (/expired|invalid.*token|otp_expired/i.test(message)) {
    return 'This password reset link is invalid or has expired. Please request a new one.';
  }
  if (/rate limit/i.test(message)) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (/password/i.test(message) && /at least|should be|must/i.test(message)) {
    return 'Your password must be at least 6 characters long.';
  }
  if (/valid email/i.test(message)) {
    return 'Please enter a valid email address.';
  }
  return message;
}

function hasRecoveryHashInUrl(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hash.includes('type=recovery');
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [initializing, setInitializing] = useState(isSupabaseConfigured);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(hasRecoveryHashInUrl);
  const [connectionError, setConnectionError] = useState<string | null>(supabaseConfigError);

  useEffect(() => {
    if (!supabase) {
      setInitializing(false);
      setConnectionError(supabaseConfigError);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted) return;
        if (error) {
          setConnectionError(toFriendlyAuthError(error.message));
        } else {
          setConnectionError(null);
        }
        setSession(data.session);
        setInitializing(false);
      })
      .catch((err) => {
        if (!mounted) return;
        setConnectionError(
          toFriendlyAuthError(err instanceof Error ? err.message : 'Unable to reach Supabase'),
        );
        setInitializing(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      } else if (event === 'SIGNED_OUT') {
        setIsPasswordRecovery(false);
      }
      if (nextSession) {
        setConnectionError(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) {
      return { error: supabaseConfigError ?? 'Database connection is unavailable.' };
    }
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      return { error: error ? toFriendlyAuthError(error.message) : null };
    } catch (err) {
      return {
        error: toFriendlyAuthError(err instanceof Error ? err.message : 'Unknown error'),
      };
    }
  }, []);

  const signUp = useCallback(
    async (fullName: string, email: string, password: string): Promise<AuthResult> => {
      if (!supabase) {
        return { error: supabaseConfigError ?? 'Database connection is unavailable.' };
      }
      try {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth`,
            data: {
              full_name: fullName.trim(),
            },
          },
        });
        if (error) {
          return { error: toFriendlyAuthError(error.message) };
        }
        return {
          error: null,
          needsEmailVerification: Boolean(data.user && !data.session),
        };
      } catch (err) {
        return {
          error: toFriendlyAuthError(err instanceof Error ? err.message : 'Unknown error'),
        };
      }
    },
    [],
  );

  const resendConfirmation = useCallback(async (email: string): Promise<AuthResult> => {
    if (!supabase) {
      return { error: supabaseConfigError ?? 'Database connection is unavailable.' };
    }
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth`,
        },
      });
      return { error: error ? toFriendlyAuthError(error.message) : null };
    } catch (err) {
      return {
        error: toFriendlyAuthError(err instanceof Error ? err.message : 'Unknown error'),
      };
    }
  }, []);

  const requestPasswordReset = useCallback(async (email: string): Promise<AuthResult> => {
    if (!supabase) {
      return { error: supabaseConfigError ?? 'Database connection is unavailable.' };
    }
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      return { error: error ? toFriendlyAuthError(error.message) : null };
    } catch (err) {
      return {
        error: toFriendlyAuthError(err instanceof Error ? err.message : 'Unknown error'),
      };
    }
  }, []);

  const updatePassword = useCallback(async (newPassword: string): Promise<AuthResult> => {
    if (!supabase) {
      return { error: supabaseConfigError ?? 'Database connection is unavailable.' };
    }
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) {
        return { error: toFriendlyAuthError(error.message) };
      }
      setIsPasswordRecovery(false);
      return { error: null };
    } catch (err) {
      return {
        error: toFriendlyAuthError(err instanceof Error ? err.message : 'Unknown error'),
      };
    }
  }, []);

  const clearPasswordRecovery = useCallback(() => {
    setIsPasswordRecovery(false);
  }, []);

  const saveFullName = useCallback(
    async (fullName: string): Promise<AuthResult> => {
      if (!supabase || !session?.user) {
        return { error: supabaseConfigError ?? 'You must be signed in to update your profile.' };
      }
      const trimmed = fullName.trim();
      try {
        const { error: authError } = await supabase.auth.updateUser({
          data: { full_name: trimmed },
        });
        if (authError) {
          return { error: toFriendlyAuthError(authError.message) };
        }
        const { error: dbError } = await supabase
          .from('student_settings')
          .upsert(
            {
              user_id: session.user.id,
              display_name: trimmed,
            },
            { onConflict: 'user_id' },
          );
        if (dbError) {
          return {
            error: `Auth profile updated, but saving to student_settings failed: ${dbError.message}`,
          };
        }
        return { error: null };
      } catch (err) {
        return {
          error: toFriendlyAuthError(err instanceof Error ? err.message : 'Unknown error'),
        };
      }
    },
    [session],
  );

  const signOut = useCallback(async () => {
    if (!supabase) return;
    setIsPasswordRecovery(false);
    await supabase.auth.signOut();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      fullName:
        typeof session?.user?.user_metadata?.full_name === 'string'
          ? session.user.user_metadata.full_name
          : '',
      hasFullName:
        typeof session?.user?.user_metadata?.full_name === 'string' &&
        session.user.user_metadata.full_name.trim().length > 0,
      initializing,
      isPasswordRecovery,
      connectionError,
      signIn,
      signUp,
      resendConfirmation,
      requestPasswordReset,
      updatePassword,
      clearPasswordRecovery,
      saveFullName,
      signOut,
    }),
    [
      session,
      initializing,
      isPasswordRecovery,
      connectionError,
      signIn,
      signUp,
      resendConfirmation,
      requestPasswordReset,
      updatePassword,
      clearPasswordRecovery,
      saveFullName,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

interface AuthResult {
  error: string | null;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  fullName: string;
  hasFullName: boolean;
  initializing: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (fullName: string, email: string, password: string) => Promise<AuthResult>;
  saveFullName: (fullName: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function toFriendlyAuthError(message: string): string {
  if (/failed to fetch|networkerror|load failed|fetch failed/i.test(message)) {
    return 'Could not reach the authentication service. Check your internet connection and try again — if it keeps failing, the app may be temporarily unable to contact its backend.';
  }
  if (/already registered/i.test(message)) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (/invalid login credentials/i.test(message)) {
    return 'Incorrect email or password. Please try again.';
  }
  if (/email not confirmed/i.test(message)) {
    return 'This email has not been confirmed yet. Please confirm it before signing in.';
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

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        setSession(data.session);
        setInitializing(false);
      })
      .catch(() => {
        if (mounted) setInitializing(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string): Promise<AuthResult> => {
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
  };

  const signUp = async (fullName: string, email: string, password: string): Promise<AuthResult> => {
    try {
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
        },
      });
      return { error: error ? toFriendlyAuthError(error.message) : null };
    } catch (err) {
      return {
        error: toFriendlyAuthError(err instanceof Error ? err.message : 'Unknown error'),
      };
    }
  };

  const saveFullName = async (fullName: string): Promise<AuthResult> => {
    try {
      const { error } = await supabase.auth.updateUser({
        data: { full_name: fullName.trim() },
      });
      if (error) {
        return { error: toFriendlyAuthError(error.message) };
      }
      // Keep the profile table in sync so data reads come from one source of truth.
      await supabase.from('student_settings').upsert({
        display_name: fullName.trim(),
      });
      return { error: null };
    } catch (err) {
      return {
        error: toFriendlyAuthError(err instanceof Error ? err.message : 'Unknown error'),
      };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      fullName:
        typeof session?.user?.user_metadata?.full_name === 'string'
          ? session.user.user_metadata.full_name
          : '',
      hasFullName: typeof session?.user?.user_metadata?.full_name === 'string' && session.user.user_metadata.full_name.trim().length > 0,
      initializing,
      signIn,
      signUp,
      saveFullName,
      signOut,
    }),
    [session, initializing, signIn, signUp, saveFullName, signOut],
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

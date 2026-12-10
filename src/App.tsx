import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { WorkspaceProvider } from '@/context/WorkspaceContext';
import { LandingPage } from '@/pages/LandingPage';
import { AuthPage } from '@/pages/AuthPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { AppShell } from '@/components/workspace/AppShell';
import { DashboardPage } from '@/pages/DashboardPage';
import { GeneratePage } from '@/pages/GeneratePage';
import { PracticePage } from '@/pages/PracticePage';
import { ResultsPage } from '@/pages/ResultsPage';
import { HistoryPage } from '@/pages/HistoryPage';
import { SettingsPage } from '@/pages/SettingsPage';

function RecoveryRedirectWatcher() {
  const { isPasswordRecovery } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (isPasswordRecovery && location.pathname !== '/reset-password') {
      navigate(`/reset-password${location.search}${location.hash}`, { replace: true });
    }
  }, [isPasswordRecovery, location.pathname, location.search, location.hash, navigate]);

  return null;
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { session, initializing, isPasswordRecovery } = useAuth();

  if (initializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-ivory text-brand-teal">
        <p className="text-sm font-semibold">Loading your workspace…</p>
      </div>
    );
  }

  if (isPasswordRecovery) {
    return <Navigate to="/reset-password" replace />;
  }

  if (!session) {
    return <Navigate to="/auth" replace />;
  }

  return <WorkspaceProvider>{children}</WorkspaceProvider>;
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <RecoveryRedirectWatcher />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          <Route
            element={
              <RequireAuth>
                <AppShell />
              </RequireAuth>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/generate" element={<GeneratePage />} />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ArrowLeft,
  History,
  LayoutDashboard,
  Menu,
  PlayCircle,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { BrandMark } from '@/components/navigation/BrandMark';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { useWorkspace } from '@/context/WorkspaceContext';
import { cn } from '@/lib/cn';

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Generate Questions', to: '/generate', icon: Sparkles },
  { label: 'Practice Mode', to: '/practice', icon: PlayCircle },
  { label: 'Practice History', to: '/history', icon: History },
  { label: 'Settings', to: '/settings', icon: Settings },
] as const;

export function AppShell() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { settings } = useWorkspace();
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav className="flex flex-col gap-1.5" aria-label="Workspace navigation">
      {SIDEBAR_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200',
                isActive
                  ? 'bg-brand-lime text-brand-teal shadow-sm'
                  : 'text-brand-ivory/80 hover:bg-brand-ivory/10 hover:text-brand-ivory',
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-brand-ivory text-brand-charcoal">
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-brand-teal-soft bg-brand-teal px-4 py-6 text-brand-ivory lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div>
          <div className="px-2 pb-6">
            <BrandMark dark showSubtitle to="/" />
          </div>

          <div className="mb-3 px-3 text-[11px] font-bold uppercase tracking-widest text-brand-ivory/55">
            Student Workspace
          </div>
          {renderNavLinks()}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-brand-ivory/15 bg-brand-teal-deep/75 p-4">
            <p className="text-xs font-bold text-brand-lime">{settings.displayName}</p>
            <p className="mt-0.5 truncate text-[11px] text-brand-ivory/75">{user?.email}</p>
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-2.5 w-full cursor-pointer rounded-lg border border-brand-ivory/20 py-1.5 text-[11px] font-bold text-brand-ivory/85 transition-colors hover:bg-brand-ivory/10 hover:text-brand-lime"
            >
              Sign Out
            </button>
          </div>

          <Link
            to="/"
            className="flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-brand-ivory/75 transition-colors hover:bg-brand-ivory/10 hover:text-brand-lime"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Landing Page</span>
          </Link>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Tablet & Mobile header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-brand-ivory-border bg-brand-ivory/95 px-4 backdrop-blur-md sm:px-6 lg:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open workspace navigation"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-brand-ivory-border bg-white text-brand-teal transition-colors hover:bg-brand-ivory-muted"
            >
              <Menu className="h-5 w-5" />
            </button>
            <BrandMark to="/" />
          </div>

          <Button variant="primary" size="sm" to="/generate" leftIcon={<Sparkles className="h-3.5 w-3.5" />}>
            Generate
          </Button>
        </header>

        {/* Mobile/Tablet slide-over drawer */}
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
            <button
              type="button"
              aria-label="Close navigation overlay"
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 cursor-pointer bg-brand-charcoal/45 backdrop-blur-sm"
            />
            <div className="relative z-10 flex w-72 max-w-[85vw] flex-col justify-between bg-brand-teal px-4 py-6 text-brand-ivory shadow-elevated">
              <div>
                <div className="flex items-center justify-between px-2 pb-6">
                  <BrandMark dark showSubtitle to="/" />
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close navigation menu"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-brand-ivory/15 text-brand-ivory hover:bg-brand-ivory/10"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {renderNavLinks(() => setDrawerOpen(false))}
              </div>

              <Link
                to="/"
                onClick={() => setDrawerOpen(false)}
                className="flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-brand-ivory/80 hover:bg-brand-ivory/10 hover:text-brand-lime"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Landing Page</span>
              </Link>
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Layers,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useAuth } from '@/context/AuthContext';
import { SUBJECT_CATALOG } from '@/data/subjectCatalog';

export function DashboardPage() {
  const navigate = useNavigate();
  const {
    currentSet,
    savedSets,
    history,
    settings,
    loadingUserData,
    viewHistoryAttempt,
  } = useWorkspace();
  const { user, fullName, hasFullName } = useAuth();

  const totalSets = savedSets.length;
  const totalAttempts = history.length;
  const totalQuestionsPracticed = history.reduce((acc, item) => acc + item.totalQuestions, 0);
  const avgScore =
    totalAttempts > 0
      ? Math.round(history.reduce((acc, item) => acc + item.scorePercentage, 0) / totalAttempts)
      : 0;

  const displayName = hasFullName
    ? fullName
    : settings.displayName !== 'Student'
      ? settings.displayName
      : 'Student';

  const subjectProgress = useMemo(() => {
    return SUBJECT_CATALOG.map((subjectEntry) => {
      const setsForSubject = savedSets.filter(
        (s) => s.subject.toLowerCase() === subjectEntry.name.toLowerCase(),
      );
      const attemptsForSubject = history.filter(
        (h) => h.subject.toLowerCase() === subjectEntry.name.toLowerCase(),
      );
      const totalQ = attemptsForSubject.reduce((sum, a) => sum + a.totalQuestions, 0);
      const totalCorrect = attemptsForSubject.reduce((sum, a) => sum + a.correctCount, 0);
      const avg = totalQ > 0 ? Math.round((totalCorrect / totalQ) * 100) : 0;

      return {
        ...subjectEntry,
        setsCount: setsForSubject.length,
        attemptsCount: attemptsForSubject.length,
        avgScore: avg,
      };
    });
  }, [savedSets, history]);

  const stats = [
    {
      label: 'Total Practice Sets',
      value: String(totalSets),
      sub: 'Saved to your account',
      icon: Layers,
    },
    {
      label: 'Total Attempts',
      value: String(totalAttempts),
      sub: 'Completed sessions',
      icon: Clock,
    },
    {
      label: 'Average Score',
      value: `${avgScore}%`,
      sub: totalAttempts > 0 ? `Across ${totalQuestionsPracticed} questions` : 'Complete a session',
      icon: Award,
    },
    {
      label: 'Questions Attempted',
      value: String(totalQuestionsPracticed),
      sub: 'MCQ · Short · Long',
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-4 border-b border-brand-ivory-border pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge tone="lime">Student Dashboard</Badge>
            <span className="text-xs font-semibold text-brand-charcoal-muted">
              {user?.email ?? settings.academicLevel}
            </span>
          </div>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-brand-teal sm:text-3xl">
            Welcome back, {displayName}
          </h1>
          <p className="mt-1 text-sm text-brand-charcoal-muted">
            Track your saved practice sets, test active recall, and monitor subject-wise mastery.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {currentSet && currentSet.questions.length > 0 && (
            <Button
              variant="outline"
              size="md"
              to="/practice"
              leftIcon={<PlayCircle className="h-4 w-4" />}
            >
              Resume Active Set
            </Button>
          )}
          <Button
            variant="primary"
            size="md"
            to="/generate"
            leftIcon={<Sparkles className="h-4 w-4 text-brand-lime" />}
          >
            Generate Questions
          </Button>
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} surface="white" interactive padding="sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-charcoal-muted">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-2xl font-extrabold text-brand-teal">{stat.value}</p>
                  <p className="mt-1 text-xs text-brand-charcoal-muted">{stat.sub}</p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-teal text-brand-lime">
                  <Icon className="h-5 w-5" />
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Active Set + Subject-wise Progress */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card surface="teal" padding="md" className="flex flex-col justify-between lg:col-span-6">
          {currentSet && currentSet.questions.length > 0 ? (
            <>
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone="lime">Ready to Practice</Badge>
                  <span className="text-xs font-semibold text-brand-ivory/75">
                    {currentSet.subject}
                  </span>
                </div>

                <h2 className="mt-4 text-xl font-extrabold text-brand-ivory sm:text-2xl">
                  {currentSet.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-brand-ivory/80">
                  {currentSet.questions.length} {currentSet.format} question
                  {currentSet.questions.length === 1 ? '' : 's'} calibrated at{' '}
                  <strong className="text-brand-lime">{currentSet.difficulty}</strong> difficulty.
                  Launch interactive mode to check answers and review explanations.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-brand-ivory/15 pt-5">
                <Button
                  variant="lime"
                  size="md"
                  to="/practice"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Start Practice Session
                </Button>
                <Button variant="ivory" size="md" to="/generate">
                  Inspect or Edit Set
                </Button>
              </div>
            </>
          ) : (
            <>
              <div>
                <Badge tone="lime">Get Started</Badge>
                <h2 className="mt-4 text-xl font-extrabold text-brand-ivory sm:text-2xl">
                  Generate your first AI practice set
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-brand-ivory/80">
                  Pick from C Programming, Python Programming, Data Structures, DBMS, Operating
                  Systems, or Computer Networks to build a tailored question set saved to your
                  account.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-brand-ivory/15 pt-5">
                <Button
                  variant="lime"
                  size="md"
                  to="/generate"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Open Question Studio
                </Button>
              </div>
            </>
          )}
        </Card>

        <Card surface="white" padding="md" className="lg:col-span-6">
          <div className="flex items-center justify-between gap-2 border-b border-brand-ivory-border pb-3.5">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-brand-teal" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-brand-teal">
                Subject-wise Progress
              </h2>
            </div>
            <Badge tone="ivory">6 Core Subjects</Badge>
          </div>

          <div className="mt-4 space-y-3.5">
            {subjectProgress.map((item) => (
              <div key={item.id}>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => navigate(`/generate?subject=${encodeURIComponent(item.name)}`)}
                    className="cursor-pointer font-bold text-brand-teal hover:underline"
                  >
                    {item.name}
                  </button>
                  <span className="font-semibold text-brand-charcoal-muted">
                    {item.setsCount} {item.setsCount === 1 ? 'set' : 'sets'} · {item.attemptsCount}{' '}
                    {item.attemptsCount === 1 ? 'attempt' : 'attempts'} ·{' '}
                    <strong className="text-brand-teal">
                      {item.attemptsCount > 0 ? `${item.avgScore}%` : '—'}
                    </strong>
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-brand-ivory-muted">
                  <div
                    className="h-full rounded-full bg-brand-teal transition-all duration-500"
                    style={{ width: `${item.attemptsCount > 0 ? item.avgScore : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Quick Subject Launchers */}
      <Card surface="white" padding="md">
        <div className="flex items-center justify-between gap-2 border-b border-brand-ivory-border pb-3.5">
          <div className="flex items-center gap-2">
            <BookOpenCheck className="h-4 w-4 text-brand-teal" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-teal">
              Quick Subject Studio
            </h2>
          </div>
          <span className="text-xs font-semibold text-brand-charcoal-muted">
            Click a subject to generate questions
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SUBJECT_CATALOG.map((subj) => (
            <button
              key={subj.id}
              type="button"
              onClick={() => navigate(`/generate?subject=${encodeURIComponent(subj.name)}`)}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-brand-ivory-border bg-brand-ivory/70 px-4 py-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-teal/40 hover:bg-white hover:shadow-sm"
            >
              <div>
                <p className="text-sm font-bold text-brand-teal">{subj.name}</p>
                <p className="mt-0.5 text-xs text-brand-charcoal-muted">
                  {subj.topics.length} syllabus topics
                </p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-brand-teal" />
            </button>
          ))}
        </div>
      </Card>

      {/* Recent Activity */}
      <Card surface="white" padding="md">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-ivory-border pb-4">
          <div>
            <h2 className="text-lg font-bold text-brand-teal">Recent Activity</h2>
            <p className="text-xs text-brand-charcoal-muted">
              Your latest completed practice attempts stored in your account.
            </p>
          </div>
          <Button variant="outline" size="sm" to="/history">
            View All History
          </Button>
        </div>

        {loadingUserData ? (
          <div className="py-8 text-center">
            <p className="text-sm font-semibold text-brand-charcoal-muted">
              Loading your practice history…
            </p>
          </div>
        ) : history.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-base font-bold text-brand-teal">No practice attempts yet</p>
            <p className="mt-1 text-xs text-brand-charcoal-muted">
              Generate a question set and complete your first practice session to track progress.
            </p>
            <div className="mt-4">
              <Button variant="primary" size="sm" to="/generate">
                Generate Questions
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-brand-ivory-border">
            {history.slice(0, 5).map((attempt) => (
              <div
                key={attempt.id}
                className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-brand-teal">{attempt.setTitle}</p>
                    <Badge tone="ivory">{attempt.subject}</Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-brand-charcoal-muted">
                    {attempt.format} · {attempt.difficulty} · {attempt.correctCount}/
                    {attempt.totalQuestions} correct ·{' '}
                    {new Date(attempt.completedAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Badge tone={attempt.scorePercentage >= 75 ? 'lime' : 'outline'}>
                    {attempt.scorePercentage}% Score
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      viewHistoryAttempt(attempt);
                      navigate('/results');
                    }}
                  >
                    Review
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

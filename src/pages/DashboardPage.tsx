import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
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

const QUICK_TOPICS = [
  {
    subject: 'Cell Biology',
    topic: 'Oxidative Phosphorylation',
    difficulty: 'Medium' as const,
    questionType: 'MCQ' as const,
    questionCount: 3,
  },
  {
    subject: 'Computer Science',
    topic: 'Hash Tables & Collisions',
    difficulty: 'Easy' as const,
    questionType: 'Short Answer' as const,
    questionCount: 2,
  },
  {
    subject: 'Macroeconomics',
    topic: 'Monetary Policy Transmission',
    difficulty: 'Hard' as const,
    questionType: 'Long Answer' as const,
    questionCount: 2,
  },
];

export function DashboardPage() {
  const navigate = useNavigate();
  const { currentSet, history, settings, loadingUserData, loadSampleSet, viewHistoryAttempt } = useWorkspace();
  const { user, fullName, hasFullName } = useAuth();

  const totalSessions = history.length;
  const totalQuestionsPracticed = history.reduce((acc, item) => acc + item.totalQuestions, 0);
  const avgScore =
    totalSessions > 0
      ? Math.round(
          history.reduce((acc, item) => acc + item.scorePercentage, 0) / totalSessions,
        )
      : 0;

  const displayName = hasFullName
    ? fullName
    : settings.displayName !== 'Student'
      ? settings.displayName
      : 'Student';

  const stats = [
    {
      label: 'Practice Sessions',
      value: String(totalSessions),
      sub: 'Sample & session runs',
      icon: Clock,
    },
    {
      label: 'Average Accuracy',
      value: `${avgScore}%`,
      sub: 'Across completed sets',
      icon: Award,
    },
    {
      label: 'Questions Attempted',
      value: String(totalQuestionsPracticed),
      sub: 'MCQ · Short · Long',
      icon: CheckCircle2,
    },
    {
      label: 'Active Set Ready',
      value: `${currentSet.questions.length} Qs`,
      sub: currentSet.format,
      icon: Layers,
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
            Configure practice sets, test active recall, and review explanations in one calm
            workspace.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            size="md"
            to="/practice"
            leftIcon={<PlayCircle className="h-4 w-4" />}
          >
            Resume Active Set
          </Button>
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

      {/* Active Set + Quick Launchers */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card surface="teal" padding="md" className="flex flex-col justify-between lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge tone="lime">Ready to Practice</Badge>
              <span className="text-xs font-semibold text-brand-ivory/75">
                {currentSet.isSamplePreview ? 'Sample Question Set' : 'Custom Set'}
              </span>
            </div>

            <h2 className="mt-4 text-xl font-extrabold text-brand-ivory sm:text-2xl">
              {currentSet.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-brand-ivory/80">
              {currentSet.questions.length} {currentSet.format} question
              {currentSet.questions.length === 1 ? '' : 's'} calibrated at{' '}
              <strong className="text-brand-lime">{currentSet.difficulty}</strong> difficulty.
              Launch interactive mode to select or draft answers and review detailed solutions.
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
              Inspect or Change Set
            </Button>
          </div>
        </Card>

        <Card surface="white" padding="md" className="lg:col-span-5">
          <div className="flex items-center justify-between gap-2 border-b border-brand-ivory-border pb-3.5">
            <div className="flex items-center gap-2">
              <BookOpenCheck className="h-4 w-4 text-brand-teal" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-brand-teal">
                Quick Sample Presets
              </h2>
            </div>
            <Badge tone="ivory">UI Preview</Badge>
          </div>

          <div className="mt-4 space-y-3">
            {QUICK_TOPICS.map((preset) => (
              <button
                key={`${preset.subject}-${preset.questionType}`}
                type="button"
                onClick={() => {
                  loadSampleSet(preset);
                  navigate('/practice');
                }}
                className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-brand-ivory-border bg-brand-ivory/70 px-4 py-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-teal/40 hover:bg-white hover:shadow-sm"
              >
                <div>
                  <p className="text-sm font-bold text-brand-teal">
                    {preset.subject}: {preset.topic}
                  </p>
                  <p className="mt-0.5 text-xs text-brand-charcoal-muted">
                    {preset.questionCount} Qs · {preset.questionType} · {preset.difficulty}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-brand-teal" />
              </button>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Practice History */}
      <Card surface="white" padding="md">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-ivory-border pb-4">
          <div>
            <h2 className="text-lg font-bold text-brand-teal">Recent Practice History</h2>
            <p className="text-xs text-brand-charcoal-muted">
              Your completed practice attempts, saved to your account.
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
            <p className="text-base font-bold text-brand-teal">No practice sessions yet</p>
            <p className="mt-1 text-xs text-brand-charcoal-muted">
              Generate a question set and complete your first session to see it here.
            </p>
            <div className="mt-4">
              <Button variant="primary" size="sm" to="/generate">
                Generate Questions
              </Button>
            </div>
          </div>
        ) : (
        <div className="mt-4 divide-y divide-brand-ivory-border">
          {history.slice(0, 4).map((attempt) => (
            <div
              key={attempt.id}
              className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-brand-teal">{attempt.setTitle}</p>
                  {attempt.isSample && <Badge tone="ivory">Sample</Badge>}
                </div>
                <p className="mt-0.5 text-xs text-brand-charcoal-muted">
                  {attempt.format} · {attempt.difficulty} · {attempt.correctCount}/
                  {attempt.totalQuestions} correct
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

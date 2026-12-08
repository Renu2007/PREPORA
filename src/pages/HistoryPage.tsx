import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { History, PlayCircle, Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useWorkspace } from '@/context/WorkspaceContext';
import { QUESTION_FORMATS, type QuestionFormat } from '@/styles/tokens';
import { cn } from '@/lib/cn';

export function HistoryPage() {
  const navigate = useNavigate();
  const { history, viewHistoryAttempt, startSetPractice } = useWorkspace();
  const [query, setQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<'All' | QuestionFormat>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return history.filter((item) => {
      const matchesFormat = formatFilter === 'All' || item.format === formatFilter;
      const matchesQuery =
        !q ||
        item.setTitle.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q);
      return matchesFormat && matchesQuery;
    });
  }, [history, query, formatFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-brand-ivory-border pb-6 sm:flex-row sm:items-center">
        <div>
          <Badge tone="ivory" icon={<History className="h-3.5 w-3.5" />}>
            Session Log & Sample Records
          </Badge>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-brand-teal sm:text-3xl">
            Practice History
          </h1>
          <p className="mt-1 text-sm text-brand-charcoal-muted">
            Review past scores, inspect answer rationales, or relaunch any question set.
          </p>
        </div>

        <Button variant="primary" size="md" to="/generate">
          New Sample Set
        </Button>
      </div>

      {/* Filters */}
      <Card surface="white" padding="sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-charcoal-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by subject, topic, or title..."
              className="w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 py-2 pl-10 pr-4 text-sm text-brand-charcoal outline-none focus:border-brand-teal focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['All', ...QUESTION_FORMATS] as const).map((fmt) => {
              const active = formatFilter === fmt;
              return (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormatFilter(fmt)}
                  className={cn(
                    'cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors',
                    active
                      ? 'border-brand-teal bg-brand-teal text-brand-lime'
                      : 'border-brand-ivory-border bg-brand-ivory text-brand-charcoal-muted hover:border-brand-teal/40',
                  )}
                >
                  {fmt}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* History List */}
      {filtered.length === 0 ? (
        <Card surface="white" padding="lg" className="text-center">
          <p className="text-base font-bold text-brand-teal">No matching practice attempts</p>
          <p className="mt-1 text-xs text-brand-charcoal-muted">
            Adjust your search filter or complete a practice set to add a session record.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((attempt) => (
            <Card key={attempt.id} surface="white" interactive padding="md">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={attempt.scorePercentage >= 75 ? 'lime' : 'outline'}>
                      {attempt.scorePercentage}% Score
                    </Badge>
                    <Badge tone="ivory">{attempt.format}</Badge>
                    <Badge tone="outline">{attempt.difficulty}</Badge>
                    {attempt.isSample && (
                      <span className="text-[11px] font-semibold text-brand-charcoal-muted">
                        Sample Record
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2.5 text-lg font-bold text-brand-teal">
                    {attempt.setTitle}
                  </h2>
                  <p className="mt-1 text-xs text-brand-charcoal-muted">
                    {attempt.correctCount} of {attempt.totalQuestions} correct ·{' '}
                    {new Date(attempt.completedAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      viewHistoryAttempt(attempt);
                      navigate('/results');
                    }}
                  >
                    View Results
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<PlayCircle className="h-4 w-4" />}
                    onClick={() => {
                      startSetPractice({
                        id: attempt.setId,
                        title: attempt.setTitle,
                        subject: attempt.subject,
                        topic: attempt.topic,
                        difficulty: attempt.difficulty,
                        format: attempt.format,
                        questions: attempt.questions,
                        isSamplePreview: attempt.isSample,
                        createdAt: attempt.completedAt,
                      });
                      navigate('/practice');
                    }}
                  >
                    Re-Practice
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

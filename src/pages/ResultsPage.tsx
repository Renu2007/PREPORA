import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useWorkspace } from '@/context/WorkspaceContext';
import { cn } from '@/lib/cn';

export function ResultsPage() {
  const navigate = useNavigate();
  const { latestResult, startSetPractice } = useWorkspace();

  if (!latestResult) {
    return (
      <Card surface="white" padding="lg" className="text-center">
        <h1 className="text-xl font-bold text-brand-teal">No practice results yet</h1>
        <p className="mt-2 text-sm text-brand-charcoal-muted">
          Complete a sample practice session to inspect your score breakdown and explanations.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button variant="primary" to="/generate">
            Generate Sample Set
          </Button>
          <Button variant="outline" to="/practice">
            Open Practice Mode
          </Button>
        </div>
      </Card>
    );
  }

  const handleRetry = () => {
    startSetPractice({
      id: latestResult.setId,
      title: latestResult.setTitle,
      subject: latestResult.subject,
      topic: latestResult.topic,
      difficulty: latestResult.difficulty,
      format: latestResult.format,
      questions: latestResult.questions,
      isSamplePreview: latestResult.isSample,
      createdAt: latestResult.completedAt,
    });
    navigate('/practice');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Score Summary Banner */}
      <Card surface="teal" padding="lg">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="lime">Session Results</Badge>
              {latestResult.isSample && (
                <span className="text-xs font-semibold text-brand-ivory/75">
                  Sample Practice Review
                </span>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-extrabold text-brand-ivory sm:text-3xl">
              {latestResult.setTitle}
            </h1>
            <p className="mt-2 text-sm text-brand-ivory/80">
              {latestResult.format} · {latestResult.difficulty} · Completed{' '}
              {new Date(latestResult.completedAt).toLocaleString()}
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-brand-lime/30 bg-brand-teal-deep/80 px-6 py-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-lime text-brand-teal">
              <Award className="h-6 w-6" />
            </span>
            <div>
              <p className="text-3xl font-extrabold leading-none text-brand-lime">
                {latestResult.scorePercentage}%
              </p>
              <p className="mt-1 text-xs font-semibold text-brand-ivory/80">
                {latestResult.correctCount} of {latestResult.totalQuestions} correct
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-brand-ivory/15 pt-5">
          <Button
            variant="lime"
            size="md"
            onClick={handleRetry}
            leftIcon={<RotateCcw className="h-4 w-4" />}
          >
            Retry This Set
          </Button>
          <Button
            variant="ivory"
            size="md"
            to="/generate"
            leftIcon={<Sparkles className="h-4 w-4" />}
          >
            New Question Set
          </Button>
          <Button
            variant="outline"
            size="md"
            to="/history"
            className="border-brand-ivory/30 text-brand-ivory hover:border-brand-lime hover:bg-brand-ivory/10"
          >
            Practice History
          </Button>
        </div>
      </Card>

      {/* Question-by-Question Review */}
      <div className="space-y-4">
        <h2 className="text-lg font-extrabold text-brand-teal">
          Answer Review & Explanations
        </h2>

        {latestResult.questions.map((q, idx) => {
          const entry = latestResult.answers[q.id];
          const isMcq = q.format === 'MCQ';
          const isCorrect = isMcq
            ? entry?.selectedOptionIndex === q.correctOptionIndex
            : Boolean(entry?.selfMarkedCorrect);
          const wasAnswered = isMcq
            ? entry?.selectedOptionIndex !== undefined && entry?.selectedOptionIndex !== null
            : Boolean(entry?.writtenResponse?.trim()) || entry?.selfMarkedCorrect !== undefined;

          const userOptionText =
            isMcq &&
            entry?.selectedOptionIndex !== undefined &&
            entry?.selectedOptionIndex !== null &&
            q.options
              ? q.options[entry.selectedOptionIndex]
              : null;

          return (
            <Card key={q.id} surface="white" padding="md">
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-brand-ivory-border pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-brand-teal text-xs font-extrabold text-brand-lime">
                    {idx + 1}
                  </span>
                  <span className="text-xs font-semibold text-brand-charcoal-muted">
                    {q.format} · {q.difficulty}
                  </span>
                </div>

                {isCorrect ? (
                  <Badge tone="lime" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                    Correct
                  </Badge>
                ) : (
                  <Badge tone="ivory" icon={<AlertCircle className="h-3.5 w-3.5" />}>
                    {wasAnswered ? 'Needs Review' : 'Unanswered'}
                  </Badge>
                )}
              </div>

              <p className="mt-4 text-base font-bold leading-relaxed text-brand-teal">
                {q.prompt}
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div
                  className={cn(
                    'rounded-xl border p-3.5 text-sm',
                    isCorrect
                      ? 'border-brand-teal/30 bg-brand-lime-soft/50'
                      : 'border-brand-ivory-border bg-brand-ivory',
                  )}
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider text-brand-charcoal-muted">
                    Your Answer
                  </p>
                  <p className="mt-1 font-medium text-brand-charcoal">
                    {isMcq
                      ? userOptionText ?? 'No option selected'
                      : entry?.writtenResponse?.trim() || 'No written response submitted'}
                  </p>
                </div>

                <div className="rounded-xl border border-brand-teal/25 bg-brand-lime-soft/45 p-3.5 text-sm">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-brand-teal">
                    Correct / Model Answer
                  </p>
                  <p className="mt-1 font-semibold text-brand-teal">{q.modelAnswer}</p>
                </div>
              </div>

              {q.rubricPoints && q.rubricPoints.length > 0 && (
                <div className="mt-3 rounded-xl border border-brand-ivory-border bg-brand-ivory/60 p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-brand-teal">
                    Key Rubric Points
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs text-brand-charcoal">
                    {q.rubricPoints.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-teal" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-3 rounded-xl border border-brand-ivory-border bg-white p-3.5 text-xs leading-relaxed text-brand-charcoal-muted">
                <strong className="text-brand-teal">Explanation: </strong>
                {q.explanation}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  Layers,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useWorkspace } from '@/context/WorkspaceContext';
import { DIFFICULTY_LEVELS, type DifficultyLevel } from '@/styles/tokens';
import { cn } from '@/lib/cn';

export function ResultsPage() {
  const navigate = useNavigate();
  const { latestResult, lastAttemptSaveState, history, startSetPractice } = useWorkspace();

  const analytics = useMemo(() => {
    const sourceAttempts =
      latestResult && !history.some((h) => h.id === latestResult.id)
        ? [latestResult, ...history]
        : history;

    const subjectMap = new Map<
      string,
      { subject: string; attempts: number; totalQuestions: number; correctCount: number }
    >();
    const difficultyMap = new Map<
      DifficultyLevel,
      { difficulty: DifficultyLevel; totalQuestions: number; correctCount: number }
    >();

    for (const lvl of DIFFICULTY_LEVELS) {
      difficultyMap.set(lvl, { difficulty: lvl, totalQuestions: 0, correctCount: 0 });
    }

    for (const attempt of sourceAttempts) {
      const sub = subjectMap.get(attempt.subject) ?? {
        subject: attempt.subject,
        attempts: 0,
        totalQuestions: 0,
        correctCount: 0,
      };
      sub.attempts += 1;
      sub.totalQuestions += attempt.totalQuestions;
      sub.correctCount += attempt.correctCount;
      subjectMap.set(attempt.subject, sub);

      if (attempt.questions.length > 0) {
        for (const q of attempt.questions) {
          const entry = attempt.answers[q.id];
          const isCorrect =
            q.format === 'MCQ'
              ? entry?.selectedOptionIndex === q.correctOptionIndex
              : Boolean(entry?.selfMarkedCorrect);
          const diffBucket = difficultyMap.get(q.difficulty) ?? {
            difficulty: q.difficulty,
            totalQuestions: 0,
            correctCount: 0,
          };
          diffBucket.totalQuestions += 1;
          if (isCorrect) diffBucket.correctCount += 1;
          difficultyMap.set(q.difficulty, diffBucket);
        }
      } else {
        const diffBucket = difficultyMap.get(attempt.difficulty);
        if (diffBucket) {
          diffBucket.totalQuestions += attempt.totalQuestions;
          diffBucket.correctCount += attempt.correctCount;
        }
      }
    }

    const subjectPerformance = Array.from(subjectMap.values()).map((item) => ({
      ...item,
      percentage:
        item.totalQuestions > 0
          ? Math.round((item.correctCount / item.totalQuestions) * 100)
          : 0,
    }));

    const difficultyPerformance = DIFFICULTY_LEVELS.map((lvl) => {
      const bucket = difficultyMap.get(lvl)!;
      return {
        ...bucket,
        percentage:
          bucket.totalQuestions > 0
            ? Math.round((bucket.correctCount / bucket.totalQuestions) * 100)
            : 0,
      };
    });

    return { subjectPerformance, difficultyPerformance };
  }, [history, latestResult]);

  if (!latestResult) {
    return (
      <Card surface="white" padding="lg" className="text-center">
        <h1 className="text-xl font-bold text-brand-teal">No practice results yet</h1>
        <p className="mt-2 text-sm text-brand-charcoal-muted">
          Complete a practice session to inspect your score breakdown, analytics, and explanations.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button variant="primary" to="/generate">
            Generate Question Set
          </Button>
          <Button variant="outline" to="/practice">
            Open Practice Mode
          </Button>
        </div>
      </Card>
    );
  }

  const incorrectCount = Math.max(0, latestResult.totalQuestions - latestResult.correctCount);

  const handleRetry = () => {
    startSetPractice({
      id: latestResult.setId,
      title: latestResult.setTitle,
      subject: latestResult.subject,
      topic: latestResult.topic,
      difficulty: latestResult.difficulty,
      format: latestResult.format,
      questions: latestResult.questions,
      isSamplePreview: false,
      createdAt: latestResult.completedAt,
    });
    navigate('/practice');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {lastAttemptSaveState && !lastAttemptSaveState.saved && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-800"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
          <div>
            <p className="font-bold">Attempt Could Not Be Saved to Database</p>
            <p className="mt-0.5 text-red-700">{lastAttemptSaveState.error}</p>
          </div>
        </div>
      )}

      {/* Score Summary Banner */}
      <Card surface="teal" padding="lg">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="lime">Session Results</Badge>
              {lastAttemptSaveState?.saved !== false && (
                <span className="text-xs font-semibold text-brand-lime/90">
                  Saved to your account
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

        {/* 4 Summary Metrics */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-brand-ivory/15 bg-brand-teal-deep/60 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-brand-ivory/70">
              Total Questions
            </p>
            <p className="mt-1 text-xl font-extrabold text-brand-ivory">
              {latestResult.totalQuestions}
            </p>
          </div>
          <div className="rounded-xl border border-brand-ivory/15 bg-brand-teal-deep/60 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-brand-ivory/70">
              Correct Answers
            </p>
            <p className="mt-1 text-xl font-extrabold text-brand-lime">
              {latestResult.correctCount}
            </p>
          </div>
          <div className="rounded-xl border border-brand-ivory/15 bg-brand-teal-deep/60 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-brand-ivory/70">
              Incorrect / Review
            </p>
            <p className="mt-1 text-xl font-extrabold text-amber-300">{incorrectCount}</p>
          </div>
          <div className="rounded-xl border border-brand-ivory/15 bg-brand-teal-deep/60 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-brand-ivory/70">
              Score Percentage
            </p>
            <p className="mt-1 text-xl font-extrabold text-brand-lime">
              {latestResult.scorePercentage}%
            </p>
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

      {/* Subject-wise & Difficulty-wise Analytics */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card surface="white" padding="md">
          <div className="flex items-center gap-2 border-b border-brand-ivory-border pb-3">
            <BarChart3 className="h-4 w-4 text-brand-teal" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-teal">
              Subject-wise Performance
            </h2>
          </div>

          <div className="mt-4 space-y-3.5">
            {analytics.subjectPerformance.map((item) => (
              <div key={item.subject}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-brand-teal">{item.subject}</span>
                  <span className="font-semibold text-brand-charcoal-muted">
                    {item.correctCount}/{item.totalQuestions} ({item.percentage}%) · {item.attempts}{' '}
                    {item.attempts === 1 ? 'attempt' : 'attempts'}
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-brand-ivory-muted">
                  <div
                    className="h-full rounded-full bg-brand-teal transition-all duration-500"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card surface="white" padding="md">
          <div className="flex items-center gap-2 border-b border-brand-ivory-border pb-3">
            <Layers className="h-4 w-4 text-brand-teal" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-teal">
              Difficulty-wise Performance
            </h2>
          </div>

          <div className="mt-4 space-y-3.5">
            {analytics.difficultyPerformance.map((item) => (
              <div key={item.difficulty}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-brand-teal">{item.difficulty}</span>
                  <span className="font-semibold text-brand-charcoal-muted">
                    {item.totalQuestions > 0
                      ? `${item.correctCount}/${item.totalQuestions} (${item.percentage}%)`
                      : 'No attempts yet'}
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-brand-ivory-muted">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-500',
                      item.totalQuestions > 0 ? 'bg-brand-teal' : 'bg-brand-ivory-border',
                    )}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Question-by-Question Review */}
      <div className="space-y-4">
        <h2 className="text-lg font-extrabold text-brand-teal">
          Answer Review &amp; Explanations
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
                ) : wasAnswered ? (
                  <Badge tone="ivory" icon={<XCircle className="h-3.5 w-3.5 text-red-600" />}>
                    Incorrect
                  </Badge>
                ) : (
                  <Badge tone="ivory" icon={<AlertCircle className="h-3.5 w-3.5" />}>
                    Unanswered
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
                      : 'border-red-200 bg-red-50/60',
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

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Flag,
  Loader2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useWorkspace } from '@/context/WorkspaceContext';
import { cn } from '@/lib/cn';

export function PracticePage() {
  const navigate = useNavigate();
  const {
    currentSet,
    savedSets,
    activeAnswers,
    settings,
    savingAttempt,
    selectCurrentSet,
    selectMcqAnswer,
    setWrittenResponse,
    setSelfMarkedCorrect,
    markQuestionChecked,
    submitPracticeSession,
    resetCurrentPractice,
  } = useWorkspace();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [showRubric, setShowRubric] = useState(false);

  if (!currentSet || currentSet.questions.length === 0) {
    return (
      <Card surface="white" padding="lg" className="text-center">
        <h1 className="text-xl font-bold text-brand-teal">No active question set</h1>
        <p className="mt-2 text-sm text-brand-charcoal-muted">
          Generate a new AI question set or pick one of your saved sets to start practicing.
        </p>

        {savedSets.length > 0 && (
          <div className="mx-auto mt-5 max-w-md space-y-2 text-left">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-teal">
              Your Saved Sets
            </p>
            {savedSets.slice(0, 3).map((set) => (
              <button
                key={set.id}
                type="button"
                onClick={() => selectCurrentSet(set)}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-brand-ivory-border bg-brand-ivory/70 px-4 py-3 text-left text-sm font-bold text-brand-teal hover:border-brand-teal/40 hover:bg-white"
              >
                <span>{set.title}</span>
                <span className="text-xs font-semibold text-brand-charcoal-muted">
                  {set.questions.length} Qs · {set.format}
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-6">
          <Button variant="primary" to="/generate">
            Go to Generate Questions
          </Button>
        </div>
      </Card>
    );
  }

  const questions = currentSet.questions;
  const safeIndex = Math.min(currentIndex, Math.max(0, questions.length - 1));
  const question = questions[safeIndex];
  const currentEntry = question ? activeAnswers[question.id] : undefined;
  const isChecked = Boolean(currentEntry?.checked);

  const answeredCount = questions.filter((q) => {
    const entry = activeAnswers[q.id];
    if (!entry) return false;
    if (q.format === 'MCQ')
      return entry.selectedOptionIndex !== undefined && entry.selectedOptionIndex !== null;
    return Boolean(entry.writtenResponse?.trim()) || entry.selfMarkedCorrect !== undefined;
  }).length;

  const progressPct =
    questions.length > 0 ? Math.round(((safeIndex + 1) / questions.length) * 100) : 0;

  const goToIndex = (nextIdx: number) => {
    setCurrentIndex(nextIdx);
    setShowRubric(false);
  };

  const handleFinish = async () => {
    await submitPracticeSession();
    navigate('/results');
  };

  const hasSelectedMcq =
    question.format === 'MCQ' &&
    currentEntry?.selectedOptionIndex !== undefined &&
    currentEntry?.selectedOptionIndex !== null;
  const isMcqCorrect =
    question.format === 'MCQ' &&
    hasSelectedMcq &&
    currentEntry?.selectedOptionIndex === question.correctOptionIndex;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Top session bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-brand-ivory-border pb-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="lime">Interactive Practice</Badge>
            <span className="text-xs font-semibold text-brand-charcoal-muted">
              {answeredCount} of {questions.length} answered
            </span>
          </div>
          <h1 className="mt-2 text-xl font-extrabold text-brand-teal sm:text-2xl">
            {currentSet.title}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              resetCurrentPractice();
              goToIndex(0);
            }}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          >
            Reset
          </Button>
          <Button variant="outline" size="sm" to="/generate">
            Change Set
          </Button>
        </div>
      </div>

      {/* Progress bar & question stepper */}
      <Card surface="white" padding="sm">
        <div className="flex items-center justify-between text-xs font-bold text-brand-teal">
          <span>
            Question {safeIndex + 1} of {questions.length}
          </span>
          <span>{progressPct}% through set</span>
        </div>

        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-brand-ivory-muted">
          <div
            className="h-full rounded-full bg-brand-teal transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="navigation" aria-label="Question navigator">
          {questions.map((q, idx) => {
            const entry = activeAnswers[q.id];
            const isAnswered =
              q.format === 'MCQ'
                ? entry?.selectedOptionIndex !== undefined && entry?.selectedOptionIndex !== null
                : Boolean(entry?.writtenResponse?.trim());
            const isActive = idx === safeIndex;

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => goToIndex(idx)}
                aria-label={`Go to question ${idx + 1}`}
                aria-current={isActive ? 'step' : undefined}
                className={cn(
                  'flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border text-xs font-bold transition-all',
                  isActive && 'border-brand-teal bg-brand-teal text-brand-lime shadow-sm',
                  !isActive &&
                    isAnswered &&
                    'border-brand-teal/35 bg-brand-lime-soft text-brand-teal',
                  !isActive &&
                    !isAnswered &&
                    'border-brand-ivory-border bg-brand-ivory text-brand-charcoal-muted hover:border-brand-teal/40',
                )}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Active Question Workspace */}
      <Card key={question.id} surface="white" padding="lg" className="animate-tab-panel-enter">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-charcoal-muted">
            {question.subject} · {question.topic}
          </span>
          <div className="flex items-center gap-2">
            <Badge tone="ivory">{question.format}</Badge>
            <Badge tone="outline">{question.difficulty}</Badge>
          </div>
        </div>

        <h2 className="mt-4 text-lg font-bold leading-relaxed text-brand-teal sm:text-xl">
          {question.prompt}
        </h2>

        {/* MCQ answer selection */}
        {question.format === 'MCQ' && question.options && (
          <div className="mt-6 space-y-3" role="radiogroup" aria-label="Answer options">
            {question.options.map((option, optIdx) => {
              const isSelected = currentEntry?.selectedOptionIndex === optIdx;
              const isCorrectOption = question.correctOptionIndex === optIdx;

              return (
                <button
                  key={`${optIdx}-${option}`}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => selectMcqAnswer(question.id, optIdx)}
                  className={cn(
                    'flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm font-medium transition-all duration-200',
                    !isChecked &&
                      isSelected &&
                      'border-brand-teal bg-brand-lime-soft font-semibold text-brand-teal shadow-sm',
                    !isChecked &&
                      !isSelected &&
                      'border-brand-ivory-border bg-brand-ivory/50 text-brand-charcoal hover:border-brand-teal/40 hover:bg-white',
                    isChecked &&
                      isCorrectOption &&
                      'border-brand-teal bg-brand-lime-soft font-semibold text-brand-teal shadow-sm',
                    isChecked &&
                      isSelected &&
                      !isCorrectOption &&
                      'border-red-300 bg-red-50 font-semibold text-red-800',
                    isChecked &&
                      !isSelected &&
                      !isCorrectOption &&
                      'border-brand-ivory-border bg-brand-ivory/40 text-brand-charcoal-muted',
                  )}
                >
                  <span className="flex items-center gap-3.5">
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold transition-colors',
                        isChecked && isCorrectOption
                          ? 'border-brand-teal bg-brand-teal text-brand-lime'
                          : isChecked && isSelected && !isCorrectOption
                            ? 'border-red-500 bg-red-600 text-white'
                            : isSelected
                              ? 'border-brand-teal bg-brand-teal text-brand-lime'
                              : 'border-brand-ivory-border bg-white text-brand-teal',
                      )}
                    >
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span>{option}</span>
                  </span>

                  {isChecked && isCorrectOption && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-teal" />
                  )}
                  {isChecked && isSelected && !isCorrectOption && (
                    <XCircle className="h-5 w-5 shrink-0 text-red-600" />
                  )}
                  {!isChecked && isSelected && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-teal" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Short / Long Answer response workspace */}
        {question.format !== 'MCQ' && (
          <div className="mt-6 space-y-4">
            <div>
              <label
                htmlFor={`written-${question.id}`}
                className="block text-xs font-bold uppercase tracking-wider text-brand-teal"
              >
                Your {question.format} Response
              </label>
              <textarea
                id={`written-${question.id}`}
                rows={question.format === 'Long Answer' ? 7 : 4}
                value={currentEntry?.writtenResponse ?? ''}
                onChange={(e) => setWrittenResponse(question.id, e.target.value)}
                placeholder={
                  question.format === 'Long Answer'
                    ? 'Outline your argument clearly across mechanisms, examples, and evaluation...'
                    : 'Write a concise 2–4 sentence explanation...'
                }
                className="mt-2 w-full rounded-2xl border border-brand-ivory-border bg-brand-ivory/50 p-4 text-sm leading-relaxed text-brand-charcoal outline-none transition-colors focus:border-brand-teal focus:bg-white"
              />
            </div>

            {settings.showRubricHints && (
              <div className="rounded-2xl border border-brand-ivory-border bg-brand-ivory p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-brand-teal">
                    Self-Check Against Rubric
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowRubric((prev) => !prev)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-brand-ivory-border bg-white px-3 py-1.5 text-xs font-bold text-brand-teal hover:bg-brand-lime-soft"
                  >
                    {showRubric ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>Hide Rubric</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        <span>Reveal Key Points</span>
                      </>
                    )}
                  </button>
                </div>

                {(showRubric || isChecked) && question.rubricPoints && (
                  <ul className="mt-3 space-y-1.5 text-xs text-brand-charcoal">
                    {question.rubricPoints.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-teal" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-brand-ivory-border pt-3">
                  <span className="text-xs font-semibold text-brand-charcoal-muted">
                    Self-assessment for results summary:
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelfMarkedCorrect(question.id, true)}
                    className={cn(
                      'cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors',
                      currentEntry?.selfMarkedCorrect === true
                        ? 'border-brand-teal bg-brand-lime text-brand-teal'
                        : 'border-brand-ivory-border bg-white text-brand-charcoal-muted hover:border-brand-teal/40',
                    )}
                  >
                    Covered Key Points
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelfMarkedCorrect(question.id, false)}
                    className={cn(
                      'cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors',
                      currentEntry?.selfMarkedCorrect === false
                        ? 'border-amber-500 bg-amber-50 text-amber-800'
                        : 'border-brand-ivory-border bg-white text-brand-charcoal-muted hover:border-brand-teal/40',
                    )}
                  >
                    Needs Review
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Immediate answer check & feedback */}
        <div className="mt-5">
          {!isChecked ? (
            <Button
              variant="outline"
              size="sm"
              disabled={question.format === 'MCQ' && !hasSelectedMcq}
              onClick={() => markQuestionChecked(question.id)}
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
            >
              Check Answer &amp; Explanation
            </Button>
          ) : (
            <div
              className={cn(
                'rounded-2xl border p-4 text-xs leading-relaxed',
                question.format === 'MCQ'
                  ? isMcqCorrect
                    ? 'border-brand-teal/30 bg-brand-lime-soft/60 text-brand-teal'
                    : 'border-red-200 bg-red-50 text-red-900'
                  : 'border-brand-teal/25 bg-brand-ivory text-brand-charcoal',
              )}
            >
              {question.format === 'MCQ' ? (
                <div className="flex items-center gap-2 font-bold">
                  {isMcqCorrect ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-teal" />
                      <span>Correct! Well done.</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-4 w-4 shrink-0 text-red-700" />
                      <span>
                        Incorrect. Correct answer: <strong>{question.modelAnswer}</strong>
                      </span>
                    </>
                  )}
                </div>
              ) : (
                <div>
                  <p className="font-bold uppercase tracking-wider text-brand-teal">
                    Model Answer
                  </p>
                  <p className="mt-1 text-sm font-medium text-brand-charcoal">
                    {question.modelAnswer}
                  </p>
                </div>
              )}
              <p className="mt-2 text-brand-charcoal-muted">
                <strong className="text-brand-teal">Explanation: </strong>
                {question.explanation}
              </p>
            </div>
          )}
        </div>

        {/* Question navigation footer */}
        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-brand-ivory-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <Button
            variant="outline"
            size="md"
            disabled={safeIndex === 0}
            onClick={() => goToIndex(safeIndex - 1)}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Previous
          </Button>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            {safeIndex < questions.length - 1 ? (
              <Button
                variant="primary"
                size="md"
                onClick={() => goToIndex(safeIndex + 1)}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Next Question
              </Button>
            ) : (
              <Button
                variant="lime"
                size="md"
                disabled={savingAttempt}
                onClick={handleFinish}
                rightIcon={
                  savingAttempt ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Flag className="h-4 w-4" />
                  )
                }
              >
                {savingAttempt ? 'Saving Attempt…' : 'Submit & View Results'}
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}

import { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Pencil, Trash2, X } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DIFFICULTY_LEVELS, type DifficultyLevel } from '@/styles/tokens';
import { cn } from '@/lib/cn';
import type { CrudResult, PracticeQuestion } from '@/types/prepora';

export interface QuestionDisplayCardProps {
  question: PracticeQuestion;
  index: number;
  defaultShowAnswer?: boolean;
  onUpdate?: (updates: {
    prompt: string;
    difficulty: DifficultyLevel;
    options?: string[];
    correctOptionIndex?: number;
    modelAnswer: string;
    rubricPoints?: string[];
    explanation: string;
  }) => Promise<CrudResult>;
  onDelete?: () => Promise<CrudResult>;
}

export function QuestionDisplayCard({
  question,
  index,
  defaultShowAnswer = false,
  onUpdate,
  onDelete,
}: QuestionDisplayCardProps) {
  const [revealed, setRevealed] = useState(defaultShowAnswer);
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [draftPrompt, setDraftPrompt] = useState(question.prompt);
  const [draftDifficulty, setDraftDifficulty] = useState<DifficultyLevel>(question.difficulty);
  const [draftOptions, setDraftOptions] = useState<string[]>(
    question.options && question.options.length === 4 ? question.options : ['', '', '', ''],
  );
  const [draftCorrectIndex, setDraftCorrectIndex] = useState<number>(
    question.correctOptionIndex ?? 0,
  );
  const [draftModelAnswer, setDraftModelAnswer] = useState(question.modelAnswer);
  const [draftRubricText, setDraftRubricText] = useState(
    (question.rubricPoints ?? []).join('\n'),
  );
  const [draftExplanation, setDraftExplanation] = useState(question.explanation);

  const startEditing = () => {
    setDraftPrompt(question.prompt);
    setDraftDifficulty(question.difficulty);
    setDraftOptions(
      question.options && question.options.length === 4 ? [...question.options] : ['', '', '', ''],
    );
    setDraftCorrectIndex(question.correctOptionIndex ?? 0);
    setDraftModelAnswer(question.modelAnswer);
    setDraftRubricText((question.rubricPoints ?? []).join('\n'));
    setDraftExplanation(question.explanation);
    setActionError(null);
    setConfirmingDelete(false);
    setEditing(true);
  };

  const handleSaveEdit = async () => {
    if (!onUpdate) return;
    setActionError(null);

    if (draftPrompt.trim().length < 5) {
      setActionError('Question prompt must be at least 5 characters.');
      return;
    }
    if (draftExplanation.trim().length < 5) {
      setActionError('Explanation must be at least 5 characters.');
      return;
    }

    if (question.format === 'MCQ') {
      const cleanedOptions = draftOptions.map((o) => o.trim());
      if (cleanedOptions.some((o) => o.length === 0)) {
        setActionError('All four MCQ options are required.');
        return;
      }
      setBusy(true);
      const res = await onUpdate({
        prompt: draftPrompt.trim(),
        difficulty: draftDifficulty,
        options: cleanedOptions,
        correctOptionIndex: draftCorrectIndex,
        modelAnswer: cleanedOptions[draftCorrectIndex],
        explanation: draftExplanation.trim(),
      });
      setBusy(false);
      if (!res.ok) {
        setActionError(res.error ?? 'Failed to save question.');
        return;
      }
    } else {
      if (draftModelAnswer.trim().length < 5) {
        setActionError('Model answer must be at least 5 characters.');
        return;
      }
      const rubricPoints = draftRubricText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      setBusy(true);
      const res = await onUpdate({
        prompt: draftPrompt.trim(),
        difficulty: draftDifficulty,
        modelAnswer: draftModelAnswer.trim(),
        rubricPoints: rubricPoints.length > 0 ? rubricPoints : undefined,
        explanation: draftExplanation.trim(),
      });
      setBusy(false);
      if (!res.ok) {
        setActionError(res.error ?? 'Failed to save question.');
        return;
      }
    }

    setEditing(false);
  };

  const handleConfirmDelete = async () => {
    if (!onDelete) return;
    setActionError(null);
    setBusy(true);
    const res = await onDelete();
    setBusy(false);
    if (!res.ok) {
      setActionError(res.error ?? 'Failed to delete question.');
    }
  };

  return (
    <Card surface="white" interactive padding="md">
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-brand-ivory-border pb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-brand-teal text-xs font-extrabold text-brand-lime">
            {index + 1}
          </span>
          <span className="text-xs font-semibold text-brand-charcoal-muted">
            {question.subject} · {question.topic}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="ivory">{question.format}</Badge>
          <Badge tone="outline">{question.difficulty}</Badge>

          {onUpdate && !editing && (
            <button
              type="button"
              onClick={startEditing}
              title="Edit question"
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-brand-ivory-border bg-brand-ivory px-2.5 py-1 text-[11px] font-bold text-brand-teal transition-colors hover:border-brand-teal/40 hover:bg-white"
            >
              <Pencil className="h-3 w-3" />
              <span>Edit</span>
            </button>
          )}

          {onDelete && !editing && !confirmingDelete && (
            <button
              type="button"
              onClick={() => {
                setActionError(null);
                setConfirmingDelete(true);
              }}
              title="Delete question"
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-700 transition-colors hover:bg-red-100"
            >
              <Trash2 className="h-3 w-3" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      {confirmingDelete && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs">
          <span className="font-semibold text-red-800">
            Permanently delete this question from the set?
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmingDelete(false)}
              className="cursor-pointer rounded-lg border border-brand-ivory-border bg-white px-2.5 py-1 font-bold text-brand-charcoal hover:bg-brand-ivory"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleConfirmDelete}
              className="cursor-pointer rounded-lg bg-red-700 px-3 py-1 font-bold text-white hover:bg-red-800 disabled:opacity-50"
            >
              {busy ? 'Deleting…' : 'Confirm Delete'}
            </button>
          </div>
        </div>
      )}

      {actionError && (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700"
        >
          {actionError}
        </p>
      )}

      {editing ? (
        <div className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-brand-teal">
              Question Prompt
            </label>
            <textarea
              rows={3}
              value={draftPrompt}
              onChange={(e) => setDraftPrompt(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 p-3 text-sm text-brand-charcoal outline-none focus:border-brand-teal focus:bg-white"
            />
          </div>

          <div>
            <span className="block text-xs font-bold uppercase tracking-wider text-brand-teal">
              Difficulty
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {DIFFICULTY_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDraftDifficulty(lvl)}
                  className={cn(
                    'cursor-pointer rounded-xl border py-1.5 text-xs font-bold transition-colors',
                    draftDifficulty === lvl
                      ? 'border-brand-teal bg-brand-teal text-brand-lime'
                      : 'border-brand-ivory-border bg-brand-ivory text-brand-charcoal',
                  )}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {question.format === 'MCQ' ? (
            <div className="space-y-2">
              <span className="block text-xs font-bold uppercase tracking-wider text-brand-teal">
                Options (select correct answer)
              </span>
              {draftOptions.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`correct-opt-${question.id}`}
                    checked={draftCorrectIndex === idx}
                    onChange={() => setDraftCorrectIndex(idx)}
                    aria-label={`Mark option ${String.fromCharCode(65 + idx)} as correct`}
                    className="h-4 w-4 accent-brand-teal"
                  />
                  <span className="w-5 text-xs font-bold text-brand-teal">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...draftOptions];
                      next[idx] = e.target.value;
                      setDraftOptions(next);
                    }}
                    className="flex-1 rounded-xl border border-brand-ivory-border bg-brand-ivory/60 px-3 py-2 text-sm text-brand-charcoal outline-none focus:border-brand-teal focus:bg-white"
                  />
                </div>
              ))}
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-teal">
                  Model Answer
                </label>
                <textarea
                  rows={3}
                  value={draftModelAnswer}
                  onChange={(e) => setDraftModelAnswer(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 p-3 text-sm text-brand-charcoal outline-none focus:border-brand-teal focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-teal">
                  Rubric Points (one per line)
                </label>
                <textarea
                  rows={3}
                  value={draftRubricText}
                  onChange={(e) => setDraftRubricText(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 p-3 text-xs text-brand-charcoal outline-none focus:border-brand-teal focus:bg-white"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-brand-teal">
              Explanation
            </label>
            <textarea
              rows={2}
              value={draftExplanation}
              onChange={(e) => setDraftExplanation(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 p-3 text-sm text-brand-charcoal outline-none focus:border-brand-teal focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => setEditing(false)}
              leftIcon={<X className="h-3.5 w-3.5" />}
            >
              Cancel
            </Button>
            <Button variant="primary" size="sm" disabled={busy} onClick={handleSaveEdit}>
              {busy ? 'Saving…' : 'Save Question'}
            </Button>
          </div>
        </div>
      ) : (
        <>
          <p className="mt-4 text-base font-semibold leading-relaxed text-brand-teal">
            {question.prompt}
          </p>

          {question.options && (
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {question.options.map((option, optIdx) => {
                const isCorrect = revealed && question.correctOptionIndex === optIdx;
                return (
                  <li
                    key={`${optIdx}-${option}`}
                    className={cn(
                      'flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition-colors',
                      isCorrect
                        ? 'border-brand-teal bg-brand-lime-soft font-semibold text-brand-teal'
                        : 'border-brand-ivory-border bg-brand-ivory/60 text-brand-charcoal',
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-current text-[11px] font-bold">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span>{option}</span>
                    </span>
                    {isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-teal" />}
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-4 flex items-center justify-between border-t border-brand-ivory-border pt-3.5">
            <button
              type="button"
              onClick={() => setRevealed((prev) => !prev)}
              aria-expanded={revealed}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand-ivory-muted px-3 py-1.5 text-xs font-bold text-brand-teal transition-colors hover:bg-brand-lime hover:text-brand-teal"
            >
              {revealed ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>Hide Answer &amp; Explanation</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  <span>View Model Answer &amp; Explanation</span>
                </>
              )}
            </button>
          </div>

          <div
            className={cn(
              'grid transition-all duration-300 ease-out motion-reduce:transition-none',
              revealed ? 'mt-4 grid-rows-[1fr] opacity-100' : 'mt-0 grid-rows-[0fr] opacity-0',
            )}
            aria-hidden={!revealed}
          >
            <div className="overflow-hidden">
              <div className="space-y-3 rounded-xl border border-brand-ivory-border bg-brand-ivory p-4 text-sm">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-teal">
                    Model Answer
                  </p>
                  <p className="mt-1 leading-relaxed text-brand-charcoal">{question.modelAnswer}</p>
                </div>

                {question.rubricPoints && question.rubricPoints.length > 0 && (
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-brand-teal">
                      Key Marking Points
                    </p>
                    <ul className="mt-1.5 space-y-1 text-xs text-brand-charcoal-muted">
                      {question.rubricPoints.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-teal" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="border-t border-brand-ivory-border pt-2.5 text-xs leading-relaxed text-brand-charcoal-muted">
                  <strong className="text-brand-teal">Explanation: </strong>
                  {question.explanation}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}

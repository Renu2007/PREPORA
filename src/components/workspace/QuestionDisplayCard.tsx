import { useState } from 'react';
import { CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/cn';
import type { PracticeQuestion } from '@/types/prepora';

export interface QuestionDisplayCardProps {
  question: PracticeQuestion;
  index: number;
  defaultShowAnswer?: boolean;
}

export function QuestionDisplayCard({
  question,
  index,
  defaultShowAnswer = false,
}: QuestionDisplayCardProps) {
  const [revealed, setRevealed] = useState(defaultShowAnswer);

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

        <div className="flex items-center gap-2">
          <Badge tone="ivory">{question.format}</Badge>
          <Badge tone="outline">{question.difficulty}</Badge>
        </div>
      </div>

      <p className="mt-4 text-base font-semibold leading-relaxed text-brand-teal">
        {question.prompt}
      </p>

      {question.options && (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {question.options.map((option, optIdx) => {
            const isCorrect = revealed && question.correctOptionIndex === optIdx;
            return (
              <li
                key={option}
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
              <span>Hide Answer & Explanation</span>
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" />
              <span>View Model Answer & Explanation</span>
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
    </Card>
  );
}

import { useState, type FormEvent } from 'react';
import { Info, PlayCircle, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { QuestionDisplayCard } from '@/components/workspace/QuestionDisplayCard';
import { useWorkspace } from '@/context/WorkspaceContext';
import { DIFFICULTY_LEVELS, QUESTION_FORMATS } from '@/styles/tokens';
import type { DifficultyLevel, QuestionFormat } from '@/styles/tokens';
import { cn } from '@/lib/cn';

const SUBJECT_SUGGESTIONS = [
  'Cell Biology',
  'Computer Science',
  'Macroeconomics',
  'Organic Chemistry',
  'Calculus',
] as const;

const COUNT_PRESETS = [2, 3, 5, 8] as const;

export function GeneratePage() {
  const { currentSet, settings, loadSampleSet } = useWorkspace();

  const [subject, setSubject] = useState(currentSet.subject);
  const [topic, setTopic] = useState(currentSet.topic);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(settings.preferredDifficulty);
  const [questionType, setQuestionType] = useState<QuestionFormat>(settings.preferredFormat);
  const [questionCount, setQuestionCount] = useState<number>(3);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const clampedCount = Math.max(1, Math.min(10, Number(questionCount) || 3));
    const loaded = loadSampleSet({
      subject,
      topic,
      difficulty,
      questionType,
      questionCount: clampedCount,
    });
    setStatusMessage(
      `Loaded ${loaded.questions.length} clearly labelled sample ${loaded.format} question${
        loaded.questions.length === 1 ? '' : 's'
      } for ${loaded.subject} (${loaded.difficulty}).`,
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-brand-ivory-border pb-6 sm:flex-row sm:items-center">
        <div>
          <Badge tone="teal" icon={<Sparkles className="h-3.5 w-3.5 text-brand-lime" />}>
            Question Studio · Sample Preview
          </Badge>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-brand-teal sm:text-3xl">
            Generate Practice Questions
          </h1>
          <p className="mt-1 text-sm text-brand-charcoal-muted">
            Configure your subject, topic, format, and difficulty to inspect a curated sample set
            and launch interactive practice.
          </p>
        </div>

        <Button
          variant="lime"
          size="md"
          to="/practice"
          leftIcon={<PlayCircle className="h-4 w-4" />}
        >
          Practice Current Set
        </Button>
      </div>

      {/* Honest Phase 2 UI Preview Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-brand-teal/20 bg-white p-4 text-sm text-brand-charcoal shadow-sm">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand-teal" />
        <div>
          <p className="font-bold text-brand-teal">
            Frontend Preview Mode (No Live AI Backend Connected Yet)
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-brand-charcoal-muted">
            Submitting this form loads structured <strong>sample questions</strong> matching your
            chosen format and difficulty so you can test the question display, practice runner, and
            results workflow. Live Gemini API generation and Supabase persistence connect in later
            phases.
          </p>
        </div>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Left: Question Generation Form */}
        <Card surface="white" padding="md" className="lg:sticky lg:top-8 lg:col-span-5">
          <h2 className="text-lg font-bold text-brand-teal">Question Configuration</h2>
          <p className="mt-1 text-xs text-brand-charcoal-muted">
            Set the academic scope and target question parameters.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {/* Subject */}
            <div>
              <label
                htmlFor="gen-subject"
                className="block text-xs font-bold uppercase tracking-wider text-brand-teal"
              >
                Subject
              </label>
              <input
                id="gen-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Cell Biology, Linear Algebra"
                className="mt-2 w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 px-3.5 py-2.5 text-sm font-medium text-brand-charcoal outline-none transition-colors focus:border-brand-teal focus:bg-white"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SUBJECT_SUGGESTIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setSubject(item)}
                    className={cn(
                      'cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors',
                      subject === item
                        ? 'border-brand-teal bg-brand-teal text-brand-lime'
                        : 'border-brand-ivory-border bg-brand-ivory text-brand-charcoal-muted hover:border-brand-teal/40 hover:text-brand-teal',
                    )}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Topic */}
            <div>
              <label
                htmlFor="gen-topic"
                className="block text-xs font-bold uppercase tracking-wider text-brand-teal"
              >
                Topic
              </label>
              <input
                id="gen-topic"
                type="text"
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Oxidative Phosphorylation, Binary Search"
                className="mt-2 w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 px-3.5 py-2.5 text-sm font-medium text-brand-charcoal outline-none transition-colors focus:border-brand-teal focus:bg-white"
              />
            </div>

            {/* Difficulty */}
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-brand-teal">
                Difficulty
              </span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {DIFFICULTY_LEVELS.map((level) => {
                  const active = difficulty === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setDifficulty(level)}
                      aria-pressed={active}
                      className={cn(
                        'cursor-pointer rounded-xl border py-2.5 text-xs font-bold transition-all',
                        active
                          ? 'border-brand-teal bg-brand-teal text-brand-lime shadow-sm'
                          : 'border-brand-ivory-border bg-brand-ivory/60 text-brand-charcoal hover:border-brand-teal/40',
                      )}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Question Type */}
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-brand-teal">
                Question Type
              </span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {QUESTION_FORMATS.map((fmt) => {
                  const active = questionType === fmt;
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setQuestionType(fmt)}
                      aria-pressed={active}
                      className={cn(
                        'cursor-pointer rounded-xl border px-2 py-2.5 text-xs font-bold transition-all',
                        active
                          ? 'border-brand-teal bg-brand-teal text-brand-lime shadow-sm'
                          : 'border-brand-ivory-border bg-brand-ivory/60 text-brand-charcoal hover:border-brand-teal/40',
                      )}
                    >
                      {fmt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Number of questions */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="gen-count"
                  className="text-xs font-bold uppercase tracking-wider text-brand-teal"
                >
                  Number of Questions
                </label>
                <span className="text-xs font-semibold text-brand-charcoal-muted">1 to 10</span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <input
                  id="gen-count"
                  type="number"
                  min={1}
                  max={10}
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-24 rounded-xl border border-brand-ivory-border bg-brand-ivory/60 px-3 py-2 text-center text-sm font-bold text-brand-teal outline-none focus:border-brand-teal focus:bg-white"
                />
                <div className="flex flex-1 gap-1.5">
                  {COUNT_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setQuestionCount(preset)}
                      className={cn(
                        'flex-1 cursor-pointer rounded-xl border py-2 text-xs font-bold transition-colors',
                        questionCount === preset
                          ? 'border-brand-teal bg-brand-lime-soft text-brand-teal'
                          : 'border-brand-ivory-border bg-brand-ivory/60 text-brand-charcoal-muted hover:border-brand-teal/35',
                      )}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth>
              Load Sample Question Set
            </Button>

            {statusMessage && (
              <p
                role="status"
                className="rounded-xl border border-brand-teal/20 bg-brand-lime-soft/70 px-3.5 py-2.5 text-xs font-semibold text-brand-teal"
              >
                {statusMessage}
              </p>
            )}
          </form>
        </Card>

        {/* Right: Clean Question Display Interface */}
        <div className="space-y-4 lg:col-span-7">
          <Card surface="ivory" padding="sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="lime">Sample Question Set</Badge>
                  <span className="text-xs font-semibold text-brand-charcoal-muted">
                    {currentSet.questions.length} Questions · {currentSet.format} ·{' '}
                    {currentSet.difficulty}
                  </span>
                </div>
                <h2 className="mt-1.5 text-lg font-extrabold text-brand-teal">
                  {currentSet.title}
                </h2>
              </div>

              <Button
                variant="primary"
                size="sm"
                to="/practice"
                leftIcon={<PlayCircle className="h-4 w-4" />}
              >
                Start Practice
              </Button>
            </div>
          </Card>

          <div className="space-y-4">
            {currentSet.questions.map((question, idx) => (
              <QuestionDisplayCard
                key={question.id}
                question={question}
                index={idx}
                defaultShowAnswer={false}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

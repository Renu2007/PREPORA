import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Loader2,
  Pencil,
  PlayCircle,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { QuestionDisplayCard } from '@/components/workspace/QuestionDisplayCard';
import { useWorkspace } from '@/context/WorkspaceContext';
import { SUBJECT_CATALOG, getTopicsForSubject } from '@/data/subjectCatalog';
import { DIFFICULTY_LEVELS, QUESTION_FORMATS } from '@/styles/tokens';
import type { DifficultyLevel, QuestionFormat } from '@/styles/tokens';
import { cn } from '@/lib/cn';

const COUNT_PRESETS = [2, 3, 5, 8] as const;

export function GeneratePage() {
  const [searchParams] = useSearchParams();
  const {
    currentSet,
    savedSets,
    settings,
    generating,
    loadingUserData,
    generateAndSaveQuestionSet,
    selectCurrentSet,
    updateQuestionSet,
    deleteQuestionSet,
    addQuestionToSet,
    updateQuestion,
    deleteQuestion,
  } = useWorkspace();

  const initialSubject = (() => {
    const paramSub = searchParams.get('subject');
    if (paramSub && SUBJECT_CATALOG.some((s) => s.name === paramSub)) {
      return paramSub;
    }
    return SUBJECT_CATALOG[0].name;
  })();

  const initialTopic = (() => {
    const paramTopic = searchParams.get('topic');
    if (paramTopic) return paramTopic;
    return getTopicsForSubject(initialSubject)[0] ?? '';
  })();

  const [subject, setSubject] = useState(initialSubject);
  const [topic, setTopic] = useState(initialTopic);
  const [customTopic, setCustomTopic] = useState('');
  const [useCustomTopic, setUseCustomTopic] = useState(false);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(settings.preferredDifficulty);
  const [questionType, setQuestionType] = useState<QuestionFormat>(settings.preferredFormat);
  const [touchedDefaults, setTouchedDefaults] = useState(false);
  const [questionCount, setQuestionCount] = useState<number>(3);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Set-level CRUD state
  const [editingSet, setEditingSet] = useState(false);
  const [draftSetTitle, setDraftSetTitle] = useState('');
  const [draftSetTopic, setDraftSetTopic] = useState('');
  const [draftSetDifficulty, setDraftSetDifficulty] = useState<DifficultyLevel>('Medium');
  const [confirmDeleteSet, setConfirmDeleteSet] = useState(false);
  const [setActionBusy, setSetActionBusy] = useState(false);
  const [setActionError, setSetActionError] = useState<string | null>(null);

  // Add-question state
  const [addingQuestion, setAddingQuestion] = useState(false);
  const [newPrompt, setNewPrompt] = useState('');
  const [newOptions, setNewOptions] = useState(['', '', '', '']);
  const [newCorrectIndex, setNewCorrectIndex] = useState(0);
  const [newModelAnswer, setNewModelAnswer] = useState('');
  const [newRubricText, setNewRubricText] = useState('');
  const [newExplanation, setNewExplanation] = useState('');

  // Sync URL ?setId=... or ?subject=...
  useEffect(() => {
    const setIdParam = searchParams.get('setId');
    if (setIdParam && savedSets.length > 0) {
      const found = savedSets.find((s) => s.id === setIdParam);
      if (found) selectCurrentSet(found);
    }
  }, [searchParams, savedSets, selectCurrentSet]);

  useEffect(() => {
    const paramSub = searchParams.get('subject');
    if (paramSub && SUBJECT_CATALOG.some((s) => s.name === paramSub)) {
      setSubject(paramSub);
      const paramTopic = searchParams.get('topic');
      const topics = getTopicsForSubject(paramSub);
      setTopic(paramTopic && topics.includes(paramTopic) ? paramTopic : topics[0] ?? '');
      setUseCustomTopic(false);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!touchedDefaults) {
      setDifficulty(settings.preferredDifficulty);
      setQuestionType(settings.preferredFormat);
    }
  }, [settings.preferredDifficulty, settings.preferredFormat, touchedDefaults]);

  const availableTopics = getTopicsForSubject(subject);

  const handleSubjectChange = (nextSubject: string) => {
    setSubject(nextSubject);
    const topics = getTopicsForSubject(nextSubject);
    setTopic(topics[0] ?? '');
    setUseCustomTopic(false);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMessage(null);
    setGenerationError(null);

    const effectiveTopic = (useCustomTopic ? customTopic : topic).trim();
    if (!effectiveTopic) {
      setGenerationError('Please select or enter a topic before generating questions.');
      return;
    }

    const clampedCount = Math.max(1, Math.min(10, Math.trunc(Number(questionCount) || 3)));
    const result = await generateAndSaveQuestionSet({
      subject,
      topic: effectiveTopic,
      difficulty,
      questionType,
      questionCount: clampedCount,
    });

    if (result.error || !result.set) {
      setGenerationError(result.error ?? 'Failed to generate and save question set.');
      return;
    }

    setStatusMessage(
      `Generated ${result.set.questions.length} ${result.set.format} question${
        result.set.questions.length === 1 ? '' : 's'
      } for ${result.set.subject} (${result.set.topic}) and saved to your account.`,
    );
  };

  const openEditSet = () => {
    if (!currentSet) return;
    setDraftSetTitle(currentSet.title);
    setDraftSetTopic(currentSet.topic);
    setDraftSetDifficulty(currentSet.difficulty);
    setSetActionError(null);
    setConfirmDeleteSet(false);
    setEditingSet(true);
  };

  const handleSaveSetMeta = async () => {
    if (!currentSet) return;
    if (draftSetTitle.trim().length < 2) {
      setSetActionError('Set title must be at least 2 characters.');
      return;
    }
    setSetActionBusy(true);
    setSetActionError(null);
    const res = await updateQuestionSet(currentSet.id, {
      title: draftSetTitle.trim(),
      topic: draftSetTopic.trim() || currentSet.topic,
      difficulty: draftSetDifficulty,
    });
    setSetActionBusy(false);
    if (!res.ok) {
      setSetActionError(res.error ?? 'Failed to update set.');
      return;
    }
    setEditingSet(false);
  };

  const handleDeleteCurrentSet = async () => {
    if (!currentSet) return;
    setSetActionBusy(true);
    setSetActionError(null);
    const res = await deleteQuestionSet(currentSet.id);
    setSetActionBusy(false);
    if (!res.ok) {
      setSetActionError(res.error ?? 'Failed to delete set.');
      return;
    }
    setConfirmDeleteSet(false);
    setStatusMessage('Question set deleted from your account.');
  };

  const handleAddCustomQuestion = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentSet) return;
    setSetActionError(null);

    if (newPrompt.trim().length < 5) {
      setSetActionError('Question prompt must be at least 5 characters.');
      return;
    }
    if (newExplanation.trim().length < 5) {
      setSetActionError('Explanation must be at least 5 characters.');
      return;
    }

    if (currentSet.format === 'MCQ') {
      const cleaned = newOptions.map((o) => o.trim());
      if (cleaned.some((o) => !o)) {
        setSetActionError('All 4 MCQ options must be filled in.');
        return;
      }
      setSetActionBusy(true);
      const res = await addQuestionToSet(currentSet.id, {
        subject: currentSet.subject,
        topic: currentSet.topic,
        format: currentSet.format,
        difficulty: currentSet.difficulty,
        prompt: newPrompt.trim(),
        options: cleaned,
        correctOptionIndex: newCorrectIndex,
        modelAnswer: cleaned[newCorrectIndex],
        explanation: newExplanation.trim(),
      });
      setSetActionBusy(false);
      if (!res.ok) {
        setSetActionError(res.error ?? 'Failed to add question.');
        return;
      }
    } else {
      if (newModelAnswer.trim().length < 5) {
        setSetActionError('Model answer must be at least 5 characters.');
        return;
      }
      const rubricPoints = newRubricText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      setSetActionBusy(true);
      const res = await addQuestionToSet(currentSet.id, {
        subject: currentSet.subject,
        topic: currentSet.topic,
        format: currentSet.format,
        difficulty: currentSet.difficulty,
        prompt: newPrompt.trim(),
        modelAnswer: newModelAnswer.trim(),
        rubricPoints: rubricPoints.length > 0 ? rubricPoints : undefined,
        explanation: newExplanation.trim(),
      });
      setSetActionBusy(false);
      if (!res.ok) {
        setSetActionError(res.error ?? 'Failed to add question.');
        return;
      }
    }

    setAddingQuestion(false);
    setNewPrompt('');
    setNewOptions(['', '', '', '']);
    setNewCorrectIndex(0);
    setNewModelAnswer('');
    setNewRubricText('');
    setNewExplanation('');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-brand-ivory-border pb-6 sm:flex-row sm:items-center">
        <div>
          <Badge tone="teal" icon={<Sparkles className="h-3.5 w-3.5 text-brand-lime" />}>
            AI Question Studio · Gemini Powered
          </Badge>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-brand-teal sm:text-3xl">
            Generate Practice Questions
          </h1>
          <p className="mt-1 text-sm text-brand-charcoal-muted">
            Choose a subject, topic, format, and difficulty to generate original AI practice
            questions saved directly to your account.
          </p>
        </div>

        {currentSet && currentSet.questions.length > 0 && (
          <Button
            variant="lime"
            size="md"
            to="/practice"
            leftIcon={<PlayCircle className="h-4 w-4" />}
          >
            Practice Current Set
          </Button>
        )}
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Left: Question Generation Form */}
        <Card surface="white" padding="md" className="lg:sticky lg:top-8 lg:col-span-5">
          <h2 className="text-lg font-bold text-brand-teal">Question Configuration</h2>
          <p className="mt-1 text-xs text-brand-charcoal-muted">
            Select from the six core academic subjects and their syllabus topics.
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
              <select
                id="gen-subject"
                value={subject}
                onChange={(e) => handleSubjectChange(e.target.value)}
                className="mt-2 w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 px-3.5 py-2.5 text-sm font-semibold text-brand-charcoal outline-none transition-colors focus:border-brand-teal focus:bg-white"
              >
                {SUBJECT_CATALOG.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>

              <div className="mt-2 flex flex-wrap gap-1.5">
                {SUBJECT_CATALOG.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSubjectChange(item.name)}
                    className={cn(
                      'cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors',
                      subject === item.name
                        ? 'border-brand-teal bg-brand-teal text-brand-lime'
                        : 'border-brand-ivory-border bg-brand-ivory text-brand-charcoal-muted hover:border-brand-teal/40 hover:text-brand-teal',
                    )}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Topic */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="gen-topic"
                  className="block text-xs font-bold uppercase tracking-wider text-brand-teal"
                >
                  Topic
                </label>
                <button
                  type="button"
                  onClick={() => setUseCustomTopic((prev) => !prev)}
                  className="cursor-pointer text-[11px] font-bold text-brand-teal underline hover:text-brand-teal-deep"
                >
                  {useCustomTopic ? 'Choose from syllabus list' : 'Enter custom subtopic'}
                </button>
              </div>

              {useCustomTopic ? (
                <input
                  id="gen-topic"
                  type="text"
                  required
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder={`e.g., ${availableTopics[0] ?? 'Core Concepts'}`}
                  className="mt-2 w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 px-3.5 py-2.5 text-sm font-medium text-brand-charcoal outline-none transition-colors focus:border-brand-teal focus:bg-white"
                />
              ) : (
                <select
                  id="gen-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 px-3.5 py-2.5 text-sm font-medium text-brand-charcoal outline-none transition-colors focus:border-brand-teal focus:bg-white"
                >
                  {availableTopics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              )}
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
                      onClick={() => {
                        setTouchedDefaults(true);
                        setDifficulty(level);
                      }}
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
                      onClick={() => {
                        setTouchedDefaults(true);
                        setQuestionType(fmt);
                      }}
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

            <Button type="submit" variant="primary" size="lg" fullWidth disabled={generating}>
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Generating &amp; Saving…</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-brand-lime" />
                  <span>Generate AI Question Set</span>
                </>
              )}
            </Button>

            {generationError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{generationError}</span>
              </div>
            )}

            {statusMessage && (
              <p
                role="status"
                className="flex items-start gap-2 rounded-xl border border-brand-teal/20 bg-brand-lime-soft/70 px-3.5 py-2.5 text-xs font-semibold text-brand-teal"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{statusMessage}</span>
              </p>
            )}
          </form>
        </Card>

        {/* Right: Saved Question Set Viewer & CRUD */}
        <div className="space-y-4 lg:col-span-7">
          {savedSets.length > 0 && (
            <Card surface="white" padding="sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label
                  htmlFor="saved-set-switcher"
                  className="text-xs font-bold uppercase tracking-wider text-brand-teal"
                >
                  Saved Question Sets ({savedSets.length})
                </label>
                <select
                  id="saved-set-switcher"
                  value={currentSet?.id ?? ''}
                  onChange={(e) => {
                    const next = savedSets.find((s) => s.id === e.target.value) ?? null;
                    selectCurrentSet(next);
                    setEditingSet(false);
                    setConfirmDeleteSet(false);
                    setAddingQuestion(false);
                  }}
                  className="max-w-full flex-1 rounded-xl border border-brand-ivory-border bg-brand-ivory/60 px-3 py-2 text-xs font-bold text-brand-teal outline-none focus:border-brand-teal sm:max-w-sm"
                >
                  {savedSets.map((set) => (
                    <option key={set.id} value={set.id}>
                      {set.title} ({set.questions.length} Qs · {set.format})
                    </option>
                  ))}
                </select>
              </div>
            </Card>
          )}

          {loadingUserData ? (
            <Card surface="white" padding="lg" className="text-center">
              <Loader2 className="mx-auto h-6 w-6 animate-spin text-brand-teal" />
              <p className="mt-3 text-sm font-semibold text-brand-charcoal-muted">
                Loading your saved question sets…
              </p>
            </Card>
          ) : !currentSet ? (
            <Card surface="white" padding="lg" className="text-center">
              <BookOpen className="mx-auto h-8 w-8 text-brand-teal" />
              <h2 className="mt-3 text-lg font-bold text-brand-teal">
                No question set selected yet
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-brand-charcoal-muted">
                Select a subject, topic, difficulty, and question type on the left to generate a new
                AI practice set saved to your account.
              </p>
            </Card>
          ) : (
            <>
              <Card surface="ivory" padding="sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="lime">Saved Set</Badge>
                      <span className="text-xs font-semibold text-brand-charcoal-muted">
                        {currentSet.questions.length} Questions · {currentSet.format} ·{' '}
                        {currentSet.difficulty}
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-lg font-extrabold text-brand-teal">
                      {currentSet.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={openEditSet}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-brand-ivory-border bg-white px-3 py-1.5 text-xs font-bold text-brand-teal hover:border-brand-teal/40"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit Set</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAddingQuestion((prev) => !prev);
                        setSetActionError(null);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-brand-ivory-border bg-white px-3 py-1.5 text-xs font-bold text-brand-teal hover:border-brand-teal/40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Question</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDeleteSet(true);
                        setEditingSet(false);
                        setSetActionError(null);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>

                    {currentSet.questions.length > 0 && (
                      <Button
                        variant="primary"
                        size="sm"
                        to="/practice"
                        leftIcon={<PlayCircle className="h-4 w-4" />}
                      >
                        Start Practice
                      </Button>
                    )}
                  </div>
                </div>

                {setActionError && (
                  <p
                    role="alert"
                    className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
                  >
                    {setActionError}
                  </p>
                )}

                {confirmDeleteSet && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs">
                    <span className="font-semibold text-red-800">
                      Delete &ldquo;{currentSet.title}&rdquo; and all its questions permanently?
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={setActionBusy}
                        onClick={() => setConfirmDeleteSet(false)}
                        className="cursor-pointer rounded-lg border border-brand-ivory-border bg-white px-2.5 py-1 font-bold text-brand-charcoal"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={setActionBusy}
                        onClick={handleDeleteCurrentSet}
                        className="cursor-pointer rounded-lg bg-red-700 px-3 py-1 font-bold text-white hover:bg-red-800 disabled:opacity-50"
                      >
                        {setActionBusy ? 'Deleting…' : 'Confirm Delete'}
                      </button>
                    </div>
                  </div>
                )}

                {editingSet && (
                  <div className="mt-4 space-y-3 rounded-xl border border-brand-ivory-border bg-white p-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-brand-teal">
                        Set Title
                      </label>
                      <input
                        type="text"
                        value={draftSetTitle}
                        onChange={(e) => setDraftSetTitle(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 px-3 py-2 text-sm font-medium text-brand-charcoal outline-none focus:border-brand-teal focus:bg-white"
                      />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-brand-teal">
                          Topic
                        </label>
                        <input
                          type="text"
                          value={draftSetTopic}
                          onChange={(e) => setDraftSetTopic(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 px-3 py-2 text-sm font-medium text-brand-charcoal outline-none focus:border-brand-teal focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-brand-teal">
                          Difficulty
                        </label>
                        <select
                          value={draftSetDifficulty}
                          onChange={(e) =>
                            setDraftSetDifficulty(e.target.value as DifficultyLevel)
                          }
                          className="mt-1 w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 px-3 py-2 text-sm font-medium text-brand-charcoal outline-none focus:border-brand-teal focus:bg-white"
                        >
                          {DIFFICULTY_LEVELS.map((lvl) => (
                            <option key={lvl} value={lvl}>
                              {lvl}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={setActionBusy}
                        onClick={() => setEditingSet(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={setActionBusy}
                        onClick={handleSaveSetMeta}
                      >
                        {setActionBusy ? 'Saving…' : 'Save Set Details'}
                      </Button>
                    </div>
                  </div>
                )}

                {addingQuestion && (
                  <form
                    onSubmit={handleAddCustomQuestion}
                    className="mt-4 space-y-3 rounded-xl border border-brand-ivory-border bg-white p-4"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-brand-teal">
                        Add {currentSet.format} Question to Set
                      </h3>
                      <button
                        type="button"
                        onClick={() => setAddingQuestion(false)}
                        className="cursor-pointer rounded-lg p-1 text-brand-charcoal-muted hover:text-brand-teal"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <textarea
                      rows={2}
                      required
                      value={newPrompt}
                      onChange={(e) => setNewPrompt(e.target.value)}
                      placeholder="Enter question prompt…"
                      className="w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 p-3 text-sm outline-none focus:border-brand-teal focus:bg-white"
                    />

                    {currentSet.format === 'MCQ' ? (
                      <div className="space-y-2">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-brand-teal">
                          Options (select correct radio)
                        </p>
                        {newOptions.map((opt, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="new-q-correct"
                              checked={newCorrectIndex === idx}
                              onChange={() => setNewCorrectIndex(idx)}
                              className="h-4 w-4 accent-brand-teal"
                            />
                            <input
                              type="text"
                              required
                              value={opt}
                              onChange={(e) => {
                                const next = [...newOptions];
                                next[idx] = e.target.value;
                                setNewOptions(next);
                              }}
                              placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                              className="flex-1 rounded-xl border border-brand-ivory-border bg-brand-ivory/60 px-3 py-2 text-sm outline-none focus:border-brand-teal focus:bg-white"
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <>
                        <textarea
                          rows={2}
                          required
                          value={newModelAnswer}
                          onChange={(e) => setNewModelAnswer(e.target.value)}
                          placeholder="Model answer…"
                          className="w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 p-3 text-sm outline-none focus:border-brand-teal focus:bg-white"
                        />
                        <textarea
                          rows={2}
                          value={newRubricText}
                          onChange={(e) => setNewRubricText(e.target.value)}
                          placeholder="Key marking points (one per line, optional)"
                          className="w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 p-3 text-xs outline-none focus:border-brand-teal focus:bg-white"
                        />
                      </>
                    )}

                    <textarea
                      rows={2}
                      required
                      value={newExplanation}
                      onChange={(e) => setNewExplanation(e.target.value)}
                      placeholder="Detailed explanation…"
                      className="w-full rounded-xl border border-brand-ivory-border bg-brand-ivory/60 p-3 text-sm outline-none focus:border-brand-teal focus:bg-white"
                    />

                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        type="button"
                        onClick={() => setAddingQuestion(false)}
                      >
                        Cancel
                      </Button>
                      <Button variant="primary" size="sm" type="submit" disabled={setActionBusy}>
                        {setActionBusy ? 'Adding…' : 'Save New Question'}
                      </Button>
                    </div>
                  </form>
                )}
              </Card>

              <div className="space-y-4">
                {currentSet.questions.length === 0 ? (
                  <Card surface="white" padding="md" className="text-center">
                    <p className="text-sm font-bold text-brand-teal">
                      This question set has no questions left.
                    </p>
                    <p className="mt-1 text-xs text-brand-charcoal-muted">
                      Click &ldquo;Add Question&rdquo; above or generate a new set.
                    </p>
                  </Card>
                ) : (
                  currentSet.questions.map((question, idx) => (
                    <QuestionDisplayCard
                      key={question.id}
                      question={question}
                      index={idx}
                      defaultShowAnswer={false}
                      onUpdate={(updates) =>
                        updateQuestion(currentSet.id, question.id, updates)
                      }
                      onDelete={() => deleteQuestion(currentSet.id, question.id)}
                    />
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

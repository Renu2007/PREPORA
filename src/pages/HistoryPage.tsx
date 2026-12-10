import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  History,
  Loader2,
  Pencil,
  PlayCircle,
  Search,
  Trash2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useWorkspace } from '@/context/WorkspaceContext';
import { QUESTION_FORMATS, type QuestionFormat } from '@/styles/tokens';
import { cn } from '@/lib/cn';

type HistoryTab = 'sets' | 'attempts';

export function HistoryPage() {
  const navigate = useNavigate();
  const {
    savedSets,
    history,
    loadingUserData,
    viewHistoryAttempt,
    startSetPractice,
    selectCurrentSet,
    updateQuestionSet,
    deleteQuestionSet,
  } = useWorkspace();

  const [activeTab, setActiveTab] = useState<HistoryTab>('sets');
  const [query, setQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<'All' | QuestionFormat>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const filteredSets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return savedSets.filter((set) => {
      const matchesFormat = formatFilter === 'All' || set.format === formatFilter;
      const matchesQuery =
        !q ||
        set.title.toLowerCase().includes(q) ||
        set.subject.toLowerCase().includes(q) ||
        set.topic.toLowerCase().includes(q);
      return matchesFormat && matchesQuery;
    });
  }, [savedSets, query, formatFilter]);

  const filteredAttempts = useMemo(() => {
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

  const handleConfirmDelete = async (setId: string) => {
    setBusyId(setId);
    setActionError(null);
    const res = await deleteQuestionSet(setId);
    setBusyId(null);
    if (!res.ok) {
      setActionError(res.error ?? 'Failed to delete set.');
      return;
    }
    setConfirmDeleteId(null);
  };

  const handleSaveRename = async (setId: string) => {
    if (renameValue.trim().length < 2) {
      setActionError('Title must be at least 2 characters.');
      return;
    }
    setBusyId(setId);
    setActionError(null);
    const res = await updateQuestionSet(setId, { title: renameValue.trim() });
    setBusyId(null);
    if (!res.ok) {
      setActionError(res.error ?? 'Failed to rename set.');
      return;
    }
    setRenamingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-brand-ivory-border pb-6 sm:flex-row sm:items-center">
        <div>
          <Badge tone="ivory" icon={<History className="h-3.5 w-3.5" />}>
            Saved Library &amp; Session Log
          </Badge>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-brand-teal sm:text-3xl">
            Practice History &amp; Saved Sets
          </h1>
          <p className="mt-1 text-sm text-brand-charcoal-muted">
            Reopen your generated question sets, manage saved items, or review past attempt scores.
          </p>
        </div>

        <Button variant="primary" size="md" to="/generate">
          Generate New Set
        </Button>
      </div>

      {/* Tabs */}
      <div className="grid max-w-md grid-cols-2 gap-1.5 rounded-xl border border-brand-ivory-border bg-white p-1.5 shadow-sm">
        <button
          type="button"
          onClick={() => setActiveTab('sets')}
          className={cn(
            'cursor-pointer rounded-lg py-2 text-xs font-bold transition-colors',
            activeTab === 'sets'
              ? 'bg-brand-teal text-brand-lime shadow-sm'
              : 'text-brand-charcoal-muted hover:text-brand-teal',
          )}
        >
          Saved Sets ({savedSets.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('attempts')}
          className={cn(
            'cursor-pointer rounded-lg py-2 text-xs font-bold transition-colors',
            activeTab === 'attempts'
              ? 'bg-brand-teal text-brand-lime shadow-sm'
              : 'text-brand-charcoal-muted hover:text-brand-teal',
          )}
        >
          Completed Attempts ({history.length})
        </button>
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

      {actionError && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700"
        >
          {actionError}
        </p>
      )}

      {loadingUserData ? (
        <Card surface="white" padding="lg" className="text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-brand-teal" />
          <p className="mt-3 text-sm font-semibold text-brand-charcoal-muted">
            Loading your saved sets and attempts…
          </p>
        </Card>
      ) : activeTab === 'sets' ? (
        filteredSets.length === 0 ? (
          <Card surface="white" padding="lg" className="text-center">
            <BookOpen className="mx-auto h-7 w-7 text-brand-teal" />
            <p className="mt-3 text-base font-bold text-brand-teal">No matching saved sets</p>
            <p className="mt-1 text-xs text-brand-charcoal-muted">
              Generate a question set in Question Studio to save it to your library.
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredSets.map((set) => (
              <Card key={set.id} surface="white" interactive padding="md">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="lime">{set.subject}</Badge>
                      <Badge tone="ivory">{set.format}</Badge>
                      <Badge tone="outline">{set.difficulty}</Badge>
                      <span className="text-xs font-semibold text-brand-charcoal-muted">
                        {set.questions.length} Question{set.questions.length === 1 ? '' : 's'}
                      </span>
                    </div>

                    {renamingId === set.id ? (
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          className="flex-1 rounded-xl border border-brand-ivory-border bg-brand-ivory/60 px-3 py-1.5 text-sm font-bold text-brand-teal outline-none focus:border-brand-teal focus:bg-white"
                        />
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={busyId === set.id}
                          onClick={() => handleSaveRename(set.id)}
                        >
                          {busyId === set.id ? 'Saving…' : 'Save'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setRenamingId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <h2 className="mt-2.5 text-lg font-bold text-brand-teal">{set.title}</h2>
                    )}

                    <p className="mt-1 text-xs text-brand-charcoal-muted">
                      Topic: {set.topic} · Created {new Date(set.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Pencil className="h-3.5 w-3.5" />}
                      onClick={() => {
                        setRenamingId(set.id);
                        setRenameValue(set.title);
                        setConfirmDeleteId(null);
                      }}
                    >
                      Rename
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        selectCurrentSet(set);
                        navigate(`/generate?setId=${encodeURIComponent(set.id)}`);
                      }}
                    >
                      Inspect / Edit
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={set.questions.length === 0}
                      leftIcon={<PlayCircle className="h-4 w-4" />}
                      onClick={() => {
                        startSetPractice(set);
                        navigate('/practice');
                      }}
                    >
                      Practice
                    </Button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDeleteId(set.id);
                        setRenamingId(null);
                      }}
                      aria-label={`Delete ${set.title}`}
                      className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {confirmDeleteId === set.id && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs">
                    <span className="font-semibold text-red-800">
                      Permanently delete &ldquo;{set.title}&rdquo; and all of its questions?
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busyId === set.id}
                        onClick={() => setConfirmDeleteId(null)}
                        className="cursor-pointer rounded-lg border border-brand-ivory-border bg-white px-2.5 py-1 font-bold text-brand-charcoal"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={busyId === set.id}
                        onClick={() => handleConfirmDelete(set.id)}
                        className="cursor-pointer rounded-lg bg-red-700 px-3 py-1 font-bold text-white hover:bg-red-800 disabled:opacity-50"
                      >
                        {busyId === set.id ? 'Deleting…' : 'Confirm Delete'}
                      </button>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )
      ) : filteredAttempts.length === 0 ? (
        <Card surface="white" padding="lg" className="text-center">
          <p className="text-base font-bold text-brand-teal">No matching practice attempts</p>
          <p className="mt-1 text-xs text-brand-charcoal-muted">
            Adjust your search filter or complete a practice set to record an attempt.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredAttempts.map((attempt) => (
            <Card key={attempt.id} surface="white" interactive padding="md">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={attempt.scorePercentage >= 75 ? 'lime' : 'outline'}>
                      {attempt.scorePercentage}% Score
                    </Badge>
                    <Badge tone="ivory">{attempt.format}</Badge>
                    <Badge tone="outline">{attempt.difficulty}</Badge>
                    <span className="text-xs font-semibold text-brand-charcoal-muted">
                      {attempt.subject}
                    </span>
                  </div>

                  <h2 className="mt-2.5 text-lg font-bold text-brand-teal">{attempt.setTitle}</h2>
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
                        isSamplePreview: false,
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

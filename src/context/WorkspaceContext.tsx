import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  buildSampleQuestionSet,
  DEFAULT_STUDENT_SETTINGS,
  INITIAL_PRACTICE_HISTORY,
  INITIAL_SAMPLE_SET,
} from '@/data/sampleWorkspaceData';
import { supabase } from '@/lib/supabase';
import type {
  GenerationConfig,
  PracticeAttemptRecord,
  QuestionSet,
  StudentSettings,
  UserAnswerEntry,
} from '@/types/prepora';

interface WorkspaceContextValue {
  currentSet: QuestionSet;
  activeAnswers: Record<string, UserAnswerEntry>;
  latestResult: PracticeAttemptRecord | null;
  history: PracticeAttemptRecord[];
  settings: StudentSettings;
  savingAttempt: boolean;
  loadSampleSet: (config: GenerationConfig) => QuestionSet;
  startSetPractice: (set: QuestionSet) => void;
  selectMcqAnswer: (questionId: string, optionIndex: number) => void;
  setWrittenResponse: (questionId: string, response: string) => void;
  setSelfMarkedCorrect: (questionId: string, isCorrect: boolean) => void;
  submitPracticeSession: () => Promise<PracticeAttemptRecord>;
  resetCurrentPractice: () => void;
  viewHistoryAttempt: (attempt: PracticeAttemptRecord) => void;
  updateSettings: (next: Partial<StudentSettings>) => Promise<boolean>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [currentSet, setCurrentSet] = useState<QuestionSet>(INITIAL_SAMPLE_SET);
  const [activeAnswers, setActiveAnswers] = useState<Record<string, UserAnswerEntry>>({});
  const [history, setHistory] = useState<PracticeAttemptRecord[]>(INITIAL_PRACTICE_HISTORY);
  const [latestResult, setLatestResult] = useState<PracticeAttemptRecord | null>(
    INITIAL_PRACTICE_HISTORY[0],
  );
  const [settings, setSettings] = useState<StudentSettings>(DEFAULT_STUDENT_SETTINGS);
  const [savingAttempt, setSavingAttempt] = useState(false);

  const loadSampleSet = useCallback((config: GenerationConfig): QuestionSet => {
    const generatedSample = buildSampleQuestionSet(config);
    setCurrentSet(generatedSample);
    setActiveAnswers({});
    return generatedSample;
  }, []);

  const startSetPractice = useCallback((set: QuestionSet) => {
    setCurrentSet(set);
    setActiveAnswers({});
  }, []);

  const selectMcqAnswer = useCallback((questionId: string, optionIndex: number) => {
    setActiveAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        questionId,
        selectedOptionIndex: optionIndex,
      },
    }));
  }, []);

  const setWrittenResponse = useCallback((questionId: string, response: string) => {
    setActiveAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        questionId,
        writtenResponse: response,
      },
    }));
  }, []);

  const setSelfMarkedCorrect = useCallback((questionId: string, isCorrect: boolean) => {
    setActiveAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        questionId,
        selfMarkedCorrect: isCorrect,
      },
    }));
  }, []);

  const submitPracticeSession = useCallback(async (): Promise<PracticeAttemptRecord> => {
    const totalQuestions = currentSet.questions.length;
    let correctCount = 0;

    for (const q of currentSet.questions) {
      const entry = activeAnswers[q.id];
      if (q.format === 'MCQ') {
        if (entry?.selectedOptionIndex === q.correctOptionIndex) {
          correctCount += 1;
        }
      } else if (entry?.selfMarkedCorrect) {
        correctCount += 1;
      }
    }

    const scorePercentage =
      totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

    const record: PracticeAttemptRecord = {
      id: `local-${Date.now()}`,
      setId: currentSet.id,
      setTitle: currentSet.title,
      subject: currentSet.subject,
      topic: currentSet.topic,
      difficulty: currentSet.difficulty,
      format: currentSet.format,
      totalQuestions,
      correctCount,
      scorePercentage,
      completedAt: new Date().toISOString(),
      isSample: currentSet.isSamplePreview,
      questions: currentSet.questions,
      answers: activeAnswers,
    };

    setLatestResult(record);
    setHistory((prev) => [record, ...prev]);

    // Best-effort persistence: the session result is always shown immediately,
    // even if the row could not be saved (offline, expired session, etc.).
    setSavingAttempt(true);
    const { error } = await supabase.from('practice_attempts').insert({
      set_id: record.setId,
      set_title: record.setTitle,
      subject: record.subject,
      topic: record.topic,
      difficulty: record.difficulty,
      format: record.format,
      total_questions: record.totalQuestions,
      correct_count: record.correctCount,
      score_percentage: record.scorePercentage,
      questions: record.questions,
      answers: record.answers,
      completed_at: record.completedAt,
    });
    if (!error) {
      setHistory((prev) =>
        prev.map((item) => (item.id === record.id ? { ...item, id: record.id, isSaved: true } as PracticeAttemptRecord : item)),
      );
    }
    setSavingAttempt(false);

    return record;
  }, [currentSet, activeAnswers]);

  const resetCurrentPractice = useCallback(() => {
    setActiveAnswers({});
  }, []);

  const viewHistoryAttempt = useCallback((attempt: PracticeAttemptRecord) => {
    setLatestResult(attempt);
  }, []);

  const updateSettings = useCallback(async (next: Partial<StudentSettings>): Promise<boolean> => {
    setSettings((prev) => ({ ...prev, ...next }));
    const { data, error } = await supabase
      .from('student_settings')
      .upsert({
        display_name: next.displayName,
        academic_level: next.academicLevel,
        preferred_difficulty: next.preferredDifficulty,
        preferred_format: next.preferredFormat,
        show_rubric_hints: next.showRubricHints,
      })
      .select()
      .maybeSingle();
    if (error || !data) return false;
    return true;
  }, []);

  // Hydrate saved data once a signed-in session exists.
  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        setHistory(INITIAL_PRACTICE_HISTORY);
        setLatestResult(INITIAL_PRACTICE_HISTORY[0]);
        setSettings(DEFAULT_STUDENT_SETTINGS);
        setCurrentSet(INITIAL_SAMPLE_SET);
        setActiveAnswers({});
        return;
      }
      if (!session) return;

      (async () => {
        const [settingsRes, attemptsRes] = await Promise.all([
          supabase.from('student_settings').select('*').maybeSingle(),
          supabase
            .from('practice_attempts')
            .select('*')
            .order('completed_at', { ascending: false })
            .limit(50),
        ]);

        if (settingsRes.data) {
          const row = settingsRes.data as Record<string, unknown>;
          setSettings((prev) => ({
            ...prev,
            displayName: typeof row.display_name === 'string' ? row.display_name : prev.displayName,
            academicLevel: typeof row.academic_level === 'string' ? row.academic_level : prev.academicLevel,
            preferredDifficulty: (typeof row.preferred_difficulty === 'string'
              ? row.preferred_difficulty
              : prev.preferredDifficulty) as StudentSettings['preferredDifficulty'],
            preferredFormat: (typeof row.preferred_format === 'string'
              ? row.preferred_format
              : prev.preferredFormat) as StudentSettings['preferredFormat'],
            showRubricHints: typeof row.show_rubric_hints === 'boolean' ? row.show_rubric_hints : prev.showRubricHints,
          }));
        }

        if (attemptsRes.data) {
          const rows: PracticeAttemptRecord[] = attemptsRes.data.map((row) => ({
            id: row.id,
            setId: row.set_id,
            setTitle: row.set_title,
            subject: row.subject,
            topic: row.topic,
            difficulty: row.difficulty as PracticeAttemptRecord['difficulty'],
            format: row.format as PracticeAttemptRecord['format'],
            totalQuestions: row.total_questions,
            correctCount: row.correct_count,
            scorePercentage: row.score_percentage,
            completedAt: row.completed_at,
            isSample: false,
            questions: row.questions,
            answers: row.answers,
          }));
          setHistory(rows);
          setLatestResult(rows[0] ?? null);
        } else if (attemptsRes.error) {
          // Keep sample history visible when the load fails; do not wipe state.
        }
      })();
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      currentSet,
      activeAnswers,
      latestResult,
      history,
      settings,
      savingAttempt,
      loadSampleSet,
      startSetPractice,
      selectMcqAnswer,
      setWrittenResponse,
      setSelfMarkedCorrect,
      submitPracticeSession,
      resetCurrentPractice,
      viewHistoryAttempt,
      updateSettings,
    }),
    [currentSet, activeAnswers, latestResult, history, settings, savingAttempt, loadSampleSet, startSetPractice, selectMcqAnswer, setWrittenResponse, setSelfMarkedCorrect, submitPracticeSession, resetCurrentPractice, viewHistoryAttempt, updateSettings],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used inside a WorkspaceProvider');
  }
  return ctx;
}

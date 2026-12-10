import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase, supabaseConfigError } from '@/lib/supabase';
import type { DifficultyLevel, QuestionFormat } from '@/styles/tokens';
import type {
  CrudResult,
  GenerationConfig,
  PracticeAttemptRecord,
  PracticeQuestion,
  QuestionSet,
  SaveAttemptResult,
  StudentSettings,
  UserAnswerEntry,
} from '@/types/prepora';

export const DEFAULT_STUDENT_SETTINGS: StudentSettings = {
  displayName: 'Student',
  academicLevel: 'Undergraduate',
  preferredDifficulty: 'Medium',
  preferredFormat: 'MCQ',
  showRubricHints: true,
  compactView: false,
};

interface NewQuestionInput {
  subject: string;
  topic: string;
  format: QuestionFormat;
  difficulty: DifficultyLevel;
  prompt: string;
  options?: string[];
  correctOptionIndex?: number;
  modelAnswer: string;
  rubricPoints?: string[];
  explanation: string;
}

interface WorkspaceContextValue {
  currentSet: QuestionSet | null;
  savedSets: QuestionSet[];
  activeAnswers: Record<string, UserAnswerEntry>;
  latestResult: PracticeAttemptRecord | null;
  lastAttemptSaveState: { saved: boolean; error: string | null } | null;
  history: PracticeAttemptRecord[];
  settings: StudentSettings;
  savingAttempt: boolean;
  generating: boolean;
  loadingUserData: boolean;
  dbError: string | null;
  refreshWorkspaceData: () => Promise<void>;
  generateAndSaveQuestionSet: (
    config: GenerationConfig,
  ) => Promise<{ set: QuestionSet | null; error: string | null }>;
  createQuestionSet: (input: {
    title: string;
    subject: string;
    topic: string;
    difficulty: DifficultyLevel;
    format: QuestionFormat;
    questions: NewQuestionInput[];
  }) => Promise<{ set: QuestionSet | null; error: string | null }>;
  updateQuestionSet: (
    setId: string,
    updates: {
      title?: string;
      subject?: string;
      topic?: string;
      difficulty?: DifficultyLevel;
    },
  ) => Promise<CrudResult>;
  deleteQuestionSet: (setId: string) => Promise<CrudResult>;
  addQuestionToSet: (setId: string, question: NewQuestionInput) => Promise<CrudResult>;
  updateQuestion: (
    setId: string,
    questionId: string,
    updates: Partial<NewQuestionInput>,
  ) => Promise<CrudResult>;
  deleteQuestion: (setId: string, questionId: string) => Promise<CrudResult>;
  startSetPractice: (set: QuestionSet) => void;
  selectCurrentSet: (set: QuestionSet | null) => void;
  selectMcqAnswer: (questionId: string, optionIndex: number) => void;
  setWrittenResponse: (questionId: string, response: string) => void;
  setSelfMarkedCorrect: (questionId: string, isCorrect: boolean) => void;
  markQuestionChecked: (questionId: string) => void;
  submitPracticeSession: () => Promise<SaveAttemptResult>;
  resetCurrentPractice: () => void;
  viewHistoryAttempt: (attempt: PracticeAttemptRecord) => void;
  updateSettings: (next: Partial<StudentSettings>) => Promise<CrudResult>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function mapQuestionRow(row: Record<string, unknown>): PracticeQuestion {
  return {
    id: String(row.id),
    orderIndex: Number(row.order_index ?? 1),
    subject: String(row.subject ?? ''),
    topic: String(row.topic ?? ''),
    format: row.format as QuestionFormat,
    difficulty: row.difficulty as DifficultyLevel,
    prompt: String(row.prompt ?? ''),
    options: Array.isArray(row.options) ? (row.options as string[]) : undefined,
    correctOptionIndex:
      typeof row.correct_option_index === 'number' ? row.correct_option_index : undefined,
    modelAnswer: String(row.model_answer ?? ''),
    rubricPoints: Array.isArray(row.rubric_points)
      ? (row.rubric_points as string[])
      : undefined,
    explanation: String(row.explanation ?? ''),
  };
}

function mapAttemptRow(row: Record<string, unknown>): PracticeAttemptRecord {
  return {
    id: String(row.id),
    setId: String(row.set_id ?? ''),
    setTitle: String(row.set_title ?? ''),
    subject: String(row.subject ?? ''),
    topic: String(row.topic ?? ''),
    difficulty: row.difficulty as DifficultyLevel,
    format: row.format as QuestionFormat,
    totalQuestions: Number(row.total_questions ?? 0),
    correctCount: Number(row.correct_count ?? 0),
    scorePercentage: Number(row.score_percentage ?? 0),
    completedAt: String(row.completed_at ?? new Date().toISOString()),
    isSample: false,
    questions: Array.isArray(row.questions) ? (row.questions as PracticeQuestion[]) : [],
    answers:
      row.answers && typeof row.answers === 'object'
        ? (row.answers as Record<string, UserAnswerEntry>)
        : {},
  };
}

function validateQuestionListForSave(
  questions: unknown[],
  expectedFormat: QuestionFormat,
): string | null {
  if (!Array.isArray(questions) || questions.length === 0) {
    return 'At least one question is required.';
  }
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i] as Record<string, unknown>;
    if (!q || typeof q.prompt !== 'string' || q.prompt.trim().length < 5) {
      return `Question ${i + 1} has an invalid prompt.`;
    }
    if (typeof q.explanation !== 'string' || q.explanation.trim().length < 5) {
      return `Question ${i + 1} is missing an explanation.`;
    }
    if (expectedFormat === 'MCQ') {
      if (!Array.isArray(q.options) || q.options.length !== 4) {
        return `Question ${i + 1} must have exactly 4 MCQ options.`;
      }
      if (
        typeof q.correctOptionIndex !== 'number' ||
        q.correctOptionIndex < 0 ||
        q.correctOptionIndex > 3
      ) {
        return `Question ${i + 1} has an invalid correct answer index.`;
      }
    } else if (typeof q.modelAnswer !== 'string' || q.modelAnswer.trim().length < 5) {
      return `Question ${i + 1} is missing a model answer.`;
    }
  }
  return null;
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { session, user } = useAuth();

  const [currentSet, setCurrentSet] = useState<QuestionSet | null>(null);
  const [savedSets, setSavedSets] = useState<QuestionSet[]>([]);
  const [activeAnswers, setActiveAnswers] = useState<Record<string, UserAnswerEntry>>({});
  const [history, setHistory] = useState<PracticeAttemptRecord[]>([]);
  const [latestResult, setLatestResult] = useState<PracticeAttemptRecord | null>(null);
  const [lastAttemptSaveState, setLastAttemptSaveState] = useState<{
    saved: boolean;
    error: string | null;
  } | null>(null);
  const [settings, setSettings] = useState<StudentSettings>(DEFAULT_STUDENT_SETTINGS);
  const [savingAttempt, setSavingAttempt] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [loadingUserData, setLoadingUserData] = useState(true);
  const [dbError, setDbError] = useState<string | null>(supabaseConfigError);

  const userId = user?.id ?? null;
  const userFullName =
    typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name.trim()
      : '';

  const loadUserWorkspace = useCallback(async () => {
    if (!supabase) {
      setDbError(supabaseConfigError ?? 'Database connection is unavailable.');
      setLoadingUserData(false);
      return;
    }

    if (!userId) {
      setSavedSets([]);
      setCurrentSet(null);
      setHistory([]);
      setLatestResult(null);
      setActiveAnswers({});
      setSettings(DEFAULT_STUDENT_SETTINGS);
      setLoadingUserData(false);
      return;
    }

    const metadataName = userFullName;

    setLoadingUserData(true);
    setDbError(null);

    try {
      const [settingsRes, setsRes, questionsRes, attemptsRes] = await Promise.all([
        supabase.from('student_settings').select('*').eq('user_id', userId).maybeSingle(),
        supabase
          .from('question_sets')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false }),
        supabase
          .from('questions')
          .select('*')
          .eq('user_id', userId)
          .order('order_index', { ascending: true }),
        supabase
          .from('practice_attempts')
          .select('*')
          .eq('user_id', userId)
          .order('completed_at', { ascending: false })
          .limit(100),
      ]);

      const queryErrors = [
        settingsRes.error?.message,
        setsRes.error?.message,
        questionsRes.error?.message,
        attemptsRes.error?.message,
      ].filter(Boolean);

      if (queryErrors.length > 0) {
        setDbError(`Could not load your saved data from the database: ${queryErrors[0]}`);
        setLoadingUserData(false);
        return;
      }

      // Hydrate settings
      let loadedSettings = DEFAULT_STUDENT_SETTINGS;
      if (settingsRes.data) {
        const row = settingsRes.data as Record<string, unknown>;
        loadedSettings = {
          ...DEFAULT_STUDENT_SETTINGS,
          displayName: (() => {
            const savedName =
              typeof row.display_name === 'string' ? row.display_name.trim() : '';
            if (savedName.length > 0 && savedName !== 'Student') return savedName;
            return metadataName || 'Student';
          })(),
          academicLevel:
            typeof row.academic_level === 'string'
              ? row.academic_level
              : DEFAULT_STUDENT_SETTINGS.academicLevel,
          preferredDifficulty: (typeof row.preferred_difficulty === 'string'
            ? row.preferred_difficulty
            : DEFAULT_STUDENT_SETTINGS.preferredDifficulty) as StudentSettings['preferredDifficulty'],
          preferredFormat: (typeof row.preferred_format === 'string'
            ? row.preferred_format
            : DEFAULT_STUDENT_SETTINGS.preferredFormat) as StudentSettings['preferredFormat'],
          showRubricHints:
            typeof row.show_rubric_hints === 'boolean'
              ? row.show_rubric_hints
              : DEFAULT_STUDENT_SETTINGS.showRubricHints,
        };
      } else {
        loadedSettings = {
          ...DEFAULT_STUDENT_SETTINGS,
          displayName: metadataName || 'Student',
        };
        const { error: seedError } = await supabase.from('student_settings').upsert(
          {
            user_id: userId,
            display_name: loadedSettings.displayName,
            academic_level: loadedSettings.academicLevel,
            preferred_difficulty: loadedSettings.preferredDifficulty,
            preferred_format: loadedSettings.preferredFormat,
            show_rubric_hints: loadedSettings.showRubricHints,
          },
          { onConflict: 'user_id' },
        );
        if (seedError) {
          setDbError(`Failed to initialize student settings: ${seedError.message}`);
        }
      }
      setSettings(loadedSettings);

      // Hydrate question sets & questions
      const questionsBySet = new Map<string, PracticeQuestion[]>();
      for (const qRow of (questionsRes.data ?? []) as Record<string, unknown>[]) {
        const setId = String(qRow.set_id ?? '');
        const list = questionsBySet.get(setId) ?? [];
        list.push(mapQuestionRow(qRow));
        questionsBySet.set(setId, list);
      }

      const hydratedSets: QuestionSet[] = ((setsRes.data ?? []) as Record<string, unknown>[]).map(
        (sRow) => {
          const id = String(sRow.id);
          const qs = (questionsBySet.get(id) ?? []).sort(
            (a, b) => a.orderIndex - b.orderIndex,
          );
          return {
            id,
            title: String(sRow.title ?? ''),
            subject: String(sRow.subject ?? ''),
            topic: String(sRow.topic ?? ''),
            difficulty: sRow.difficulty as DifficultyLevel,
            format: sRow.format as QuestionFormat,
            questions: qs,
            isSamplePreview: Boolean(sRow.is_sample_preview),
            createdAt: String(sRow.created_at ?? new Date().toISOString()),
          };
        },
      );

      setSavedSets(hydratedSets);
      setCurrentSet((prev) => {
        if (prev) {
          const refreshed = hydratedSets.find((s) => s.id === prev.id);
          if (refreshed) return refreshed;
        }
        return hydratedSets[0] ?? null;
      });

      // Hydrate attempts
      const hydratedAttempts = ((attemptsRes.data ?? []) as Record<string, unknown>[]).map(
        mapAttemptRow,
      );
      setHistory(hydratedAttempts);
      setLatestResult((prev) => prev ?? hydratedAttempts[0] ?? null);
    } catch (err) {
      setDbError(
        err instanceof Error
          ? `Database connection error: ${err.message}`
          : 'Database connection error.',
      );
    } finally {
      setLoadingUserData(false);
    }
  }, [userId, userFullName]);

  useEffect(() => {
    loadUserWorkspace();
  }, [loadUserWorkspace]);

  const createQuestionSet = useCallback(
    async (input: {
      title: string;
      subject: string;
      topic: string;
      difficulty: DifficultyLevel;
      format: QuestionFormat;
      questions: NewQuestionInput[];
    }): Promise<{ set: QuestionSet | null; error: string | null }> => {
      if (!supabase || !user) {
        return { set: null, error: supabaseConfigError ?? 'You must be signed in to save sets.' };
      }

      const validationError = validateQuestionListForSave(input.questions, input.format);
      if (validationError) {
        return { set: null, error: validationError };
      }

      const { data: setRow, error: setError } = await supabase
        .from('question_sets')
        .insert({
          user_id: user.id,
          title: input.title.trim(),
          subject: input.subject.trim(),
          topic: input.topic.trim(),
          difficulty: input.difficulty,
          format: input.format,
          is_sample_preview: false,
        })
        .select('*')
        .single();

      if (setError || !setRow) {
        return {
          set: null,
          error: `Could not save question set: ${setError?.message ?? 'Unknown database error'}`,
        };
      }

      const questionRowsToInsert = input.questions.map((q, idx) => ({
        set_id: setRow.id,
        user_id: user.id,
        order_index: idx + 1,
        subject: q.subject.trim() || input.subject.trim(),
        topic: q.topic.trim() || input.topic.trim(),
        format: q.format,
        difficulty: q.difficulty,
        prompt: q.prompt.trim(),
        options: q.format === 'MCQ' ? q.options ?? null : null,
        correct_option_index: q.format === 'MCQ' ? q.correctOptionIndex ?? null : null,
        model_answer: q.modelAnswer.trim(),
        rubric_points: q.format === 'MCQ' ? null : q.rubricPoints ?? null,
        explanation: q.explanation.trim(),
      }));

      const { data: insertedQuestions, error: qError } = await supabase
        .from('questions')
        .insert(questionRowsToInsert)
        .select('*');

      if (qError || !insertedQuestions) {
        // Roll back set row so partial data is never left orphaned
        await supabase.from('question_sets').delete().eq('id', setRow.id);
        return {
          set: null,
          error: `Could not save questions: ${qError?.message ?? 'Unknown database error'}`,
        };
      }

      const createdSet: QuestionSet = {
        id: String(setRow.id),
        title: String(setRow.title),
        subject: String(setRow.subject),
        topic: String(setRow.topic),
        difficulty: setRow.difficulty as DifficultyLevel,
        format: setRow.format as QuestionFormat,
        isSamplePreview: Boolean(setRow.is_sample_preview),
        createdAt: String(setRow.created_at),
        questions: (insertedQuestions as Record<string, unknown>[])
          .map(mapQuestionRow)
          .sort((a, b) => a.orderIndex - b.orderIndex),
      };

      setSavedSets((prev) => [createdSet, ...prev]);
      setCurrentSet(createdSet);
      setActiveAnswers({});

      return { set: createdSet, error: null };
    },
    [user],
  );

  const generateAndSaveQuestionSet = useCallback(
    async (
      config: GenerationConfig,
    ): Promise<{ set: QuestionSet | null; error: string | null }> => {
      if (!supabase || !session?.access_token || !user) {
        return {
          set: null,
          error: supabaseConfigError ?? 'Please sign in before generating questions.',
        };
      }

      setGenerating(true);
      try {
        const res = await fetch('/api/generate-questions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify(config),
        });

        const payload = (await res.json().catch(() => ({}))) as {
          questions?: Array<{
            prompt: string;
            options?: string[];
            correctOptionIndex?: number;
            modelAnswer: string;
            rubricPoints?: string[];
            explanation: string;
          }>;
          error?: string;
        };

        if (!res.ok || !Array.isArray(payload.questions) || payload.questions.length === 0) {
          return {
            set: null,
            error:
              payload.error ??
              `AI generation failed (${res.status}). No questions were saved.`,
          };
        }

        const formattedQuestions: NewQuestionInput[] = payload.questions.map((q) => ({
          subject: config.subject,
          topic: config.topic,
          format: config.questionType,
          difficulty: config.difficulty,
          prompt: q.prompt,
          options: q.options,
          correctOptionIndex: q.correctOptionIndex,
          modelAnswer: q.modelAnswer,
          rubricPoints: q.rubricPoints,
          explanation: q.explanation,
        }));

        const saved = await createQuestionSet({
          title: `${config.subject.trim()}: ${config.topic.trim()}`,
          subject: config.subject,
          topic: config.topic,
          difficulty: config.difficulty,
          format: config.questionType,
          questions: formattedQuestions,
        });

        return saved;
      } catch (err) {
        return {
          set: null,
          error:
            err instanceof Error
              ? `Could not reach the question generation service: ${err.message}`
              : 'Network error while generating questions.',
        };
      } finally {
        setGenerating(false);
      }
    },
    [session, user, createQuestionSet],
  );

  const updateQuestionSet = useCallback(
    async (
      setId: string,
      updates: {
        title?: string;
        subject?: string;
        topic?: string;
        difficulty?: DifficultyLevel;
      },
    ): Promise<CrudResult> => {
      if (!supabase || !user) {
        return { ok: false, error: supabaseConfigError ?? 'Database unavailable.' };
      }
      const patch: Record<string, unknown> = {};
      if (updates.title !== undefined) patch.title = updates.title.trim();
      if (updates.subject !== undefined) patch.subject = updates.subject.trim();
      if (updates.topic !== undefined) patch.topic = updates.topic.trim();
      if (updates.difficulty !== undefined) patch.difficulty = updates.difficulty;

      const { data, error } = await supabase
        .from('question_sets')
        .update(patch)
        .eq('id', setId)
        .eq('user_id', user.id)
        .select('*')
        .single();

      if (error || !data) {
        return {
          ok: false,
          error: `Could not update question set: ${error?.message ?? 'Record not found'}`,
        };
      }

      const applyUpdate = (s: QuestionSet): QuestionSet =>
        s.id === setId
          ? {
              ...s,
              title: String(data.title),
              subject: String(data.subject),
              topic: String(data.topic),
              difficulty: data.difficulty as DifficultyLevel,
            }
          : s;

      setSavedSets((prev) => prev.map(applyUpdate));
      setCurrentSet((prev) => (prev ? applyUpdate(prev) : null));
      return { ok: true, error: null };
    },
    [user],
  );

  const deleteQuestionSet = useCallback(
    async (setId: string): Promise<CrudResult> => {
      if (!supabase || !user) {
        return { ok: false, error: supabaseConfigError ?? 'Database unavailable.' };
      }

      const { error } = await supabase
        .from('question_sets')
        .delete()
        .eq('id', setId)
        .eq('user_id', user.id);

      if (error) {
        return { ok: false, error: `Could not delete question set: ${error.message}` };
      }

      setSavedSets((prev) => {
        const remaining = prev.filter((s) => s.id !== setId);
        setCurrentSet((curr) => (curr?.id === setId ? remaining[0] ?? null : curr));
        return remaining;
      });
      setActiveAnswers({});
      return { ok: true, error: null };
    },
    [user],
  );

  const addQuestionToSet = useCallback(
    async (setId: string, question: NewQuestionInput): Promise<CrudResult> => {
      if (!supabase || !user) {
        return { ok: false, error: supabaseConfigError ?? 'Database unavailable.' };
      }

      const targetSet = savedSets.find((s) => s.id === setId);
      const nextOrder =
        targetSet && targetSet.questions.length > 0
          ? Math.max(...targetSet.questions.map((q) => q.orderIndex)) + 1
          : 1;

      const { data, error } = await supabase
        .from('questions')
        .insert({
          set_id: setId,
          user_id: user.id,
          order_index: nextOrder,
          subject: question.subject.trim(),
          topic: question.topic.trim(),
          format: question.format,
          difficulty: question.difficulty,
          prompt: question.prompt.trim(),
          options: question.format === 'MCQ' ? question.options ?? null : null,
          correct_option_index:
            question.format === 'MCQ' ? question.correctOptionIndex ?? null : null,
          model_answer: question.modelAnswer.trim(),
          rubric_points: question.format === 'MCQ' ? null : question.rubricPoints ?? null,
          explanation: question.explanation.trim(),
        })
        .select('*')
        .single();

      if (error || !data) {
        return {
          ok: false,
          error: `Could not add question: ${error?.message ?? 'Unknown database error'}`,
        };
      }

      const mapped = mapQuestionRow(data as Record<string, unknown>);
      const appendQuestion = (s: QuestionSet): QuestionSet =>
        s.id === setId ? { ...s, questions: [...s.questions, mapped] } : s;

      setSavedSets((prev) => prev.map(appendQuestion));
      setCurrentSet((prev) => (prev ? appendQuestion(prev) : null));
      return { ok: true, error: null };
    },
    [user, savedSets],
  );

  const updateQuestion = useCallback(
    async (
      setId: string,
      questionId: string,
      updates: Partial<NewQuestionInput>,
    ): Promise<CrudResult> => {
      if (!supabase || !user) {
        return { ok: false, error: supabaseConfigError ?? 'Database unavailable.' };
      }

      const patch: Record<string, unknown> = {};
      if (updates.prompt !== undefined) patch.prompt = updates.prompt.trim();
      if (updates.options !== undefined) patch.options = updates.options;
      if (updates.correctOptionIndex !== undefined)
        patch.correct_option_index = updates.correctOptionIndex;
      if (updates.modelAnswer !== undefined) patch.model_answer = updates.modelAnswer.trim();
      if (updates.rubricPoints !== undefined) patch.rubric_points = updates.rubricPoints;
      if (updates.explanation !== undefined) patch.explanation = updates.explanation.trim();
      if (updates.difficulty !== undefined) patch.difficulty = updates.difficulty;

      const { data, error } = await supabase
        .from('questions')
        .update(patch)
        .eq('id', questionId)
        .eq('set_id', setId)
        .eq('user_id', user.id)
        .select('*')
        .single();

      if (error || !data) {
        return {
          ok: false,
          error: `Could not update question: ${error?.message ?? 'Record not found'}`,
        };
      }

      const mapped = mapQuestionRow(data as Record<string, unknown>);
      const replaceQuestion = (s: QuestionSet): QuestionSet =>
        s.id === setId
          ? {
              ...s,
              questions: s.questions.map((q) => (q.id === questionId ? mapped : q)),
            }
          : s;

      setSavedSets((prev) => prev.map(replaceQuestion));
      setCurrentSet((prev) => (prev ? replaceQuestion(prev) : null));
      return { ok: true, error: null };
    },
    [user],
  );

  const deleteQuestion = useCallback(
    async (setId: string, questionId: string): Promise<CrudResult> => {
      if (!supabase || !user) {
        return { ok: false, error: supabaseConfigError ?? 'Database unavailable.' };
      }

      const { error } = await supabase
        .from('questions')
        .delete()
        .eq('id', questionId)
        .eq('set_id', setId)
        .eq('user_id', user.id);

      if (error) {
        return { ok: false, error: `Could not delete question: ${error.message}` };
      }

      const removeQuestion = (s: QuestionSet): QuestionSet =>
        s.id === setId
          ? { ...s, questions: s.questions.filter((q) => q.id !== questionId) }
          : s;

      setSavedSets((prev) => prev.map(removeQuestion));
      setCurrentSet((prev) => (prev ? removeQuestion(prev) : null));
      return { ok: true, error: null };
    },
    [user],
  );

  const startSetPractice = useCallback((set: QuestionSet) => {
    setCurrentSet(set);
    setActiveAnswers({});
  }, []);

  const selectCurrentSet = useCallback((set: QuestionSet | null) => {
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
        checked: false,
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
        checked: false,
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

  const markQuestionChecked = useCallback((questionId: string) => {
    setActiveAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        questionId,
        checked: true,
      },
    }));
  }, []);

  const submitPracticeSession = useCallback(async (): Promise<SaveAttemptResult> => {
    if (!currentSet) {
      throw new Error('No active question set to submit.');
    }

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
    const completedAt = new Date().toISOString();

    const computedRecord: PracticeAttemptRecord = {
      id: `unsaved-${Date.now()}`,
      setId: currentSet.id,
      setTitle: currentSet.title,
      subject: currentSet.subject,
      topic: currentSet.topic,
      difficulty: currentSet.difficulty,
      format: currentSet.format,
      totalQuestions,
      correctCount,
      scorePercentage,
      completedAt,
      isSample: false,
      questions: currentSet.questions,
      answers: activeAnswers,
    };

    if (!supabase || !user) {
      const errMsg = supabaseConfigError ?? 'Not signed in; attempt was not saved to the database.';
      setLatestResult(computedRecord);
      setLastAttemptSaveState({ saved: false, error: errMsg });
      return { record: computedRecord, saved: false, saveError: errMsg };
    }

    setSavingAttempt(true);
    try {
      const { data, error } = await supabase
        .from('practice_attempts')
        .insert({
          user_id: user.id,
          set_id: computedRecord.setId,
          set_title: computedRecord.setTitle,
          subject: computedRecord.subject,
          topic: computedRecord.topic,
          difficulty: computedRecord.difficulty,
          format: computedRecord.format,
          total_questions: computedRecord.totalQuestions,
          correct_count: computedRecord.correctCount,
          score_percentage: computedRecord.scorePercentage,
          questions: computedRecord.questions,
          answers: computedRecord.answers,
          completed_at: computedRecord.completedAt,
        })
        .select('*')
        .single();

      if (error || !data) {
        const errMsg = `Failed to save attempt to database: ${error?.message ?? 'Unknown error'}`;
        setLatestResult(computedRecord);
        setLastAttemptSaveState({ saved: false, error: errMsg });
        return { record: computedRecord, saved: false, saveError: errMsg };
      }

      const savedRecord = mapAttemptRow(data as Record<string, unknown>);
      setLatestResult(savedRecord);
      setHistory((prev) => [savedRecord, ...prev]);
      setLastAttemptSaveState({ saved: true, error: null });
      return { record: savedRecord, saved: true, saveError: null };
    } finally {
      setSavingAttempt(false);
    }
  }, [currentSet, activeAnswers, user]);

  const resetCurrentPractice = useCallback(() => {
    setActiveAnswers({});
  }, []);

  const viewHistoryAttempt = useCallback((attempt: PracticeAttemptRecord) => {
    setLatestResult(attempt);
    setLastAttemptSaveState({ saved: true, error: null });
  }, []);

  const updateSettings = useCallback(
    async (next: Partial<StudentSettings>): Promise<CrudResult> => {
      if (!supabase || !user) {
        return { ok: false, error: supabaseConfigError ?? 'Database connection is unavailable.' };
      }

      const merged: StudentSettings = { ...settings, ...next };
      const { data, error } = await supabase
        .from('student_settings')
        .upsert(
          {
            user_id: user.id,
            display_name: merged.displayName,
            academic_level: merged.academicLevel,
            preferred_difficulty: merged.preferredDifficulty,
            preferred_format: merged.preferredFormat,
            show_rubric_hints: merged.showRubricHints,
          },
          { onConflict: 'user_id' },
        )
        .select('*')
        .single();

      if (error || !data) {
        return {
          ok: false,
          error: `Could not save settings: ${error?.message ?? 'Unknown database error'}`,
        };
      }

      setSettings(merged);
      return { ok: true, error: null };
    },
    [user, settings],
  );

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      currentSet,
      savedSets,
      activeAnswers,
      latestResult,
      lastAttemptSaveState,
      history,
      settings,
      savingAttempt,
      generating,
      loadingUserData,
      dbError,
      refreshWorkspaceData: loadUserWorkspace,
      generateAndSaveQuestionSet,
      createQuestionSet,
      updateQuestionSet,
      deleteQuestionSet,
      addQuestionToSet,
      updateQuestion,
      deleteQuestion,
      startSetPractice,
      selectCurrentSet,
      selectMcqAnswer,
      setWrittenResponse,
      setSelfMarkedCorrect,
      markQuestionChecked,
      submitPracticeSession,
      resetCurrentPractice,
      viewHistoryAttempt,
      updateSettings,
    }),
    [
      currentSet,
      savedSets,
      activeAnswers,
      latestResult,
      lastAttemptSaveState,
      history,
      settings,
      savingAttempt,
      generating,
      loadingUserData,
      dbError,
      loadUserWorkspace,
      generateAndSaveQuestionSet,
      createQuestionSet,
      updateQuestionSet,
      deleteQuestionSet,
      addQuestionToSet,
      updateQuestion,
      deleteQuestion,
      startSetPractice,
      selectCurrentSet,
      selectMcqAnswer,
      setWrittenResponse,
      setSelfMarkedCorrect,
      markQuestionChecked,
      submitPracticeSession,
      resetCurrentPractice,
      viewHistoryAttempt,
      updateSettings,
    ],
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

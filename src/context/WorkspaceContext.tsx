import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import {
  buildSampleQuestionSet,
  DEFAULT_STUDENT_SETTINGS,
  INITIAL_PRACTICE_HISTORY,
  INITIAL_SAMPLE_SET,
} from '@/data/sampleWorkspaceData';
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
  loadSampleSet: (config: GenerationConfig) => QuestionSet;
  startSetPractice: (set: QuestionSet) => void;
  selectMcqAnswer: (questionId: string, optionIndex: number) => void;
  setWrittenResponse: (questionId: string, response: string) => void;
  setSelfMarkedCorrect: (questionId: string, isCorrect: boolean) => void;
  submitPracticeSession: () => PracticeAttemptRecord;
  resetCurrentPractice: () => void;
  viewHistoryAttempt: (attempt: PracticeAttemptRecord) => void;
  updateSettings: (next: Partial<StudentSettings>) => void;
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

  const loadSampleSet = (config: GenerationConfig): QuestionSet => {
    const generatedSample = buildSampleQuestionSet(config);
    setCurrentSet(generatedSample);
    setActiveAnswers({});
    return generatedSample;
  };

  const startSetPractice = (set: QuestionSet) => {
    setCurrentSet(set);
    setActiveAnswers({});
  };

  const selectMcqAnswer = (questionId: string, optionIndex: number) => {
    setActiveAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        questionId,
        selectedOptionIndex: optionIndex,
      },
    }));
  };

  const setWrittenResponse = (questionId: string, response: string) => {
    setActiveAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        questionId,
        writtenResponse: response,
      },
    }));
  };

  const setSelfMarkedCorrect = (questionId: string, isCorrect: boolean) => {
    setActiveAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        questionId,
        selfMarkedCorrect: isCorrect,
      },
    }));
  };

  const submitPracticeSession = (): PracticeAttemptRecord => {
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
      id: `attempt-${Date.now()}`,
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
      isSample: true,
      questions: currentSet.questions,
      answers: activeAnswers,
    };

    setLatestResult(record);
    setHistory((prev) => [record, ...prev]);
    return record;
  };

  const resetCurrentPractice = () => {
    setActiveAnswers({});
  };

  const viewHistoryAttempt = (attempt: PracticeAttemptRecord) => {
    setLatestResult(attempt);
  };

  const updateSettings = (next: Partial<StudentSettings>) => {
    setSettings((prev) => ({ ...prev, ...next }));
  };

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      currentSet,
      activeAnswers,
      latestResult,
      history,
      settings,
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
    [currentSet, activeAnswers, latestResult, history, settings],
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

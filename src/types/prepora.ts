import type { DifficultyLevel, QuestionFormat } from '@/styles/tokens';

export interface GenerationConfig {
  subject: string;
  topic: string;
  difficulty: DifficultyLevel;
  questionType: QuestionFormat;
  questionCount: number;
}

export interface PracticeQuestion {
  id: string;
  orderIndex: number;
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

export interface QuestionSet {
  id: string;
  title: string;
  subject: string;
  topic: string;
  difficulty: DifficultyLevel;
  format: QuestionFormat;
  questions: PracticeQuestion[];
  isSamplePreview: boolean;
  createdAt: string;
}

export interface UserAnswerEntry {
  questionId: string;
  selectedOptionIndex?: number | null;
  writtenResponse?: string;
  selfMarkedCorrect?: boolean | null;
  checked?: boolean;
}

export interface PracticeAttemptRecord {
  id: string;
  setId: string;
  setTitle: string;
  subject: string;
  topic: string;
  difficulty: DifficultyLevel;
  format: QuestionFormat;
  totalQuestions: number;
  correctCount: number;
  scorePercentage: number;
  completedAt: string;
  isSample: boolean;
  questions: PracticeQuestion[];
  answers: Record<string, UserAnswerEntry>;
}

export interface StudentSettings {
  displayName: string;
  academicLevel: string;
  preferredDifficulty: DifficultyLevel;
  preferredFormat: QuestionFormat;
  showRubricHints: boolean;
  compactView: boolean;
}

export interface CrudResult {
  ok: boolean;
  error: string | null;
}

export interface SaveAttemptResult {
  record: PracticeAttemptRecord;
  saved: boolean;
  saveError: string | null;
}

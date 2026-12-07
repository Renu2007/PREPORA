export const BRAND_COLORS = {
  deepTeal: '#123C3A',
  warmIvory: '#F7F5EF',
  freshLime: '#C8F169',
  charcoal: '#263238',
} as const;

export const QUESTION_FORMATS = ['MCQ', 'Short Answer', 'Long Answer'] as const;
export const DIFFICULTY_LEVELS = ['Easy', 'Medium', 'Hard'] as const;

export type QuestionFormat = (typeof QUESTION_FORMATS)[number];
export type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number];

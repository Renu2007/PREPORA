import type { DifficultyLevel, QuestionFormat } from '@/styles/tokens';

export interface SampleQuestionPreview {
  id: string;
  subject: string;
  topic: string;
  format: QuestionFormat;
  difficulty: DifficultyLevel;
  prompt: string;
  options?: string[];
  correctOptionIndex?: number;
  expectedPoints?: string[];
  explanation: string;
}

export const SAMPLE_PREVIEWS: SampleQuestionPreview[] = [
  {
    id: 'sample-mcq',
    subject: 'Cell Biology',
    topic: 'Oxidative Phosphorylation',
    format: 'MCQ',
    difficulty: 'Medium',
    prompt:
      'Which enzyme complex directly uses the proton-motive force across the inner mitochondrial membrane to synthesize ATP from ADP and Pi?',
    options: [
      'Complex I (NADH dehydrogenase)',
      'Complex III (Cytochrome bc1)',
      'Complex V (ATP synthase)',
      'Succinate dehydrogenase',
    ],
    correctOptionIndex: 2,
    explanation:
      'Complex V (F0F1 ATP synthase) channels protons down their electrochemical gradient back into the mitochondrial matrix, driving conformational changes that phosphorylate ADP into ATP.',
  },
  {
    id: 'sample-short',
    subject: 'Computer Science',
    topic: 'Hash Tables & Collisions',
    format: 'Short Answer',
    difficulty: 'Easy',
    prompt:
      'Briefly contrast separate chaining and open addressing as collision-resolution strategies in a hash table.',
    expectedPoints: [
      'Separate chaining stores colliding keys in a secondary structure (e.g., linked list or dynamic array) at each bucket.',
      'Open addressing probes alternative slots inside the table array itself (linear, quadratic, or double hashing).',
      'Open addressing offers better cache locality; separate chaining tolerates load factors above 1.0 more gracefully.',
    ],
    explanation:
      'High-scoring answers explicitly compare where colliding entries reside (external bucket chain vs. in-array probing) and note one trade-off such as load factor or cache behavior.',
  },
  {
    id: 'sample-long',
    subject: 'Macroeconomics',
    topic: 'Monetary Policy Transmission',
    format: 'Long Answer',
    difficulty: 'Hard',
    prompt:
      'Evaluate how an unexpected central bank policy rate hike transmits to aggregate demand through the interest rate, credit, and exchange rate channels.',
    expectedPoints: [
      'Interest Rate Channel: Higher real policy rates raise borrowing costs, dampening business capex and household durable consumption.',
      'Credit / Balance Sheet Channel: Lower asset valuations reduce collateral value, tightening bank lending standards.',
      'Exchange Rate Channel: Higher domestic yields attract capital inflows, appreciating the currency and reducing net exports.',
      'Synthesis: Discuss transmission lags and sensitivity to household debt structure (fixed vs. variable mortgages).',
    ],
    explanation:
      'Strong long-answer responses trace causal mechanisms across all three channels before evaluating real-world friction such as policy lags or fixed-rate debt insulation.',
  },
];

export const CAPABILITIES = [
  {
    id: 'topic-gen',
    tag: 'Targeted Scope',
    title: 'Subject & Topic Generation',
    description:
      'Specify any academic discipline, chapter, or syllabus subtopic to create focused practice sets tailored to your upcoming exam.',
  },
  {
    id: 'multi-format',
    tag: '3 Question Modes',
    title: 'MCQ, Short & Long Answer',
    description:
      'Switch seamlessly between rapid multiple-choice drills, concise conceptual checks, and structured essay-style prompts.',
  },
  {
    id: 'difficulty',
    tag: 'Bloom Calibration',
    title: 'Easy, Medium & Hard Tiers',
    description:
      'Progress from foundational recall to multi-step application and critical synthesis without leaving the same workspace.',
  },
  {
    id: 'explanations',
    tag: 'Guided Mastery',
    title: 'Answers & Clear Explanations',
    description:
      'Every generated item pairs with model solutions, distractor rationales, and key marking points so mistakes become clarity.',
  },
  {
    id: 'practice-mode',
    tag: 'Active Recall',
    title: 'Interactive Practice Mode',
    description:
      'Attempt questions one at a time or in full session view, compare your response against rubrics, and reveal hints on demand.',
  },
  {
    id: 'library',
    tag: 'Retention',
    title: 'Saved Sets & Performance History',
    description:
      'Organize curated question sets, revisit past attempts, and spot weak topics with clear accuracy breakdowns.',
  },
] as const;

export const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Choose Subject & Difficulty',
    description:
      'Select your subject, narrow down the topic, and pick MCQ, Short-Answer, or Long-Answer at Easy, Medium, or Hard.',
  },
  {
    step: '02',
    title: 'Generate Structured Questions',
    description:
      'Receive cleanly formatted academic prompts paired with verified answer keys, marking rubrics, and explanations.',
  },
  {
    step: '03',
    title: 'Practice Interactively',
    description:
      'Work through questions in a calm, distraction-free study interface with immediate feedback and step-by-step rationale.',
  },
  {
    step: '04',
    title: 'Review Scores & Save Sets',
    description:
      'Inspect topic-by-topic accuracy, archive high-yield question sets, and re-practice weak areas before exam day.',
  },
] as const;

export const ANALYTICS_PREVIEW_METRICS = [
  { subject: 'Organic Chemistry', mastery: 88, difficulty: 'Hard', sets: 6 },
  { subject: 'Algorithms & Data Structures', mastery: 79, difficulty: 'Medium', sets: 9 },
  { subject: 'Macroeconomics', mastery: 92, difficulty: 'Medium', sets: 4 },
] as const;

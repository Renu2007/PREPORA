import type { DifficultyLevel, QuestionFormat } from '@/styles/tokens';
import type {
  GenerationConfig,
  PracticeAttemptRecord,
  PracticeQuestion,
  QuestionSet,
  StudentSettings,
} from '@/types/prepora';

interface SampleTemplate {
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

const SAMPLE_BANK: SampleTemplate[] = [
  // MCQ samples
  {
    subject: 'Cell Biology',
    topic: 'Oxidative Phosphorylation',
    format: 'MCQ',
    difficulty: 'Medium',
    prompt:
      'Which mitochondrial complex directly harnesses the proton-motive force to synthesize ATP from ADP and inorganic phosphate?',
    options: [
      'Complex I (NADH dehydrogenase)',
      'Complex III (Cytochrome bc1)',
      'Complex V (ATP synthase)',
      'Succinate dehydrogenase (Complex II)',
    ],
    correctOptionIndex: 2,
    modelAnswer: 'Complex V (ATP synthase)',
    explanation:
      'Complex V (F0F1 ATP synthase) allows protons to flow down their electrochemical gradient back into the mitochondrial matrix, driving rotational catalysis to phosphorylate ADP.',
  },
  {
    subject: 'Computer Science',
    topic: 'Algorithmic Complexity',
    format: 'MCQ',
    difficulty: 'Easy',
    prompt:
      'What is the worst-case time complexity of searching for a target value in a sorted array using binary search?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctOptionIndex: 1,
    modelAnswer: 'O(log n)',
    explanation:
      'Binary search halves the remaining search interval on every comparison, requiring at most log2(n) + 1 steps in the worst case.',
  },
  {
    subject: 'Macroeconomics',
    topic: 'Monetary Policy',
    format: 'MCQ',
    difficulty: 'Hard',
    prompt:
      'When an economy is in a liquidity trap near the zero lower bound, why does conventional open-market expansion have muted impact on aggregate demand?',
    options: [
      'Commercial banks are legally prohibited from issuing loans',
      'Money and short-term bonds become near-perfect substitutes so interest rates cannot fall further',
      'Velocity of money increases proportionally with base money',
      'Fiscal multipliers automatically drop to zero',
    ],
    correctOptionIndex: 1,
    modelAnswer:
      'Money and short-term bonds become near-perfect substitutes so interest rates cannot fall further',
    explanation:
      'Near the zero lower bound, agents willingly hold additional cash balances without bidding down nominal yields, weakening the traditional interest-rate transmission channel.',
  },
  {
    subject: 'Organic Chemistry',
    topic: 'Nucleophilic Substitution',
    format: 'MCQ',
    difficulty: 'Medium',
    prompt:
      'Which solvent condition most strongly favors an SN2 reaction mechanism over SN1 for a primary haloalkane?',
    options: [
      'Polar aprotic solvent such as DMSO or acetone',
      'Polar protic solvent such as ethanol at high temperature',
      'Pure water with weak nucleophile',
      'Strongly acidic aqueous medium',
    ],
    correctOptionIndex: 0,
    modelAnswer: 'Polar aprotic solvent such as DMSO or acetone',
    explanation:
      'Polar aprotic solvents solvate cations without hydrogen-bonding to the nucleophile, leaving the nucleophile unencumbered and reactive for concerted backside attack.',
  },
  {
    subject: 'Calculus',
    topic: 'Multivariable Optimization',
    format: 'MCQ',
    difficulty: 'Hard',
    prompt:
      'For a twice-differentiable function f(x, y) at a critical point where H is the Hessian determinant, what indicates a saddle point?',
    options: [
      'det(H) > 0 and f_xx > 0',
      'det(H) > 0 and f_xx < 0',
      'det(H) < 0',
      'det(H) = 0',
    ],
    correctOptionIndex: 2,
    modelAnswer: 'det(H) < 0',
    explanation:
      'A negative Hessian determinant means the eigenvalues of the Hessian have opposite signs, so the surface curves upward along one principal direction and downward along another.',
  },

  // Short Answer samples
  {
    subject: 'Computer Science',
    topic: 'Hash Tables & Collisions',
    format: 'Short Answer',
    difficulty: 'Easy',
    prompt:
      'Briefly contrast separate chaining and open addressing as collision-resolution strategies in a hash table.',
    modelAnswer:
      'Separate chaining stores colliding keys in a secondary collection (such as a linked list or dynamic array) attached to each bucket, whereas open addressing probes alternative slots directly within the table array. Open addressing improves cache locality, while separate chaining handles load factors above 1.0 more gracefully.',
    rubricPoints: [
      'Identifies external/bucket-level storage for separate chaining.',
      'Identifies in-array probing sequences for open addressing.',
      'States at least one practical trade-off (cache locality vs. load factor tolerance).',
    ],
    explanation:
      'High-scoring short answers clearly distinguish where colliding entries live and state one performance or memory trade-off.',
  },
  {
    subject: 'Cell Biology',
    topic: 'Membrane Transport',
    format: 'Short Answer',
    difficulty: 'Medium',
    prompt:
      'Explain the functional difference between primary active transport and secondary active transport across a cell membrane.',
    modelAnswer:
      'Primary active transport directly hydrolyzes ATP (or uses another direct energy source) to move solutes against their electrochemical gradient, such as the Na+/K+-ATPase. Secondary active transport uses the electrochemical gradient established by primary pumps to drive uphill transport of another solute via symporters or antiporters.',
    rubricPoints: [
      'Links primary active transport to direct ATP hydrolysis.',
      'Explains secondary active transport as coupling to an existing ion gradient.',
      'Gives an accurate biological example or mechanism (e.g., Na+/K+ pump or SGLT1).',
    ],
    explanation:
      'Look for the distinction between direct chemical energy input (ATP) and indirect stored gradient energy.',
  },
  {
    subject: 'Macroeconomics',
    topic: 'Inflation Expectations',
    format: 'Short Answer',
    difficulty: 'Hard',
    prompt:
      'Why does central bank credibility reduce the output cost of disinflation in the expectations-augmented Phillips curve?',
    modelAnswer:
      'When a central bank has high credibility, wage and price setters revise expected inflation downward promptly after an anti-inflation commitment. Because expected inflation shifts the short-run Phillips curve inward, inflation falls with a smaller rise in cyclical unemployment.',
    rubricPoints: [
      'Connects policy credibility to faster downward adjustment in expected inflation.',
      'Explains the inward/downward shift of the short-run Phillips curve.',
      'Concludes that disinflation requires a smaller sacrifice ratio (less output/job loss).',
    ],
    explanation:
      'Credible forward guidance anchors expectations so actual inflation declines without requiring prolonged demand contraction.',
  },

  // Long Answer samples
  {
    subject: 'Macroeconomics',
    topic: 'Monetary Policy Transmission',
    format: 'Long Answer',
    difficulty: 'Hard',
    prompt:
      'Evaluate how an unexpected central bank policy rate hike transmits to aggregate demand through the interest rate, credit, and exchange rate channels.',
    modelAnswer:
      'An unexpected policy rate increase raises short-term nominal and real interest rates (assuming sticky prices), increasing the cost of capital for business investment and durable household spending. Simultaneously, higher rates depress collateral values and tighten bank lending standards through the credit channel. Finally, higher domestic yields attract capital inflows, appreciating the domestic currency and reducing net exports. The overall magnitude depends on transmission lags and whether household debt is primarily fixed- or variable-rate.',
    rubricPoints: [
      'Interest Rate Channel: Higher real borrowing costs dampen capex and consumption.',
      'Credit / Balance Sheet Channel: Lower collateral values constrain bank credit supply.',
      'Exchange Rate Channel: Capital inflows appreciate currency and reduce net exports.',
      'Critical Evaluation: Discusses policy lags and debt structure (fixed vs. variable rates).',
    ],
    explanation:
      'Strong essay responses trace all three causal pathways systematically before evaluating real-world frictions.',
  },
  {
    subject: 'Computer Science',
    topic: 'Distributed Consensus',
    format: 'Long Answer',
    difficulty: 'Medium',
    prompt:
      'Discuss how leader election and log replication work together in Raft to maintain state-machine safety across node failures.',
    modelAnswer:
      'Raft decomposes consensus into leader election, log replication, and safety invariants. During leader election, randomized election timeouts prevent split votes, and a candidate must gather votes from a majority quorum whose log is at least as up-to-date as its own. Once elected, the leader appends client commands and replicates AppendEntries RPCs; an entry is committed only after a majority of followers acknowledge it in the leader’s current term. Because every majority quorum intersects with at least one node holding committed entries, future leaders are guaranteed to preserve committed state.',
    rubricPoints: [
      'Explains term numbers and randomized election timeouts.',
      'Describes majority quorum requirement and log up-to-date check.',
      'Explains AppendEntries replication and commit rule.',
      'Synthesizes quorum intersection as the basis of state-machine safety.',
    ],
    explanation:
      'A complete long answer ties quorum intersection directly to why committed entries survive leader crashes.',
  },
  {
    subject: 'Cell Biology',
    topic: 'Gene Expression Regulation',
    format: 'Long Answer',
    difficulty: 'Easy',
    prompt:
      'Outline the major stages at which eukaryotic cells regulate gene expression from chromatin remodeling to post-translational modification.',
    modelAnswer:
      'Eukaryotic gene expression is controlled across multiple checkpoints: (1) chromatin remodeling and histone acetylation alter DNA accessibility; (2) transcription factors and enhancers regulate RNA polymerase II initiation; (3) RNA processing controls alternative splicing, 5’ capping, and polyadenylation; (4) mRNA stability and microRNAs determine transcript lifespan in the cytoplasm; and (5) translation initiation and post-translational modifications (such as phosphorylation or ubiquitination) regulate final protein activity and turnover.',
    rubricPoints: [
      'Covers chromatin accessibility / epigenetic control.',
      'Covers transcriptional initiation (promoters, enhancers, transcription factors).',
      'Covers post-transcriptional regulation (splicing, mRNA export/stability).',
      'Covers translational and post-translational protein regulation.',
    ],
    explanation:
      'Organize the essay chronologically from DNA packaging in the nucleus to active protein regulation in the cytosol.',
  },
];

export function buildSampleQuestionSet(config: GenerationConfig): QuestionSet {
  const cleanSubject = config.subject.trim() || 'Academic Studies';
  const cleanTopic = config.topic.trim() || 'Core Concepts';

  const exactMatches = SAMPLE_BANK.filter(
    (item) => item.format === config.questionType && item.difficulty === config.difficulty,
  );
  const formatMatches = SAMPLE_BANK.filter((item) => item.format === config.questionType);

  const pool =
    exactMatches.length > 0
      ? [...exactMatches, ...formatMatches.filter((item) => !exactMatches.includes(item))]
      : formatMatches;

  const questions: PracticeQuestion[] = Array.from(
    { length: config.questionCount },
    (_, idx) => {
      const template = pool[idx % pool.length];
      return {
        id: `sample-q-${Date.now()}-${idx + 1}`,
        orderIndex: idx + 1,
        subject: cleanSubject,
        topic: cleanTopic,
        format: config.questionType,
        difficulty: config.difficulty,
        prompt:
          idx === 0
            ? template.prompt
            : `[Sample ${idx + 1} · ${cleanTopic}] ${template.prompt}`,
        options: template.options,
        correctOptionIndex: template.correctOptionIndex,
        modelAnswer: template.modelAnswer,
        rubricPoints: template.rubricPoints,
        explanation: template.explanation,
      };
    },
  );

  return {
    id: `sample-set-${Date.now()}`,
    title: `${cleanSubject}: ${cleanTopic}`,
    subject: cleanSubject,
    topic: cleanTopic,
    difficulty: config.difficulty,
    format: config.questionType,
    questions,
    isSamplePreview: true,
    createdAt: new Date().toISOString(),
  };
}

export const INITIAL_SAMPLE_SET: QuestionSet = buildSampleQuestionSet({
  subject: 'Cell Biology',
  topic: 'Cellular Energetics & Membranes',
  difficulty: 'Medium',
  questionType: 'MCQ',
  questionCount: 3,
});

export const INITIAL_PRACTICE_HISTORY: PracticeAttemptRecord[] = [
  {
    id: 'hist-sample-1',
    setId: 'sample-set-bio',
    setTitle: 'Cell Biology: Oxidative Phosphorylation',
    subject: 'Cell Biology',
    topic: 'Oxidative Phosphorylation',
    difficulty: 'Medium',
    format: 'MCQ',
    totalQuestions: 3,
    correctCount: 3,
    scorePercentage: 100,
    completedAt: '2026-12-07T16:10:00.000Z',
    isSample: true,
    questions: buildSampleQuestionSet({
      subject: 'Cell Biology',
      topic: 'Oxidative Phosphorylation',
      difficulty: 'Medium',
      questionType: 'MCQ',
      questionCount: 3,
    }).questions,
    answers: {},
  },
  {
    id: 'hist-sample-2',
    setId: 'sample-set-cs',
    setTitle: 'Computer Science: Hash Tables & Collisions',
    subject: 'Computer Science',
    topic: 'Hash Tables & Collisions',
    difficulty: 'Easy',
    format: 'Short Answer',
    totalQuestions: 2,
    correctCount: 2,
    scorePercentage: 100,
    completedAt: '2026-12-06T14:30:00.000Z',
    isSample: true,
    questions: buildSampleQuestionSet({
      subject: 'Computer Science',
      topic: 'Hash Tables & Collisions',
      difficulty: 'Easy',
      questionType: 'Short Answer',
      questionCount: 2,
    }).questions,
    answers: {},
  },
  {
    id: 'hist-sample-3',
    setId: 'sample-set-econ',
    setTitle: 'Macroeconomics: Monetary Policy Transmission',
    subject: 'Macroeconomics',
    topic: 'Monetary Policy Transmission',
    difficulty: 'Hard',
    format: 'Long Answer',
    totalQuestions: 2,
    correctCount: 1,
    scorePercentage: 50,
    completedAt: '2026-12-05T11:15:00.000Z',
    isSample: true,
    questions: buildSampleQuestionSet({
      subject: 'Macroeconomics',
      topic: 'Monetary Policy Transmission',
      difficulty: 'Hard',
      questionType: 'Long Answer',
      questionCount: 2,
    }).questions,
    answers: {},
  },
];

export const DEFAULT_STUDENT_SETTINGS: StudentSettings = {
  displayName: 'Aarav Mehta',
  academicLevel: 'Undergraduate · Year 2',
  preferredDifficulty: 'Medium',
  preferredFormat: 'MCQ',
  showRubricHints: true,
  compactView: false,
};

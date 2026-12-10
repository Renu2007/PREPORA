import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Express, type Request, type Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';

try {
  process.loadEnvFile?.();
} catch {
  // .env file is optional; environment variables may be injected by the runtime
}

const DIFFICULTY_LEVELS = ['Easy', 'Medium', 'Hard'] as const;
const QUESTION_FORMATS = ['MCQ', 'Short Answer', 'Long Answer'] as const;

type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number];
type QuestionFormat = (typeof QUESTION_FORMATS)[number];

interface ValidatedQuestion {
  prompt: string;
  options?: string[];
  correctOptionIndex?: number;
  modelAnswer: string;
  rubricPoints?: string[];
  explanation: string;
}

const PORT = 3000;
const HOST = '0.0.0.0';

function resolveGeminiApiKey(): string | undefined {
  return (
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.GOOGLE_API_KEY?.trim() ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() ||
    process.env.API_KEY?.trim() ||
    undefined
  );
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function verifySupabaseBearerToken(authHeader: string | undefined): Promise<{
  ok: boolean;
  status: number;
  error?: string;
}> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return {
      ok: false,
      status: 401,
      error: 'Authentication required. Please sign in to generate practice questions.',
    };
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return {
      ok: false,
      status: 401,
      error: 'Authentication token is missing. Please sign in again.',
    };
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY?.trim();

  // When Supabase configuration is available on the server, verify the session JWT directly with Supabase Auth.
  if (supabaseUrl && supabaseAnonKey) {
    try {
      const userUrl = new URL('/auth/v1/user', supabaseUrl);
      const res = await fetch(userUrl.toString(), {
        headers: {
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) {
        return {
          ok: false,
          status: 401,
          error: 'Your session has expired or is invalid. Please sign in again.',
        };
      }
      return { ok: true, status: 200 };
    } catch {
      return {
        ok: false,
        status: 503,
        error: 'Unable to verify your session with the authentication service.',
      };
    }
  }

  return { ok: true, status: 200 };
}

function validateGeneratedQuestions(
  raw: unknown,
  format: QuestionFormat,
  expectedCount: number,
): { ok: true; questions: ValidatedQuestion[] } | { ok: false; reason: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, reason: 'AI response was not a JSON object.' };
  }

  const record = raw as Record<string, unknown>;
  if (!Array.isArray(record.questions) || record.questions.length === 0) {
    return { ok: false, reason: 'AI response did not include a non-empty questions array.' };
  }

  const validated: ValidatedQuestion[] = [];

  for (let i = 0; i < record.questions.length; i++) {
    const item = record.questions[i];
    if (!item || typeof item !== 'object') {
      return { ok: false, reason: `Question ${i + 1} was malformed.` };
    }

    const q = item as Record<string, unknown>;
    const prompt = typeof q.prompt === 'string' ? q.prompt.trim() : '';
    const explanation = typeof q.explanation === 'string' ? q.explanation.trim() : '';
    let modelAnswer = typeof q.modelAnswer === 'string' ? q.modelAnswer.trim() : '';

    if (prompt.length < 10) {
      return { ok: false, reason: `Question ${i + 1} prompt was too short or missing.` };
    }
    if (explanation.length < 10) {
      return { ok: false, reason: `Question ${i + 1} explanation was too short or missing.` };
    }

    if (format === 'MCQ') {
      if (!Array.isArray(q.options) || q.options.length !== 4) {
        return { ok: false, reason: `MCQ question ${i + 1} must have exactly 4 options.` };
      }
      const options = q.options.map((opt) => (typeof opt === 'string' ? opt.trim() : ''));
      if (options.some((opt) => opt.length === 0)) {
        return { ok: false, reason: `MCQ question ${i + 1} contains an empty option.` };
      }
      if (new Set(options.map((o) => o.toLowerCase())).size !== 4) {
        return { ok: false, reason: `MCQ question ${i + 1} contains duplicate options.` };
      }
      const correctIdx =
        typeof q.correctOptionIndex === 'number' && Number.isInteger(q.correctOptionIndex)
          ? q.correctOptionIndex
          : -1;
      if (correctIdx < 0 || correctIdx > 3) {
        return { ok: false, reason: `MCQ question ${i + 1} has an invalid correctOptionIndex.` };
      }
      modelAnswer = options[correctIdx];
      validated.push({
        prompt,
        options,
        correctOptionIndex: correctIdx,
        modelAnswer,
        explanation,
      });
    } else {
      if (modelAnswer.length < 15) {
        return { ok: false, reason: `Question ${i + 1} model answer was too short or missing.` };
      }
      const rubricRaw = Array.isArray(q.rubricPoints) ? q.rubricPoints : [];
      const rubricPoints = rubricRaw
        .map((pt) => (typeof pt === 'string' ? pt.trim() : ''))
        .filter((pt) => pt.length > 0);
      if (rubricPoints.length < 2) {
        return { ok: false, reason: `Question ${i + 1} must include at least 2 rubric points.` };
      }
      validated.push({
        prompt,
        modelAnswer,
        rubricPoints,
        explanation,
      });
    }
  }

  if (validated.length < expectedCount) {
    return {
      ok: false,
      reason: `Expected ${expectedCount} questions, but AI returned ${validated.length}.`,
    };
  }

  return { ok: true, questions: validated.slice(0, expectedCount) };
}

async function generateWithRetry(
  ai: GoogleGenAI,
  params: {
    subject: string;
    topic: string;
    difficulty: DifficultyLevel;
    questionType: QuestionFormat;
    questionCount: number;
  },
): Promise<ValidatedQuestion[]> {
  const { subject, topic, difficulty, questionType, questionCount } = params;

  const formatGuidance =
    questionType === 'MCQ'
      ? `Generate ${questionCount} distinct multiple-choice questions (MCQ). Every question MUST have exactly 4 plausible, distinct options (no "All of the above" unless strictly necessary, no prefixes like "A)" inside the option text), a 0-based integer correctOptionIndex (0-3), modelAnswer equal to the exact text of the correct option, and a clear explanation of why the correct option is right and why key distractors are wrong.`
      : questionType === 'Short Answer'
        ? `Generate ${questionCount} distinct Short Answer questions suitable for concise 2-5 sentence academic responses. Every question MUST include a complete modelAnswer, 3-4 concise rubricPoints for grading, and a clear conceptual explanation.`
        : `Generate ${questionCount} distinct Long Answer essay/analytical questions suitable for structured multi-paragraph responses. Every question MUST include a thorough modelAnswer, 4-5 clear rubricPoints covering expected mechanisms/analysis, and a detailed explanation.`;

  const difficultyGuidance =
    difficulty === 'Easy'
      ? 'Difficulty Easy: focus on core definitions, foundational syntax/concepts, and direct comprehension.'
      : difficulty === 'Medium'
        ? 'Difficulty Medium: focus on code/system tracing, conceptual comparisons, protocol/algorithm behavior, and applied problem solving.'
        : 'Difficulty Hard: focus on subtle edge cases, complexity/concurrency/memory trade-offs, multi-step synthesis, and rigorous technical analysis.';

  const responseSchema =
    questionType === 'MCQ'
      ? {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  prompt: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctOptionIndex: { type: Type.INTEGER },
                  modelAnswer: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                },
                required: ['prompt', 'options', 'correctOptionIndex', 'modelAnswer', 'explanation'],
              },
            },
          },
          required: ['questions'],
        }
      : {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  prompt: { type: Type.STRING },
                  modelAnswer: { type: Type.STRING },
                  rubricPoints: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  explanation: { type: Type.STRING },
                },
                required: ['prompt', 'modelAnswer', 'rubricPoints', 'explanation'],
              },
            },
          },
          required: ['questions'],
        };

  let lastError = 'Failed to generate valid questions.';

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Subject: ${subject}
Topic: ${topic}
Question Format: ${questionType}
Difficulty: ${difficulty}
Requested Count: ${questionCount}

${difficultyGuidance}
${formatGuidance}

Return ONLY valid JSON matching the schema with exactly ${questionCount} questions.`,
        config: {
          systemInstruction:
            'You are an experienced university Computer Science & Engineering examiner creating original, accurate, syllabus-aligned practice questions for PREPORA. Ensure technical accuracy across C, Python, Data Structures, DBMS, Operating Systems, and Computer Networks. Never repeat questions within a set.',
          responseMimeType: 'application/json',
          responseSchema,
        },
      });

      const text = (response.text ?? '').trim();
      if (!text) {
        lastError = 'Gemini returned an empty response.';
        continue;
      }

      const parsed = JSON.parse(text) as unknown;
      const validation = validateGeneratedQuestions(parsed, questionType, questionCount);
      if (validation.ok) {
        return validation.questions;
      }
      lastError = `AI output validation failed: ${validation.reason}`;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      lastError = message;

      if (/API_KEY_INVALID|PERMISSION_DENIED|403|400/i.test(message) && !/JSON/i.test(message)) {
        throw new Error(
          'Gemini API rejected the request. Check GEMINI_API_KEY in Settings > Secrets.',
        );
      }
      if (attempt < 2) {
        await new Promise((resolve) => setTimeout(resolve, 400 * Math.pow(2, attempt)));
      }
    }
  }

  throw new Error(lastError);
}

export function createApp(): Express {
  const apiApp = express();
  apiApp.set('trust proxy', 1);
  apiApp.use(express.json({ limit: '1mb' }));

  apiApp.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(resolveGeminiApiKey()),
      supabaseConfigured: Boolean(
        process.env.VITE_SUPABASE_URL?.trim() && process.env.VITE_SUPABASE_ANON_KEY?.trim(),
      ),
    });
  });

  apiApp.post('/api/generate-questions', async (req: Request, res: Response) => {
    const authCheck = await verifySupabaseBearerToken(req.headers.authorization);
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ error: authCheck.error });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'AI generation service is unavailable because GEMINI_API_KEY is not configured on the server.',
      });
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
    const difficulty = body.difficulty as DifficultyLevel;
    const questionType = body.questionType as QuestionFormat;
    const rawCount = Number(body.questionCount);

    if (!subject || subject.length > 120) {
      return res.status(400).json({ error: 'Please select a valid subject (1–120 characters).' });
    }
    if (!topic || topic.length > 160) {
      return res.status(400).json({ error: 'Please select a valid topic (1–160 characters).' });
    }
    if (!DIFFICULTY_LEVELS.includes(difficulty)) {
      return res.status(400).json({ error: 'Difficulty must be Easy, Medium, or Hard.' });
    }
    if (!QUESTION_FORMATS.includes(questionType)) {
      return res
        .status(400)
        .json({ error: 'Question type must be MCQ, Short Answer, or Long Answer.' });
    }
    if (!Number.isInteger(rawCount) || rawCount < 1 || rawCount > 10) {
      return res
        .status(400)
        .json({ error: 'Number of questions must be an integer between 1 and 10.' });
    }

    try {
      const questions = await generateWithRetry(ai, {
        subject,
        topic,
        difficulty,
        questionType,
        questionCount: rawCount,
      });

      return res.json({ questions });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Question generation failed.';
      return res.status(502).json({ error: message });
    }
  });

  apiApp.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  return apiApp;
}

export const app: Express = createApp();
export default app;

export async function startServer() {
  const isProd =
    process.env.NODE_ENV === 'production' ||
    (process.env.VITE_DEV !== '1' &&
      fs.existsSync(path.resolve(process.cwd(), 'dist/index.html')));

  if (!isProd) {
    const viteModule = 'vite';
    const { createServer: createViteServer } = (await import(
      /* @vite-ignore */ viteModule
    )) as typeof import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        return next();
      }
      if (fs.existsSync(indexHtml)) {
        return res.sendFile(indexHtml);
      }
      return res.status(404).send('Production build not found. Run npm run build first.');
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`PREPORA server listening on http://${HOST}:${PORT}`);
  });
}

function isExecutedDirectly(): boolean {
  if (process.env.VERCEL || !process.argv[1]) {
    return false;
  }
  try {
    return fs.realpathSync(fileURLToPath(import.meta.url)) === fs.realpathSync(process.argv[1]);
  } catch {
    return path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1]);
  }
}

if (isExecutedDirectly()) {
  startServer().catch((err) => {
    console.error('Failed to start PREPORA server:', err);
    process.exit(1);
  });
}

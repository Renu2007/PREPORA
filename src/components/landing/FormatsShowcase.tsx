import { Check, FileText, ListChecks, PenLine } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Badge } from '@/components/ui/Badge';
import { Reveal } from '@/components/ui/Reveal';

const FORMAT_CARDS = [
  {
    icon: ListChecks,
    name: 'Multiple Choice (MCQ)',
    badge: 'Auto-Graded',
    description:
      'Conceptually tight 4-option stems with plausible distractors and clear rationale explaining why each option is right or wrong.',
    highlights: [
      'Instant score calculation',
      'Distractor misconception notes',
      'Fast warm-up & quiz drills',
    ],
  },
  {
    icon: PenLine,
    name: 'Short-Answer Prompts',
    badge: '2–4 Sentences',
    description:
      'Focused recall and precision prompts designed to test definitions, mechanisms, and concise technical reasoning.',
    highlights: [
      'Key-point marking checklist',
      'Model concise answers',
      'Ideal for terminology & formulas',
    ],
  },
  {
    icon: FileText,
    name: 'Long-Answer Essays',
    badge: 'Deep Synthesis',
    description:
      'Structured multi-part academic prompts that require causal explanation, comparison, and critical evaluation.',
    highlights: [
      'Structured rubric breakdown',
      'Multi-step argumentation points',
      'Exam-style depth calibration',
    ],
  },
] as const;

const DIFFICULTY_TIERS = [
  {
    level: 'Easy',
    focus: 'Foundational Recall',
    detail: 'Core definitions, primary concepts, and direct single-step verification.',
  },
  {
    level: 'Medium',
    focus: 'Application & Analysis',
    detail: 'Connecting principles across subtopics, interpreting scenarios, and comparing trade-offs.',
  },
  {
    level: 'Hard',
    focus: 'Synthesis & Edge Cases',
    detail: 'Multi-layered reasoning, nuanced exceptions, and rigorous exam-level critique.',
  },
] as const;

export function FormatsShowcase() {
  return (
    <section
      id="formats"
      className="scroll-mt-20 bg-brand-teal bg-teal-grid py-16 text-brand-ivory sm:py-24"
    >
      <Container>
        <Reveal>
          <SectionHeading
            dark
            eyebrow="Formats & Calibration"
            title="Three question formats, calibrated to three difficulty tiers"
            description="Match the exact cognitive demand of your upcoming assessment—whether you need quick recall checks or rigorous essay practice."
          />
        </Reveal>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {FORMAT_CARDS.map((card, idx) => {
            const Icon = card.icon;
            return (
              <Reveal key={card.name} delayMs={idx * 80} className="h-full">
                <div className="flex h-full flex-col justify-between rounded-2xl border border-brand-ivory/15 bg-brand-teal-deep/75 p-6 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-brand-lime/45 hover:shadow-elevated motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-7">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-lime text-brand-teal">
                        <Icon className="h-5 w-5" />
                      </span>
                      <Badge tone="lime">{card.badge}</Badge>
                    </div>

                    <h3 className="mt-5 text-xl font-bold text-brand-ivory">{card.name}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-brand-ivory/80">
                      {card.description}
                    </p>
                  </div>

                  <ul className="mt-6 space-y-2.5 border-t border-brand-ivory/15 pt-5">
                    {card.highlights.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-center gap-2.5 text-sm text-brand-ivory/90"
                      >
                        <Check className="h-4 w-4 shrink-0 text-brand-lime" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Difficulty strip */}
        <Reveal delayMs={120}>
          <div className="mt-10 rounded-2xl border border-brand-lime/25 bg-brand-teal-deep/90 p-6 sm:p-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-lg font-bold text-brand-ivory">
                Difficulty Progression Spectrum
              </h3>
              <span className="text-xs font-semibold uppercase tracking-widest text-brand-lime">
                Easy · Medium · Hard
              </span>
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {DIFFICULTY_TIERS.map((tier, index) => (
                <div
                  key={tier.level}
                  className="rounded-xl border border-brand-ivory/10 bg-brand-teal/60 p-4 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-brand-lime/35 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-brand-lime">{tier.level}</span>
                    <span className="text-xs font-semibold text-brand-ivory/65">
                      Tier 0{index + 1}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-bold text-brand-ivory">{tier.focus}</p>
                  <p className="mt-1 text-xs leading-relaxed text-brand-ivory/75">
                    {tier.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

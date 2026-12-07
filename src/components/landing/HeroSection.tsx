import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SAMPLE_PREVIEWS } from '@/data/landingContent';
import { cn } from '@/lib/cn';

const HERO_HIGHLIGHTS = [
  { label: 'Question Formats', value: 'MCQ · Short · Long' },
  { label: 'Difficulty Tiers', value: 'Easy · Medium · Hard' },
  { label: 'Study Loop', value: 'Explanations & Insights' },
] as const;

export function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const activeSample = SAMPLE_PREVIEWS[activeIndex];

  const handleSelectFormat = (idx: number) => {
    setActiveIndex(idx);
    setSelectedOption(null);
    setShowExplanation(false);
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-brand-ivory-border bg-brand-ivory bg-academic-grid"
    >
      <Container className="py-12 sm:py-16 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left editorial column */}
          <div className="animate-hero-enter lg:col-span-6">
            <Badge
              tone="teal"
              icon={<Sparkles className="h-3.5 w-3.5 text-brand-lime" />}
              className="mb-6"
            >
              Academic Intelligence · Project M03
            </Badge>

            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-brand-teal sm:text-5xl lg:text-[3.35rem]">
              Turn any syllabus topic into{' '}
              <span className="relative inline-block">
                <span className="relative z-10">exam-ready practice.</span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 left-0 right-0 -z-0 h-3 rounded-sm bg-brand-lime/70"
                />
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-brand-charcoal-muted sm:text-lg">
              PREPORA helps students generate targeted MCQs, short-answer checks, and long-answer
              essay prompts across Easy, Medium, and Hard difficulty—complete with model solutions,
              explanations, and performance tracking.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                variant="primary"
                size="lg"
                href="#preview"
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Explore Interactive Preview
              </Button>
              <Button variant="outline" size="lg" href="#formats">
                View Question Formats
              </Button>
            </div>

            <dl className="mt-10 grid grid-cols-1 gap-4 border-t border-brand-ivory-border pt-7 sm:grid-cols-3">
              {HERO_HIGHLIGHTS.map((item) => (
                <div key={item.label}>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-brand-charcoal-muted">
                    {item.label}
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-brand-teal">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right interactive UI showcase with subtle 3D-inspired teal & lime layered depth */}
          <div id="preview" className="relative scroll-mt-24 lg:col-span-6">
            {/* Ambient teal & lime backdrop glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-brand-lime/25 via-brand-teal/10 to-transparent blur-2xl"
            />

            {/* Subtle layered architectural backplates */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 translate-x-3 translate-y-3 rotate-2 rounded-3xl border border-brand-lime/55 bg-brand-lime/20 shadow-sm sm:translate-x-4 sm:translate-y-4"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-2 translate-y-2 -rotate-1 rounded-3xl border border-brand-teal/15 bg-brand-teal/10"
            />

            {/* Floating hero practice card */}
            <div className="animate-float-gentle relative hover:[animation-play-state:paused]">
              <Card
                surface="teal"
                padding="none"
                className="overflow-hidden border-brand-teal-soft/80 shadow-elevated"
              >
                {/* Preview header bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-ivory/15 px-5 py-4 sm:px-6">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-lime text-brand-teal shadow-sm">
                      <GraduationCap className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-brand-lime">
                        Sample Practice Card
                      </p>
                      <p className="text-xs text-brand-ivory/75 transition-opacity duration-200">
                        {activeSample.subject} · {activeSample.topic}
                      </p>
                    </div>
                  </div>

                  <Badge tone="lime">{activeSample.difficulty}</Badge>
                </div>

                {/* Format switcher tabs */}
                <div
                  className="flex gap-1.5 border-b border-brand-ivory/15 bg-brand-teal-deep/60 px-5 py-3 sm:px-6"
                  role="tablist"
                  aria-label="Sample question formats"
                >
                  {SAMPLE_PREVIEWS.map((sample, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleSelectFormat(idx)}
                        className={cn(
                          'cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition-all duration-200 ease-out active:scale-[0.97]',
                          isActive
                            ? 'bg-brand-lime text-brand-teal shadow-sm'
                            : 'text-brand-ivory/75 hover:bg-brand-ivory/10 hover:text-brand-ivory',
                        )}
                      >
                        {sample.format}
                      </button>
                    );
                  })}
                </div>

                {/* Animated question body keyed by active sample format */}
                <div className="p-5 sm:p-6">
                  <div key={activeSample.id} className="animate-tab-panel-enter">
                    <p className="text-base font-semibold leading-relaxed text-brand-ivory sm:text-lg">
                      {activeSample.prompt}
                    </p>

                    {/* MCQ interactive options */}
                    {activeSample.options && (
                      <div className="mt-5 space-y-2.5">
                        {activeSample.options.map((option, idx) => {
                          const isChosen = selectedOption === idx;
                          const isCorrect = activeSample.correctOptionIndex === idx;
                          const revealFeedback = selectedOption !== null || showExplanation;

                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() => setSelectedOption(idx)}
                              className={cn(
                                'flex w-full cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all duration-200 ease-out active:scale-[0.99]',
                                !revealFeedback &&
                                  'border-brand-ivory/15 bg-brand-teal-deep/40 text-brand-ivory hover:-translate-y-0.5 hover:border-brand-lime/60 hover:bg-brand-teal-soft/60',
                                revealFeedback &&
                                  isCorrect &&
                                  'border-brand-lime bg-brand-lime/15 text-brand-lime',
                                revealFeedback &&
                                  isChosen &&
                                  !isCorrect &&
                                  'border-amber-300/60 bg-amber-400/10 text-amber-200',
                                revealFeedback &&
                                  !isChosen &&
                                  !isCorrect &&
                                  'border-brand-ivory/10 bg-brand-teal-deep/30 text-brand-ivory/60',
                              )}
                            >
                              <span className="flex items-center gap-3">
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current text-xs font-bold">
                                  {String.fromCharCode(65 + idx)}
                                </span>
                                <span>{option}</span>
                              </span>
                              {revealFeedback && isCorrect && (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-lime" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Short/Long answer rubric points */}
                    {activeSample.expectedPoints && (
                      <div className="mt-5 rounded-xl border border-brand-ivory/15 bg-brand-teal-deep/60 p-4 transition-all duration-300">
                        <p className="text-xs font-bold uppercase tracking-wider text-brand-lime">
                          {showExplanation
                            ? 'Model Marking Points'
                            : 'Sample Student Workspace'}
                        </p>
                        {!showExplanation ? (
                          <p className="mt-2 text-sm leading-relaxed text-brand-ivory/70">
                            In interactive practice mode, students draft their structured response
                            here before comparing against the rubric and AI explanation.
                          </p>
                        ) : (
                          <ul className="mt-2.5 animate-tab-panel-enter space-y-2 text-sm text-brand-ivory/90">
                            {activeSample.expectedPoints.map((point) => (
                              <li key={point} className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-lime" />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Explanation reveal bar */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-brand-ivory/15 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowExplanation((prev) => !prev)}
                      aria-expanded={showExplanation}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-brand-lime px-4 py-2 text-xs font-bold text-brand-teal transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-brand-lime-hover hover:shadow-md active:translate-y-0 active:scale-[0.98]"
                    >
                      {showExplanation ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>Hide Explanation</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>Reveal Answer & Explanation</span>
                        </>
                      )}
                    </button>

                    <span className="text-xs font-medium text-brand-ivory/65">
                      Static UI Preview · Phase 1
                    </span>
                  </div>

                  {/* Smooth CSS grid-row collapse/expand for explanation */}
                  <div
                    className={cn(
                      'grid transition-all duration-300 ease-out motion-reduce:transition-none',
                      showExplanation
                        ? 'mt-4 grid-rows-[1fr] opacity-100'
                        : 'mt-0 grid-rows-[0fr] opacity-0',
                    )}
                    aria-hidden={!showExplanation}
                  >
                    <div className="overflow-hidden">
                      <div className="rounded-xl border border-brand-lime/35 bg-brand-lime/10 p-4 text-sm leading-relaxed text-brand-ivory/95">
                        <span className="font-bold text-brand-lime">Explanation: </span>
                        {activeSample.explanation}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

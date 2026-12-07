import { BarChart3, BookmarkCheck, Clock, TrendingUp } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Reveal } from '@/components/ui/Reveal';
import { ANALYTICS_PREVIEW_METRICS } from '@/data/landingContent';

const SAVED_SETS_PREVIEW = [
  {
    title: 'Cellular Respiration & ATP Synthesis',
    meta: 'Biology · 12 Questions · MCQ',
    difficulty: 'Medium',
  },
  {
    title: 'Graph Traversal & Shortest Paths',
    meta: 'Computer Science · 8 Questions · Short Answer',
    difficulty: 'Hard',
  },
  {
    title: 'Fiscal vs. Monetary Policy Trade-offs',
    meta: 'Macroeconomics · 4 Questions · Long Answer',
    difficulty: 'Hard',
  },
] as const;

export function AnalyticsPreviewSection() {
  return (
    <section id="analytics" className="scroll-mt-20 py-16 sm:py-24">
      <Container>
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-5">
            <SectionHeading
              eyebrow="Insights & Library"
              title="Track accuracy and curate your high-yield question sets"
              description="Review score trends by subject and difficulty tier, revisit past practice sessions, and organize saved sets for rapid pre-exam revision."
            />

            <div className="mt-8 space-y-4">
              <Card surface="white" interactive padding="sm" className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-teal text-brand-lime">
                  <TrendingUp className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-brand-teal">
                    Difficulty & Topic Breakdown
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-brand-charcoal-muted">
                    Spot whether mistakes stem from foundational gaps or Hard synthesis questions.
                  </p>
                </div>
              </Card>

              <Card surface="white" interactive padding="sm" className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-teal text-brand-lime">
                  <BookmarkCheck className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-brand-teal">
                    Reusable Question Sets & History
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-brand-charcoal-muted">
                    Save generated sets by course, re-run attempts anytime, and inspect past
                    explanations.
                  </p>
                </div>
              </Card>
            </div>
          </Reveal>

          <div className="grid gap-6 lg:col-span-7">
            {/* Performance snapshot UI preview */}
            <Reveal delayMs={80}>
              <Card surface="white" interactive padding="md">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-ivory-border pb-4">
                  <div className="flex items-center gap-2.5">
                    <BarChart3 className="h-5 w-5 text-brand-teal" />
                    <h3 className="text-base font-bold text-brand-teal">
                      Performance Snapshot (UI Preview)
                    </h3>
                  </div>
                  <Badge tone="lime">86% Avg Mastery</Badge>
                </div>

                <div className="mt-5 space-y-4">
                  {ANALYTICS_PREVIEW_METRICS.map((metric) => (
                    <div key={metric.subject}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-bold text-brand-charcoal">{metric.subject}</span>
                        <span className="text-xs font-semibold text-brand-charcoal-muted">
                          {metric.difficulty} · {metric.sets} sets ·{' '}
                          <strong className="text-brand-teal">{metric.mastery}%</strong>
                        </span>
                      </div>
                      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-brand-ivory-muted">
                        <div
                          className="h-full rounded-full bg-brand-teal transition-all duration-700 ease-out"
                          style={{ width: `${metric.mastery}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </Reveal>

            {/* Saved sets UI preview */}
            <Reveal delayMs={160}>
              <Card surface="ivory" interactive padding="md">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-brand-teal" />
                    <h3 className="text-sm font-bold uppercase tracking-wider text-brand-teal">
                      Saved Question Sets Library
                    </h3>
                  </div>
                  <span className="text-xs font-medium text-brand-charcoal-muted">
                    Sample View
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {SAVED_SETS_PREVIEW.map((set) => (
                    <div
                      key={set.title}
                      className="flex flex-col justify-between gap-2 rounded-xl border border-brand-ivory-border bg-white px-4 py-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-teal/30 hover:shadow-sm motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-bold text-brand-teal">{set.title}</p>
                        <p className="text-xs text-brand-charcoal-muted">{set.meta}</p>
                      </div>
                      <Badge tone="outline">{set.difficulty}</Badge>
                    </div>
                  ))}
                </div>
              </Card>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}

import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Card } from '@/components/ui/Card';
import { Reveal } from '@/components/ui/Reveal';
import { WORKFLOW_STEPS } from '@/data/landingContent';

export function WorkflowSection() {
  return (
    <section
      id="workflow"
      className="scroll-mt-20 border-b border-brand-ivory-border bg-brand-ivory py-16 sm:py-24"
    >
      <Container>
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="Study Workflow"
            title="From raw topic to measurable mastery in four steps"
            description="A clean academic loop engineered to keep focus on understanding rather than formatting study materials."
          />
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((item, idx) => (
            <Reveal key={item.step} delayMs={idx * 75} className="h-full">
              <Card surface="white" interactive className="relative flex h-full flex-col">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-lime font-extrabold text-brand-teal">
                    {item.step}
                  </span>
                  <span className="ml-3 h-px flex-1 bg-brand-ivory-border" aria-hidden="true" />
                </div>

                <h3 className="mt-5 text-lg font-bold tracking-tight text-brand-teal">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-charcoal-muted">
                  {item.description}
                </p>
              </Card>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

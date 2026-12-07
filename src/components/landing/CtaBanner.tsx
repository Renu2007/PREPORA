import { ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';

export function CtaBanner() {
  return (
    <section className="pb-16 sm:pb-24">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-brand-teal px-6 py-12 text-brand-ivory shadow-elevated sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-lime/15 blur-2xl"
            />

            <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-widest text-brand-lime">
                  PREPORA · Project M03
                </p>
                <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Ready to build sharper study sessions?
                </h2>
                <p className="mt-3 text-base leading-relaxed text-brand-ivory/80">
                  Explore the interactive sample cards above or review how MCQ, short-answer, and
                  long-answer modes come together across every difficulty level.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  variant="lime"
                  size="lg"
                  href="#preview"
                  rightIcon={<ArrowUpRight className="h-4 w-4" />}
                >
                  Try Sample Question
                </Button>
                <Button variant="ivory" size="lg" href="#capabilities">
                  Review Capabilities
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

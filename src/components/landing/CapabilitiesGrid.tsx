import {
  BookOpen,
  CheckCircle2,
  FolderKanban,
  Layers,
  Lightbulb,
  Sliders,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Reveal } from '@/components/ui/Reveal';
import { CAPABILITIES } from '@/data/landingContent';

const CAPABILITY_ICONS = {
  'topic-gen': BookOpen,
  'multi-format': Layers,
  difficulty: Sliders,
  explanations: Lightbulb,
  'practice-mode': CheckCircle2,
  library: FolderKanban,
} as const;

export function CapabilitiesGrid() {
  return (
    <section id="capabilities" className="scroll-mt-20 py-16 sm:py-24">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Core Capabilities"
            title="Built for structured, active academic practice"
            description="Every step of exam preparation—from generating topic-focused questions to reviewing performance trends—lives in one coherent workspace."
          />
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map((item, idx) => {
            const Icon = CAPABILITY_ICONS[item.id];
            return (
              <Reveal key={item.id} delayMs={idx * 65} className="h-full">
                <Card
                  surface="white"
                  interactive
                  className="flex h-full flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-teal text-brand-lime transition-transform duration-300">
                        <Icon className="h-5 w-5" />
                      </span>
                      <Badge tone="ivory">{item.tag}</Badge>
                    </div>

                    <h3 className="mt-5 text-lg font-bold tracking-tight text-brand-teal">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-brand-charcoal-muted">
                      {item.description}
                    </p>
                  </div>
                </Card>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

import { Container } from '@/components/ui/Container';
import { BrandMark } from '@/components/navigation/BrandMark';

const FOOTER_COLUMNS = [
  {
    heading: 'Platform',
    links: [
      { label: 'Core Capabilities', href: '#capabilities' },
      { label: 'Question Formats', href: '#formats' },
      { label: 'Study Workflow', href: '#workflow' },
      { label: 'Performance Insights', href: '#analytics' },
    ],
  },
  {
    heading: 'Question Coverage',
    links: [
      { label: 'Multiple Choice (MCQ)', href: '#formats' },
      { label: 'Short-Answer Prompts', href: '#formats' },
      { label: 'Long-Answer Essays', href: '#formats' },
      { label: 'Easy · Medium · Hard', href: '#formats' },
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-brand-teal-soft bg-brand-teal text-brand-ivory">
      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <BrandMark dark showSubtitle />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-brand-ivory/80">
              AI-powered academic practice engineered for clarity, active recall, and measurable
              subject mastery across every difficulty tier.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-brand-lime/30 bg-brand-teal-deep px-3.5 py-1.5 text-xs font-semibold text-brand-lime">
              <span>Project ID: M03</span>
              <span aria-hidden="true">·</span>
              <span>Academic Intelligence</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-7 md:justify-items-end">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading}>
                <h3 className="text-xs font-bold uppercase tracking-widest text-brand-lime">
                  {col.heading}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="cursor-pointer text-sm text-brand-ivory/80 transition-colors duration-200 hover:text-brand-lime"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-brand-ivory/15 pt-6 text-xs text-brand-ivory/70 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} PREPORA. Built for focused academic mastery.</p>
          <p>Deep Teal · Warm Ivory · Fresh Lime · Charcoal</p>
        </div>
      </Container>
    </footer>
  );
}

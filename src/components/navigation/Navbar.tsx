import { useState } from 'react';
import { Menu, X, ArrowUpRight, Sparkles } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { BrandMark } from '@/components/navigation/BrandMark';

const NAV_LINKS = [
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Formats', href: '#formats' },
  { label: 'Workflow', href: '#workflow' },
  { label: 'Analytics', href: '#analytics' },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-brand-ivory-border/80 bg-brand-ivory/90 backdrop-blur-md">
      <Container>
        <div className="flex h-16 items-center justify-between sm:h-20">
          <BrandMark showSubtitle />

          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="cursor-pointer text-sm font-semibold text-brand-charcoal transition-colors duration-200 hover:text-brand-teal"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Button variant="ghost" size="sm" href="#formats">
              Sample Questions
            </Button>
            <Button
              variant="primary"
              size="sm"
              href="#preview"
              rightIcon={<ArrowUpRight className="h-4 w-4" />}
            >
              Interactive Preview
            </Button>
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-brand-ivory-border bg-white text-brand-teal transition-all duration-200 hover:bg-brand-ivory-muted active:scale-95 md:hidden"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div
            id="mobile-navigation"
            className="animate-tab-panel-enter border-t border-brand-ivory-border py-4 md:hidden"
          >
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="cursor-pointer rounded-xl px-3 py-2.5 text-sm font-semibold text-brand-charcoal transition-colors duration-200 hover:bg-brand-ivory-muted hover:text-brand-teal"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="mt-4 flex flex-col gap-2.5 border-t border-brand-ivory-border pt-4">
              <Button
                variant="outline"
                size="md"
                fullWidth
                href="#formats"
                onClick={() => setMobileOpen(false)}
              >
                Explore Formats
              </Button>
              <Button
                variant="lime"
                size="md"
                fullWidth
                href="#preview"
                leftIcon={<Sparkles className="h-4 w-4" />}
                onClick={() => setMobileOpen(false)}
              >
                Try Interactive Preview
              </Button>
            </div>
          </div>
        )}
      </Container>
    </header>
  );
}

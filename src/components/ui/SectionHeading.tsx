import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/cn';

export interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description: string;
  align?: 'left' | 'center';
  dark?: boolean;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  dark = false,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'max-w-2xl',
        align === 'center' && 'mx-auto text-center',
        className,
      )}
    >
      <Badge tone={dark ? 'lime' : 'ivory'} className="mb-4 uppercase">
        {eyebrow}
      </Badge>
      <h2
        className={cn(
          'text-3xl font-extrabold tracking-tight sm:text-4xl',
          dark ? 'text-brand-ivory' : 'text-brand-teal',
        )}
      >
        {title}
      </h2>
      <p
        className={cn(
          'mt-3.5 text-base leading-relaxed sm:text-lg',
          dark ? 'text-brand-ivory/80' : 'text-brand-charcoal-muted',
        )}
      >
        {description}
      </p>
    </div>
  );
}

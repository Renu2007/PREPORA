import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type BadgeTone = 'teal' | 'lime' | 'ivory' | 'charcoal' | 'outline';

export interface BadgeProps {
  tone?: BadgeTone;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  teal: 'bg-brand-teal text-brand-ivory border border-brand-teal',
  lime: 'bg-brand-lime text-brand-teal border border-brand-lime font-bold',
  ivory: 'bg-brand-ivory-muted text-brand-teal border border-brand-ivory-border',
  charcoal: 'bg-brand-charcoal text-brand-ivory border border-brand-charcoal',
  outline: 'bg-transparent text-brand-teal border border-brand-teal/25',
};

export function Badge({ tone = 'ivory', icon, className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wide',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {icon}
      <span>{children}</span>
    </span>
  );
}

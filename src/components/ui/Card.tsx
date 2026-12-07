import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

type CardSurface = 'white' | 'ivory' | 'teal' | 'lime';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  surface?: CardSurface;
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const SURFACE_CLASSES: Record<CardSurface, string> = {
  white: 'bg-white border border-brand-ivory-border text-brand-charcoal shadow-card',
  ivory: 'bg-brand-ivory border border-brand-ivory-border text-brand-charcoal',
  teal: 'bg-brand-teal border border-brand-teal-soft text-brand-ivory shadow-elevated',
  lime: 'bg-brand-lime-soft border border-brand-lime text-brand-teal',
};

const PADDING_CLASSES = {
  none: '',
  sm: 'p-4 sm:p-5',
  md: 'p-6 sm:p-7',
  lg: 'p-7 sm:p-9',
};

export function Card({
  surface = 'white',
  interactive = false,
  padding = 'md',
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl transition-all duration-300 ease-out motion-reduce:transition-none',
        SURFACE_CLASSES[surface],
        PADDING_CLASSES[padding],
        interactive &&
          'hover:-translate-y-1.5 hover:shadow-card-hover hover:border-brand-teal/25 motion-reduce:hover:translate-y-0',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

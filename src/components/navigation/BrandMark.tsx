import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';

export interface BrandMarkProps {
  dark?: boolean;
  showSubtitle?: boolean;
  to?: string;
  href?: string;
  className?: string;
}

export function BrandMark({
  dark = false,
  showSubtitle = false,
  to,
  href = '#top',
  className,
}: BrandMarkProps) {
  const content = (
    <>
      <span
        className={cn(
          'flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105',
          dark ? 'bg-brand-lime text-brand-teal' : 'bg-brand-teal text-brand-lime',
        )}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M5 4.5C5 3.67157 5.67157 3 6.5 3H14.5C17.5376 3 20 5.46243 20 8.5C20 11.5376 17.5376 14 14.5 14H9V20.5C9 20.7761 8.77614 21 8.5 21H5.5C5.22386 21 5 20.7761 5 20.5V4.5Z"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <circle cx="14.25" cy="8.5" r="2.25" fill="currentColor" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'text-lg font-extrabold tracking-tight',
            dark ? 'text-brand-ivory' : 'text-brand-teal',
          )}
        >
          PREPORA
        </span>
        {showSubtitle && (
          <span
            className={cn(
              'mt-0.5 text-[11px] font-semibold uppercase tracking-widest',
              dark ? 'text-brand-lime/90' : 'text-brand-charcoal-muted',
            )}
          >
            Academic Intelligence
          </span>
        )}
      </span>
    </>
  );

  const sharedClass = cn(
    'group inline-flex cursor-pointer items-center gap-2.5 focus:outline-none',
    className,
  );

  if (to) {
    return (
      <Link to={to} className={sharedClass} aria-label="PREPORA Home">
        {content}
      </Link>
    );
  }

  return (
    <a href={href} className={sharedClass} aria-label="PREPORA Home">
      {content}
    </a>
  );
}

import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cn } from '@/lib/cn';

type ButtonVariant = 'primary' | 'lime' | 'outline' | 'ghost' | 'ivory';
type ButtonSize = 'sm' | 'md' | 'lg';

interface SharedButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
  className?: string;
  children: ReactNode;
}

type ButtonAsButton = SharedButtonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof SharedButtonProps> & {
    href?: undefined;
    to?: undefined;
  };

type ButtonAsAnchor = SharedButtonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof SharedButtonProps> & {
    href: string;
    to?: undefined;
  };

type ButtonAsLink = SharedButtonProps &
  Omit<LinkProps, keyof SharedButtonProps> & {
    to: string;
    href?: undefined;
  };

export type ButtonProps = ButtonAsButton | ButtonAsAnchor | ButtonAsLink;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-teal text-brand-ivory hover:bg-brand-teal-deep focus-visible:ring-brand-teal shadow-sm',
  lime:
    'bg-brand-lime text-brand-teal font-bold hover:bg-brand-lime-hover focus-visible:ring-brand-lime shadow-sm',
  outline:
    'border border-brand-teal/25 bg-transparent text-brand-teal hover:bg-brand-teal/5 hover:border-brand-teal/50 focus-visible:ring-brand-teal',
  ghost:
    'bg-transparent text-brand-charcoal hover:bg-brand-teal/5 hover:text-brand-teal focus-visible:ring-brand-teal',
  ivory:
    'bg-brand-ivory text-brand-teal hover:bg-white focus-visible:ring-brand-ivory shadow-sm',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-sm gap-1.5 rounded-xl',
  md: 'h-11 px-5 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-6 text-base gap-2.5 rounded-2xl',
};

export function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    leftIcon,
    rightIcon,
    fullWidth = false,
    className,
    children,
    ...rest
  } = props;

  const classes = cn(
    'inline-flex cursor-pointer items-center justify-center font-semibold tracking-tight transition-all duration-200 ease-out',
    'hover:-translate-y-0.5 hover:shadow-md',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-ivory',
    'disabled:opacity-50 disabled:pointer-events-none active:translate-y-0 active:scale-[0.98]',
    'motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth && 'w-full',
    className,
  );

  if ('to' in rest && rest.to !== undefined) {
    const { to, ...linkRest } = rest as ButtonAsLink;
    return (
      <Link to={to} className={classes} {...linkRest}>
        {leftIcon}
        <span>{children}</span>
        {rightIcon}
      </Link>
    );
  }

  if ('href' in rest && rest.href !== undefined) {
    const { href, ...anchorRest } = rest as ButtonAsAnchor;
    return (
      <a href={href} className={classes} {...anchorRest}>
        {leftIcon}
        <span>{children}</span>
        {rightIcon}
      </a>
    );
  }

  const buttonRest = rest as ButtonAsButton;
  return (
    <button type={buttonRest.type ?? 'button'} className={classes} {...buttonRest}>
      {leftIcon}
      <span>{children}</span>
      {rightIcon}
    </button>
  );
}

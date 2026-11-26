import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

interface ArrowButtonProps {
  to?: string;
  href?: string;
  onClick?: () => void;
  size?: 'lg' | 'sm';
  variant?: 'light' | 'dark' | 'frosted';
  ariaLabel: string;
  className?: string;
}

/**
 * Architectural rotating squircle aperture button for editorial explore CTAs.
 */
export function ArrowButton({
  to,
  href,
  onClick,
  size = 'lg',
  variant = 'light',
  ariaLabel,
  className = '',
}: ArrowButtonProps) {
  const sizeClass = size === 'lg' ? 'w-20 h-20 rounded-[18px]' : 'w-11 h-11 rounded-[10px]';
  const innerInset = size === 'lg' ? 'inset-2 rounded-[12px]' : 'inset-1 rounded-[7px]';
  const iconClass = size === 'lg' ? 'w-6 h-6' : 'w-4 h-4';

  const variantClass = {
    light: 'bg-ochre-500 text-brown-900 hover:bg-terracotta-500 hover:text-cream-white',
    dark: 'bg-brown-900 text-cream-white hover:bg-teal-600',
    frosted: 'bg-cream-white/95 text-brown-900 backdrop-blur-sm hover:bg-teal-600 hover:text-cream-white',
  }[variant];

  const classes = [
    'group relative inline-flex items-center justify-center overflow-hidden',
    'transition-all duration-300 ease-editorial',
    'hover:scale-[1.06] active:scale-[0.97]',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-500 focus-visible:ring-offset-2',
    sizeClass,
    variantClass,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute border border-current/25 transition-transform duration-500 ease-editorial group-hover:rotate-45 ${innerInset}`}
      />
      <ArrowUpRight
        className={`relative z-10 ${iconClass} transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 group-hover:-translate-y-0.5`}
        strokeWidth={1.85}
        aria-hidden="true"
      />
    </>
  );

  if (to) {
    return (
      <Link to={to} aria-label={ariaLabel} className={classes}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} aria-label={ariaLabel} className={classes}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} aria-label={ariaLabel} className={classes}>
      {content}
    </button>
  );
}

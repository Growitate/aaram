import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

interface ButtonProps {
  children: React.ReactNode;
  to?: string;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: (e: React.MouseEvent) => void;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'light' | 'dark' | 'outline' | 'terracotta' | 'teal';
  size?: 'default' | 'compact';
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}

/**
 * Tactile sculpted capsule CTA button with nested kinetic arrow badge and full-width color sweep.
 */
export function Button({
  children,
  to,
  href,
  target,
  rel,
  onClick,
  type = 'button',
  variant = 'light',
  size = 'default',
  fullWidth = false,
  disabled = false,
  className = '',
  ariaLabel,
}: ButtonProps) {
  const heightClass = size === 'compact' ? 'h-12 pl-5 pr-1.5 text-xs gap-3.5' : 'h-14 pl-6 pr-2 text-xs sm:text-sm gap-4';
  const badgeSize = size === 'compact' ? 'h-9 w-9' : 'h-10 w-10';

  const styleMap = {
    light: {
      base: 'bg-cream-white text-brown-900 border border-sand-300/70 shadow-[0_8px_24px_-8px_rgba(43,29,20,0.28)] hover:text-cream-white hover:border-terracotta-500',
      wipe: 'bg-terracotta-500',
      badge: 'bg-terracotta-500 text-cream-white group-hover:bg-cream-white group-hover:text-terracotta-500',
    },
    dark: {
      base: 'bg-brown-900 text-cream-white border border-brown-900 shadow-[0_6px_18px_-6px_rgba(43,29,20,0.3)] hover:text-cream-white hover:border-teal-600',
      wipe: 'bg-teal-600',
      badge: 'bg-ochre-500 text-brown-900 group-hover:bg-cream-white group-hover:text-teal-600',
    },
    terracotta: {
      base: 'bg-terracotta-500 text-cream-white border border-terracotta-500 shadow-[0_8px_20px_-6px_rgba(184,76,46,0.4)] hover:border-brown-900',
      wipe: 'bg-brown-900',
      badge: 'bg-cream-white text-terracotta-500 group-hover:bg-ochre-500 group-hover:text-brown-900',
    },
    teal: {
      base: 'bg-teal-600 text-cream-white border border-teal-600 shadow-[0_8px_20px_-6px_rgba(29,92,99,0.35)] hover:text-brown-900 hover:border-ochre-500',
      wipe: 'bg-ochre-500',
      badge: 'bg-cream-white text-teal-600 group-hover:bg-brown-900 group-hover:text-cream-white',
    },
    outline: {
      base: 'bg-brown-900/40 text-cream-white border border-cream-white/45 backdrop-blur-sm hover:border-ochre-500 hover:text-brown-900',
      wipe: 'bg-ochre-500',
      badge: 'bg-cream-white/20 text-cream-white group-hover:bg-brown-900 group-hover:text-ochre-500',
    },
  }[variant];

  const classes = [
    'group relative inline-flex items-center justify-between overflow-hidden rounded-full font-semibold uppercase tracking-[0.14em]',
    'transition-all duration-300 ease-editorial hover:-translate-y-0.5 active:scale-[0.98]',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-500 focus-visible:ring-offset-2',
    'disabled:pointer-events-none disabled:opacity-50 select-none',
    heightClass,
    styleMap.base,
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 origin-left scale-x-0 rounded-full transition-transform duration-300 ease-editorial group-hover:scale-x-100 ${styleMap.wipe}`}
      />

      <span className="relative z-10 whitespace-nowrap transition-transform duration-300 ease-editorial group-hover:translate-x-0.5">
        {children}
      </span>

      <span
        aria-hidden="true"
        className={`relative z-10 flex shrink-0 items-center justify-center rounded-full transition-all duration-300 ease-editorial group-hover:rotate-12 group-hover:scale-105 ${badgeSize} ${styleMap.badge}`}
      >
        <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
      </span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} aria-label={ariaLabel} onClick={onClick}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined)}
        className={classes}
        aria-label={ariaLabel}
        onClick={onClick}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classes}
      aria-label={ariaLabel}
    >
      {content}
    </button>
  );
}

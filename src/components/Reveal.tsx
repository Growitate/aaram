import React from 'react';
import { motion } from 'framer-motion';
import { EDITORIAL_EASE, useReducedMotionConfig } from '../hooks/useReducedMotionConfig';

interface FadeUpProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
}

export function FadeUp({
  children,
  delay = 0,
  duration = 0.5,
  className = '',
}: FadeUpProps) {
  const prefersReduced = useReducedMotionConfig();

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 40 }}
      whileInView={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: prefersReduced ? 0.2 : duration, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface LineRevealProps {
  lines: string[];
  delay?: number;
  stagger?: number;
  lineClassName?: string;
  className?: string;
}

export function LineReveal({
  lines,
  delay = 0,
  stagger = 0.12,
  lineClassName = '',
  className = '',
}: LineRevealProps) {
  const prefersReduced = useReducedMotionConfig();

  return (
    <span className={`block ${className}`}>
      {lines.map((line, index) => (
        <span key={`${line}-${index}`} className="block overflow-hidden">
          <motion.span
            className={`block ${lineClassName}`}
            initial={prefersReduced ? { opacity: 0 } : { y: '100%', opacity: 0.9 }}
            animate={prefersReduced ? { opacity: 1 } : { y: '0%', opacity: 1 }}
            transition={{
              duration: prefersReduced ? 0.25 : 0.9,
              delay: prefersReduced ? 0 : delay + index * stagger,
              ease: EDITORIAL_EASE,
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

interface ClipRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export function ClipReveal({ children, delay = 0, className = '' }: ClipRevealProps) {
  const prefersReduced = useReducedMotionConfig();

  return (
    <motion.div
      initial={
        prefersReduced
          ? { opacity: 0 }
          : { clipPath: 'inset(0 100% 0 0)', opacity: 0.95 }
      }
      whileInView={
        prefersReduced
          ? { opacity: 1 }
          : { clipPath: 'inset(0 0% 0 0)', opacity: 1 }
      }
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: prefersReduced ? 0.25 : 0.9, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

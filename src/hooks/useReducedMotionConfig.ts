import { useReducedMotion } from 'framer-motion';

export function useReducedMotionConfig(): boolean {
  const prefersReduced = useReducedMotion();
  return Boolean(prefersReduced);
}

export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

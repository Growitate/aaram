import { useEffect } from 'react';
import Lenis from 'lenis';
import { useReducedMotionConfig } from './useReducedMotionConfig';

export function useLenis(paused = false) {
  const prefersReducedMotion = useReducedMotionConfig();

  useEffect(() => {
    if (prefersReducedMotion || paused) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [prefersReducedMotion, paused]);
}

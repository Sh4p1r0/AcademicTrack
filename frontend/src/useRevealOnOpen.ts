import { useEffect, type RefObject } from 'react';

export function useRevealOnOpen<T extends HTMLElement>(ref: RefObject<T | null>, active = true) {
  useEffect(() => {
    if (!active) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const frame = requestAnimationFrame(() => {
      ref.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
    });
    return () => cancelAnimationFrame(frame);
  }, [ref, active]);
}

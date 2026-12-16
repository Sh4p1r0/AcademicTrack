import { useEffect, type RefObject } from 'react';

export function useRevealOnOpen<T extends HTMLElement>(ref: RefObject<T | null>, active = true) {
  useEffect(() => {
    if (!active) return;
    const frame = requestAnimationFrame(() => {
      ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    return () => cancelAnimationFrame(frame);
  }, [ref, active]);
}

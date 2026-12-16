import { useEffect, useRef } from 'react';
import { academicNumber } from '../academicNumber';

interface AnimatedNumberProps {
  value: number | string | null | undefined;
  decimals?: number;
  suffix?: string;
}

const DURATION_MS = 320;

export function AnimatedNumber({ value, decimals = 2, suffix = '' }: AnimatedNumberProps) {
  const target = academicNumber(value);
  const formatted = `${target.toFixed(decimals)}${suffix}`;
  const spanRef = useRef<HTMLSpanElement>(null);
  const previousRef = useRef(target);

  useEffect(() => {
    const node = spanRef.current;
    const from = previousRef.current;
    if (!node || from === target) {
      previousRef.current = target;
      return;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      previousRef.current = target;
      node.textContent = `${target.toFixed(decimals)}${suffix}`;
      return;
    }

    let frame = 0;
    const start = performance.now();

    function step(now: number) {
      const progress = Math.min(1, (now - start) / DURATION_MS);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = from + (target - from) * eased;
      if (spanRef.current) {
        spanRef.current.textContent = `${current.toFixed(decimals)}${suffix}`;
      }
      if (progress < 1) {
        frame = requestAnimationFrame(step);
      } else {
        previousRef.current = target;
        if (spanRef.current) {
          spanRef.current.textContent = `${target.toFixed(decimals)}${suffix}`;
        }
      }
    }

    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      previousRef.current = target;
    };
  }, [target, decimals, suffix]);

  return <span ref={spanRef}>{formatted}</span>;
}

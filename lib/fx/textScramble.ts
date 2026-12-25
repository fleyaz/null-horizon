'use client';

import { useEffect, useRef, type RefObject } from 'react';

export const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/<>[]';

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Electronic signal decode: progressively locks characters from left to right.
 * Cancels any in-flight frame on the same element and snaps immediately when
 * reduced motion is requested.
 */
export function scrambleText(
  element: HTMLElement | null,
  finalText?: string,
  duration = 340
): void {
  if (!element) return;

  const target = finalText ?? element.dataset.text ?? element.textContent ?? '';

  const previous = Number(element.dataset.raf ?? 0);
  if (previous) cancelAnimationFrame(previous);
  delete element.dataset.raf;

  element.dataset.text = target;

  if (prefersReducedMotion()) {
    element.textContent = target;
    return;
  }

  const chars = [...target];
  const started = performance.now();

  const frame = (now: number) => {
    const progress = Math.min(1, (now - started) / duration);
    const resolved = Math.floor(progress * chars.length);
    element.textContent = chars
      .map((char, index) => {
        if (/\s/.test(char) || index < resolved) return char;
        return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
      })
      .join('');

    if (progress < 1) {
      element.dataset.raf = String(requestAnimationFrame(frame));
    } else {
      delete element.dataset.raf;
      element.textContent = target;
    }
  };

  element.dataset.raf = String(requestAnimationFrame(frame));
}

/**
 * Replays the scramble whenever `text` changes and returns a ref to attach
 * to the animated element. The element keeps rendering `text` as its React
 * children so SSR output stays intact.
 */
export function useTextScramble<T extends HTMLElement = HTMLElement>(
  text: string,
  duration = 340
): RefObject<T | null> {
  const ref = useRef<T>(null);

  useEffect(() => {
    scrambleText(ref.current, text, duration);
  }, [text, duration]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    return () => {
      const raf = Number(element.dataset.raf ?? 0);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return ref;
}

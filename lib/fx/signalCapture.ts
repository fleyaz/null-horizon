'use client';

import { useEffect, useState } from 'react';

const GLYPHS = '∂∑∫√∞≈≠±×÷∈∉⊂⊃→↦λσβεθπΔ∇⊗⊕01::/|\\{}[]()';

const DURATION_MS = 420;
const FRAME_INTERVAL_MS = 46;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export interface SignalCaptureState {
  capturing: boolean;
  glitch: string;
  x: number;
  y: number;
  opacity: number;
  skew: number;
  scanY: number;
  scanVisible: boolean;
}

const SETTLED: SignalCaptureState = {
  capturing: false,
  glitch: '',
  x: 0,
  y: 0,
  opacity: 1,
  skew: 0,
  scanY: 50,
  scanVisible: false,
};

/**
 * Signal-capture reveal: while active, returns corrupted glyph bursts with
 * slight positional/opacity jitter that settles to a clean frame. Snapshots
 * immediately when reduced motion is requested.
 */
export function useSignalCapture(trigger: string): SignalCaptureState {
  const [state, setState] = useState<SignalCaptureState>(SETTLED);

  useEffect(() => {
    if (!trigger || prefersReducedMotion()) {
      setState(SETTLED);
      return;
    }

    const started = performance.now();
    let lastFrame = -Infinity;
    let raf = 0;

    const frame = (now: number) => {
      const elapsed = now - started;
      if (elapsed >= DURATION_MS) {
        setState(SETTLED);
        return;
      }
      if (now - lastFrame >= FRAME_INTERVAL_MS) {
        lastFrame = now;
        const length = 14 + Math.floor(Math.random() * 12);
        let glitch = '';
        for (let i = 0; i < length; i++) {
          glitch += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        setState({
          capturing: true,
          glitch,
          x: (Math.random() - 0.5) * 12,
          y: (Math.random() - 0.5) * 7,
          opacity: 0.5 + Math.random() * 0.45,
          skew: (Math.random() - 0.5) * 4,
          scanY: 12 + Math.random() * 76,
          scanVisible: Math.random() > 0.3,
        });
      }
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [trigger]);

  return state;
}

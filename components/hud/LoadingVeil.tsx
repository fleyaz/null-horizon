'use client';

import { useEffect, useState } from 'react';
import { abyssStore } from '@/lib/state/abyssStore';
import { useAbyssState } from './useAbyssState';

export default function LoadingVeil() {
  const { isReady, loadProgress } = useAbyssState();
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => abyssStore.markReady(), 3500);
    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (!isReady) return;
    const timeoutId = window.setTimeout(() => setGone(true), 700);
    return () => window.clearTimeout(timeoutId);
  }, [isReady]);

  if (gone) return null;

  const progress = Math.min(100, Math.max(0, loadProgress));

  return (
    <div
      aria-hidden={isReady}
      className={`fixed inset-0 z-[60] flex flex-col items-center justify-center gap-7 bg-[#030508] px-6 transition-opacity duration-700 ease-out motion-reduce:transition-none ${
        isReady ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(125,211,252,0.07),transparent_62%)]" />

      <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-signal/20">
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-signal/40">
          <span className="h-1.5 w-1.5 rounded-full bg-signal shadow-[0_0_14px_#7DD3FC]" />
        </div>
      </div>

      <div className="relative text-center">
        <p className="font-display text-2xl font-light tracking-[0.36em] text-ink sm:text-3xl">
          NULL HORIZON
        </p>
        <p className="mt-2 font-mono text-[9px] tracking-[0.32em] text-ink/40">
          MATHEMATICAL OBSERVATORY
        </p>
      </div>

      <div className="relative w-full max-w-[240px]">
        <div className="flex items-baseline justify-between font-mono text-[9px] uppercase tracking-[0.2em] tabular-nums text-ink/40">
          <span>{isReady ? 'SIGNAL LOCKED' : 'DECODING SIGNAL'}</span>
          <span className="text-signal">{String(progress).padStart(3, '0')}</span>
        </div>
        <div className="mt-2 h-px w-full overflow-hidden bg-ink/10">
          <div
            className="h-full bg-signal transition-[width] duration-500 ease-out motion-reduce:transition-none"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 text-center font-mono text-[8px] uppercase tracking-[0.22em] text-ink/25">
          Z → Z² + C · POST-HUMAN MATHEMATICAL SANCTUM
        </p>
      </div>
    </div>
  );
}

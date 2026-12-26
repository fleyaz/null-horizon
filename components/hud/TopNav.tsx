'use client';

import { useEffect } from 'react';
import { abyssAudio } from '@/lib/audio/abyssAudio';
import { useTextScramble } from '@/lib/fx/textScramble';
import { useAbyssState } from './useAbyssState';

export default function TopNav() {
  const state = useAbyssState();
  const presetRef = useTextScramble<HTMLSpanElement>(state.cameraPreset);

  useEffect(() => {
    abyssAudio.init();
    return () => abyssAudio.dispose();
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-start justify-between gap-4 px-4 py-4 sm:px-8 sm:py-6">
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex items-baseline gap-2.5">
          <span className="font-display text-lg font-medium leading-none tracking-[0.24em] text-ink sm:text-xl">
            FRACTAL ABYSS
          </span>
          <span className="font-mono text-[9px] tracking-[0.3em] text-signal/60">
            深渊分形井
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[9px] uppercase tracking-[0.2em] tabular-nums text-ink/40">
          <span>X 00.000</span>
          <span className="text-ink/15">/</span>
          <span>Y −13.00</span>
          <span className="text-ink/15">/</span>
          <span>Z 00.000</span>
          <span className="text-ink/15">/</span>
          <span ref={presetRef} className="text-signal/75">
            {state.cameraPreset}
          </span>
        </div>
      </div>
    </header>
  );
}

'use client';

import { useEffect } from 'react';
import { abyssStore } from '@/lib/state/abyssStore';
import { useTextScramble } from '@/lib/fx/textScramble';
import { useAbyssState } from './useAbyssState';

const AXIOMS = [
  { index: '01', text: '结构先于观测而存在。方程不因被注视而改写。' },
  { index: '02', text: '混沌并非失序，而是尚未展开的秩序。' },
  { index: '03', text: '观测者退场之后，形式依然自洽。' },
];

const STACK = [
  'NEXT.JS',
  'REACT',
  'THREE.JS',
  'GLSL',
  'POSTPROCESSING',
  'TAILWIND CSS',
  'LIL-GUI',
];

export default function AxiomModal() {
  const state = useAbyssState();
  const open = state.activeSection === 'AXIOM';
  const titleRef = useTextScramble<HTMLHeadingElement>(
    open ? 'ETERNAL INVARIANT' : ''
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') abyssStore.setSection('SANCTUM');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="axiom-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <button
        type="button"
        aria-label="Close axiom"
        onClick={() => abyssStore.setSection('SANCTUM')}
        className="absolute inset-0 cursor-default bg-[#030508]/70 backdrop-blur-sm"
      />

      <div className="relative max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto rounded-lg border border-ink/10 bg-[#060a10]/95 p-6 shadow-[0_40px_120px_rgba(0,0,0,0.7)] sm:p-9">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-signal/70">
              AXIOM // 无人永恒真理
            </span>
            <h2
              id="axiom-title"
              ref={titleRef}
              className="mt-3 font-display text-4xl font-light leading-tight tracking-[0.08em] text-ink sm:text-5xl"
            >
              ETERNAL INVARIANT
            </h2>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/45">
              NO OBSERVER · NO WITNESS · ONLY STRUCTURE
            </p>
          </div>
          <button
            type="button"
            onClick={() => abyssStore.setSection('SANCTUM')}
            aria-label="Close axiom modal"
            className="shrink-0 rounded-full border border-ink/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-ink/45 transition-colors hover:border-ink/25 hover:text-ink/85 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/60"
          >
            CLOSE
          </button>
        </div>

        <div className="mt-7 space-y-4">
          {AXIOMS.map((axiom) => (
            <div key={axiom.index} className="flex gap-4 border-t border-ink/10 pt-4">
              <span className="font-mono text-[10px] tabular-nums tracking-[0.18em] text-signal/60">
                {axiom.index}
              </span>
              <p className="text-[13px] leading-7 text-ink/75">{axiom.text}</p>
            </div>
          ))}
        </div>

        <p className="mt-6 font-display text-lg font-light leading-relaxed tracking-wide text-ink/55">
          The abyss does not remember. It only remains consistent.
        </p>

        <div className="mt-7 border-t border-ink/10 pt-4">
          <span className="font-mono text-[8px] uppercase tracking-[0.24em] text-ink/35">
            INSTRUMENTATION
          </span>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {STACK.map((item) => (
              <span
                key={item}
                className="rounded-full border border-ink/10 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

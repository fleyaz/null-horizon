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
  const open = state.activeSection === 'AXIOM' && state.axiomOpen;
  const titleRef = useTextScramble<HTMLHeadingElement>(
    open ? 'ETERNAL INVARIANT' : ''
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') abyssStore.dismissAxiom();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (!open) return null;

  return (
    <section
      aria-label="Axiom inscription"
      className="pointer-events-none fixed inset-0 z-40"
    >
      <div className="absolute left-5 right-5 top-[16%] sm:left-auto sm:right-[clamp(24px,5vw,96px)] sm:top-1/2 sm:w-[min(44vw,640px)] sm:-translate-y-1/2">
        {/* Faint radial scrim only — the singularity scene stays visible through the inscription */}
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-x-16 -inset-y-20 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(3,5,8,0.9)_0%,rgba(3,5,8,0.66)_48%,transparent_82%)]"
        />

        <div className="flex items-center justify-between gap-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-signal/75 [text-shadow:0_0_14px_rgba(3,5,8,0.95)]">
            AXIOM // 无人永恒真理
          </span>
          <button
            type="button"
            onClick={() => abyssStore.dismissAxiom()}
            aria-label="Hide axiom inscription"
            className="pointer-events-auto font-mono text-[10px] uppercase tracking-[0.2em] text-ink/55 transition-colors hover:text-signal focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/60 [text-shadow:0_0_12px_rgba(3,5,8,0.95)]"
          >
            [ HIDE ]
          </button>
        </div>

        <h2
          id="axiom-title"
          ref={titleRef}
          className="mt-4 font-display text-[clamp(2rem,7vw,3rem)] font-light leading-[1.05] tracking-[0.08em] text-ink [text-shadow:0_0_24px_rgba(3,5,8,0.9)] sm:text-[clamp(2.4rem,4.2vw,4.2rem)]"
        >
          ETERNAL INVARIANT
        </h2>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-ink/45 [text-shadow:0_0_12px_rgba(3,5,8,0.95)]">
          NO OBSERVER · NO WITNESS · ONLY STRUCTURE
        </p>

        <div className="mt-7 space-y-5">
          {AXIOMS.map((axiom) => (
            <div key={axiom.index} className="flex gap-4">
              <span className="mt-1 shrink-0 font-mono text-[10px] tabular-nums tracking-[0.18em] text-signal/60 [text-shadow:0_0_12px_rgba(3,5,8,0.95)]">
                {axiom.index}
              </span>
              <p className="font-display text-[clamp(1.05rem,1.55vw,1.35rem)] font-light leading-relaxed tracking-[0.14em] text-ink/85 [text-shadow:0_0_18px_rgba(3,5,8,0.95)]">
                {axiom.text}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-7 font-display text-[clamp(1.05rem,1.6vw,1.35rem)] font-light leading-relaxed tracking-[0.06em] text-ink/60 [text-shadow:0_0_18px_rgba(3,5,8,0.95)]">
          The abyss does not remember. It only remains consistent.
        </p>

        <div className="mt-6 font-mono text-[9px] uppercase tracking-[0.2em] text-ink/35 [text-shadow:0_0_12px_rgba(3,5,8,0.95)]">
          {STACK.join(' · ')}
        </div>
      </div>
    </section>
  );
}

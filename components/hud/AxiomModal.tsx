'use client';

import { useEffect } from 'react';
import { abyssStore } from '@/lib/state/abyssStore';
import { useTextScramble } from '@/lib/fx/textScramble';
import { useAbyssState } from './useAbyssState';

const AXIOMS = [
  { index: '01', text: 'An isolated singularity has three fates: it can be filled, it can diverge, or it can refuse both.' },
  { index: '02', text: 'Around an essential singularity, values come arbitrarily close to every complex number.' },
  { index: '03', text: 'Picard: in every punctured neighborhood, at most one value is omitted; the rest recur infinitely.' },
];

const FOOTER = [
  'CASORATI–WEIERSTRASS',
  'PICARD',
  'LAURENT SERIES',
  'PUNCTURED NEIGHBORHOOD',
];

export default function AxiomModal() {
  const state = useAbyssState();
  const open = state.activeSection === 'AXIOM' && state.axiomOpen;
  const titleRef = useTextScramble<HTMLHeadingElement>(
    open ? 'ESSENTIAL SINGULARITY' : ''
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
            AXIOM // 本性奇点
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
          ESSENTIAL SINGULARITY
        </h2>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-ink/45 [text-shadow:0_0_12px_rgba(3,5,8,0.95)]">
          NOT REMOVABLE · NOT A POLE · NO LIMIT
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
          At the bottom, no limit exists. At most one value never arrives.
        </p>

        <div className="mt-6 font-mono text-[9px] uppercase tracking-[0.2em] text-ink/35 [text-shadow:0_0_12px_rgba(3,5,8,0.95)]">
          {FOOTER.join(' · ')}
        </div>
      </div>
    </section>
  );
}

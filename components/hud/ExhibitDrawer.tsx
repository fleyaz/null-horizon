'use client';

import { exhibits } from '@/lib/data/exhibits';
import { abyssStore } from '@/lib/state/abyssStore';
import { useTextScramble } from '@/lib/fx/textScramble';
import { useAbyssState } from './useAbyssState';

export default function ExhibitDrawer() {
  const state = useAbyssState();
  const open = state.activeSection === 'ARCHIVE' && state.activeExhibitId !== null;
  const index = exhibits.findIndex((item) => item.id === state.activeExhibitId);
  const active = index >= 0 ? exhibits[index] : null;
  const titleRef = useTextScramble<HTMLHeadingElement>(open && active ? active.title : '');

  if (!open || !active) return null;

  const prev = exhibits[(index - 1 + exhibits.length) % exhibits.length];
  const next = exhibits[(index + 1) % exhibits.length];

  return (
    <aside
      aria-label={`Exhibit ${active.code}: ${active.title}`}
      className="fixed right-4 top-[76px] bottom-4 z-40 flex w-[min(calc(100vw-2rem),360px)] flex-col overflow-hidden rounded-lg border border-ink/10 bg-[#070b12]/80 shadow-[0_24px_80px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:right-8 sm:top-24 sm:bottom-8"
    >
      <div className="flex items-center justify-between border-b border-ink/10 px-5 py-3">
        <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-signal/75">
          {active.code} · {String(index + 1).padStart(2, '0')} /{' '}
          {String(exhibits.length).padStart(2, '0')}
        </span>
        <button
          type="button"
          onClick={() => abyssStore.selectExhibit(null)}
          aria-label="Close exhibit drawer"
          className="rounded-full border border-ink/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-ink/45 transition-colors hover:border-ink/25 hover:text-ink/85 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/60"
        >
          CLOSE
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5">
        <h2
          ref={titleRef}
          className="break-words font-display text-3xl font-light leading-tight tracking-[0.06em] text-ink"
        >
          {active.title}
        </h2>
        <p className="mt-2 font-mono text-[10px] tracking-[0.16em] text-ink/45">
          {active.subtitle}
        </p>

        <div className="mt-5 rounded-md border border-signal/20 bg-signal/[0.04] px-4 py-3">
          <span className="font-mono text-[8px] uppercase tracking-[0.24em] text-signal/60">
            CORE IDENTITY
          </span>
          <p className="mt-2 whitespace-pre-line break-words font-mono text-[12px] leading-relaxed text-signal">
            {active.formula}
          </p>
        </div>

        <p className="mt-5 text-[13px] leading-7 text-ink/70">{active.summary}</p>

        <div className="mt-5 flex flex-wrap gap-1.5">
          {active.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-ink/10 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-ink/10 px-5 py-3">
        <button
          type="button"
          onClick={() => abyssStore.selectExhibit(prev.id)}
          className="flex flex-1 flex-col gap-0.5 rounded-md border border-ink/10 px-3 py-2 text-left transition-colors hover:border-signal/30 hover:bg-signal/[0.05] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/60"
        >
          <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-ink/35">
            PREV SHARD
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink/70">
            {prev.code} · {prev.title}
          </span>
        </button>
        <button
          type="button"
          onClick={() => abyssStore.selectExhibit(next.id)}
          className="flex flex-1 flex-col gap-0.5 rounded-md border border-ink/10 px-3 py-2 text-right transition-colors hover:border-signal/30 hover:bg-signal/[0.05] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/60"
        >
          <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-ink/35">
            NEXT SHARD
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink/70">
            {next.code} · {next.title}
          </span>
        </button>
      </div>
    </aside>
  );
}

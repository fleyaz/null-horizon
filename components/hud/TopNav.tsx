'use client';

import { useEffect } from 'react';
import { abyssAudio } from '@/lib/audio/abyssAudio';
import { abyssStore, type NavSection } from '@/lib/state/abyssStore';
import { scrambleText, useTextScramble } from '@/lib/fx/textScramble';
import { useAbyssState } from './useAbyssState';

const NAV_ITEMS: NavSection[] = ['SANCTUM', 'ARCHIVE', 'AXIOM'];

function NavPill({ item, active }: { item: NavSection; active: boolean }) {
  const labelRef = useTextScramble<HTMLSpanElement>(item);
  const replay = () => scrambleText(labelRef.current, item);

  return (
    <button
      type="button"
      onClick={() => abyssStore.setSection(item)}
      onPointerEnter={replay}
      onFocus={replay}
      aria-current={active ? 'page' : undefined}
      className={`rounded-full border px-3 py-1.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/60 ${
        active
          ? 'border-signal/35 bg-signal/10 text-signal'
          : 'border-transparent text-ink/50 hover:text-ink/90'
      }`}
    >
      <span
        ref={labelRef}
        className="block font-mono text-[10px] leading-none tracking-[0.24em] tabular-nums"
      >
        {item}
      </span>
    </button>
  );
}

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

      <nav
        aria-label="Primary"
        className="pointer-events-auto flex shrink-0 items-center gap-0.5 rounded-full border border-ink/10 bg-[#070b12]/70 p-1 backdrop-blur-md"
      >
        {NAV_ITEMS.map((item) => (
          <NavPill key={item} item={item} active={state.activeSection === item} />
        ))}
        <span aria-hidden className="mx-0.5 h-3 w-px bg-ink/10" />
        <button
          type="button"
          data-sound-toggle
          aria-pressed={state.soundEnabled}
          aria-label={state.soundEnabled ? 'Mute ambient sound' : 'Enable ambient sound'}
          title={state.soundEnabled ? 'Ambient sound on — click to mute' : 'Ambient sound off — click to enable'}
          onClick={() => abyssStore.setSoundEnabled(!state.soundEnabled)}
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/60 ${
            state.soundEnabled
              ? 'border-signal/35 bg-signal/10 text-signal'
              : 'border-transparent text-ink/50 hover:text-ink/90'
          }`}
        >
          <span
            aria-hidden
            className={`h-1 w-1 rounded-full transition-colors duration-200 ${
              state.soundEnabled ? 'bg-signal' : 'bg-ink/25'
            }`}
          />
          <span className="block font-mono text-[10px] leading-none tracking-[0.24em]">
            SOUND
          </span>
        </button>
      </nav>
    </header>
  );
}

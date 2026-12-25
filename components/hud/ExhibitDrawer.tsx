'use client';

import { useEffect, useMemo, useState } from 'react';
import katex from 'katex';
import { exhibits } from '@/lib/data/exhibits';
import { abyssStore } from '@/lib/state/abyssStore';
import { useTextScramble } from '@/lib/fx/textScramble';
import { useSignalCapture } from '@/lib/fx/signalCapture';
import { useAbyssState } from './useAbyssState';

function formulaFontSize(formula: string): string {
  const longestLine = Math.max(
    ...formula.split('\\\\').map((line) => line.length)
  );
  if (longestLine <= 24) return 'clamp(2.3rem, 5vw, 4.6rem)';
  if (longestLine <= 72) return 'clamp(1.35rem, 2.7vw, 2.45rem)';
  return 'clamp(0.85rem, 1.55vw, 1.5rem)';
}

export default function ExhibitDrawer() {
  const state = useAbyssState();
  const open = state.activeSection === 'ARCHIVE' && state.activeExhibitId !== null;
  const index = exhibits.findIndex((item) => item.id === state.activeExhibitId);
  const active = index >= 0 ? exhibits[index] : null;
  const activeId = active?.id ?? null;

  const [showDetail, setShowDetail] = useState(false);
  useEffect(() => {
    setShowDetail(false);
  }, [activeId]);

  const codeLabel = active
    ? `${active.code} · ${String(index + 1).padStart(2, '0')} / ${String(exhibits.length).padStart(2, '0')}`
    : '';
  const codeRef = useTextScramble<HTMLSpanElement>(codeLabel);
  const capture = useSignalCapture(activeId ?? '');

  const formulaHtml = useMemo(
    () =>
      active
        ? katex.renderToString(active.formula, {
            displayMode: true,
            throwOnError: false,
            strict: 'ignore',
            output: 'htmlAndMathml',
          })
        : '',
    [active]
  );

  if (!open || !active) return null;

  const prev = exhibits[(index - 1 + exhibits.length) % exhibits.length];
  const next = exhibits[(index + 1) % exhibits.length];

  return (
    <aside
      aria-label={`Exhibit ${active.code}: ${active.title}`}
      className="fixed left-5 right-5 top-[18%] z-40 sm:left-auto sm:right-8 sm:top-1/2 sm:w-[min(44vw,640px)] sm:-translate-y-1/2 lg:right-[clamp(24px,7vw,120px)]"
    >
      {/* Faint radial scrim only — no panel, border, or blur */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-8 -inset-y-12 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(3,5,8,0.72)_0%,rgba(3,5,8,0.34)_46%,transparent_72%)]"
      />

      <div className="flex items-center justify-between gap-4">
        <span
          ref={codeRef}
          className="font-mono text-[9px] uppercase tracking-[0.26em] text-signal/80 [text-shadow:0_0_14px_rgba(3,5,8,0.95)]"
        >
          {codeLabel}
        </span>
        <div className="flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.2em] [text-shadow:0_0_12px_rgba(3,5,8,0.95)]">
          <button
            type="button"
            onClick={() => setShowDetail((value) => !value)}
            aria-expanded={showDetail}
            aria-controls="stele-detail"
            aria-label="Toggle extended note"
            className={`transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/60 ${
              showDetail ? 'text-signal' : 'text-ink/70 hover:text-signal'
            }`}
          >
            [ ? ]
          </button>
          <button
            type="button"
            onClick={() => abyssStore.selectExhibit(null)}
            aria-label="Close exhibit stele"
            className="text-ink/70 transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/60"
          >
            CLOSE
          </button>
        </div>
      </div>

      <div className="relative mt-5">
        <div
          className="stele-formula overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden transition-opacity duration-150"
          style={{
            fontSize: formulaFontSize(active.formula),
            opacity: capture.capturing ? 0.14 : 1,
          }}
          aria-label={`${active.title} formula`}
          dangerouslySetInnerHTML={{ __html: formulaHtml }}
        />
        {capture.capturing && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
          >
            <span
              className="whitespace-nowrap font-mono text-[clamp(1rem,2vw,1.6rem)] tracking-[0.18em] text-signal"
              style={{
                transform: `translate(${capture.x}px, ${capture.y}px) skewX(${capture.skew}deg)`,
                opacity: capture.opacity,
                textShadow: '0 0 18px rgba(125,211,252,0.45)',
              }}
            >
              {capture.glitch}
            </span>
            {capture.scanVisible && (
              <span
                className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-signal/80 to-transparent"
                style={{
                  top: `${capture.scanY}%`,
                  boxShadow: '0 0 12px rgba(125,211,252,0.6)',
                }}
              />
            )}
          </div>
        )}
      </div>

      <p className="mt-4 font-display text-[clamp(1.05rem,1.6vw,1.4rem)] font-light tracking-[0.14em] text-ink/85 [text-shadow:0_0_18px_rgba(3,5,8,0.95)]">
        {active.oracle}
      </p>

      {showDetail && (
        <div id="stele-detail" className="mt-5 max-w-[52ch] space-y-3">
          <p className="text-[12px] leading-6 text-ink/60 [text-shadow:0_0_14px_rgba(3,5,8,0.95)]">
            {active.detail}
          </p>
          <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[8px] uppercase tracking-[0.16em] text-ink/35">
            {active.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-7 flex items-center justify-between gap-4 font-mono text-[9px] uppercase tracking-[0.18em] [text-shadow:0_0_12px_rgba(3,5,8,0.95)]">
        <button
          type="button"
          onClick={() => abyssStore.selectExhibit(prev.id)}
          aria-label={`Previous exhibit: ${prev.code} ${prev.title}`}
          className="text-ink/70 transition-colors hover:text-signal focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/60"
        >
          ← {prev.code}
        </button>
        <span className="tabular-nums text-ink/35">
          {String(index + 1).padStart(2, '0')} / {String(exhibits.length).padStart(2, '0')}
        </span>
        <button
          type="button"
          onClick={() => abyssStore.selectExhibit(next.id)}
          aria-label={`Next exhibit: ${next.code} ${next.title}`}
          className="text-ink/70 transition-colors hover:text-signal focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/60"
        >
          {next.code} →
        </button>
      </div>
    </aside>
  );
}

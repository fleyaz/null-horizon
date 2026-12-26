'use client';

import { useEffect, useState } from 'react';
import type { CameraPresetId } from '@/lib/config/sceneConfig';
import { abyssStore } from '@/lib/state/abyssStore';
import { scrambleText, useTextScramble } from '@/lib/fx/textScramble';
import { useAbyssState } from './useAbyssState';

interface CameraMeta {
  id: CameraPresetId;
  code: string;
  label: string;
}

const CAMERAS: CameraMeta[] = [
  { id: 'VOID', code: 'CAM_01', label: 'VOID' },
  { id: 'MANDELBROT', code: 'CAM_02', label: 'MANDELBROT' },
  { id: 'BIFURCATION', code: 'CAM_03', label: 'BIFURCATION' },
  { id: 'ARCHIVE', code: 'CAM_04', label: 'ARCHIVE' },
  { id: 'SINGULARITY', code: 'CAM_05', label: 'SINGULARITY' },
  { id: 'ZENITH', code: 'CAM_06', label: 'ZENITH' },
];


function SoundButton({ enabled, compact = false }: { enabled: boolean; compact?: boolean }) {
  return (
    <button
      type="button"
      data-sound-toggle
      aria-pressed={enabled}
      aria-label={enabled ? 'Mute ambient sound' : 'Enable ambient sound'}
      title={enabled ? 'Ambient sound on — click to mute' : 'Ambient sound off — click to enable'}
      onClick={() => abyssStore.setSoundEnabled(!enabled)}
      className={`flex items-center gap-1.5 rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/60 ${
        compact ? 'px-2 py-1.5' : 'px-2 py-1'
      } ${
        enabled
          ? 'border-signal/35 bg-signal/10 text-signal'
          : 'border-transparent text-ink/50 hover:text-ink/90'
      }`}
    >
      <span
        aria-hidden
        className={`h-1 w-1 rounded-full transition-colors duration-200 ${
          enabled ? 'bg-signal' : 'bg-ink/25'
        }`}
      />
      <span
        className={`block font-mono leading-none tracking-[0.18em] ${
          compact ? 'text-[9px]' : 'text-[9px]'
        }`}
      >
        SOUND
      </span>
    </button>
  );
}

function CameraButton({ camera, active }: { camera: CameraMeta; active: boolean }) {
  const labelRef = useTextScramble<HTMLSpanElement>(camera.label);
  const replay = () => scrambleText(labelRef.current, camera.label);

  const select = () => {
    if (camera.id === 'ARCHIVE' && abyssStore.getState().activeExhibitId === null) {
      abyssStore.selectExhibit('logistic-mandelbrot');
    } else {
      abyssStore.setCameraPreset(camera.id);
    }
  };

  return (
    <button
      type="button"
      onClick={select}
      onPointerEnter={replay}
      onFocus={replay}
      aria-pressed={active}
      className={`flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/60 ${
        active
          ? 'border-signal/30 bg-signal/[0.08] text-signal'
          : 'border-ink/[0.06] bg-ink/[0.02] text-ink/55 hover:border-ink/15 hover:text-ink/85'
      }`}
    >
      <span
        className={`font-mono text-[9px] tracking-[0.16em] tabular-nums ${
          active ? 'text-signal/70' : 'text-ink/30'
        }`}
      >
        {camera.code}
      </span>
      <span ref={labelRef} className="font-mono text-[10px] uppercase tracking-[0.18em]">
        {camera.label}
      </span>
    </button>
  );
}

export default function ControlDock() {
  const state = useAbyssState();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (window.innerWidth < 760) setCollapsed(true);
  }, []);

  const activeCamera =
    CAMERAS.find((camera) => camera.id === state.cameraPreset) ?? CAMERAS[0];
  const statusRef = useTextScramble<HTMLSpanElement>(
    `${activeCamera.code} · ${activeCamera.label}`
  );
  const morphValue = state.morphOverride ?? state.morphCurrent;
  const isManual = state.morphOverride !== null;

  if (collapsed) {
    return (
      <section
        aria-label="Control deck collapsed"
        className="pointer-events-auto fixed bottom-4 left-4 z-50 sm:bottom-8 sm:left-8"
      >
        <div className="flex items-center gap-1 rounded-full border border-ink/10 bg-[#070b12]/75 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            aria-expanded={false}
            aria-label="Show control deck"
            className="flex items-center gap-2 rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink/70 transition-colors hover:border-signal/30 hover:text-signal focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/60"
          >
            <span className="text-signal/80">{activeCamera.code}</span>
            <span ref={statusRef} className="hidden max-w-[34vw] truncate sm:inline">
              {activeCamera.label}
            </span>
            <span aria-hidden className="text-ink/40">
              ▾
            </span>
          </button>
          <SoundButton enabled={state.soundEnabled} compact />
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Control deck"
      className="pointer-events-auto fixed bottom-4 left-4 z-50 w-[292px] max-w-[calc(100vw-2rem)] rounded-lg border border-ink/10 bg-[#070b12]/80 p-3 backdrop-blur-md sm:bottom-8 sm:left-8"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-ink/40">
          CONTROL DECK
        </span>
        <div className="flex items-center gap-1.5">
          <SoundButton enabled={state.soundEnabled} />
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-expanded={true}
            aria-label="Collapse control deck"
            title="Collapse control deck"
            className="rounded-sm px-1 font-mono text-[10px] leading-none text-ink/40 transition-colors hover:text-signal focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/60"
          >
            −
          </button>
        </div>
      </div>

      <div className="mt-2 flex flex-col gap-1">
        {CAMERAS.map((camera) => (
          <CameraButton
            key={camera.id}
            camera={camera}
            active={state.cameraPreset === camera.id}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={() => abyssStore.toggleCameraLock()}
        aria-pressed={state.cameraLocked}
        title="Lock the current camera framing while scrolling"
        className={`mt-1.5 flex w-full items-center justify-center rounded-md border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/60 ${
          state.cameraLocked
            ? 'border-signal/30 bg-signal/[0.08] text-signal'
            : 'border-ink/[0.06] bg-ink/[0.02] text-ink/55 hover:border-ink/15 hover:text-ink/85'
        }`}
      >
        [ LOCK CAM ]
      </button>

      <div className="mt-3 border-t border-ink/10 pt-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink/40">
            DIMENSION FOLD
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] tabular-nums text-signal">
              {morphValue.toFixed(3)}
            </span>
            <button
              type="button"
              onClick={() => abyssStore.setMorphOverride(null)}
              aria-pressed={!isManual}
              className={`rounded-full border px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.16em] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/60 ${
                isManual
                  ? 'border-ink/15 text-ink/45 hover:text-ink/80'
                  : 'border-signal/30 bg-signal/10 text-signal/80'
              }`}
            >
              AUTO
            </button>
          </div>
        </div>

        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={morphValue}
          onChange={(event) => abyssStore.setMorphOverride(Number(event.target.value))}
          aria-label="Dimension fold: Mandelbrot to Logistic"
          className="mt-2 h-1 w-full cursor-pointer accent-[#7DD3FC]"
        />

        <div className="mt-1.5 flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.16em] text-ink/35">
          <span>MANDELBROT</span>
          <span className={isManual ? 'text-signal/70' : 'text-ink/30'}>
            {isManual ? 'MANUAL' : 'LINKED'}
          </span>
          <span>LOGISTIC</span>
        </div>
      </div>
    </section>
  );
}

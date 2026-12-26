# Tasks

## 1. Audio configuration and state

- [x] 1.1 Add `audio` config block (interface + AB hybrid defaults) to `lib/config/sceneConfig.ts`; ensure debug persistence validates and saves its numeric keys.
- [x] 1.2 Add `soundEnabled` (default true) and `setSoundEnabled` to `lib/state/abyssStore.ts`.

## 2. Procedural audio engine

- [x] 2.1 Implement `lib/audio/abyssAudio.ts`: gesture-gated AudioContext startup, 2.5 s fade-in, master limiter, dry/underwater graph with skill filter chain and 0.72 s ramps, mute suspend/resume, graceful unsupported fallback.
- [x] 2.2 Implement AB hybrid layers: sub drone cluster, pink-noise wind bands, electronic carrier with vibrato/amp LFO, ring-modulated static, shimmer, procedural space reverb.
- [x] 2.3 Implement Geiger-style crackle: click buffer pool, micro-crackle loop, lookahead scheduler with Poisson timing, dead time, heavy-tailed amplitude and clusters.
- [x] 2.4 Implement scroll-energy modulation (fast attack, ~1.1 s decay, LOCK CAM aware), camera/section profiles, AXIOM underwater trigger, low-power reduced graph, and debug config live sync.

## 3. UI and canvas integration

- [x] 3.1 Add SOUND toggle pill to top navigation (`components/hud/TopNav.tsx`), mount/dispose audio engine, accessible pressed state, first-gesture ignore on toggle.
- [x] 3.2 Wire `AbyssCanvas`: attach config to engine and forward wheel pulses before the LOCK CAM early return.
- [x] 3.3 Add Audio folder sliders with per-slider reset to `lib/three/debugPanel.ts` and confirm persistence/reset behavior.

## 4. Verification and cleanup

- [x] 4.1 Typecheck and production build pass.
- [x] 4.2 Browser verification with Playwright: silence before gesture, start on first gesture, no console errors, toggle suspend/resume, AXIOM underwater transitions, scroll reactivity including under LOCK CAM, debug Audio sliders and persistence.
- [x] 4.3 Remove temporary audition assets (`audio-samples/`, `public/audio-samples/`) and verify the app loads no audio files.
- [x] 4.4 Validate the OpenSpec change (`openspec validate abyss-ambient-audio --strict`).

# Stele Itô theorems, NULL HORIZON tagline, and focus jitter fix

## Why
- The site brand is `NULL HORIZON` only: remove `FRACTAL ABYSS`, the secondary tagline, and the coordinate/camera row from the top-left header, leaving only `NULL HORIZON`.
- In `ARCHIVE` stele focus the active stele exhibits small-range stutter/jitter: its engraving is redrawn/uploaded at 6 Hz while focused, and camera lock reads the stele transform from the previous frame (shards update after the camera director), so the locked pose lags the rendered stele by one frame.
- Exhibit `EX_04` currently presents no-arbitrage APT; replace it with Itô's formula.
- All formulas should drop the prose aphorism/explanation and instead show an English theorem name revealed through the existing scramble/decode effect (e.g. `Itô's Formula`); no Chinese theorem or formula labels.

## What Changes
- **Control Deck default**: the control deck SHALL start collapsed on every page load/viewport and open only after an explicit click.
- **Brand**: replace every `FRACTAL ABYSS` / `深渊分形井` brand mention (header, loading veil, canvas aria label, metadata title/template/application name) with `NULL HORIZON`; TopNav renders only `NULL HORIZON` with no coordinates or preset row.
- **Focus jitter fix**: update shards (transforms/orbit/spin and subject parallax) before the camera director computes the stele-relative lock, and freeze the focused stele's high-res engraving after its single post-transition draw so no periodic 6 Hz canvas uploads stutter the focused view.
- **Itô exhibit**: `ExhibitId` `apt` → `ito`, EX_04 title/formula/detail/tags and a new Itô quadratic-variation motif.
- **CAM_05 AXIOM inscription**: replace old ETERNAL INVARIANT copy with the Picard essential-singularity panel — eyebrow `AXIOM // 本性奇点`, title `ESSENTIAL SINGULARITY`, subtitle `NOT REMOVABLE · NOT A POLE · NO LIMIT`, three English axioms (three fates of an isolated singularity, density near an essential singularity, Picard's theorem), closing `At the bottom, no limit exists. At most one value never arrives.`, footer `CASORATI–WEIERSTRASS · PICARD · LAURENT SERIES · PUNCTURED NEIGHBORHOOD`.
- **Theorem labels**: replace `oracle` aphorisms with `theorem` fields (`Euler's Formula`, `Feigenbaum's Theorem`, `Black–Scholes Formula`, `Itô's Formula`, `Scaled Dot-Product Attention`) rendered with `useTextScramble`; optional `[ ? ]` extended note remains.

## Impact
Affected code: `components/hud/TopNav.tsx`, `components/hud/LoadingVeil.tsx`, `components/hud/ExhibitDrawer.tsx`, `lib/data/exhibits.ts`, `lib/state/abyssStore.ts`, `lib/three/knowledgeShards.ts`, `lib/three/cameraDirector.ts`, `components/canvas/AbyssCanvas.tsx`, `app/layout.tsx`. Specs: `stele-oracle`, `fractal-abyss`, `hud-controls`, `render-performance`. No new dependencies.

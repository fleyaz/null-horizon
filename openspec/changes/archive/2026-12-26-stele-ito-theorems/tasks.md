# Tasks

## 1. Header and metadata
- [x] 1.1 Make TopNav render only `NULL HORIZON` (remove `FRACTAL ABYSS`, tagline, coordinate/preset row); replace remaining brand mentions in LoadingVeil, canvas label, and metadata with `NULL HORIZON`.
- [x] 1.2 Verify header text and layout in browser.

## 2. Itô exhibit and scrambled theorem labels
- [x] 2.1 Replace `apt` with `ito` in ExhibitId/exhibits; implement EX_04 Itô formula, English theorem names across all exhibits, and Itô engraving motif; remove `factors` motif.
- [x] 2.2 Render theorem names with `useTextScramble` in ExhibitDrawer, remove oracle aphorism paragraph; keep `[ ? ]` detail/tags.
- [x] 2.3 Verify all five exhibits render KaTeX/formulas, theorem scramble, and no overflow or old APT copy.

## 3. Focused stele jitter fix
- [x] 3.1 Reorder shard and camera updates so focus lock reads same-frame shard/subject transforms; move parallax rotation before focus frame computation.
- [x] 3.2 Draw focused high-res engraving once on settle (no periodic active redraws/uploads); keep idle schedule.
- [x] 3.3 Verify focused ARCHIVE view has steady stele, no console errors, and smooth frame pacing.

## 4. Validation
- [x] 4.1 `npx tsc --noEmit`, `npm run build`, `openspec validate stele-ito-theorems --strict`; Playwright: header NULL HORIZON, all five theorem labels/codes/formulas verified, EX_04 Itô formula no overflow, focused hold 2s had 0 canvas draws / 0 canvas texture uploads, no console errors.

## 5. Brand-only header and English theorem labels

- [x] 5.1 TopNav shows only `NULL HORIZON`; no FRACTAL ABYSS, coordinates, or camera preset row; brand replaced across loading veil, canvas label, metadata.
- [x] 5.2 Theorem labels all English: `Euler's Formula`, `Feigenbaum's Theorem`, `Black–Scholes Formula`, `Itô's Formula`, `Scaled Dot-Product Attention`; update stele-oracle/hud-controls delta specs, design, proposal.

## 6. Stele exit transparency fix

- [x] 6.1 Clear `activeExhibitId` in `setCameraPreset` for non-ARCHIVE presets so leaving ARCHIVE via deck buttons or wheel restores all non-active steles to full opacity and idle refresh; add stele-oracle scenario `Leaving focus restores other steles`; verify CAM_04→CAM_01 and CLOSE exits.

## 7. CAM_05 AXIOM copy refresh

- [x] 7.1 Replace AxiomModal copy with the Picard essential-singularity panel (ESSENTIAL SINGULARITY, NOT REMOVABLE · NOT A POLE · NO LIMIT, 3 English axioms, closing, math footer), removing old copy/tech stack; keep scramble title and non-blocking overlay.
- [x] 7.2 Verify CAM_05 overlay layout (fits 1260×696), scramble title, hide/restore behavior, and no console errors.

## 8. Control Deck default collapsed

- [x] 8.1 Initialize ControlDock collapsed on every page load/viewport (remove narrow-only effect) so it opens only on click; update hud-controls delta, proposal, design.
- [x] 8.2 Verify pill-only on load, expanded after click, collapsed again after reload.

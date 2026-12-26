# Design

## Focus jitter diagnosis
1. `AbyssCanvas.animate` called `director.update()` before `shards.update()`. On ARCHIVE focus, `director` reads `getShardFocusFrame()` from pivot transforms written on the previous frame, while the shard renders with the new frame's spin/orbit/subject transform — the rigid lock therefore lags the rendered stele by one frame, producing micro-jitter under motion/parallax.
2. The camera director applied `subjectGroup.rotation` parallax near the end of its update, after reading the focus frame, adding another one-frame mismatch.
3. `knowledgeShards.update` redrew the focused 512×768 engraving canvas and uploaded its GPU texture every 1/6 s (`activeInterval`), causing visible 6 Hz stepping and periodic upload hitches on the otherwise locked stele.

## Fix
- Update `shards.update` before `director.update`; move parallax smoothing + `subjectGroup.rotation` update to the top of `director.update`, before `getShardFocusFrame`. Camera lock now uses the exact transform rendered this frame.
- Inside focus, draw the active tier only when it is swapped in after transition settles; remove periodic active redraws. Idle background steles keep the existing throttled schedule when no exhibit is active. This removes all periodic GPU uploads during focus.

## Header
- `TopNav` renders only `NULL HORIZON` (no `FRACTAL ABYSS`, tagline, coordinate row, or camera preset). Loading veil, canvas aria label, and metadata title/template/applicationName use `NULL HORIZON`; loading subtitle is `MATHEMATICAL OBSERVATORY`.

## Itô exhibit + theorem labels
- `ExhibitId`: `apt` → `ito`; EX_04 becomes Itô's lemma in differential form with three aligned lines inside the medium formula bucket. New `ito` motif draws Brownian paths, drift baseline, and quadratic-variation bars.
- Replace `oracle` with `theorem`: `Euler 公式`, `Feigenbaum 定理`, `Black–Scholes 公式`, `Itô 公式`, `Attention 公式`. `ExhibitDrawer` attaches `useTextScramble` to the theorem element (duration ~520 ms), reusing the existing scramble-decode utility and reduced-motion handling; the prose aphorism is removed while `[ ? ]` detail remains optional.

## CAM_05 copy
AxiomModal uses the delegated copywriter's all-English alternative direction (essential singularity / Picard): eyebrow `AXIOM // 本性奇点`, title `ESSENTIAL SINGULARITY` (scramble-decoded, wraps to two lines inside the right column), subtitle `NOT REMOVABLE · NOT A POLE · NO LIMIT`, three English axioms (three fates of an isolated singularity; density near an essential singularity; Picard: at most one omitted value, rest recur infinitely), closing `At the bottom, no limit exists. At most one value never arrives.`, and footer `CASORATI–WEIERSTRASS · PICARD · LAURENT SERIES · PUNCTURED NEIGHBORHOOD`. Panel fits at 1260×696 (top 69 → bottom 627).

## Control Deck default collapsed
`ControlDock` initializes `collapsed` to `true` for every viewport (removed the `<760px` effect); each page load/reload shows only the bottom-left pill and opens the full deck after clicking the show button.

## Verification
- `tsc`, build, strict OpenSpec validation.
- Playwright: header reads NULL HORIZON; EX_04 shows Itô formula/theorem and no APT copy; cycling all five exhibits resolves theorem labels; active stele stays visually steady; no console errors.


## Results
- ControlDock defaults collapsed on every load/viewport (pill present, expanded absent); clicking show opens; reload returns to collapsed.
- CAM_05 shows the ESSENTIAL SINGULARITY / Picard copy, fits viewport, hide/restore works, 0 console errors.
- Header renders only `NULL HORIZON` with no coordinate/preset row; loading and metadata aligned.
- Cycling EX_02→EX_03→EX_04→EX_05→EX_01 shows English theorem labels `Feigenbaum's Theorem`, `Black–Scholes Formula`, `Itô's Formula`, `Scaled Dot-Product Attention`, `Euler's Formula`; mid-scramble text observed (e.g. `E%VR] /[` → `Euler's Formula`) and KaTeX renders without errors/overflow; old oracle strings absent.
- Instrumented focused hold after settling on EX_04: 2 s at rest produced 0 `drawImage` calls and 0 canvas `texImage2D` uploads; camera lock reads same-frame transforms; console 0 errors.


## Exit transparency fix
`AbyssStore.setCameraPreset` previously changed `cameraPreset`/`activeSection` but left `activeExhibitId` set when leaving `ARCHIVE` via camera buttons or the scroll wheel. `knowledgeShards.update` keys focus dimming off `activeExhibitId !== null`, so the other steles remained at 0.05 opacity after exiting. `setCameraPreset` now clears `activeExhibitId` whenever the target preset is not `ARCHIVE`; `selectExhibit(null)` (CLOSE) already cleared it. Verified CAM_04→CAM_01 and CAM_04→CLOSE both hide the drawer, restore opaque steles in VOID, and re-entering ARCHIVE opens the default EX_02 fresh.

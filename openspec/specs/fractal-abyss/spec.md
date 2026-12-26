# fractal-abyss Specification

## Purpose
Defines the core 3D Fractal Abyss Sanctum experience: a procedural ribbed stone well surrounding a Mandelbrot–Logistic particle manifold, five damped camera presets, interactive knowledge shards, live art-direction debug panel, and resilient low-power loading.

## Requirements

### Requirement: 3D Fractal Abyss & Mandelbrot-Logistic Morph
The system SHALL render an interactive 3D abyss scene using Three.js where a procedural ribbed stone well surrounds a real-time 3D particle manifold demonstrating the topological transformation between the Mandelbrot set ($XZ$ plane) and the Logistic Map bifurcation tree ($XY$ plane) via the conjugate mapping $c = \frac{r}{2}(1 - \frac{r}{2})$.

#### Scenario: Viewing the Mandelbrot state
- **WHEN** the active camera preset is `MANDELBROT` or `uMorph` approaches `0.0`
- **THEN** the particle manifold collapses smoothly onto the horizontal $XZ$ complex plane at the base of the well, revealing the Mandelbrot boundary and self-similar spirals.

#### Scenario: Transforming into the 3D Logistic Bifurcation state
- **WHEN** the active camera preset switches to `BIFURCATION` or the user drags the dimension fold control toward `1.0`
- **THEN** particles smoothly extrude upward along the vertical $Y$-axis into the 3D Logistic period-doubling bifurcation tree, with period-doubling nodes aligned vertically above their conjugate Mandelbrot bulb centers.

### Requirement: Post-Human Eternal Aesthetic & Zero Human Imagery
The visual scene, procedural textures, shaders, and UI copy SHALL maintain a cold, rational, sacred, post-human atmosphere (`#030508` void, `#E6EEF8` glacial ink, `#7DD3FC` signal cyan) and SHALL NOT include any human figures, animals, hands, or everyday domestic objects.

#### Scenario: Initial sanctum presentation
- **WHEN** the page finishes loading into the default `VOID` camera preset
- **THEN** the user sees the weathered ribbed abyss rings, a vertical cold light shaft penetrating the core, floating fractal dust, and the spiral array of obsidian knowledge shards without any anthropomorphic elements.

### Requirement: 5-Camera Spatial Navigation & Interactive Knowledge Shards
The system SHALL support smooth damped transitions across six presets (`VOID`, `MANDELBROT`, `BIFURCATION`, `ARCHIVE`, `SINGULARITY`, `ZENITH`) and raycasted hover/click on five knowledge shards representing exhibits (`euler`, `logistic-mandelbrot`, `bsm`, `ito`, `transformer`).

#### Scenario: Hovering and selecting a knowledge shard
- **WHEN** the user hovers over a knowledge shard in the 3D scene
- **THEN** the shard tilts with damped spring physics, displays its stylized outline highlight, and updates `hoveredExhibitId` in the shared state store; clicking it transitions the camera to `ARCHIVE` focused on that shard and opens the exhibit detail drawer.

#### Scenario: Triggering text scramble on HUD transitions
- **WHEN** the user switches between camera presets or opens an exhibit
- **THEN** primary HUD labels, exhibit codes, formulas, and theorem names execute a brief electronic signal scramble-decode animation, respecting `prefers-reduced-motion`.

### Requirement: Live Art-Direction Debug Panel (`/?debug`)
The system SHALL expose a `lil-gui` tuning panel when `?debug` is present (development), bound directly to `sceneConfig`, with draggable sliders for every numeric parameter, per-slider reset buttons, a `Copy Config JSON` action that copies the working config for writing into source defaults, and `Reset Defaults`. Debug edits SHALL be live preview only; no browser-local config overrides SHALL be persisted.

#### Scenario: Exporting tuned configuration
- **WHEN** the user adjusts parameters in `/?debug` and clicks `Copy Config JSON`
- **THEN** a serialized JSON snapshot matching `sceneConfig.ts` structure with the live edited values is copied to the clipboard, and the button confirms `COPIED — GIVE JSON TO CLAUDE`

#### Scenario: Live camera and rig tuning
- **WHEN** the user drags a camera preset position/target/FOV/roll control, shard control, or any numeric slider bar
- **THEN** the running 3D scene reflects the change immediately without reloading the page

#### Scenario: Apply Config persists current values
- **WHEN** the user finishes tuning and clicks `Copy Config JSON`
- **THEN** the working config JSON is copied to the clipboard for writing into `sceneConfig.ts` defaults, and the button briefly confirms `COPIED — GIVE JSON TO CLAUDE`

### Requirement: Per-Control Reset Buttons
Every numeric slider SHALL include an adjacent reset button that restores only that control to its source default from `defaultSceneConfig` and updates the live scene without touching other controls or persisted storage.

#### Scenario: Resetting one slider
- **WHEN** the user clicks the reset button beside a modified slider
- **THEN** only that parameter returns to its default in the panel and live scene while other modified controls keep their values, and source files are updated only when exported JSON is written into `sceneConfig.ts`

### Requirement: Resilient Loading & Low-Power Degradation
The system SHALL guarantee the loading veil dismisses within 3500ms even under slow initialization, and SHALL apply reduced DPR, particle count, and post-processing complexity on coarse-pointer or narrow mobile viewports (`<= 820px`).

#### Scenario: Mobile viewport initialization
- **WHEN** the application loads on a viewport with width `<= 820px` or `(pointer: coarse)`
- **THEN** renderer DPR is capped at `1.25` and heavy post-processing passes are bypassed while keeping all 5 camera views and exhibit drawers accessible.

### Requirement: Source-Only Scene Defaults
`lib/config/sceneConfig.ts` `defaultSceneConfig` SHALL be the single source of truth. Normal and debug pages SHALL always initialize from it, never from browser-local applied snapshots; legacy `abyss:applied-config:v1` and debug-draft keys SHALL be purged on startup. Reloading `/?debug` SHALL discard unsaved preview edits, and `Reset Defaults` SHALL restore source defaults.

#### Scenario: Debug starts from source defaults
- **WHEN** the user opens `/` or `/?debug` after previously saving a browser-local override
- **THEN** legacy storage is purged and the scene initializes from `defaultSceneConfig`

#### Scenario: Unsaved preview discarded on reload
- **WHEN** the user changes sliders without exporting and reloads `/?debug`
- **THEN** the panel re-reads `defaultSceneConfig` and the preview values are gone

#### Scenario: Reset restores source defaults
- **WHEN** the user activates `Reset Defaults`
- **THEN** every control returns to its `defaultSceneConfig` value and the scene uses those defaults

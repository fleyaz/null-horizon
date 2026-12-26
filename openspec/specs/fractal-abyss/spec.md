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
The system SHALL support smooth damped camera transitions across five presets (`VOID`, `MANDELBROT`, `BIFURCATION`, `ARCHIVE`, `SINGULARITY`) and independent raycasted hover/click interaction on the five floating knowledge shards representing the mathematical exhibits (`euler`, `logistic-mandelbrot`, `bsm`, `apt`, `transformer`).

#### Scenario: Hovering and selecting a knowledge shard
- **WHEN** the user hovers over a knowledge shard in the 3D scene
- **THEN** the shard tilts with damped spring physics, displays its stylized outline highlight, and updates `hoveredExhibitId` in the shared state store; clicking it transitions the camera to `ARCHIVE` focused on that shard and opens the exhibit detail drawer.

#### Scenario: Triggering text scramble on HUD transitions
- **WHEN** the user switches between camera presets or opens an exhibit
- **THEN** primary HUD labels and exhibit titles execute a brief electronic signal scramble-decode animation, respecting `prefers-reduced-motion`.

### Requirement: Live Art-Direction Debug Panel (`/?debug`)
The system SHALL expose a `lil-gui` tuning panel when `?debug` is present (development), bound directly to `sceneConfig`, with draggable sliders for every numeric parameter, per-slider reset buttons, an `Apply Config` action that persists the current working config as the live applied config, `Copy Config JSON`, and `Reset Defaults`.

#### Scenario: Exporting tuned configuration
- **WHEN** the user adjusts parameters in `/?debug` and clicks `Copy Config JSON`
- **THEN** a serialized JSON snapshot matching `sceneConfig.ts` structure with the live edited values is copied to the clipboard for persistence.

#### Scenario: Live camera and rig tuning
- **WHEN** the user drags a camera preset position/target/FOV/roll control, shard control, or any numeric slider bar
- **THEN** the running 3D scene reflects the change immediately without reloading the page

#### Scenario: Apply Config persists current values
- **WHEN** the user clicks `Apply Config`
- **THEN** the current working config is saved as the applied config used by both `/` and `/?debug`, and the button briefly confirms `APPLIED`

### Requirement: Debug Panel Persistence and Reset
Debug edits SHALL be live-preview only until `Apply Config` is clicked. Both the normal page and each new `/?debug` visit SHALL load the applied config (or defaults if none); unsaved preview edits SHALL be discarded on reload. `Reset Defaults` SHALL restore defaults in the working config and clear the applied config.

#### Scenario: Persisted tuning survives reload
- **WHEN** the user edits values, clicks `Apply Config`, and reloads either `/` or `/?debug`
- **THEN** the saved applied values are loaded before scene modules initialize and reflected in the panel and rendered scene

#### Scenario: Reset clears saved overrides
- **WHEN** the user activates `Reset Defaults`
- **THEN** every control returns to default, the applied config is removed, and the scene uses defaults

#### Scenario: Unsaved preview discarded on reload
- **WHEN** the user changes sliders without clicking `Apply Config` and reloads `/?debug`
- **THEN** the panel re-reads the last applied config and the unsaved preview values are gone

### Requirement: Per-Control Reset Buttons
Every numeric slider SHALL include an adjacent reset button that restores only that control to its default from `defaultSceneConfig` and updates the live scene without touching other controls or the applied config.

#### Scenario: Resetting one slider
- **WHEN** the user clicks the reset button beside a modified slider
- **THEN** only that parameter returns to its default in the panel and live scene while other modified controls keep their values, and the applied config changes only after `Apply Config`

### Requirement: Resilient Loading & Low-Power Degradation
The system SHALL guarantee the loading veil dismisses within 3500ms even under slow initialization, and SHALL apply reduced DPR, particle count, and post-processing complexity on coarse-pointer or narrow mobile viewports (`<= 820px`).

#### Scenario: Mobile viewport initialization
- **WHEN** the application loads on a viewport with width `<= 820px` or `(pointer: coarse)`
- **THEN** renderer DPR is capped at `1.25` and heavy post-processing passes are bypassed while keeping all 5 camera views and exhibit drawers accessible.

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
The system SHALL expose a `lil-gui` tuning panel when `?debug` is present in the URL (development builds), bound directly to `sceneConfig.ts`, supporting real-time adjustment of all five camera presets (position, target, FOV, roll, morph), shard orbit/rig parameters, well, morph, post-processing, lighting, parallax, vertigo, ambient audio, and sky blow-up values, plus a `Copy Config JSON` export action.

#### Scenario: Exporting tuned configuration
- **WHEN** the user adjusts parameters in `/?debug` and clicks `Copy Config JSON`
- **THEN** a serialized JSON snapshot matching `sceneConfig.ts` structure with the live edited values is copied to the clipboard for persistence.

#### Scenario: Live camera and rig tuning
- **WHEN** the user drags a camera preset position/target/FOV/roll control or shard orbit/spring control
- **THEN** the running 3D scene reflects the change immediately without reloading the page.

### Requirement: Debug Panel Persistence and Reset
The debug panel SHALL persist edited values to local storage on change and apply saved values before the 3D scene modules initialize on subsequent loads. Reset Defaults SHALL restore `defaultSceneConfig` and clear the saved snapshot.

#### Scenario: Persisted tuning survives reload
- **WHEN** the user changes a debug value and reloads the page with `?debug`
- **THEN** the saved value is restored to the config and reflected in both the panel and the rendered scene.

#### Scenario: Reset clears saved overrides
- **WHEN** the user activates Reset Defaults
- **THEN** every control returns to the default config value, the saved snapshot is removed, and the scene uses defaults.

### Requirement: Per-Control Reset Buttons
Every numeric slider in the debug panel SHALL include an adjacent reset button that restores only that control to its default value from `defaultSceneConfig`, updates the live scene and persisted debug snapshot, and leaves all other controls unchanged.

#### Scenario: Resetting one slider
- **WHEN** the user clicks the reset button beside a modified slider
- **THEN** only that parameter returns to its default value in the panel, scene, and saved snapshot while other modified controls keep their values

### Requirement: Resilient Loading & Low-Power Degradation
The system SHALL guarantee the loading veil dismisses within 3500ms even under slow initialization, and SHALL apply reduced DPR, particle count, and post-processing complexity on coarse-pointer or narrow mobile viewports (`<= 820px`).

#### Scenario: Mobile viewport initialization
- **WHEN** the application loads on a viewport with width `<= 820px` or `(pointer: coarse)`
- **THEN** renderer DPR is capped at `1.25` and heavy post-processing passes are bypassed while keeping all 5 camera views and exhibit drawers accessible.

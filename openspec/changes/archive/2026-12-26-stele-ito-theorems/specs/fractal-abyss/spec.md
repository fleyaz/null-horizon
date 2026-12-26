# Spec Delta

## MODIFIED Requirements

### Requirement: 5-Camera Spatial Navigation & Interactive Knowledge Shards
The system SHALL support smooth damped transitions across six presets (`VOID`, `MANDELBROT`, `BIFURCATION`, `ARCHIVE`, `SINGULARITY`, `ZENITH`) and raycasted hover/click on five knowledge shards representing exhibits (`euler`, `logistic-mandelbrot`, `bsm`, `ito`, `transformer`).

#### Scenario: Hovering and selecting a knowledge shard
- **WHEN** the user hovers over a knowledge shard in the 3D scene
- **THEN** the shard tilts with damped spring physics, displays its stylized outline highlight, and updates `hoveredExhibitId` in the shared state store; clicking it transitions the camera to `ARCHIVE` focused on that shard and opens the exhibit detail drawer.

#### Scenario: Triggering text scramble on HUD transitions
- **WHEN** the user switches between camera presets or opens an exhibit
- **THEN** primary HUD labels, exhibit codes, formulas, and theorem names execute a brief electronic signal scramble-decode animation, respecting `prefers-reduced-motion`.

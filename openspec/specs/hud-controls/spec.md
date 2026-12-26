# hud-controls Specification

## Purpose

Make the HUD controls unobtrusive and the AXIOM/SINGULARITY experience viewable: collapsible camera controls and a non-blocking axiom inscription that does not trap the user or reset the singularity camera.

## Requirements

### Requirement: Collapsible Camera Controls
The camera controls SHALL live in one collapsible bottom-left Control Deck containing the SOUND toggle, camera presets, LOCK CAM, and DIMENSION FOLD; the SANCTUM/ARCHIVE/AXIOM section pills SHALL be removed and the top-right stays clear. The deck SHALL collapse to a compact pill showing the active camera and sound state and expand back, with accessible labels/expanded/pressed state, starting collapsed below 760px.

#### Scenario: Hide and restore camera bar
- **WHEN** the user activates the collapse control on the Control Deck
- **THEN** the full deck collapses to a compact pill showing the active camera and sound state, and activating it restores the full deck without changing section, camera, lock, fold, or sound state

#### Scenario: Unified sound and camera controls
- **WHEN** the user opens the Control Deck
- **THEN** only the SOUND toggle, camera presets, LOCK CAM, and DIMENSION FOLD appear in the single bottom-left deck; section pills are absent, the top-left retains only brand/status, and the top-right stays clear

#### Scenario: No overlapping HUD clusters
- **WHEN** the page renders on desktop or narrow viewports
- **THEN** only one bottom-left Control Deck (or collapsed pill) exists, the top-right is empty, and narrow viewports start collapsed

### Requirement: Non-Blocking Axiom Inscription on Singularity
Selecting `SINGULARITY` or the `AXIOM` section SHALL show the axiom text as a borderless, non-blocking overlay over the singularity scene without a modal backdrop or card. Hiding it (button or Escape) SHALL keep the camera on `SINGULARITY`, and selecting `SINGULARITY` or `AXIOM` again SHALL restore the inscription.

#### Scenario: Singularity remains visible and interactive
- **WHEN** the user switches to `SINGULARITY`
- **THEN** the fractal singularity scene remains visible and interactive behind the floating inscription with no full-screen modal blocker

#### Scenario: Hiding the inscription preserves the camera
- **WHEN** the user hides the axiom inscription or presses Escape while in `AXIOM`
- **THEN** only the inscription disappears, the camera stays at `SINGULARITY`, and the scene can be observed unobstructed

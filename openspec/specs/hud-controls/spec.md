# hud-controls Specification

## Purpose

Make the HUD controls unobtrusive and the AXIOM/SINGULARITY experience viewable: collapsible camera controls and a non-blocking axiom inscription that does not trap the user or reset the singularity camera.

## Requirements

### Requirement: Collapsible Camera Controls
The camera controls SHALL live in one collapsible bottom-left Control Deck containing SOUND, camera presets, LOCK CAM, and DIMENSION FOLD. The deck SHALL start collapsed on every page load in every viewport, showing only a compact pill with the active camera and sound toggle, and SHALL open only after an explicit click with accessible labels/expanded/pressed state.

#### Scenario: Hide and restore camera bar
- **WHEN** the page loads or the user activates collapse on the Control Deck
- **THEN** the full deck is hidden behind the compact pill showing the active camera and sound state, and activating the pill restores the full deck without changing camera, lock, fold, or sound state

#### Scenario: Unified sound and camera controls
- **WHEN** the user opens the Control Deck
- **THEN** only the SOUND toggle, camera presets, LOCK CAM, and DIMENSION FOLD appear in the single bottom-left deck, with section pills absent and the top-right clear

#### Scenario: No overlapping HUD clusters
- **WHEN** the page renders on desktop or narrow viewports
- **THEN** only one bottom-left Control Deck (or its collapsed pill) exists, the top-right is empty, and every viewport starts collapsed until clicked

### Requirement: Non-Blocking Axiom Inscription on Singularity
Selecting `SINGULARITY` or the `AXIOM` section SHALL show the axiom text as a borderless, non-blocking overlay over the singularity scene without a modal backdrop or card. Hiding it (button or Escape) SHALL keep the camera on `SINGULARITY`, and selecting `SINGULARITY` or `AXIOM` again SHALL restore the inscription.

#### Scenario: Singularity remains visible and interactive
- **WHEN** the user switches to `SINGULARITY`
- **THEN** the fractal singularity scene remains visible and interactive behind the floating inscription with no full-screen modal blocker

#### Scenario: Hiding the inscription preserves the camera
- **WHEN** the user hides the axiom inscription or presses Escape while in `AXIOM`
- **THEN** only the inscription disappears, the camera stays at `SINGULARITY`, and the scene can be observed unobstructed

### Requirement: Brand Header Tagline
The top-left brand header SHALL display only `NULL HORIZON`: `FRACTAL ABYSS`, its secondary tagline, and the coordinate/camera status row SHALL be removed. Loading text, canvas label, and metadata SHALL use `NULL HORIZON` instead of `FRACTAL ABYSS`, and the top-right SHALL stay clear.

#### Scenario: Header reads only NULL HORIZON
- **WHEN** the page renders in any camera preset
- **THEN** the top-left header shows only `NULL HORIZON` with no `FRACTAL ABYSS`, tagline, coordinate row, or camera preset text, and the top-right stays clear

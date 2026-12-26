# hud-controls Specification

## Purpose

Make the HUD controls unobtrusive and the AXIOM/SINGULARITY experience viewable: collapsible camera controls and a non-blocking axiom inscription that does not trap the user or reset the singularity camera.

## Requirements

### Requirement: Collapsible Camera Controls
The bottom-left camera control bar SHALL be collapsible via a hide control; when collapsed only a compact pill showing the active camera code and label remains, and activating it restores the full controls. Controls SHALL expose accessible labels and `aria-expanded` state, and camera selection, `LOCK CAM`, and dimension fold SHALL work unchanged when expanded.

#### Scenario: Hide and restore camera bar
- **WHEN** the user activates the hide control on the camera bar
- **THEN** the full panel collapses to a compact pill showing the current camera and activates back to the full panel without changing state

### Requirement: Non-Blocking Axiom Inscription on Singularity
Selecting `SINGULARITY` or the `AXIOM` section SHALL show the axiom text as a borderless, non-blocking overlay over the singularity scene without a modal backdrop or card. Hiding it (button or Escape) SHALL keep the camera on `SINGULARITY`, and selecting `SINGULARITY` or `AXIOM` again SHALL restore the inscription.

#### Scenario: Singularity remains visible and interactive
- **WHEN** the user switches to `SINGULARITY`
- **THEN** the fractal singularity scene remains visible and interactive behind the floating inscription with no full-screen modal blocker

#### Scenario: Hiding the inscription preserves the camera
- **WHEN** the user hides the axiom inscription or presses Escape while in `AXIOM`
- **THEN** only the inscription disappears, the camera stays at `SINGULARITY`, and the scene can be observed unobstructed

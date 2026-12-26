# camera-lens-language Specification

## Purpose
Give each of the five camera presets a distinct cinematic lens language — focal length, asymmetric composition, horizon tilt, and subject placement — connected by arcing, critically damped transitions and consistent framing across aspect ratios.

## Requirements

### Requirement: Per-Preset Lens Language
Each camera preset (`VOID`, `MANDELBROT`, `BIFURCATION`, `ARCHIVE`, `SINGULARITY`, `ZENITH`) SHALL use a distinct combination of position, look target, vertical FOV, and roll. `ZENITH` SHALL use a 50° lens low on our own planet looking slightly downward so the local horizon sits near the lower golden third while the huge sky ring is seen only in part, cropped beyond the top/right edges, with its rim descending toward the horizon and beam crossing the upper-right golden region.

#### Scenario: Distinct framing per preset
- **WHEN** the user selects each camera preset in turn
- **THEN** each settled view exhibits its configured focal length, subject placement, and horizon tilt rather than a centered symmetric composition

#### Scenario: VOID and MANDELBROT framing
- **WHEN** the camera settles on `VOID` or `MANDELBROT`
- **THEN** `VOID` uses a wide-normal field of view, an off-axis position, and a negative roll tilting the planetary horizon, while `MANDELBROT` uses a wide field of view, an oblique overhead position, and a positive roll so the fractal spiral unfolds along the diagonal

#### Scenario: BIFURCATION framing
- **WHEN** the camera settles on `BIFURCATION`
- **THEN** the telephoto view places the horizon low in the frame and frames the distant ringed planet on the left and the orbital satellite on the right, without any sky blow-up overlay

#### Scenario: ARCHIVE and SINGULARITY framing
- **WHEN** the camera settles on `ARCHIVE` or `SINGULARITY`
- **THEN** `ARCHIVE` uses a medium-telephoto negative-roll framing with the active knowledge shard near the right third, while `SINGULARITY` uses an ultra-wide low interior position with a large roll so the abyss rings form converging diagonal lines

#### Scenario: ZENITH golden-ratio hero framing
- **WHEN** the camera settles on `ZENITH`
- **THEN** a cropped megastructure arc and diagonal beam loom through the upper-right golden region, its lower bands meet our own planet's horizon near the lower golden third with terrain below, and the upper-left remains dark negative space for the title and camera bar

### Requirement: Arc-Path Critically Damped Camera Transitions
Preset changes SHALL move the camera along a spherical arc around the scene pivot rather than a straight Cartesian line, with critically damped easing that starts smoothly, accelerates, and settles without overshoot. Target point, field of view, and roll SHALL transition in the same damped manner.

#### Scenario: Preset switch follows an arc
- **WHEN** the user switches between any two camera presets
- **THEN** the camera orbits along a curved path around the scene and eases to rest at the new framing

#### Scenario: Mid-transition interruption
- **WHEN** the user selects another preset while a transition is still in progress
- **THEN** the camera continues from its current position and velocity without teleporting or visible discontinuity

### Requirement: Aspect-Aware Field of View
For viewports narrower than the 16:9 reference aspect ratio, the system SHALL widen the effective vertical field of view so the horizontal field of view matches the 16:9 framing; for viewports at or wider than 16:9, the configured vertical field of view SHALL be used unchanged.

#### Scenario: Portrait viewport preserves horizontal composition
- **WHEN** the application is displayed on a narrow portrait viewport
- **THEN** the settled preset framing retains at least the horizontal coverage of the 16:9 reference without cropping the subject or distant bodies

### Requirement: Preserved Camera Controls and Accessibility
Existing camera behavior SHALL be preserved: the `LOCK CAM` state SHALL continue to prevent wheel-driven preset changes while scroll still advances the fractal zoom, pointer parallax SHALL remain layered on top of the damped camera, and `prefers-reduced-motion` SHALL snap transitions directly to the target framing with pointer parallax disabled.

#### Scenario: Locked camera with scroll
- **WHEN** `LOCK CAM` is active and the user scrolls
- **THEN** the current preset framing remains unchanged while the abyss zoom continues to advance

#### Scenario: Reduced motion preset switch
- **WHEN** `prefers-reduced-motion` is enabled and the user changes presets
- **THEN** the camera moves immediately to the target framing with no parallax drift

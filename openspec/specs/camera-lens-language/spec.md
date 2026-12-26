# camera-lens-language Specification

## Purpose
Give each of the five camera presets a distinct cinematic lens language — focal length, asymmetric composition, horizon tilt, and subject placement — connected by arcing, critically damped transitions and consistent framing across aspect ratios.

## Requirements

### Requirement: Per-Preset Lens Language
Each camera preset SHALL use a distinct position, look target, vertical FOV, and roll. MANDELBROT SHALL sit on the central vertical axis looking straight down with zero roll for a centered symmetric top-down view. BIFURCATION looks across the abyss with the manifold centre/right and sky megastructure on the left; ZENITH gives it full presence.

#### Scenario: Distinct framing per preset
- **WHEN** the user selects each camera preset in turn
- **THEN** each settled view exhibits its configured focal length, subject placement, and roll, with `MANDELBROT` intentionally centered and symmetric while the other presets keep asymmetric compositions

#### Scenario: VOID and MANDELBROT framing
- **WHEN** the camera settles on `VOID` or `MANDELBROT`
- **THEN** `VOID` uses a wide-normal field of view, an off-axis position, and a negative roll tilting the planetary horizon, while `MANDELBROT` uses a wide field of view on the central vertical axis looking straight down with zero roll, framing the Mandelbrot set symmetrically at the center

#### Scenario: BIFURCATION framing
- **WHEN** the camera settles on `BIFURCATION`
- **THEN** the medium-telephoto view looks rightward across the abyss with the bifurcation manifold and steles composed on the centre/right and the faint sky megastructure occupying the left background

#### Scenario: ARCHIVE and SINGULARITY framing
- **WHEN** the camera settles on `ARCHIVE` or `SINGULARITY`
- **THEN** `ARCHIVE` frames the active knowledge shard on the left third with its text/formula panel on the right, while `SINGULARITY` uses an ultra-wide low interior position with a large roll so the abyss rings form converging diagonal lines

#### Scenario: ZENITH golden-ratio hero framing
- **WHEN** the camera settles on `ZENITH`
- **THEN** a cropped megastructure arc and diagonal beam loom through the upper-right golden region, its lower bands meet our own planet's horizon near the lower golden third with terrain below, and the upper-left remains dark negative space for the title

### Requirement: Arc-Path Critically Damped Camera Transitions
Preset changes SHALL move the camera along a spherical arc around the scene pivot while critically damping camera position, view direction (as yaw/pitch angles, not raw target Cartesian coordinates), field of view, and roll so every transition starts smoothly, accelerates smoothly, and settles without overshoot or an initial angular snap. Mid-transition interruptions SHALL continue from current velocity without discontinuity.

#### Scenario: Preset switch follows an arc
- **WHEN** the user switches between any two camera presets, including transitions to/from the far-target ZENITH camera
- **THEN** the camera orbits along a curved path while its view direction rotates smoothly at a bounded angular rate from the first frame, with no initial whip or snap

#### Scenario: Mid-transition interruption
- **WHEN** the user selects another preset while a transition is still in progress
- **THEN** the camera continues from its current position, orientation, and velocity without teleporting or visible discontinuity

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

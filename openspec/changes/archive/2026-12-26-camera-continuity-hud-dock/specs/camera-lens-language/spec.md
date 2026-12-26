# Spec Delta

## MODIFIED Requirements

### Requirement: Arc-Path Critically Damped Camera Transitions
Preset changes SHALL move the camera along a spherical arc around the scene pivot while critically damping camera position, view direction (as yaw/pitch angles, not raw target Cartesian coordinates), field of view, and roll so every transition starts smoothly, accelerates smoothly, and settles without overshoot or an initial angular snap. Mid-transition interruptions SHALL continue from current velocity without discontinuity.

#### Scenario: Preset switch follows an arc
- **WHEN** the user switches between any two camera presets, including transitions to/from the far-target ZENITH camera
- **THEN** the camera orbits along a curved path while its view direction rotates smoothly at a bounded angular rate from the first frame, with no initial whip or snap

#### Scenario: Mid-transition interruption
- **WHEN** the user selects another preset while a transition is still in progress
- **THEN** the camera continues from its current position, orientation, and velocity without teleporting or visible discontinuity

### Requirement: Per-Preset Lens Language
Each camera preset (`VOID`, `MANDELBROT`, `BIFURCATION`, `ARCHIVE`, `SINGULARITY`, `ZENITH`) SHALL use a distinct combination of position, look target, vertical FOV, and roll. BIFURCATION SHALL look across the abyss from the opposite side so the bifurcation manifold and steles hold the centre/right while the sky megastructure sits on the left as a reduced-strength backdrop; ZENITH gives it full presence.

#### Scenario: Distinct framing per preset
- **WHEN** the user selects each camera preset in turn
- **THEN** each settled view exhibits its configured focal length, subject placement, and horizon tilt rather than a centered symmetric composition

#### Scenario: VOID and MANDELBROT framing
- **WHEN** the camera settles on `VOID` or `MANDELBROT`
- **THEN** `VOID` uses a wide-normal field of view, an off-axis position, and a negative roll tilting the planetary horizon, while `MANDELBROT` uses a wide field of view, an oblique overhead position, and a positive roll so the fractal spiral unfolds along the diagonal

#### Scenario: BIFURCATION framing
- **WHEN** the camera settles on `BIFURCATION`
- **THEN** the medium-telephoto view looks rightward across the abyss with the bifurcation manifold and steles composed on the centre/right and the faint sky megastructure occupying the left background

#### Scenario: ARCHIVE and SINGULARITY framing
- **WHEN** the camera settles on `ARCHIVE` or `SINGULARITY`
- **THEN** `ARCHIVE` frames the active knowledge shard on the left third with its text/formula panel on the right, while `SINGULARITY` uses an ultra-wide low interior position with a large roll so the abyss rings form converging diagonal lines

#### Scenario: ZENITH golden-ratio hero framing
- **WHEN** the camera settles on `ZENITH`
- **THEN** a cropped megastructure arc and diagonal beam loom through the upper-right golden region, its lower bands meet our own planet's horizon near the lower golden third with terrain below, and the upper-left remains dark negative space for the title

# Spec Delta

## MODIFIED Requirements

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

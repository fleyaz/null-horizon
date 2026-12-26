# Spec Delta

## MODIFIED Requirements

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

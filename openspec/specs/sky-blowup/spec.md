# sky-blowup Specification

## Purpose
在深渊上方的星空中放置一个天文尺度的「NS 方程爆破解」异象：巨型环形涡旋隧道、撕裂湍流内缘、明亮奇点核心与一道斜贯环面的光束，作为远景地标强化宇宙尺度与数学奇点氛围。

## Requirements

### Requirement: Colossal Navier-Stokes Blow-Up Sky Phenomenon
The system SHALL render a colossal annular vortex-tunnel phenomenon in the distant starry sky that occupies most of the frame in the BIFURCATION view and shows its outer arcs above the fractal planet horizon in the VOID view. It SHALL be procedural (shader-based, no image/video assets) with a luminous central singularity throat, a ragged turbulent inner rim, and concentric differentially-rotating vortex striations fading into the starfield, using the existing cold palette and no human figures.

#### Scenario: BIFURCATION shows the giant ring
- **WHEN** the camera is in `CAM_03 BIFURCATION`
- **THEN** a sky-sized circular vortex tunnel with concentric striated bands, ragged inner cloud rim and bright core dominates the background behind the bifurcation filaments and steles

#### Scenario: VOID shows the ring in the sky strip
- **WHEN** the camera is in `CAM_01 VOID`
- **THEN** the ring's outer arcs and striations are visible in the narrow sky strip above the fractal planet horizon while the planet occludes its lower part

#### Scenario: Blow-up semantics and palette
- **WHEN** the phenomenon is visible at default settings
- **THEN** fine filaments crowd and brighten toward the inner rim like a finite-time vortex singularity, the palette stays cold ink/signal/stone tones, and no human silhouette or burst-fireball imagery is introduced

#### Scenario: Zero external assets
- **WHEN** the page loads
- **THEN** the phenomenon is generated entirely by shaders and requests no image or video files

### Requirement: Diagonal Blow-Up Light Beam
A brilliant diagonal beam SHALL cross the ring from upper-left to lower-right through/near the singularity core, with a thin bright core, soft gaussian halo, subtle shimmer, and additive glow. It SHALL render in front of the vortex disc but behind the fractal planet, steles, and foreground effects.

#### Scenario: Beam crosses the ring
- **WHEN** the phenomenon is visible in BIFURCATION
- **THEN** a single dominant cool-white beam slashes diagonally across the ring with a bright thin core and soft bloom halo

#### Scenario: Occlusion by foreground
- **WHEN** the fractal planet horizon or a foreground stele overlaps the beam or ring
- **THEN** the foreground object occludes the sky phenomenon rather than being overlaid by it

### Requirement: Sky Phenomenon Motion and Degradation
The vortex disc SHALL animate with slow differential rotation (inner faster than outer), evolving turbulence and a subtle inward collapse breathing pulse, while the beam shimmers faintly. Under `prefers-reduced-motion`, animation SHALL freeze into a static composed frame. Low-power viewports SHALL use fewer noise octaves while preserving the phenomenon.

#### Scenario: Ambient vortex animation
- **WHEN** the scene runs normally
- **THEN** the striations and rim clouds rotate and churn slowly, the inner cascade breathes inward, and the beam flickers subtly without strobing

#### Scenario: Reduced motion
- **WHEN** `prefers-reduced-motion: reduce` is active
- **THEN** the vortex and beam remain visually static while still rendering

#### Scenario: Low-power viewport
- **WHEN** the page runs on a coarse-pointer or narrow (`<= 820px`) viewport
- **THEN** the phenomenon renders with reduced shader octave complexity and no additional layers beyond the disc and beam

### Requirement: Sky Blow-Up Debug Controls and Persistence
The `/?debug` panel SHALL include an `NS Sky Blow-up` folder exposing live sliders for position x/y/z, scale, intensity, turbulence, rotation speed, core glow, beam intensity, beam angle, and beam width. Each slider SHALL have the standard per-control reset button, Reset Defaults SHALL restore sky defaults, and values SHALL persist via the existing debug localStorage mechanism and apply live.

#### Scenario: Live sky tuning
- **WHEN** the user drags any NS Sky Blow-up slider in `/?debug`
- **THEN** the rendered ring or beam updates immediately without reload

#### Scenario: Per-slider reset and persistence
- **WHEN** the user resets one sky slider or reloads after editing sky values
- **THEN** the single control restores its default without touching other controls, and persisted edits are applied on the next load before the scene initializes

### Requirement: ZENITH Hero Sky Reveal and Isolation
The first-version sky phenomenon (annular vortex tunnel with diagonal beam) SHALL appear only in `ZENITH` (`CAM_06`); other presets SHALL hide it. In ZENITH the abyss well, manifold, shards, atmosphere filaments and distant ringed bodies SHALL be hidden while the fractal planet backdrop SHALL remain visible as our own planet's foreground terrain and horizon; leaving restores everything, and hidden shards SHALL NOT be pickable in ZENITH.

#### Scenario: ZENITH shows the restored ring phenomenon alone
- **WHEN** the user selects `CAM_06 ZENITH`
- **THEN** a colossal cropped portion of the annular vortex tunnel and its diagonal beam looms over the local planet's terrain/horizon, without well rings, manifold particles, steles, or distant ringed planets

#### Scenario: BIFURCATION and VOID stay clean
- **WHEN** the camera settles on `CAM_03 BIFURCATION` or `CAM_01 VOID`
- **THEN** the sky ring phenomenon is hidden and each view shows only its original scene elements (BIFURCATION: bifurcation manifold, steles, distant ringed planet left and satellite right)

#### Scenario: Leaving ZENITH restores the abyss
- **WHEN** the user leaves ZENITH for another preset
- **THEN** the well, manifold, shards, atmosphere, and distant bodies become visible again and the sky phenomenon fades out

#### Scenario: ZENITH is reachable from all camera controls
- **WHEN** the user uses the camera bar, the scroll sequence, or `/?debug` Cameras
- **THEN** `CAM_06 · ZENITH` is selectable after `SINGULARITY`, with the matching audio profile and transition sweep direction

### Requirement: ZENITH Ring Placement and Debug Compatibility
In ZENITH the ring SHALL be enlarged and offset so only part fits in frame, cropped beyond the top/right edges, its rim/bands descending toward the local horizon while the beam crosses the upper-right golden region. The local planet horizon SHALL sit near the lower golden third with terrain visible below. The debug folder SHALL expose the first-version eleven sliders with reset, defaults, persistence, live updates, and ZENITH-covering ranges.

#### Scenario: Cropped megastructure framing
- **WHEN** ZENITH settles at 16:9
- **THEN** the ring is cropped by the top/right frame edges so only a sweeping arc of rim and striations is seen, its lower bands meet the local planet horizon near the lower golden third, the beam slashes across the upper-right golden region, and the upper-left stays dark negative space

#### Scenario: Debug sliders match the restored ring model
- **WHEN** the user edits a slider in `NS Sky Blow-up` or reloads `/?debug`
- **THEN** ring and beam parameters update live, persisted overrides apply before scene initialization, per-slider reset and Reset Defaults restore first-version defaults

#### Scenario: Reduced motion and low-power
- **WHEN** `prefers-reduced-motion` is active or the viewport is low-power (`<= 820px` / coarse pointer)
- **THEN** ring/beam animation freezes under reduced motion and the low-power renderer keeps the ring and beam without postprocessing shaders

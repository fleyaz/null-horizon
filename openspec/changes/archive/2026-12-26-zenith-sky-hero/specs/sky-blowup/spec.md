# Spec Delta

## ADDED Requirements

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

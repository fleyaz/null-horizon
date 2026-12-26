# render-performance Specification

## Purpose
Keep the abyss visually smooth at display refresh — especially during camera preset transitions — by bounding render cost, adapting resolution to motion, and scheduling texture work around transitions.

## Requirements

### Requirement: Camera Transition Frame-Time Budget
The system SHALL keep camera preset transitions smooth by lowering internal render resolution while the camera is in motion and restoring full quality after the camera settles; sustained low frame rates SHALL step down render quality without abrupt visual pops.

#### Scenario: Smooth preset switching
- **WHEN** the user switches between camera presets, including rapid mid-transition switches and entering `ARCHIVE`
- **THEN** camera motion maintains fluid frame pacing without sustained long-frame stalls, and full rendering quality is restored after settling

#### Scenario: Adaptive quality under sustained load
- **WHEN** measured frame time stays above the smoothness budget while the camera is at rest
- **THEN** the renderer steps down its resolution tier and recovers gradually when frame time improves

### Requirement: Deferred Texture Work During Transitions
During camera transitions the system SHALL pause or throttle stele engraving texture redraws and uploads, then refresh the highest-priority stele as soon as the camera settles.

#### Scenario: Transitioning into a focused stele
- **WHEN** the camera moves into `ARCHIVE` focus or between exhibits
- **THEN** no texture redraw burst occurs during motion and the focused stele refreshes at full detail after settling

### Requirement: Cost-Bounded Rendering Pipeline
The rendering pipeline SHALL bound adaptive device pixel ratio tiers (desktop up to 2 and down to 1.0, low-power up to 1.25), limit bloom mip levels (at most 6), retain full planet geometry segments at rest, and preserve rest-state visual quality while camera transitions remain smooth.

#### Scenario: Transition frame pacing verification
- **WHEN** an automated run performs repeated preset switches on a desktop viewport
- **THEN** sampled frame times remain smooth during motion and the console reports no rendering errors

### Requirement: Anti-Aliased Adaptive Rendering
The desktop render pipeline SHALL use multisample anti-aliasing (at least 4 samples) for the 3D scene and adaptive device pixel ratio tiers starting up to 2, stepping down under sustained slow frames and recovering when healthy. Camera motion SHALL use a milder internal resolution scale (~0.8×), and full geometry/engraving detail SHALL be retained at rest.

#### Scenario: Smooth geometric edges
- **WHEN** steles, abyss rings, wireframes, and the fractal planet limb are viewed at rest
- **THEN** silhouettes and thin lines render without obvious stair-stepping jaggies

#### Scenario: Adaptive quality balance
- **WHEN** sustained frame time exceeds the smoothness budget on a high-DPI desktop
- **THEN** the renderer steps down its DPR tier gradually without abrupt pop, and steps back up after sustained healthy frame times


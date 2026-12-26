# Spec Delta

## MODIFIED Requirements

### Requirement: Anti-Aliased Adaptive Rendering
The desktop pipeline SHALL use 2× multisample anti-aliasing with 1.25× internal supersampling (capped at 2× device pixel ratio) at rest and SHALL keep that supersampled resolution while the camera is at rest without automatic downgrade. Camera motion SHALL use a 0.8× internal scale; low-power viewports SHALL use bounded caps with gradual down/up steps.

#### Scenario: Smooth geometric edges
- **WHEN** steles, abyss rings, wireframes, and the fractal planet limb are viewed at rest
- **THEN** silhouettes and thin lines render without obvious stair-stepping jaggies

#### Scenario: Adaptive quality balance
- **WHEN** the desktop camera is at rest or a low-power viewport sustains slow frames
- **THEN** desktop rest resolution stays at the supersampled base instead of silently downscaling, while low-power viewports step between their bounded caps gradually

#### Scenario: Sharper fractal backdrop and particles
- **WHEN** the scene is at rest on a DPR=1 desktop viewport
- **THEN** the internal drawing buffer is 1.25× the CSS viewport resolution so fractal filigree and additive particle points render visibly sharper without stair-stepping

#### Scenario: Startup grace and adaptive recovery
- **WHEN** the page loads with initial shader compilation hitches, or low-power frames stay healthy after a downgrade
- **THEN** desktop resolution remains at its supersampled base, and low-power viewports recover their cap after sustained healthy frames and cooldown

#### Scenario: Smooth background planet animation at rest
- **WHEN** the camera is at rest and the background planet zoom animation runs continuously
- **THEN** frame pacing stays smooth while desktop supersampling stays enabled, with off-focus engraving texture uploads throttled and bloom mip levels kept low

### Requirement: Cost-Bounded Rendering Pipeline
The rendering pipeline SHALL bound adaptive device pixel ratio tiers derived from the desktop supersampled base (down to 1.0× and up to 2×), keep low-power cap at 1.25×, limit bloom mip levels (at most 6), and retain full planet geometry segments at rest.

#### Scenario: Transition frame pacing verification
- **WHEN** an automated run performs repeated preset switches on a desktop viewport
- **THEN** sampled frame times remain smooth during motion and the console reports no rendering errors

# Spec Delta

## ADDED Requirements

### Requirement: Anti-Aliased Adaptive Rendering
The desktop render pipeline SHALL use multisample anti-aliasing (at least 4 samples) for the 3D scene and adaptive device pixel ratio tiers starting up to 2, stepping down under sustained slow frames and recovering when healthy. Camera motion SHALL use a milder internal resolution scale (~0.8×), and full geometry/engraving detail SHALL be retained at rest.

#### Scenario: Smooth geometric edges
- **WHEN** steles, abyss rings, wireframes, and the fractal planet limb are viewed at rest
- **THEN** silhouettes and thin lines render without obvious stair-stepping jaggies

#### Scenario: Adaptive quality balance
- **WHEN** sustained frame time exceeds the smoothness budget on a high-DPI desktop
- **THEN** the renderer steps down its DPR tier gradually without abrupt pop, and steps back up after sustained healthy frame times

## MODIFIED Requirements

### Requirement: Cost-Bounded Rendering Pipeline
The rendering pipeline SHALL bound adaptive device pixel ratio tiers (desktop up to 2 and down to 1.0, low-power up to 1.25), limit bloom mip levels (at most 6), retain full planet geometry segments at rest, and preserve rest-state visual quality while camera transitions remain smooth.

#### Scenario: Transition frame pacing verification
- **WHEN** an automated run performs repeated preset switches on a desktop viewport
- **THEN** sampled frame times remain smooth during motion and the console reports no rendering errors

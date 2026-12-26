# Spec Delta

## MODIFIED Requirements

### Requirement: Anti-Aliased Adaptive Rendering
The desktop pipeline SHALL use 2× multisample anti-aliasing with 1.25× internal supersampling (capped at 2× device pixel ratio) and SHALL keep that resolution constant during camera transitions as well as at rest, so switching presets never triggers a resolution/DPI pop. Low-power viewports SHALL use bounded caps with gradual sustained-load steps only (no motion-triggered DPR switch).

#### Scenario: Smooth geometric edges
- **WHEN** steles, abyss rings, wireframes, and the fractal planet limb are viewed at rest
- **THEN** silhouettes and thin lines render without obvious stair-stepping jaggies

#### Scenario: Adaptive quality balance
- **WHEN** the desktop camera is at rest or in motion, or a low-power viewport sustains slow frames
- **THEN** desktop resolution stays at the supersampled base throughout transitions instead of dropping for motion, while low-power viewports step between their bounded caps gradually only under sustained load

#### Scenario: Sharper fractal backdrop and particles
- **WHEN** the scene is at rest on a DPR=1 desktop viewport
- **THEN** the internal drawing buffer is 1.25× the CSS viewport resolution so fractal filigree and additive particle points render visibly sharper without stair-stepping

#### Scenario: Startup grace and adaptive recovery
- **WHEN** the page loads with initial shader compilation hitches, or low-power frames stay healthy after a downgrade
- **THEN** desktop resolution remains at its supersampled base, and low-power viewports recover their cap after sustained healthy frames and cooldown

#### Scenario: Smooth background planet animation at rest
- **WHEN** the camera is at rest and the background planet zoom animation runs continuously
- **THEN** frame pacing stays smooth while desktop supersampling stays enabled, with off-focus engraving texture uploads throttled and bloom mip levels kept low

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
Camera transitions SHALL pause stele engraving redraws; the focused stele SHALL draw its high-resolution tier once after settling and then keep that texture static while focus remains, with no periodic uploads. The focused camera lock SHALL read stele transforms updated in the same frame so the locked stele does not jitter.

#### Scenario: Transitioning into a focused stele
- **WHEN** the camera moves into `ARCHIVE` focus or between exhibits
- **THEN** no texture redraw burst occurs during motion and the focused stele renders its high-resolution tier once after settling

#### Scenario: Focused stele steady hold
- **WHEN** an exhibit remains focused in `ARCHIVE` while its stele orbits and self-rotates
- **THEN** its engraving texture stays static with no periodic canvas uploads, and the camera lock uses the same-frame shard transform so the stele stays fixed in view without small-range stutter or jitter

### Requirement: Cost-Bounded Rendering Pipeline
The rendering pipeline SHALL bound adaptive device pixel ratio tiers derived from the desktop supersampled base (down to 1.0× and up to 2×), keep low-power cap at 1.25×, limit bloom mip levels (at most 6), and retain full planet geometry segments at rest.

#### Scenario: Transition frame pacing verification
- **WHEN** an automated run performs repeated preset switches on a desktop viewport
- **THEN** sampled frame times remain smooth during motion and the console reports no rendering errors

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

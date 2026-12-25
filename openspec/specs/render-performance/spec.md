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
The rendering pipeline SHALL bound default device pixel ratio (desktop at or below 1.5, low-power at or below 1.25), limit bloom mip levels, reduce non-essential geometry/vertex cost, and preserve rest-state visual quality.

#### Scenario: Transition frame pacing verification
- **WHEN** an automated run performs repeated preset switches on a desktop viewport
- **THEN** sampled frame times show markedly fewer long frames than the previous build and the console reports no rendering errors

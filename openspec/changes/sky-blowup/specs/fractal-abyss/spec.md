# Spec Delta

## MODIFIED Requirements

### Requirement: Live Art-Direction Debug Panel (`/?debug`)
The system SHALL expose a `lil-gui` tuning panel when `?debug` is present in the URL (development builds), bound directly to `sceneConfig.ts`, supporting real-time adjustment of all five camera presets (position, target, FOV, roll, morph), shard orbit/rig parameters, well, morph, post-processing, lighting, parallax, vertigo, ambient audio, and sky blow-up values, plus a `Copy Config JSON` export action.

#### Scenario: Exporting tuned configuration
- **WHEN** the user adjusts parameters in `/?debug` and clicks `Copy Config JSON`
- **THEN** a serialized JSON snapshot matching `sceneConfig.ts` structure with the live edited values is copied to the clipboard for persistence.

#### Scenario: Live camera and rig tuning
- **WHEN** the user drags a camera preset position/target/FOV/roll control or shard orbit/spring control
- **THEN** the running 3D scene reflects the change immediately without reloading the page.

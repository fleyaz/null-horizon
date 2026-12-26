# Spec Delta

## MODIFIED Requirements

### Requirement: Live Art-Direction Debug Panel (`/?debug`)
The system SHALL expose a `lil-gui` tuning panel when `?debug` is present in the URL (development builds), bound directly to `sceneConfig.ts`, supporting real-time adjustment of all five camera presets (position, target, FOV, roll, morph), shard orbit/rig parameters, well, morph, post-processing, lighting, parallax, and vertigo values, plus a `Copy Config JSON` export action.

#### Scenario: Exporting tuned configuration
- **WHEN** the user adjusts parameters in `/?debug` and clicks `Copy Config JSON`
- **THEN** a serialized JSON snapshot matching `sceneConfig.ts` structure with the live edited values is copied to the clipboard for persistence.

#### Scenario: Live camera and rig tuning
- **WHEN** the user drags a camera preset position/target/FOV/roll control or shard orbit/spring control
- **THEN** the running 3D scene reflects the change immediately without reloading the page.

## ADDED Requirements

### Requirement: Debug Panel Persistence and Reset
The debug panel SHALL persist edited values to local storage on change and apply saved values before the 3D scene modules initialize on subsequent loads. Reset Defaults SHALL restore `defaultSceneConfig` and clear the saved snapshot.

#### Scenario: Persisted tuning survives reload
- **WHEN** the user changes a debug value and reloads the page with `?debug`
- **THEN** the saved value is restored to the config and reflected in both the panel and the rendered scene.

#### Scenario: Reset clears saved overrides
- **WHEN** the user activates Reset Defaults
- **THEN** every control returns to the default config value, the saved snapshot is removed, and the scene uses defaults.

### Requirement: Per-Control Reset Buttons
Every numeric slider in the debug panel SHALL include an adjacent reset button that restores only that control to its default value from `defaultSceneConfig`, updates the live scene and persisted debug snapshot, and leaves all other controls unchanged.

#### Scenario: Resetting one slider
- **WHEN** the user clicks the reset button beside a modified slider
- **THEN** only that parameter returns to its default value in the panel, scene, and saved snapshot while other modified controls keep their values

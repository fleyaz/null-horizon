# Spec Delta

## MODIFIED Requirements

### Requirement: Live Art-Direction Debug Panel (`/?debug`)
The system SHALL expose a `lil-gui` tuning panel when `?debug` is present (development), bound directly to `sceneConfig`, with draggable sliders for every numeric parameter, per-slider reset buttons, an `Apply Config` action that persists the current working config as the live applied config, `Copy Config JSON`, and `Reset Defaults`.

#### Scenario: Exporting tuned configuration
- **WHEN** the user adjusts parameters in `/?debug` and clicks `Copy Config JSON`
- **THEN** a serialized JSON snapshot matching `sceneConfig.ts` structure with the live edited values is copied to the clipboard for persistence.

#### Scenario: Live camera and rig tuning
- **WHEN** the user drags a camera preset position/target/FOV/roll control, shard control, or any numeric slider bar
- **THEN** the running 3D scene reflects the change immediately without reloading the page

#### Scenario: Apply Config persists current values
- **WHEN** the user clicks `Apply Config`
- **THEN** the current working config is saved as the applied config used by both `/` and `/?debug`, and the button briefly confirms `APPLIED`

### Requirement: Debug Panel Persistence and Reset
Debug edits SHALL be live-preview only until `Apply Config` is clicked. Both the normal page and each new `/?debug` visit SHALL load the applied config (or defaults if none); unsaved preview edits SHALL be discarded on reload. `Reset Defaults` SHALL restore defaults in the working config and clear the applied config.

#### Scenario: Persisted tuning survives reload
- **WHEN** the user edits values, clicks `Apply Config`, and reloads either `/` or `/?debug`
- **THEN** the saved applied values are loaded before scene modules initialize and reflected in the panel and rendered scene

#### Scenario: Reset clears saved overrides
- **WHEN** the user activates `Reset Defaults`
- **THEN** every control returns to default, the applied config is removed, and the scene uses defaults

#### Scenario: Unsaved preview discarded on reload
- **WHEN** the user changes sliders without clicking `Apply Config` and reloads `/?debug`
- **THEN** the panel re-reads the last applied config and the unsaved preview values are gone

### Requirement: Per-Control Reset Buttons
Every numeric slider SHALL include an adjacent reset button that restores only that control to its default from `defaultSceneConfig` and updates the live scene without touching other controls or the applied config.

#### Scenario: Resetting one slider
- **WHEN** the user clicks the reset button beside a modified slider
- **THEN** only that parameter returns to its default in the panel and live scene while other modified controls keep their values, and the applied config changes only after `Apply Config`

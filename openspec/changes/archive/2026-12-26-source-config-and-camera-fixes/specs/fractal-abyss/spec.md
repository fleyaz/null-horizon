# Spec Delta

## MODIFIED Requirements

### Requirement: Live Art-Direction Debug Panel (`/?debug`)
The system SHALL expose a `lil-gui` tuning panel when `?debug` is present (development), bound directly to `sceneConfig`, with draggable sliders for every numeric parameter, per-slider reset buttons, a `Copy Config JSON` action that copies the working config for writing into source defaults, and `Reset Defaults`. Debug edits SHALL be live preview only; no browser-local config overrides SHALL be persisted.

#### Scenario: Exporting tuned configuration
- **WHEN** the user adjusts parameters in `/?debug` and clicks `Copy Config JSON`
- **THEN** a serialized JSON snapshot matching `sceneConfig.ts` structure with the live edited values is copied to the clipboard, and the button confirms `COPIED — GIVE JSON TO CLAUDE`

#### Scenario: Live camera and rig tuning
- **WHEN** the user drags a camera preset position/target/FOV/roll control, shard control, or any numeric slider bar
- **THEN** the running 3D scene reflects the change immediately without reloading the page

#### Scenario: Apply Config persists current values
- **WHEN** the user finishes tuning and clicks `Copy Config JSON`
- **THEN** the working config JSON is copied to the clipboard for writing into `sceneConfig.ts` defaults, and the button briefly confirms `COPIED — GIVE JSON TO CLAUDE`

### Requirement: Per-Control Reset Buttons
Every numeric slider SHALL include an adjacent reset button that restores only that control to its source default from `defaultSceneConfig` and updates the live scene without touching other controls or persisted storage.

#### Scenario: Resetting one slider
- **WHEN** the user clicks the reset button beside a modified slider
- **THEN** only that parameter returns to its default in the panel and live scene while other modified controls keep their values, and source files are updated only when exported JSON is written into `sceneConfig.ts`

## REMOVED Requirements

### Requirement: Debug Panel Persistence and Reset

## ADDED Requirements

### Requirement: Source-Only Scene Defaults
`lib/config/sceneConfig.ts` `defaultSceneConfig` SHALL be the single source of truth. Normal and debug pages SHALL always initialize from it, never from browser-local applied snapshots; legacy `abyss:applied-config:v1` and debug-draft keys SHALL be purged on startup. Reloading `/?debug` SHALL discard unsaved preview edits, and `Reset Defaults` SHALL restore source defaults.

#### Scenario: Debug starts from source defaults
- **WHEN** the user opens `/` or `/?debug` after previously saving a browser-local override
- **THEN** legacy storage is purged and the scene initializes from `defaultSceneConfig`

#### Scenario: Unsaved preview discarded on reload
- **WHEN** the user changes sliders without exporting and reloads `/?debug`
- **THEN** the panel re-reads `defaultSceneConfig` and the preview values are gone

#### Scenario: Reset restores source defaults
- **WHEN** the user activates `Reset Defaults`
- **THEN** every control returns to its `defaultSceneConfig` value and the scene uses those defaults

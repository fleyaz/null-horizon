# Design

## Source-only defaults
- `debugPersistence.ts` keeps `applyConfigOverrides` (used by Reset Defaults) and adds `purgeLegacyConfigStorage()` to delete `abyss:applied-config:v1`, `abyss:debug-config:v1`, and `abyss:debug-config:v2`.
- `AbyssCanvas` calls `purgeLegacyConfigStorage()` and clones `defaultSceneConfig`; it never reads localStorage applied config on `/` or `/?debug`.
- `debugPanel` removes Apply/localStorage save and the duplicate copy action: `Copy Config JSON` copies the working config to clipboard, logs guidance, and temporarily renames itself `COPIED — GIVE JSON TO CLAUDE`. `Reset Defaults` resets in place and purges legacy keys.
- Workflow: tune in `/?debug`, Copy Config JSON, paste to Claude; Claude writes values into `defaultSceneConfig`, commits, deploys.

## Cameras
- `cameraDirector` makes pointer parallax targets zero while `preset === 'MANDELBROT'`; smoothed pointer and subject counter-rotation decay to zero, so mouse movement no longer moves CAM_02. Other presets keep existing parallax.
- `sceneConfig.cameras.BIFURCATION`: `[0, 2.2, 13]` → `[0, 1.9, 0]`, FOV 36, roll 0, morph 1.0; front-on centered framing of the fractal manifold and steles. Verified screenshot at 1260×696.

## Verification
- `tsc`, build, strict validation.
- Playwright: after legacy storage injection, `/` shows source defaults (CAM_02 central axis) and legacy keys are purged; `/?debug` Reset Defaults works; mouse movement does not shift CAM_02; CAM_03 renders frontal centered.

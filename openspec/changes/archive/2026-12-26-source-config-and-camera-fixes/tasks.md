# Tasks

## 1. Source-only config
- [x] 1.1 Replace applied-config storage with `purgeLegacyConfigStorage`; always initialize from `defaultSceneConfig`; remove `Apply Config`, make `Copy Config JSON` copy + prompt for Claude.
- [x] 1.2 Verify legacy localStorage purged, debug reload resets to source defaults, and debug export copies JSON; update fractal-abyss spec.

## 2. Camera fixes
- [x] 2.1 Disable pointer parallax (camera + subject) on MANDELBROT central-axis view.
- [x] 2.2 Set BIFURCATION to frontal centered framing `[0, 2.2, 13]` → `[0, 1.9, 0]`, FOV 36, roll 0; verify visual and mouse-lock with Playwright.
- [x] 2.3 Update camera-lens-language delta spec/design and run `npx tsc --noEmit`, `npm run build`, `openspec validate source-config-and-camera-fixes --strict`.
- [x] 2.4 Playwright verification: seeded legacy `abyss:applied-config:v1` / `abyss:debug-config:v2` were purged on load; debug panel shows only `Copy Config JSON` + `Reset Defaults`; copy button confirmed `COPIED — GIVE JSON TO CLAUDE`; modifying `intensity` to 0.42 without export reverted to source default 1.5 on reload; CAM_03 frontal screenshot verified; CAM_02 stayed centered with pointer at both far-left and far-right.

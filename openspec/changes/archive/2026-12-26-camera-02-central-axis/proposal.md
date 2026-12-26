# CAM_02 MANDELBROT central-axis framing

## Why
The user prefers CAM_02 (`MANDELBROT`) on the central vertical axis instead of the oblique, rolled diagonal composition: a symmetric top-down view centered on the Mandelbrot set in the well floor.

## What Changes
- `sceneConfig.cameras.MANDELBROT`: position `[0, 13.4, 0.02]`, target `[0, -2.8, 0]`, FOV `62`, roll `0`, morph `0.0` (tiny z offset avoids lookAt degeneracy while staying visually on-axis).
- Update `camera-lens-language` spec so MANDELBROT is the intentional centered/symmetric exception while other presets keep their asymmetric lens language.

## Impact
Affected code: `lib/config/sceneConfig.ts`. Spec: `camera-lens-language`. No new dependencies.

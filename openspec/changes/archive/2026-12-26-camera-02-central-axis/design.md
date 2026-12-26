# Design

CAM_02 `MANDELBROT` was `position [1.8, 13.4, 1.4]`, `target [-0.7, -2.8, 0.3]`, `roll 12`. Changed to `position [0, 13.4, 0.02]`, `target [0, -2.8, 0]`, `roll 0`, keeping FOV 62 and morph 0. The 0.02 z offset keeps the vertical look-down direction from being parallel to the default up vector. The spiral rings and Mandelbrot boundary now sit symmetrically around screen center. Verified via Playwright screenshot with no console errors.

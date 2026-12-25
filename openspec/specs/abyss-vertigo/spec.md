# abyss-vertigo Specification

## Purpose
Defines the vertiginous infinite descent of the abyss: a seamless self-similar fractal deep-zoom backdrop, log-scale looping abyss rings, and velocity-stretched chaos filaments synchronized with scroll and time.

## Requirements

### Requirement: Monotonic Self-Similar Fractal Deep-Zoom Backdrop
The system SHALL render a real-time GLSL dual-octave Mandelbrot deep-zoom backdrop whose zoom phase advances monotonically into finer microscopic self-similar structures over time and on user scroll/camera transitions, never zooming backward into coarse pixels.

#### Scenario: Continuous microscopic descent on scroll
- **WHEN** the user scrolls forward or backward on the canvas
- **THEN** the fractal zoom phase advances monotonically inward and the dual-octave blend smoothly transitions across self-similar spiral scales without visible seams.

### Requirement: Infinite Log-Scale Looping Abyss Rings
The ribbed stone rings of `AbyssWell` SHALL cycle continuously in log-scale depth and accelerate angularly toward the core, creating spatial abyssal vertigo synchronized with the fractal backdrop.

#### Scenario: Seamless ring recycling
- **WHEN** an abyss ring reaches the upper exit threshold
- **THEN** it fades out smoothly and wraps to the deepest radius without visual popping.

### Requirement: Curl-Noise Chaos Filaments
The ambient chaotic background SHALL render velocity-stretched curl/helical `LineSegments` filaments instead of uniform circular `PointsMaterial` dots, respecting `isLowPower` and `prefers-reduced-motion`.

#### Scenario: Low-power or reduced-motion mode
- **WHEN** `prefers-reduced-motion` is enabled or the viewport is low-power
- **THEN** filament count is halved or frozen and vertigo rotation is suppressed.

# Spec Delta

## MODIFIED Requirements

### Requirement: Scroll-Velocity Reactive Modulation
Wheel scrolling SHALL inject energy proportional to wheel velocity with fast attack and slow decay (~1.4 s). Higher energy SHALL audibly increase crackle density, cluster size, brightness/amplitude, sub/carrier/shimmer/micro levels, and SHALL drive a continuous band-pass "zoom whoosh" and throttled low thump. Modulation SHALL remain active under LOCK CAM.

#### Scenario: Faster scrolling intensifies radiation activity
- **WHEN** the user scrolls rapidly compared with scrolling slowly
- **THEN** crackle events become denser, brighter and burstier, low/carrier/shimmer layers grow stronger, and the zoom whoosh rises noticeably before relaxing smoothly after scrolling stops

#### Scenario: Modulation during camera lock
- **WHEN** LOCK CAM is active and the user scrolls the wheel
- **THEN** scroll energy still drives whoosh, thump and crackle modulation even though the camera preset does not change

#### Scenario: Scroll whoosh and low thump
- **WHEN** wheel events arrive
- **THEN** a band-limited noise sweep rises in pitch/level with scroll energy and a throttled low-frequency zoom thump reinforces each strong wheel pulse without stacking into harshness

#### Scenario: Decay after scrolling stops
- **WHEN** scrolling stops
- **THEN** radiation density, whoosh and layer boosts return smoothly toward baseline over roughly 1.4 seconds

### Requirement: Contextual Section Adaptation and AXIOM Underwater Filter
The soundtrack SHALL adapt layer balance and view-specific effects smoothly to the active preset. AXIOM SHALL apply the underwater chain (cascaded ~480 Hz Q≈2.1 and ~820 Hz Q≈0.85 low-passes, ~170 Hz +7 dB lowshelf, short reverb send, calibrated gain) over ~0.72 s plus a deep pressure layer; leaving restores the dry mix.

#### Scenario: Entering AXIOM
- **WHEN** the user navigates to AXIOM (SINGULARITY)
- **THEN** high frequencies soften, a 30 Hz-class pressure layer swells in, and output loudness stays within the calibrated range without clipping or silence gaps

#### Scenario: Leaving AXIOM
- **WHEN** the user navigates from AXIOM back to SANCTUM or ARCHIVE
- **THEN** the dry full-band soundtrack and destination view's effects return smoothly

#### Scenario: Preset-specific balance
- **WHEN** the camera preset changes among VOID, MANDELBROT, BIFURCATION, and ARCHIVE
- **THEN** each preset moves to its own layer balance and dedicated view effect smoothly without retriggering the fade-in and without large loudness jumps

## ADDED Requirements

### Requirement: Per-View Acoustic Identities
Each camera view SHALL have a distinct, melody-free acoustic identity on the shared ambience: VOID as a balanced baseline; MANDELBROT with crystalline shimmer, two extra high partials and stereo ping-pong echoes; BIFURCATION with a soft period-doubling sub pulse (halving 1.2→0.15 s over a ~20 s cycle); ARCHIVE as a dry, quiet stone room with 196 Hz-class slow beating; SINGULARITY with underwater filtering and a deep pressure swell.

#### Scenario: Mandelbrot crystalline echoes
- **WHEN** the camera is in MANDELBROT
- **THEN** shimmer is clearly elevated with added high partials and audible alternating left/right echoes on shimmer and crackle

#### Scenario: Bifurcation period-doubling pulse
- **WHEN** the camera is in BIFURCATION
- **THEN** a soft sub thump repeats at slowly halving intervals and resets, while the electronic carrier is more prominent and wind is reduced

#### Scenario: Archive stone room
- **WHEN** the camera is in ARCHIVE
- **THEN** wind, crackle, shimmer and reverb are strongly reduced and a warm, slowly beating low-mid stone resonance sits under the mix

#### Scenario: Singularity pressure
- **WHEN** the user enters AXIOM / SINGULARITY
- **THEN** the underwater timbre is joined by a slowly swelling 30 Hz-class pressure layer

#### Scenario: View effect intensity control
- **WHEN** `viewFxMix` is set to zero
- **THEN** all dedicated view effects (echoes, pulse, stone resonance, pressure layer) are muted while the base ambience and underwater chain still work

### Requirement: Camera Transition Tuning Sweep
On a camera preset change (not initial load or re-selecting the current preset), the system SHALL play a restrained ~0.8 s tuning-style sweep: band-passed noise gliding downward when moving toward deeper presets and upward when returning, plus a soft low thump. It SHALL be routed through the main input so AXIOM's underwater chain processes it, and its level SHALL be controlled by `transitionGain`.

#### Scenario: Descending into deeper view
- **WHEN** the preset changes from an earlier to a later camera in the sequence (e.g. VOID → MANDELBROT)
- **THEN** a short downward noise sweep with a soft low thump plays and blends into the new view's ambience

#### Scenario: Returning upward
- **WHEN** the preset changes back toward an earlier camera (e.g. ARCHIVE → VOID)
- **THEN** the sweep glides upward instead

#### Scenario: No sweep on load or same preset
- **WHEN** the engine first starts or the user selects the already active preset
- **THEN** no transition sweep is triggered

### Requirement: View FX Debug Controls and Loudness Consistency
The `/?debug` Audio folder SHALL include live `viewFxMix` and `transitionGain` sliders, each with the standard per-slider reset, Reset Defaults coverage and localStorage persistence. Dry presets SHALL be loudness-calibrated so their RMS stays within roughly ±2.5 dB of the VOID baseline and peaks stay below clipping.

#### Scenario: View effect debug sliders
- **WHEN** the user changes `viewFxMix` or `transitionGain` in debug mode and reloads
- **THEN** the changes apply live, persist across reload before audio graph construction, and reset individually or globally like other audio controls

#### Scenario: Balanced loudness across views
- **WHEN** the camera moves through VOID, MANDELBROT, BIFURCATION, and ARCHIVE at default settings
- **THEN** measured output RMS stays within roughly ±2.5 dB of the VOID baseline and pre-limiter peaks stay clear of clipping

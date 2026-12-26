# ambient-audio Specification

## Purpose
为「深渊分形井」提供零资源、实时合成的太空电子辐射氛围声景：无旋律、低频、循环、可随滚动速度和场景状态变化，并在首次用户手势后平滑淡入，同时可在顶部导航与调试面板中控制。

## Requirements

### Requirement: Procedural Space Electronic Radiation Soundtrack
The system SHALL synthesize an ambient, melody-free, seamlessly looping soundtrack in real time with Web Audio and no external audio files. The mix SHALL combine a low-frequency sub drone, pink-noise cosmic wind, an inharmonic electronic carrier with slow-modulated static, Geiger-style radiation crackle, subtle shimmer, and spatial reverb. Crackle SHALL be irregular ultra-short bandpass noise bursts (sharp attack, sub-2ms-scale decay, dead time, occasional clusters), never tonal chimes.

#### Scenario: No external audio assets required
- **WHEN** the page runs on a fresh deployment with no WAV/MP3 files under `public/`
- **THEN** the soundtrack is produced entirely from browser synthesis and starts without network audio requests

#### Scenario: Radiation crackle character
- **WHEN** the soundtrack is audible at default settings
- **THEN** the radiation layer emits irregular clusters of very short broadband clicks and micro-dust rather than pitched or bell-like tones, with occasional dense bursts

#### Scenario: Seamless ambient loop
- **WHEN** the soundtrack runs continuously for several minutes
- **THEN** noise buffers loop without audible seams, and no melodic sequence or periodic musical phrase is introduced

#### Scenario: Slow static modulation
- **WHEN** the background static layer is audible
- **THEN** its modulation swells slowly (well under once per second) instead of producing a noticeable 3×/second rustle loop

#### Scenario: AB hybrid layer balance
- **WHEN** the engine starts with default configuration
- **THEN** the low sub drone and cosmic wind provide the bed while the electronic carrier, slow-modulated static, and crackle remain clearly audible above it

### Requirement: Gesture-Gated Auto Fade-In and Sound Toggle
The soundtrack SHALL default to enabled and SHALL create or resume audio only after a user gesture, then fade in from silence over about 2.5 seconds. The top navigation SHALL include an accessible SOUND toggle; muting fades out and suspends audio, and re-enabling resumes with a fade-in. If the toggle is the first interaction, the result SHALL match the chosen state.

#### Scenario: Silent before interaction
- **WHEN** the page loads and no user interaction has occurred
- **THEN** no audio is audible and no autoplay errors are produced

#### Scenario: Automatic fade-in on first gesture
- **WHEN** the user first clicks, touches, or presses a key outside the sound toggle
- **THEN** the soundtrack begins and ramps smoothly from silence over about 2.5 seconds

#### Scenario: Toggle off and on from top navigation
- **WHEN** the user activates the SOUND control in the top navigation while sound is playing, then activates it again
- **THEN** sound fades out and the audio context suspends, then resumes and fades back in, with the control's pressed state reflecting the setting

#### Scenario: First gesture is the sound toggle
- **WHEN** the very first interaction is clicking the SOUND toggle to mute
- **THEN** the soundtrack does not audibly start and the control shows the disabled state

### Requirement: Scroll-Velocity Reactive Modulation
Wheel scrolling SHALL inject energy into the soundtrack proportional to wheel velocity, with fast attack and slow decay. Higher energy SHALL audibly increase crackle density/burstiness and sub, carrier, and shimmer intensity without abrupt jumps. Modulation SHALL keep working while LOCK CAM is active because scroll pulses still advance.

#### Scenario: Faster scrolling intensifies radiation activity
- **WHEN** the user scrolls rapidly compared with scrolling slowly
- **THEN** crackle events become denser and burstier and the low/carrier/shimmer layers grow more intense, then relax smoothly after scrolling stops

#### Scenario: Modulation during camera lock
- **WHEN** LOCK CAM is active and the user scrolls the wheel
- **THEN** scroll energy still drives the soundtrack modulation even though the camera preset does not change

### Requirement: Contextual Section Adaptation and AXIOM Underwater Filter
The soundtrack SHALL adapt layer balance smoothly to the active preset/section. In AXIOM it SHALL apply the underwater chain: cascaded ~480 Hz (Q≈2.1) and ~820 Hz (Q≈0.85) low-passes, ~170 Hz +7 dB lowshelf, short reverb send, and a calibrated final gain; transitions SHALL take ~0.72 s. Leaving AXIOM restores the dry mix.

#### Scenario: Entering AXIOM
- **WHEN** the user navigates to AXIOM (SINGULARITY)
- **THEN** high frequencies soften and low end thickens over roughly 0.72 seconds while output loudness stays near the dry level without clipping or silence gaps

#### Scenario: Leaving AXIOM
- **WHEN** the user navigates from AXIOM back to SANCTUM or ARCHIVE
- **THEN** the dry full-band soundtrack returns smoothly

#### Scenario: Preset-specific balance
- **WHEN** the camera preset changes among VOID, MANDELBROT, BIFURCATION, and ARCHIVE
- **THEN** layer balance adjusts smoothly for each preset without retriggering the fade-in

### Requirement: Output Safety and Low-Power Degradation
The master output SHALL pass through a limiter/compressor to prevent clipping. Low-power viewports SHALL use a reduced graph (fewer carrier/shimmer voices, shorter reverb impulse, smaller click pool). If Web Audio is unavailable or blocked, the page SHALL keep working without uncaught errors.

#### Scenario: No clipping under combined reactivity and scroll energy
- **WHEN** crackle density and layer gains peak under fast scrolling and all layers are active
- **THEN** the limiter bounds the output and no harsh clipping occurs

#### Scenario: Low-power mode
- **WHEN** the page runs on a low-power viewport
- **THEN** the audio graph omits a subset of carrier/shimmer voices and uses reduced impulse/buffer resources while preserving the ambient character

#### Scenario: Unsupported browser
- **WHEN** AudioContext is missing or fails to construct
- **THEN** the app renders and interacts normally with no uncaught exceptions

### Requirement: Audio Debug Controls and Persistence
In the `/?debug` art-direction panel, an Audio folder SHALL expose live sliders for master volume, sub/wind/carrier/shimmer gains, radiation rate, radiation gain, radiation micro gain, radiation burstiness, reverb mix, and scroll sensitivity. Each slider SHALL include the standard per-control reset button; Reset Defaults SHALL restore audio defaults; audio overrides SHALL persist via the existing debug localStorage mechanism and load before audio graph construction.

#### Scenario: Live debug adjustment
- **WHEN** the user changes an Audio slider while sound is playing
- **THEN** the corresponding audio parameter changes smoothly in real time

#### Scenario: Per-slider reset and global reset
- **WHEN** the user clicks a slider's reset button or Reset Defaults
- **THEN** that audio value (or all audio values) returns to the default and saved debug state updates accordingly

#### Scenario: Audio overrides survive reload
- **WHEN** the user changes audio values in debug mode, reloads, and interacts to start sound
- **THEN** the saved audio values are applied from the first audio frame

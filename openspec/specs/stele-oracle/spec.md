# stele-oracle Specification

## Purpose
Redefine how mathematical exhibits are presented in the abyss: terse oracle-like copy, a borderless KaTeX formula floating over the void, a signal-capture reveal, and irregular obsidian shards engraved with live mathematical motifs that speak in place of prose.

## Requirements

### Requirement: Minimal Oracle Copy
Each exhibit SHALL present by default only its code, one KaTeX core formula, and one English theorem name (such as `Itô's Formula`) revealed through the scramble-decode effect; no Chinese theorem text and no prose aphorism SHALL appear under the formula. Longer notes and tags SHALL remain hidden behind a subtle `[ ? ]` disclosure control.

#### Scenario: Opening an exhibit shows only the oracle essentials
- **WHEN** the user opens an exhibit in ARCHIVE
- **THEN** the view shows the exhibit code, one large rendered formula, and a scramble-decoding English theorem name, with no Chinese theorem text or prose aphorism visible

#### Scenario: Revealing the extended note
- **WHEN** the user activates the `[ ? ]` disclosure control
- **THEN** the longer description and tags become visible without changing the active exhibit or camera

### Requirement: Borderless Floating KaTeX Presentation
The core formula SHALL be rendered with KaTeX at a large glacial type scale directly over the 3D abyss, with no card background, border, divider, or backdrop blur. Only a faint radial scrim may sit behind the text for legibility, and the layout SHALL avoid HUD controls on desktop and narrow viewports.

#### Scenario: No framed panel remains
- **WHEN** an exhibit stele is shown
- **THEN** no rectangular bordered panel, divider lines, or opaque backdrop is visible around the formula

#### Scenario: Narrow viewport legibility
- **WHEN** the stele is shown on a narrow portrait viewport
- **THEN** the formula remains legible over the scene without overlapping the camera bar or navigation controls

### Requirement: Signal-Capture Formula Reveal
When the active exhibit changes, the formula SHALL briefly flicker through glitch/scramble frames before resolving to crisp KaTeX, and the theorem name SHALL scramble-decode from gibberish to its final text. Under `prefers-reduced-motion` both effects SHALL resolve immediately without positional jitter.

#### Scenario: Switching exhibits captures the formula
- **WHEN** the user switches to another exhibit via next/prev or shard selection
- **THEN** the formula passes through a brief signal-capture glitch and the theorem name scrambles into place, settling with no lingering jitter

#### Scenario: Reduced motion reveal
- **WHEN** `prefers-reduced-motion` is enabled and the active exhibit changes
- **THEN** the formula and theorem name appear without positional jitter or scramble frames

### Requirement: Obsidian Fragment Silhouettes and Engravings
The system SHALL render each floating knowledge shard as an irregular chamfered or notched obsidian fragment instead of a regular rectangle, with a live mathematical engraving unique to its exhibit (such as Euler rotation, bifurcation lines, stochastic surface, Itô quadratic variation, or attention geometry). Raycast picking and hover/selection highlight SHALL be preserved.

#### Scenario: Distinct shard silhouette and motif
- **WHEN** the five shards are viewed in the scene
- **THEN** each has an irregular non-rectangular outline and a visibly distinct animated motif engraved on its surface

#### Scenario: Interaction and degradation
- **WHEN** the user hovers or clicks a shard, or the device is low-power
- **THEN** hover tilt and click selection still work, while motif animation is simplified and texture resolution is reduced on low-power devices

### Requirement: Shard Self-Rotation
Each floating knowledge shard SHALL slowly self-rotate about its own vertical axis so its silhouette and engraving turn in view. When `prefers-reduced-motion` is enabled, self-rotation SHALL be frozen.

#### Scenario: Steles turn in view
- **WHEN** the scene is idle or an exhibit is focused
- **THEN** each shard slowly turns about its own vertical axis with its engraving readable from both faces

#### Scenario: Reduced motion locks the stele
- **WHEN** `prefers-reduced-motion` is enabled
- **THEN** stele self-rotation is frozen so the focused stele and its surroundings remain still

### Requirement: Stele-Relative Archive Camera
When an exhibit is active in `ARCHIVE`, the camera SHALL anchor its position and look target in the selected stele's rotating local frame so the viewing angle relative to the stele stays fixed as it self-rotates, while the surrounding scene moves relative to the camera.

#### Scenario: Viewing angle stays fixed relative to a rotating stele
- **WHEN** the active stele rotates during `ARCHIVE` focus
- **THEN** its face keeps the same relative angle and left-third offset in the frame while the planet, well, and other shards visibly rotate behind it

#### Scenario: Switching or closing from a locked stele
- **WHEN** the user selects the next/previous exhibit or closes the stele
- **THEN** the camera eases from the current stele-relative frame to the new stele's frame or the default void framing without a jump

### Requirement: Preserved Exhibit Navigation
Existing archive interactions SHALL keep working: clicking a shard opens its stele in ARCHIVE, previous/next controls cycle exhibits, and the close control returns to the void while accessible names remain descriptive.

#### Scenario: Cycling exhibits
- **WHEN** the user activates next or previous while a stele is open
- **THEN** the active exhibit changes and the stele replays the signal-capture reveal

#### Scenario: Closing the stele
- **WHEN** the user activates the close control
- **THEN** the exhibit closes and the scene returns to the default void state

### Requirement: High-Fidelity Focused Stele Engraving
While an exhibit is focused in ARCHIVE, its stele SHALL render its engraving at a high-resolution quality tier (at least 512×768 on desktop) with crisp scaled strokes and labels, anisotropic filtering, refined silhouette bevels, and a subtle rim highlight. Idle shards, low-power devices, and camera transitions SHALL use lighter tiers without exceeding the per-frame texture upload budget.

#### Scenario: Focused stele clarity
- **WHEN** an exhibit is focused in `ARCHIVE` and the camera settles
- **THEN** the stele's engraving, code label, and silhouette edges appear visibly sharper than the 384×576 tier

#### Scenario: Transition and low-power fallback
- **WHEN** the camera is transitioning or the viewport is low-power
- **THEN** high-resolution updates are deferred or skipped in favor of lighter tiers while preserving the one-upload-per-frame budget

### Requirement: Archive Focus Isolation and Readability
When an exhibit is focused in ARCHIVE, non-active steles and wireframes SHALL dim to near-invisible presence and pause idle engraving updates. Closing the exhibit or switching to any non-ARCHIVE camera SHALL clear focus and restore every stele to full opacity and idle refresh. The active stele's formula, English theorem label, and controls SHALL remain borderless and readable without overflow.

#### Scenario: Focused exhibit stands alone
- **WHEN** an exhibit is focused in `ARCHIVE`
- **THEN** only that stele and its engraving remain clearly visible while the other steles fade and stop updating their idle textures

#### Scenario: Leaving focus restores other steles
- **WHEN** the user closes the exhibit or switches to any non-ARCHIVE camera via the deck or scroll wheel
- **THEN** focus is cleared and all steles return to full opacity with idle engraving refresh resumed

#### Scenario: Readable formula at all sizes
- **WHEN** the stele is viewed at desktop `1440×900` or portrait `390×844`
- **THEN** formula, theorem name, and controls are larger than before with stronger background contrast and no horizontal overflow

### Requirement: Itô Formula Exhibit
Exhibit `EX_04` SHALL present Itô's lemma with id `ito`, title `ITÔ`, the two-line stochastic differential form, an English theorem label `Itô's Formula`, and an Itô quadratic-variation engraving motif, replacing the former no-arbitrage APT exhibit across store types, shard data, and exhibit navigation.

#### Scenario: Cycling to EX_04 shows Itô's lemma
- **WHEN** the user opens EX_04 in ARCHIVE
- **THEN** the drawer shows the Itô formula and `Itô's Formula` theorem label, and the stele engraving shows the Itô motif with no APT/no-arbitrage copy remaining

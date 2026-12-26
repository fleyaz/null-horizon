# Spec Delta

## ADDED Requirements

### Requirement: Archive Focus Isolation and Readability
When an exhibit is focused in ARCHIVE, non-active steles and wireframes SHALL dim to near-invisible presence and pause idle engraving updates so background motifs cannot conflict with the active exhibit. The active stele's formula, oracle, controls, and labels SHALL use larger type and a stronger radial contrast scrim while remaining borderless, with multi-line layouts where needed to fit desktop and portrait viewports without overflow.

#### Scenario: Focused exhibit stands alone
- **WHEN** an exhibit is focused in `ARCHIVE`
- **THEN** only that stele and its engraving remain clearly visible while the other steles fade and stop updating their idle textures

#### Scenario: Readable formula at all sizes
- **WHEN** the stele is viewed at desktop `1440×900` or portrait `390×844`
- **THEN** formula, aphorism, and controls are larger than before with stronger background contrast and no horizontal overflow

## MODIFIED Requirements

### Requirement: High-Fidelity Focused Stele Engraving
While an exhibit is focused in ARCHIVE, its stele SHALL render its engraving at a high-resolution quality tier (at least 512×768 on desktop) with crisp scaled strokes and labels, anisotropic filtering, refined silhouette bevels, and a subtle rim highlight. Idle shards, low-power devices, and camera transitions SHALL use lighter tiers without exceeding the per-frame texture upload budget.

#### Scenario: Focused stele clarity
- **WHEN** an exhibit is focused in `ARCHIVE` and the camera settles
- **THEN** the stele's engraving, code label, and silhouette edges appear visibly sharper than the 384×576 tier

#### Scenario: Transition and low-power fallback
- **WHEN** the camera is transitioning or the viewport is low-power
- **THEN** high-resolution updates are deferred or skipped in favor of lighter tiers while preserving the one-upload-per-frame budget

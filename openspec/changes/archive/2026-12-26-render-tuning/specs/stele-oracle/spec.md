# Spec Delta

## ADDED Requirements

### Requirement: High-Fidelity Focused Stele Engraving
While an exhibit is focused in ARCHIVE, its stele SHALL render its engraving at a higher-resolution quality tier (at least 384×576 on desktop) with crisp scaled strokes and labels, refined silhouette bevels, and a subtle rim highlight. Idle shards, low-power devices, and camera transitions SHALL use lighter tiers without exceeding the per-frame texture upload budget.

#### Scenario: Focused stele clarity
- **WHEN** an exhibit is focused in `ARCHIVE` and the camera settles
- **THEN** the stele's engraving, code label, and silhouette edges appear visibly sharper than the previous 192×288 texture tier

#### Scenario: Transition and low-power fallback
- **WHEN** the camera is transitioning or the viewport is low-power
- **THEN** high-resolution updates are deferred or skipped in favor of lighter tiers while preserving the one-upload-per-frame budget

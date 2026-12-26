# Spec Delta

## MODIFIED Requirements

### Requirement: Deferred Texture Work During Transitions
Camera transitions SHALL pause stele engraving redraws; the focused stele SHALL draw its high-resolution tier once after settling and then keep that texture static while focus remains, with no periodic uploads. The focused camera lock SHALL read stele transforms updated in the same frame so the locked stele does not jitter.

#### Scenario: Transitioning into a focused stele
- **WHEN** the camera moves into `ARCHIVE` focus or between exhibits
- **THEN** no texture redraw burst occurs during motion and the focused stele renders its high-resolution tier once after settling

#### Scenario: Focused stele steady hold
- **WHEN** an exhibit remains focused in `ARCHIVE` while its stele orbits and self-rotates
- **THEN** its engraving texture stays static with no periodic canvas uploads, and the camera lock uses the same-frame shard transform so the stele stays fixed in view without small-range stutter or jitter

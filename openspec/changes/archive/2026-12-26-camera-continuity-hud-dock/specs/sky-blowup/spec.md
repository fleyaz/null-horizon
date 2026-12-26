# Spec Delta

## REMOVED Requirements

### Requirement: ZENITH Hero Sky Reveal and Isolation

## ADDED Requirements

### Requirement: Sky Megastructure Persistence Across Cameras
The first-version annular vortex + beam megastructure SHALL remain rendered in every camera preset, with full strength in ZENITH and reduced strength elsewhere, smoothly blended across preset changes so it never pops or disappears. ZENITH SHALL still hide well, manifold, shards, atmosphere filaments, and distant ringed bodies while keeping the local planet foreground, restoring them on exit.

#### Scenario: Megastructure exists in every view
- **WHEN** the user visits CAM_01 through CAM_06
- **THEN** the sky ring + beam remains rendered in every preset, at full strength in ZENITH and as a reduced-strength sky backdrop in the other presets

#### Scenario: No sky-object pop during camera switches
- **WHEN** the user switches between any two preset positions
- **THEN** the ring/beam presence eases smoothly between preset weights rather than toggling visibility at transition start

#### Scenario: ZENITH isolation retained
- **WHEN** the camera is in ZENITH
- **THEN** the well, manifold, shards, atmosphere filaments, and distant ringed bodies are hidden while the fractal planet foreground and full-strength megastructure remain visible

#### Scenario: Leaving ZENITH restores foreground
- **WHEN** the user leaves ZENITH
- **THEN** the hidden foreground layers reappear and hidden shard picking becomes active again

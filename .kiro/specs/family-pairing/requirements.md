# Family Pairing — Requirements

## Introduction
The grandchild sets up a box and gets a short pairing code. On the box device they enter/scan it once to link the two, with no accounts or passwords.

## Requirements

### R1 — Generate a human-friendly code
- THE SYSTEM SHALL generate a 6-character code from an unambiguous alphabet (no 0/O, 1/I/L) so it is easy to read aloud and type.
- Codes SHALL be uppercase and fixed length.

### R2 — Validate and normalise input
- WHEN a user types a code, THE SYSTEM SHALL accept it case-insensitively and ignore spaces/dashes.
- THE SYSTEM SHALL reject any code containing characters outside the alphabet or of the wrong length.

### R3 — Pair lookup
- THE SYSTEM SHALL map a valid code to a pairing id, and return nothing for an unknown code.
- A normalised valid code SHALL round-trip: format(parse(x)) is stable.

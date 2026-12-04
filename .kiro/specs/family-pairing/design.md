# Family Pairing — Design

## Pure logic (`src/lib/pairing/code.ts`, property-tested)
- Pairing codes link a family phone to one box without accounts or passwords (senior-ux: no login).
- `generateCode(rng): string` — a fixed-length code from an unambiguous alphabet (no 0/O, 1/I/L) so an elderly user reading it aloud, or a grandchild typing it, can't confuse characters.
- `parseCode(raw): string | null` — normalises case/spacing, validates length and alphabet; returns null on anything invalid (never throws).
- `formatCode(code): string` — display grouping (e.g. `RD4K7M`).
- `rng` is injected so the generator is deterministic under test.

## Properties (`code.property.test.ts`, fast-check)
- Generated codes are always the right length and only use the allowed alphabet.
- `parseCode(formatCode(generateCode())) === generateCode()` round-trips (format/parse are inverse up to normalisation).
- `parseCode` rejects every string containing a disallowed/ambiguous character, and accepts valid ones case- and space-insensitively.
- Uniqueness: within a run the store retries on collision, so two live pairings never share a code.

## Storage + route
- `src/lib/store/store.ts`: `createPairing(dialect)` (retries on code collision), `getByCode(code)`, `getPairing(id)`.
- `src/app/api/pairing/route.ts`: `POST { dialect }` → `{ id, code, display }`; `GET ?code=` resolves a code to a pairing (400 invalid, 404 unknown).
- Two-phone demo: `?room=` on `/box` and `/family` is the lightweight shared-room equivalent, persisted in Vercel Blob (`src/lib/store/room.ts`); a full pairing-code flow and the room flow share the same no-account principle.

## Why the logic is isolated
Code generation/validation is a trust boundary (a wrong code pairs the wrong box). Keeping it pure with property tests proves the alphabet and round-trip invariants hold for all inputs, not just the happy path.

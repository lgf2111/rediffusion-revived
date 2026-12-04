/** Unambiguous alphabet: no 0/O, 1/I/L, to be read aloud and typed by seniors/family. */
export const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const CODE_LENGTH = 6;

/** Generate a random pairing code, e.g. "K7M2PQ". */
export function generateCode(rand: () => number = Math.random): string {
  let out = "";
  for (let i = 0; i < CODE_LENGTH; i++) {
    out += CODE_ALPHABET[Math.floor(rand() * CODE_ALPHABET.length)];
  }
  return out;
}

/** Normalise user input: strip spaces/dashes, uppercase. Returns null if invalid. */
export function parseCode(input: string): string | null {
  const cleaned = input.replace(/[\s-]/g, "").toUpperCase();
  if (cleaned.length !== CODE_LENGTH) return null;
  for (const ch of cleaned) {
    if (!CODE_ALPHABET.includes(ch)) return null;
  }
  return cleaned;
}

/** Display form (grouped for readability): "K7M 2PQ". */
export function formatCode(code: string): string {
  return `${code.slice(0, 3)} ${code.slice(3)}`;
}

export function isValidCode(input: string): boolean {
  return parseCode(input) !== null;
}

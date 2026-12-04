import { describe, it, expect } from "vitest";
import fc from "fast-check";
import {
  generateCode,
  parseCode,
  formatCode,
  isValidCode,
  CODE_ALPHABET,
  CODE_LENGTH,
} from "./code";

describe("pairing code (property-based)", () => {
  it("generateCode always produces a valid, correctly-sized code from the alphabet", () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 1, noNaN: true }), (seed) => {
        let s = seed;
        const rand = () => {
          s = (s * 9301 + 49297) % 233280 / 233280; // deterministic LCG
          return s;
        };
        const code = generateCode(rand);
        expect(code).toHaveLength(CODE_LENGTH);
        for (const ch of code) expect(CODE_ALPHABET).toContain(ch);
      }),
    );
  });

  it("parse is case-insensitive and ignores spaces/dashes; format(parse(x)) round-trips", () => {
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom(...CODE_ALPHABET.split("")), {
          minLength: CODE_LENGTH,
          maxLength: CODE_LENGTH,
        }),
        fc.boolean(),
        (chars, lower) => {
          const code = chars.join("");
          const messy = (lower ? code.toLowerCase() : code)
            .split("")
            .join(Math.random() < 0.5 ? " " : "-"); // inject separators
          const parsed = parseCode(messy);
          expect(parsed).toBe(code);
          // formatted display still parses back to the same code
          expect(parseCode(formatCode(code))).toBe(code);
        },
      ),
    );
  });

  it("rejects wrong length or out-of-alphabet characters (0,O,1,I,L)", () => {
    expect(parseCode("ABC")).toBeNull();
    expect(parseCode("ABCDEFG")).toBeNull();
    for (const bad of ["0", "O", "1", "I", "L"]) {
      expect(isValidCode("ABCDE" + bad)).toBe(false);
    }
  });

  it("valid codes never contain confusable characters", () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 1, noNaN: true }), (seed) => {
        let s = seed;
        const code = generateCode(() => {
          s = (s * 9301 + 49297) % 233280 / 233280;
          return s;
        });
        expect(/[01OIL]/.test(code)).toBe(false);
      }),
    );
  });
});

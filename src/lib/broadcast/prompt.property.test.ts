import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { buildPrompt, parseScript, DIALECT_RULES } from "./prompt";
import { Dialect, MAX_SCRIPT_CHARS } from "./types";

const dialects: Dialect[] = ["cantonese", "hokkien"];

describe("buildPrompt (property-based)", () => {
  it("always states the character cap and asks for strict JSON, for any input", () => {
    fc.assert(
      fc.property(
        fc.string(),
        fc.option(fc.string(), { nil: undefined }),
        fc.boolean(),
        fc.constantFrom(...dialects),
        (title, summary, advisory, dialect) => {
          const p = buildPrompt({ title, summary, advisory }, dialect);
          expect(p).toContain(String(MAX_SCRIPT_CHARS));
          expect(p).toContain("scriptChinese");
          expect(p).toContain("scriptEnglish");
          // the dialect's own name must appear so the model writes the right variety
          expect(p).toContain(DIALECT_RULES[dialect].name);
        },
      ),
    );
  });

  it("includes the no-invention instruction exactly when the item is an advisory", () => {
    fc.assert(
      fc.property(fc.string(), fc.constantFrom(...dialects), (title, dialect) => {
        const withAdv = buildPrompt({ title, advisory: true }, dialect);
        const without = buildPrompt({ title, advisory: false }, dialect);
        expect(withAdv).toContain("do NOT invent facts");
        expect(without).not.toContain("do NOT invent facts");
      }),
    );
  });

  it("a family message is addressed one-to-one to the named listener, not a public broadcast", () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        fc.constantFrom(...dialects),
        (text, dialect) => {
          const p = buildPrompt(
            { title: text, kind: "message", fromName: "阿伟", toName: "阿嫲" },
            dialect,
          );
          // names both parties and marks it private
          expect(p).toContain("阿伟");
          expect(p).toContain("阿嫲");
          expect(p).toContain("PRIVATE");
          expect(p).toContain("NOT a public broadcast");
          // the public broadcast opener must NOT be the instruction here
          expect(p).not.toContain("radio storyteller speaking to an elderly");
        },
      ),
    );
  });
});

describe("parseScript (property-based: round-trip)", () => {
  it("recovers any well-formed script object, even wrapped in code fences / noise", () => {
    fc.assert(
      fc.property(
        fc.record({
          title: fc.string(),
          scriptChinese: fc.string(),
          scriptEnglish: fc.string(),
        }),
        fc.constantFrom("", "```json\n", "```\n", "Here you go:\n"),
        fc.constantFrom("", "\n```", "\nThanks!"),
        (obj, prefix, suffix) => {
          const raw = prefix + JSON.stringify(obj) + suffix;
          const parsed = parseScript(raw);
          expect(parsed.title).toBe(obj.title.trim());
          expect(parsed.scriptChinese).toBe(obj.scriptChinese.trim());
          expect(parsed.scriptEnglish).toBe(obj.scriptEnglish.trim());
        },
      ),
    );
  });

  it("throws on output with no JSON object", () => {
    fc.assert(
      fc.property(
        fc.string().filter((s) => !s.includes("{") && !s.includes("}")),
        (s) => {
          expect(() => parseScript(s)).toThrow();
        },
      ),
    );
  });
});

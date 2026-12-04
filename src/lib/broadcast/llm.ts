import { Dialect, SourceItem, DialectScript } from "./types";
import { buildPrompt, parseScript } from "./prompt";
import { mockRewrite } from "./mock";

/**
 * Model fallback chain (see .kiro/steering/tech.md). Preview/flash models get
 * overloaded, so we try each in order until one responds.
 */
const MODEL_CHAIN = [
  "gemini-3.1-pro-preview",
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash",
];

const ENDPOINT = (model: string, key: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;

interface RewriteResult extends DialectScript {
  model: string; // which model produced it, or "mock"
}

/**
 * Rewrite a source item into a dialect script.
 * Resilience ladder: live model A -> B -> C -> deterministic mock.
 */
export async function rewriteToDialect(
  item: SourceItem,
  dialect: Dialect,
): Promise<RewriteResult> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return { ...mockRewrite(item, dialect), model: "mock" };
  }

  const prompt = buildPrompt(item, dialect);
  const body = JSON.stringify({
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { thinkingConfig: { thinkingBudget: 0 }, temperature: 0.7 },
  });

  let lastErr: unknown;
  for (const model of MODEL_CHAIN) {
    try {
      const res = await fetch(ENDPOINT(model, key), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
      if (!res.ok) {
        // 429 (overloaded) / 5xx -> try the next model
        lastErr = new Error(`${model}: HTTP ${res.status}`);
        continue;
      }
      const data = await res.json();
      const text: string | undefined =
        data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        lastErr = new Error(`${model}: empty response`);
        continue;
      }
      return { ...parseScript(text), model };
    } catch (err) {
      lastErr = err;
    }
  }

  // Everything live failed -> never crash the app, fall back to mock.
  console.warn("[llm] all models failed, using mock:", lastErr);
  return { ...mockRewrite(item, dialect), model: "mock" };
}

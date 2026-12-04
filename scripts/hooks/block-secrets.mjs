#!/usr/bin/env node
// Kiro PreToolUse hook: blocks file writes that contain what looks like a real API key.
// Reads the hook's JSON payload from stdin. Exit 2 = block, with the reason on stderr.
// Patterns are built from parts so this file never matches itself.

const chunks = [];
for await (const chunk of process.stdin) chunks.push(chunk);
const payload = Buffer.concat(chunks).toString("utf8");

// Writing to .env.local is the one place secrets are allowed (it is gitignored).
if (/\.env\.local/.test(payload)) process.exit(0);

const p = (...parts) => new RegExp(parts.join(""));
const patterns = [
  ["OpenAI key", p("s", "k-", "(proj-)?[A-Za-z0-9_-]{32,}")],
  ["Anthropic key", p("s", "k-", "ant-[A-Za-z0-9_-]{20,}")],
  ["Google API key", p("AI", "za[0-9A-Za-z_-]{35}")],
  ["GitHub token", p("gh", "[pousr]_[A-Za-z0-9]{36,}")],
  ["AWS access key", p("AK", "IA[0-9A-Z]{16}")],
  ["Hugging Face token", p("h", "f_[A-Za-z0-9]{30,}")],
  ["Private key", p("-----BEGIN ", "[A-Z ]*PRIVATE KEY-----")],
];

const hits = patterns.filter(([, re]) => re.test(payload)).map(([name]) => name);
if (hits.length > 0) {
  console.error(
    `Blocked: this write contains what looks like a secret (${hits.join(", ")}). ` +
      "Put secrets in .env.local and read them from process.env instead.",
  );
  process.exit(2);
}
process.exit(0);

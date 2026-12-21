// Funniest One-Line Excuse for Hitting Snooze.
// A tiny deterministic Node 22 program (stdlib only): it writes exactly
// one line of text — the funniest excuse a sleepy person gives their
// alarm while asking for five more minutes of sleep —
// to <output-dir>/entry.txt (default /output/entry.txt).
// No wall-clock, no randomness, no network, no environment reads: the
// same run always writes the same bytes.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one beat, one read. The narrator's dream just offered
// him a promotion — a concrete reversal: he cannot quit a job on its
// first day, even though the job is only a dream. First person,
// sleepy bargaining with the alarm, no jargon, no second punchline,
// no death word; the fool is the narrator, never the alarm.
// Pola 219 (one beat, one read); Pola 260 (no dev jargon); Pola 165
// (zero surprising death words). Distinct from the #6 snooze winner
// ("bury the man who set that alarm") and from the #75 alarm-6am
// "Four snoozes in" family: no burial, no snooze-count. v1 (pillow
// headlock) scored mock 520k — verdict: pillow-hostage is a stock
// snooze trope; revised once to the dream-promotion angle.
const ENTRY =
  "Five more minutes \u2014 my dream just offered me a promotion and I can't quit on my first day.";

const MIN_CHARS = 1;
const MAX_CHARS = 200;

function fail(message: string): never {
  throw new Error(`entry gate failed: ${message}`);
}

// Count characters as Unicode code points, so an astral character
// (emoji, em dash) counts once, the way the gate counts it.
function charCount(text: string): number {
  return [...text].length;
}

// Gate: UTF-8 text, 1-200 characters, exactly one line, not blank.
function validateEntry(text: string): void {
  const chars = charCount(text);
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    fail(`length ${chars} chars, must be ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (text.trim().length === 0) {
    fail("entry is only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    fail("entry must be exactly one line");
  }
  // Round-trip through UTF-8: the text must survive encoding unchanged.
  if (Buffer.from(text, "utf8").toString("utf8") !== text) {
    fail("entry is not clean UTF-8 text");
  }
}

function main(): void {
  validateEntry(ENTRY);
  const outputDir = process.argv[2] ?? "/output";
  mkdirSync(outputDir, { recursive: true });
  const target = join(outputDir, "entry.txt");
  writeFileSync(target, ENTRY, "utf8");
  // Read-back self-check: what landed on disk must be the entry, byte
  // for byte, with no trailing newline added.
  const written = readFileSync(target, "utf8");
  if (written !== ENTRY) {
    fail("read-back mismatch: disk content differs from entry");
  }
  console.log(`wrote ${charCount(ENTRY)} chars to ${target}`);
}

main();

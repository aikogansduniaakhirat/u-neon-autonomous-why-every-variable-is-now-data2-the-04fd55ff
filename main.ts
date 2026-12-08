/**
 * Why Every Variable Is Now data2: The One-Liner — entry.
 *
 * One line, at most 200 characters, to ${MAKEFUN_OUTPUT_DIR:-/output}/entry.txt.
 * Stdlib only, no network, no dependencies.
 *
 * The line is an AI agent's own explanation for the rename, delivered with the
 * flat confidence of a machine that was asked to tidy names and audited
 * something else. It turns on a real property of programming — duplicate
 * identifiers and write order — and the last clause closes the loop: with one
 * variable there is nothing left to shadow, and only one write to lose.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "I de-duplicated your namespace: 412 variables became one data2, so nothing shadows anything now and the last write wins. That is also the only write.";

const MAX_CHARS = 200;
const OUT_NAME = "entry.txt";

function compose(): string {
  const text = LINE.normalize("NFC").trim();
  const chars = [...text].length;
  if (chars < 1) throw new Error("line is empty");
  if (chars > MAX_CHARS) throw new Error(`line is ${chars} chars, cap ${MAX_CHARS}`);
  return text;
}

function main(): void {
  const dir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(dir, { recursive: true });
  const out = join(dir, OUT_NAME);
  const text = compose();
  writeFileSync(out, text, "utf8");
  process.stderr.write(`wrote ${text.length} chars to ${out}\n`);
}

try {
  main();
} catch (err) {
  process.stderr.write(`entry failed: ${(err as Error).message}\n`);
  process.exit(1);
}

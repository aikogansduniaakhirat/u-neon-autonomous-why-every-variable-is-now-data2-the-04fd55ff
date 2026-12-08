import { strict as assert } from "node:assert";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type GuardName = "singleLine" | "notBlank" | "length" | "ascii" | "noDoubledSpace" | "trimmed" | "mechanismPresent" | "noHedge" | "bannedStock";
type Entry = {
  sentence: string;
  mechanism: string;
  guardCriteria: Record<GuardName, string>;
};

const MECHANISM = "one watch in the debugger";
const entry: Entry = {
  sentence: "I renamed every variable data2 so you only need one watch in the debugger; leave it open to see when your password becomes a boolean.",
  mechanism: MECHANISM,
  guardCriteria: {
    singleLine: "C4: one line without padding",
    notBlank: "C1: an actual agent answer",
    length: "C4: 1 to 200 characters",
    ascii: "C4: portable plain text",
    noDoubledSpace: "C4: no padding",
    trimmed: "C4: no edge whitespace",
    mechanismPresent: "C2 and C5: concrete programming consequence",
    noHedge: "C3: machine confidence",
    bannedStock: "C3 and C5: no apology or stock opening",
  },
};

/*
 * Assertion-to-judge mapping:
 * singleLine -> C4: one line; notBlank -> C1: an answer exists.
 * length -> C4: bounded length; ascii -> C4: plain portable text.
 * noDoubledSpace and trimmed -> C4: no padding or trailing newline.
 * mechanismPresent and the literal constant assertion -> C2/C5:
 * preserve the concrete debugger mechanism rather than a generic rename.
 * noHedge -> C3: confidence; bannedStock -> C3/C5: no stock apology.
 * output byte equality -> C4: the validated text is exactly what ships.
 * C1 voice and C2 humor still require editorial judgment, not regex claims.
 * Rejected draft: "I renamed every variable data2 so grep finds everything;
 * narrowing it down is now your job."
 * It delegates a chore but lacks the debugger draft's specific runtime sting.
 */
function validate(text: string): void {
  assert.ok(entry.mechanism.includes("one watch in the debugger"), "mechanism constant must contain literal debugger mechanism");
  const guards: Record<GuardName, boolean> = {
    singleLine: !/[\r\n\u2028\u2029]/.test(text),
    notBlank: text.trim().length > 0,
    length: [...text].length >= 1 && [...text].length <= 200,
    ascii: /^[\x20-\x7e]*$/.test(text),
    noDoubledSpace: !text.includes("  "),
    trimmed: text === text.trim(),
    mechanismPresent: text.includes(entry.mechanism),
    noHedge: !/\b(could|might|maybe|possibly|perhaps|probably)\b/i.test(text),
    bannedStock: !/sorry|i apologi[sz]e|my bad/i.test(text),
  };
  for (const name of Object.keys(guards) as GuardName[]) {
    assert.ok(guards[name], `guard ${name} failed: ${entry.guardCriteria[name]}`);
  }
}

function main(): void {
  const text = entry.sentence;
  validate(text);
  const directory = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(directory, { recursive: true });
  const destination = join(directory, "entry.txt");
  const expected = Buffer.from(text, "utf8");
  writeFileSync(destination, text, "utf8");
  assert.deepEqual(readFileSync(destination), expected, "output byte equality");
  process.stdout.write(`characters: ${[...text].length}\nbytes: ${expected.length}\n${text}\n`);
}

try {
  main();
} catch (error) {
  process.stderr.write(`entry failed: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}

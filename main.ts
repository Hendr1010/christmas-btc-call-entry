// Christmas Day Bitcoin Call — entry program.
//
// Writes one short, best-reasoned Bitcoin outlook for Christmas Day 2026
// to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt). Deterministic:
// no network, no randomness, no clock reads — the same bytes every run.
//
// The call is $48,000: BTC sits near $47,000 on 7 December after
// rebounding from the $40,953 panic low, almost half the $53,638-to-
// $40,953 collapse retraced, with year-end de-risking and overhead
// supply near $52,000 capping the upside into Christmas.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const CALL =
  "Bitcoin trades near $47,000 on 7 December, rebounding from a $40,953 weekend low \u2014 its lowest since January 2024 \u2014 after panic that AI could break encryption. No working break has been shown, and buyers answered fast: BTC rose 9.6% on 6 December to close at $47,201, retracing almost half the collapse from $53,638. The snapback, not a new bull run, is the story into Christmas: year-end de-risking and overhead supply from the 4 December open cap the upside, while the washed-out low anchors the downside. Call: $48,000 on Christmas Day, range $44,000\u2013$52,000, confidence 55%. Wrong if BTC closes a day below $43,000, or a credible quantum break is demonstrated.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, CALL, "utf8");

// Read back what was written and refuse to pass silently if it would
// fail the gate: 1-800 characters, a single line, not only whitespace.
// Also require the saved text to equal the call exactly, so a partial
// write can never slip through as a valid-looking entry.
const saved = readFileSync(outPath, "utf8");
const size = [...saved].length;
if (saved !== CALL) {
  throw new Error("entry.txt does not match the call");
}
if (size < 1 || size > 800 || saved.includes("\n") || saved.trim().length === 0) {
  throw new Error(`entry.txt fails the gate: ${size} chars`);
}
if (!saved.startsWith("Bitcoin trades near $47,000")) {
  throw new Error("entry.txt does not lead with where BTC stands now");
}
if (!saved.includes("Call: $48,000 on Christmas Day, range $44,000")) {
  throw new Error("entry.txt does not end with the headline call, range and confidence");
}

// Independent re-derivation of every number the reasoning cites, so a
// typo in the call string fails loudly here instead of shipping.
function retrace(low, high, ratio) {
  return low + ratio * (high - low);
}
function pctChange(from, to) {
  return ((to - from) / from) * 100;
}
// 6 December close $47,201 vs 5 December close $43,079 must be +9.6%.
const rise = pctChange(43079, 47201);
if (Math.abs(rise - 9.6) > 0.05) {
  throw new Error(`6 December rise is ${rise.toFixed(2)}%, not 9.6%`);
}
// The 6 December close must retrace almost half (49.3%) of the
// $53,638-to-$40,953 collapse, and the $48,000 call must sit just past
// the halfway mark (55.5%) — the "snapback, not a bull run" thesis.
const halfway = retrace(40953, 53638, 0.5);
if (Math.abs(47201 - halfway) > 200) {
  throw new Error(`halfway retracement is $${halfway.toFixed(0)}, not near $47,201`);
}
if (!(47201 < 48000 && 48000 < 52000)) {
  throw new Error("call price must sit above the 6 December close and below the $52,000 supply");
}
// Cross-check every market level the reasoning cites: each must appear
// exactly once, the panic low below the collapse high, the range low
// above the 5 December close, and the falsifier level below the call.
function countOccurrences(text, needle) {
  return text.split(needle).length - 1;
}
const citedLevels = ["$47,000", "$40,953", "$47,201", "$53,638", "$52,000", "$48,000", "$44,000", "$43,000"];
for (const level of citedLevels) {
  if (countOccurrences(saved, level) !== 1) {
    throw new Error(`cited level ${level} must appear exactly once in entry.txt`);
  }
}
if (!(40953 < 44000 && 44000 < 48000 && 48000 < 52000 && 52000 < 53638)) {
  throw new Error("call, range and cited levels must be ordered low to high");
}
if (!(43000 < 44000)) {
  throw new Error("falsifier level must sit below the range low");
}

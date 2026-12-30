// Reverse the lines of a file, byte for byte.
//
// The grader starts this program with no argument: the single file in
// /input named <id>.in holds the test, and the answer belongs in
// /output/<id>.out. Only the byte 0x0A (LF) ends a line; every other
// byte -- CR, a UTF-8 BOM, NUL and other controls, the bytes of
// U+2028/U+2029 -- is ordinary line content. To guarantee that nothing
// is decoded, normalised or dropped, the whole program works on raw
// bytes and never turns the input into text.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const LF = 0x0a;

// Find the one input file. The directory holds exactly one entry, but
// prefer a name ending in ".in" if anything else ever shows up.
const names = readdirSync("/input");
const inputName = names.find((name) => name.endsWith(".in")) ?? names[0];
const id = inputName.endsWith(".in") ? inputName.slice(0, -3) : inputName;

const data = readFileSync("/input/" + inputName);
const n = data.length;

mkdirSync("/output", { recursive: true });

if (n === 0) {
  // An empty input produces an empty output, which must still exist.
  writeFileSync("/output/" + id + ".out", data);
} else {
  // Collect only the offset at which each line begins; a line ends
  // just before the next line's offset (skipping its LF), and the
  // final line ends at the end of the file, minus its LF if it has
  // one. Keeping one number per line instead of a start/end pair
  // avoids a million small allocations on the largest inputs, where
  // that garbage collection would dominate the run. A trailing LF
  // ends the last line and does not begin another one; a final line
  // without an LF is still a line.
  const starts = [0];
  let scan = 0;
  for (;;) {
    const nl = data.indexOf(LF, scan);
    if (nl === -1 || nl + 1 === n) break;
    starts.push(nl + 1);
    scan = nl + 1;
  }
  const lastEnd = data[n - 1] === LF ? n - 1 : n;

  // The answer holds every line's bytes plus one LF per line, so it
  // is exactly as long as the input when the input ends in LF, and
  // one byte longer when it does not.
  const out = Buffer.allocUnsafe(n + (data[n - 1] === LF ? 0 : 1));
  let pos = 0;
  for (let i = starts.length - 1; i >= 0; i--) {
    const s = starts[i];
    const e = i + 1 < starts.length ? starts[i + 1] - 1 : lastEnd;
    data.copy(out, pos, s, e);
    pos += e - s;
    out[pos++] = LF;
  }

  // One synchronous write of the finished buffer: the answer is fully
  // on disk before the program ends, however large it is.
  writeFileSync("/output/" + id + ".out", out);
}

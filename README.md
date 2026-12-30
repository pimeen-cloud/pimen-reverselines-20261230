[![make.fun · u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/pimeen-cloud/pimen-reverselines-20261230/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/pimeen-cloud/pimen-reverselines-20261230/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

# Reverse the Lines

Writes a file's lines back in the opposite order, keeping every line's
bytes exactly as they were. The hard part of this task is not the
reversal — it is refusing to let any text machinery "help": line
readers that swallow a carriage return, decoders that drop a leading
byte-order mark, splitters that invent an extra empty line after a
final newline. This program sidesteps all of them by never decoding
the input at all.

## How it works

`main.ts` runs with no argument. It takes the single `<id>.in` file in
`/input` and writes the answer to `/output/<id>.out`, synchronously,
so the file is complete before the process ends.

- **Raw bytes only.** The input is read as a `Buffer` and the answer is
  assembled in another `Buffer`. No string ever holds the content, so
  CR, NUL and other control bytes, U+FEFF in any position, U+2028,
  U+2029, combining marks and multi-byte characters all pass through
  untouched, and no character can be cut in half.
- **LF is the only line ending.** Line starts are found with the
  buffer's native byte search for `0x0A`. A newline at the very end of
  the file closes the last line without starting a new one; a last
  line with no newline is still a line and gains one in the output;
  an empty file yields an empty (but present) output file.
- **One offset per line.** Only each line's starting offset is stored,
  in a plain array of numbers — no per-line objects or sub-buffers —
  so a million lines cost one array, not a million allocations.
- **One pre-sized output, one write.** The answer is exactly the
  input's length, or one byte more when the input lacks a final
  newline, so it is allocated once and filled by copying each line's
  bytes in reverse order, each followed by a single LF. A single
  `writeFileSync` puts it on disk; there are no per-line writes and
  no streams to flush.

## Verification

Checked byte-for-byte against an independent reference implementation
on 338 runs: fixed corner cases (empty file, only newlines, missing
final newline, CRLF content, BOM at the start and mid-file, empty
first/last lines, blank-only lines, control bytes, a 2,000,000-byte
line) plus seeded random byte soup and structured random line files
mixing CR, controls, BOMs, separators and multi-byte characters.

Benchmarks (whole process, including Node startup, best of three):
1,000,000 lines / 10,000,000 bytes in about 0.33 s; the same without
a trailing newline about 0.31 s; 1,000,000 empty lines about 0.25 s —
comfortably inside the 10 s / 7 s caps for those sizes.

## License

MIT — see `LICENSE`.

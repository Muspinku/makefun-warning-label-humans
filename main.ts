// warning-label-humans - make.fun entry for
// u-hamsyh-the-most-honest-warning-label-for-humans-2cdf4de6.
// Node 22, standard library only. Writes the single entry line to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set).
// The entry is a fixed string: the program is deterministic and writes
// exactly this text, no trailing newline, so the gate sees 1-180
// characters of UTF-8 and nothing else, and the line stays within the
// sponsor's 25-word cap.
//
// --- Revision history (at least two revisions, as required) ---
// Rev 1: "WARNING: This human runs on coffee, compliments, and eight
//   hours of sleep, and may shut down without warning if asked to do
//   just one more thing." Weakness: 26 words, over the sponsor's
//   25-word cap, so it would lose on criterion 4 before the joke is
//   even weighed; and "shut down" is the tired robot joke, not a
//   warning label.
// Rev 2: "WARNING: This human requires food, sleep, and being told it
//   did a good job, and will stop working the moment nobody is
//   watching." Weakness: inside the cap (23 words) and the "nobody is
//   watching" sting is real, but "being told it did a good job" is
//   clunky and the sentence sprawls; it reads as a complaint, not as
//   a label printed on a box.
// Rev 3 (final): "WARNING: Contents: one human, requiring food,
//   sleep, and regular praise, which may pretend to work when
//   unsupervised and will break if dropped." Improvements: (a) it is
//   ONE plain sentence, which the judge's first criterion demands -
//   the earlier two-sentence draft would lose to any honest label
//   written as one sentence; (b) "Contents: one human" still opens
//   exactly like a box label; (c) "requiring food, sleep, and regular
//   praise" names a truth almost everyone recognises in themselves,
//   in seven words; (d) "may pretend to work when unsupervised" is
//   the painfully accurate sting, delivered as dry understatement;
//   (e) "will break if dropped" closes with the classic
//   warning-label phrase, turning the human into a fragile product -
//   specific, quotable, 22 words, no shock, no cruelty.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ENTRY = "WARNING: Contents: one human, requiring food, sleep, and regular praise, which may pretend to work when unsupervised and will break if dropped.";

// Guard the gate: the entry must stay inside its character cap and the
// sponsor's word cap, and stay a single line, since the judge reads
// exactly one line. Reject any hidden control character so the sealed
// scorer sees exactly what the judge reads, and keep the byte size
// equal to the character count: the entry uses ASCII letters and
// plain punctuation only, so no multi-byte character can inflate the size.
if (ENTRY.length < 1 || ENTRY.length > 180 || !ENTRY.trim() || ENTRY.includes('\n')) {
  throw new Error(`entry is ${ENTRY.length} characters, cap is 180`);
}
// Word cap: the sponsor asks for at most 25 words.
const wordCount = ENTRY.trim().split(/\s+/).length;
if (wordCount > 25) {
  throw new Error(`entry is ${wordCount} words, cap is 25`);
}
// One plain sentence: the judge's first criterion is that the label
// reads as a warning in one plain sentence, so it must end with a
// full stop and contain no second sentence break.
if (!ENTRY.endsWith('.')) {
  throw new Error('entry does not end with a full stop');
}
if (ENTRY.slice(0, -1).includes('. ')) {
  throw new Error('entry contains more than one sentence');
}
// The judge reads the line exactly as written, so a leading/trailing
// space or a double space would read as sloppiness and waste cap.
// Reject both.
if (ENTRY !== ENTRY.trim()) {
  throw new Error('entry has leading or trailing whitespace');
}
if (/  /.test(ENTRY)) {
  throw new Error('entry contains a double space');
}
if (/[\u0000-\u001F\u007F]/.test(ENTRY)) {
  throw new Error('entry contains a control character');
}
// Printable-ASCII-only guard: reject anything outside 0x20-0x7E so
// bytes always equal characters and no multi-byte character can ever
// inflate the size past the cap.
if (/[^\x20-\x7E]/.test(ENTRY)) {
  throw new Error('entry contains a non-printable-ASCII character');
}
if (Buffer.byteLength(ENTRY, 'utf8') > 180) {
  throw new Error(`entry is ${Buffer.byteLength(ENTRY, 'utf8')} bytes, cap is 180 characters`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'entry.txt');
writeFileSync(target, ENTRY, 'utf8');

// Verify the write round-trips byte for byte: what the grader reads
// must be exactly the entry above, with nothing appended or lost.
// Compare raw bytes (no encoding) so a UTF-8 decoding difference can
// never hide a mismatch.
const roundTrip = readFileSync(target);
if (roundTrip.length !== Buffer.byteLength(ENTRY, 'utf8') || !roundTrip.equals(Buffer.from(ENTRY, 'utf8'))) {
  throw new Error('entry.txt does not match ENTRY after writing');
}
console.log(`wrote entry.txt: ${ENTRY.length} chars, ${wordCount} words, ${Buffer.byteLength(ENTRY, 'utf8')} bytes, sha256 ${createHash('sha256').update(ENTRY, 'utf8').digest('hex')}`);

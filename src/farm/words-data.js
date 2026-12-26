// What the script needs from the words (the draft's build.mjs makes the same list).
import * as X from "./words.mjs";
const DATA = { num: X.NUM.map((n) => n[0]), who: X.WHO, patterns: X.PATTERNS, puzzles: X.PUZZLES, lines: X.PUZZLE_LINES };
export default DATA;

// The word for word check. A quote only counts if it is found in the pasted
// text. Case, spacing, and curly versus straight quote marks are ignored.
// Nothing else is.

const SAME = {
  '\u2018': "'", '\u2019': "'", '\u201C': '"', '\u201D': '"',
  '\u2013': '-', '\u2014': '-', '\u00A0': ' ',
};

// A quote shorter than this proves nothing ("the", "a link").
export const MIN_QUOTE_CHARS = 8;

// Returns the cleaned text plus, for each cleaned character, its position in
// the original text.
export function normalizeWithMap(text) {
  let norm = '';
  const map = [];
  let lastWasSpace = true;
  for (let i = 0; i < text.length; i++) {
    const ch = SAME[text[i]] ?? text[i];
    if (/\s/.test(ch)) {
      if (!lastWasSpace) {
        norm += ' ';
        map.push(i);
        lastWasSpace = true;
      }
      continue;
    }
    for (const c of ch.toLowerCase()) {
      norm += c;
      map.push(i);
    }
    lastWasSpace = false;
  }
  if (norm.endsWith(' ')) {
    norm = norm.slice(0, -1);
    map.pop();
  }
  return { norm, map };
}

// Finds the quote in the text. Returns where it sits in the original text and
// the original wording, or null.
export function findQuote(text, quote) {
  if (typeof text !== 'string' || typeof quote !== 'string') return null;
  const q = normalizeWithMap(quote).norm;
  if (q.length < MIN_QUOTE_CHARS) return null;
  const { norm, map } = normalizeWithMap(text);
  const at = norm.indexOf(q);
  if (at < 0) return null;
  const start = map[at];
  const end = map[at + q.length - 1] + 1;
  return { start, end, text: text.slice(start, end) };
}

// A short line that stands on its own in the text, such as the heading "README" or "Age: 12". Its whole line has to match,
// so a short word in the middle of a sentence still proves nothing.
export function findLine(text, quote) {
  if (typeof text !== 'string' || typeof quote !== 'string') return null;
  const bare = (s) => normalizeWithMap(s).norm.replace(/^[#*\s]+|[:*\s]+$/g, '');
  const q = bare(quote);
  if (q.length < 2) return null;
  let start = 0;
  for (const line of text.split('\n')) {
    if (bare(line) === q) {
      const lead = line.length - line.trimStart().length;
      return { start: start + lead, end: start + line.trimEnd().length, text: line.trim() };
    }
    start += line.length + 1;
  }
  return null;
}

// Several quotes at once, each standing for a different thing. Two quotes never share a word:
// the second one looks for its own place further on. Short ones ("9 cm") count here, as whole words.
// Returns the places in reading order, how many were not in the text, and how many only repeat or overlap another.
export function findEach(text, quotes) {
  const { norm, map } = normalizeWithMap(text);
  const taken = [];
  let lost = 0;
  let shared = 0;
  const word = (c) => c !== undefined && /[\p{L}\p{N}]/u.test(c);
  const seen = new Set();
  // Longest first, so a short quote cannot take the place of a longer one.
  const list = quotes.map((q) => normalizeWithMap(q).norm).sort((a, b) => b.length - a.length);
  for (const q of list) {
    if (q.length < 3) { lost++; continue; }
    let at = -1;
    let there = false;
    for (let i = norm.indexOf(q); i >= 0; i = norm.indexOf(q, i + 1)) {
      const end = i + q.length;
      if ((word(q[0]) && word(norm[i - 1])) || (word(q.at(-1)) && word(norm[end]))) continue;
      there = true;
      if (!taken.some(([a, b]) => i < b && end > a)) { at = i; break; }
    }
    if (!there) lost++;
    // The same words again: the same thing twice, unless they also stand somewhere else. Then code cannot say.
    else if (seen.has(q)) shared += at < 0 ? 0 : 1;
    else if (at < 0) shared++;
    else taken.push([at, at + q.length]);
    seen.add(q);
  }
  const found = taken.sort((a, b) => a[0] - b[0]).map(([a, b]) => {
    const start = map[a];
    const end = map[b - 1] + 1;
    return { start, end, text: text.slice(start, end) };
  });
  return { found, lost, shared };
}

// Is there a web address in this text? Whether it opens is another question.
const ADDRESS = /\bhttps?:\/\/\S+|\bwww\.\S+|(?<![@\w])[\w-]+(?:\.[\w-]+)*\.(?:com|org|net|io|dev|app|edu|gov|ai|me|tech|co|be|ly|site|xyz)(?:\/\S*)?(?![\w.])/i;
export const hasAddress = (text) => ADDRESS.test(text);

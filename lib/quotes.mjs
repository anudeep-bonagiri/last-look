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

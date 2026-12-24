// Limits you can count are counted here, in plain code. No model is involved.

const WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8,
  nine: 9, ten: 10, eleven: 11, twelve: 12,
};
const NUM = `(\\d[\\d,]*|${Object.keys(WORDS).join('|')})`;
const ADJ = `(?:[a-z-]+\\s+){0,2}?`;
const UNITS = {
  words: 'words?',
  sources: '(?:sources?|references?|citations?)',
  paragraphs: 'paragraphs?',
};

function toNumber(s) {
  const low = s.toLowerCase();
  if (low in WORDS) return WORDS[low];
  return parseInt(low.replace(/,/g, ''), 10);
}

export function countWords(text) {
  return (text.match(/\S+/g) || []).length;
}

export function countParagraphs(text) {
  return text.split(/\n\s*\n/).filter((p) => p.trim()).length;
}

const HEAD = /^\s*(?:#+\s*)?(?:references|reference list|works cited|bibliography|sources)\s*:?\s*$/i;

// Counts the lines under a heading such as "References" or "Works Cited".
// Returns null when there is no such heading, because then code cannot tell.
export function countSources(text) {
  const lines = text.split('\n');
  const at = lines.findIndex((l) => HEAD.test(l));
  if (at < 0) return null;
  return lines.slice(at + 1).filter((l) => l.trim()).length;
}

// Where the list under that heading ends: the place a missing source would go.
// Returns null when there is no such heading.
export function sourcesEnd(text) {
  const lines = text.split('\n');
  const at = lines.findIndex((l) => HEAD.test(l));
  if (at < 0) return null;
  let pos = 0;
  let end = 0;
  lines.forEach((l, n) => {
    if (n >= at && l.trim()) end = pos + l.length;
    pos += l.length + 1;
  });
  return end;
}

const COUNTERS = { words: countWords, sources: countSources, paragraphs: countParagraphs };

// The sentence around a position, so each counted row can show where the
// limit came from.
export function sentenceAround(text, start, end) {
  let a = start;
  while (a > 0 && !/[.!?\n]/.test(text[a - 1])) a--;
  let b = end;
  while (b < text.length && !/[.!?\n]/.test(text[b])) b++;
  if (b < text.length && text[b] !== '\n') b++;
  while (a < b && /\s/.test(text[a])) a++;
  return { start: a, end: b, text: text.slice(a, b) };
}

// Reads the instructions and returns every limit it can count.
export function findLimits(instructions) {
  const found = [];
  const taken = [];
  const free = (s, e) => !taken.some(([a, b]) => s < b && e > a);
  const add = (m, unit, min, max) => {
    const s = m.index;
    const e = m.index + m[0].length;
    if (!free(s, e)) return;
    if (min != null && max != null && min > max) return;
    taken.push([s, e]);
    found.push({ unit, min, max, at: s, quote: sentenceAround(instructions, s, e) });
  };
  for (const [unit, u] of Object.entries(UNITS)) {
    const re = (src) => new RegExp(src, 'gi');
    for (const m of instructions.matchAll(re(`\\b${NUM}\\s*(?:-|\u2013|to|and)\\s*${NUM}\\s+${ADJ}${u}\\b`))) {
      add(m, unit, toNumber(m[1]), toNumber(m[2]));
    }
    for (const m of instructions.matchAll(re(`\\bexactly\\s+${NUM}\\s+${ADJ}${u}\\b`))) {
      add(m, unit, toNumber(m[1]), toNumber(m[1]));
    }
    for (const m of instructions.matchAll(re(`\\b(?:fewer than|less than|under)\\s+${NUM}\\s+${ADJ}${u}\\b`))) {
      add(m, unit, null, toNumber(m[1]) - 1);
    }
    for (const m of instructions.matchAll(re(`\\b(?:no fewer than|no less than|not less than|at least|minimum of|minimum|min)\\s+${NUM}\\s+${ADJ}${u}\\b`))) {
      add(m, unit, toNumber(m[1]), null);
    }
    for (const m of instructions.matchAll(re(`\\b(?:no more than|not more than|maximum of|maximum|max|up to|at most|not exceed|limit of|within)\\s+${NUM}\\s+${ADJ}${u}\\b`))) {
      add(m, unit, null, toNumber(m[1]));
    }
    for (const m of instructions.matchAll(re(`\\b(?:more than|over)\\s+${NUM}\\s+${ADJ}${u}\\b`))) {
      add(m, unit, toNumber(m[1]) + 1, null);
    }
    for (const m of instructions.matchAll(re(`\\b${NUM}\\s+${u}\\s+(?:or fewer|or less|maximum|max)\\b`))) {
      add(m, unit, null, toNumber(m[1]));
    }
    for (const m of instructions.matchAll(re(`\\b${NUM}\\s+${u}\\s+(?:or more|minimum)\\b`))) {
      add(m, unit, toNumber(m[1]), null);
    }
    if (unit === 'words') {
      for (const m of instructions.matchAll(re(`\\b${NUM}[- ]word\\s+(?:limit|maximum|max)\\b`))) {
        add(m, unit, null, toNumber(m[1]));
      }
    }
  }
  return found.sort((a, b) => a.at - b.at);
}

export function limitText(min, max) {
  if (min != null && max != null) return min === max ? `exactly ${min}` : `${min} to ${max}`;
  if (max != null) return `no more than ${max}`;
  return `at least ${min}`;
}

// One row per countable limit, with the real count from the work.
export function countRows(instructions, work) {
  return findLimits(instructions).map((lim) => {
    const count = COUNTERS[lim.unit](work);
    let status = 'ok';
    if (count == null) status = 'tick';
    else if (lim.max != null && count > lim.max) status = 'over';
    else if (lim.min != null && count < lim.min) status = 'under';
    const name = lim.unit[0].toUpperCase() + lim.unit.slice(1);
    return {
      kind: 'count',
      unit: lim.unit,
      min: lim.min,
      max: lim.max,
      count,
      status,
      requirement:
        count == null
          ? `${name}: could not count. Limit: ${limitText(lim.min, lim.max)}.`
          : lim.min && !lim.max ? `${name}: ${count}. Needs ${limitText(lim.min, lim.max)}.` : `${name}: ${count}. Limit: ${limitText(lim.min, lim.max)}.`,
      note:
        count == null
          ? 'No heading such as "References" or "Works Cited" was found, so code cannot count these. Count them yourself.'
          : lim.unit === 'words'
            ? 'Counted in code. Every word you pasted is counted, a title and a reference list too.'
            : 'Counted in code.',
      instruction: lim.quote,
      work: null,
    };
  });
}

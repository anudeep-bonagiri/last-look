// Limits you can count are counted here, in plain code. No model is involved.

const WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8,
  nine: 9, ten: 10, eleven: 11, twelve: 12,
};
const NUM = `(\\d[\\d,]*|${Object.keys(WORDS).join('|')})`;
const ADJ = `(?:[a-z-]+\\s+){0,2}?`;
const UNITS = {
  words: 'words?',
  sources: '(?:sources?|references?|citations?)(?!\\s+of\\b)', // "two sources of error" are not references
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

// The next line of the same source: it starts in lower case, with a link, with a page or year, or after a comma.
const CARRIES_ON = /^\s*(?:[a-z(&]|https?:|www\.|doi|pp?\.|\d{4}\b)/;
const NEW_ITEM = /^\s*(?:[-*\u2022\u2013]|\[?\d{1,3}[\].)])\s+/;
const AFTER_LIST = /^\s*(?:#+\s*)?(?:appendix|appendices|notes?|acknowledge?ments?|tables?|figures?)\b[^.]{0,40}$/i;

// Groups the lines of a reference list into sources, so one source wrapped over two lines counts once.
// With empty lines between sources, each block is one. Otherwise a line that plainly carries on joins the one above.
function entries(lines) {
  const stop = lines.findIndex((l, i) => i > 0 && AFTER_LIST.test(l));
  const list = stop < 0 ? lines : lines.slice(0, stop);
  const full = list.filter((l) => l.trim());
  const gaps = list.join('\n').trim().split(/\n\s*\n/).filter((b) => b.trim());
  if (gaps.length > 1 && gaps.length < full.length) return gaps.length;
  const indented = full.some((l) => /^\S/.test(l)) && full.some((l) => /^\s{2,}\S/.test(l));
  return full.filter((l, i) => {
    if (i === 0 || NEW_ITEM.test(l)) return true;
    return !(CARRIES_ON.test(l) || (indented && /^\s{2,}/.test(l)) || /[,&:]\s*$|\b(?:and|in|of|the)\s*$/i.test(full[i - 1]));
  }).length;
}

// Counts the sources under a heading such as "References" or "Works Cited".
// Returns null when there is no such heading, because then code cannot tell.
export function countSources(text) {
  const lines = text.split('\n');
  const at = lines.findIndex((l) => HEAD.test(l));
  if (at < 0) return null;
  return entries(lines.slice(at + 1));
}

// A limit can be about one part of the work: "The abstract must be under 50 words", "each paragraph".
const PARTS = 'abstract|title|introduction|conclusion|summary|bio|biography|caption|tagline|pitch|subtitle|headline|methods?|results|discussion|reflection|bibliography|footnotes?';
const EACH = /\b(?:each|every|per)\b|\b(?:question|section|part|paragraph|slide|answer)\s+(?:\d+|one|two|three|four|five)\b/i;
const WHOLE = /\b(?:whole|entire|total|overall|altogether|full)\b/i;

const ONE_BLOCK = /^(?:abstract|summary|bio|biography|caption|tagline|pitch|subtitle|headline)$/i; // these end at the first empty line

// Which part a limit is about, or '' when it is about the whole work. `unit` words right before the limit decide.
export function partOf(sentence, unit) {
  if (WHOLE.test(sentence)) return '';
  const named = new RegExp(`\\b(?:the|your|an?|in|for)\\s+(?:[a-z-]+\\s+)?(${PARTS})\\b|^\\W*(${PARTS})\\s*[:(\\u2013-]`, 'i').exec(sentence);
  if (named && unit !== 'sources') return (named[1] || named[2]).toLowerCase();
  const each = EACH.exec(sentence);
  return each && !(unit === 'paragraphs' && /paragraph/i.test(each[0])) ? each[0].toLowerCase() : '';
}

// The text of a named part: under its own heading, or after "Abstract:". The title is the first line. Null when code cannot tell.
export function findPart(work, part) {
  const lines = work.split('\n');
  if (part === 'title') return (lines.find((l) => /^\s*title\s*:/i.test(l)) ?? lines.find((l) => l.trim()))?.replace(/^\s*(?:#+\s*)?(?:title\s*:)?\s*/i, '') ?? null;
  if (!new RegExp(`^(?:${PARTS})$`, 'i').test(part)) return null;
  const at = lines.findIndex((l) => new RegExp(`^\\s*(?:#+\\s*)?${part}\\s*(?::.*)?$`, 'i').test(l));
  if (at < 0) return null;
  const same = lines[at].replace(new RegExp(`^\\s*(?:#+\\s*)?${part}\\s*:?`, 'i'), '').trim();
  const heading = (l) => /^\s*#+\s/.test(l) || (l.trim().split(/\s+/).length <= 6 && !/[.!?,;:]\s*$/.test(l) && /^\s*(?:\d+\.?\s+)?[A-Z]/.test(l));
  const out = same ? [same] : [];
  for (let i = at + 1; i < lines.length; i++) {
    if (!lines[i].trim()) { if (same || (out.length && ONE_BLOCK.test(part))) break; continue; }
    if (heading(lines[i]) && (out.length || i > at + 1)) break;
    out.push(lines[i]);
  }
  return out.length ? out.join('\n') : null;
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

// The work without its source list.
function beforeSources(text) {
  const lines = text.split('\n');
  const at = lines.findIndex((l) => HEAD.test(l));
  return at < 0 ? text : lines.slice(0, at).join('\n');
}

// Paragraphs of the work itself: the title, headings and the source list are not paragraphs.
// A text with no empty lines at all is read line by line.
function bodyParagraphs(text) {
  const body = beforeSources(text);
  let blocks = body.split(/\n\s*\n/).filter((b) => b.trim());
  if (blocks.length === 1) blocks = body.split('\n').filter((b) => b.trim());
  // A title that is a question: "Is the Free Bus Worth It?"
  const asks = (b, i) => i === 0 && blocks.length > 2 && !b.trim().includes('\n') && countWords(b) <= 12 && /[?!]\s*$/.test(b);
  const heading = (b) => !b.trim().includes('\n') && (/^\s*#+\s/.test(b) || (countWords(b) <= 10 && /^\s*[A-Z0-9]/.test(b) && !/[.!?:;,"\u201d)]\s*$/.test(b)));
  return blocks.filter((b, i) => !heading(b) && !asks(b, i));
}
export const countBodyParagraphs = (text) => bodyParagraphs(text).length;

// "The abstract must be under 250 words" when the whole work is one paragraph: that paragraph is the abstract.
function onlyBlock(work, part) {
  const body = ONE_BLOCK.test(part) ? bodyParagraphs(work) : [];
  return body.length === 1 ? body[0] : null;
}

const COUNTERS = { words: countWords, sources: countSources, paragraphs: countBodyParagraphs };
const LESS_LIST = /\b(?:not including|not counting|excluding|(?:does|do|is|are) not (?:include|count(?:ed)?))\b/i;
const LIST_NAME = /\b(?:works cited|references?|bibliography|citations?|sources?)\b/i;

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

const IN_BODY = /\bquot(?:e|es|ed|ations?)\b|\bin-text\b/i;

// Reads the instructions and returns every limit it can count.
export function findLimits(instructions) {
  const found = [];
  const taken = [];
  const free = (s, e) => !taken.some(([a, b]) => s < b && e > a);
  const add = (m, unit, min, max) => {
    const s = m.index;
    const e = m.index + m[0].length;
    if (!free(s, e)) return;
    // "Quotes from three sources", "two in-text citations": those stand in the body, not in the list at the end.
    if (unit === 'sources' && IN_BODY.test(sentenceAround(instructions, s, e).text)) return;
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
    for (const m of instructions.matchAll(re(`\\b(?:no more than|not more than|no longer than|not longer than|maximum of|maximum|max|up to|at most|not exceed|limit of|within)\\s+${NUM}\\s+${ADJ}${u}\\b`))) {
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
    if (unit === 'sources') {
      // A bare number after an order: "Cite two sources", "with three scholarly sources".
      for (const m of instructions.matchAll(re(`\\b(?:cite|use|include|list|add|give|reference|need|with)\\s+${NUM}\\s+${ADJ}${u}\\b`))) {
        add(m, unit, toNumber(m[1]), null);
      }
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
    // "Title of the talk. It should be no more than 30 words.": "it" is the part named in the sentence before.
    const before = /^\W*(?:it|this|they|these)\b/i.test(lim.quote.text)
      && sentenceAround(instructions, Math.max(0, lim.quote.start - 2), Math.max(0, lim.quote.start - 2)).text;
    const named = before && new RegExp(`\\b(${PARTS})\\b`, 'i').exec(before)?.[1].toLowerCase();
    const part = partOf(lim.quote.text, lim.unit) || named || '';
    // "500 words, not including the Works Cited page": the list is left out of the count.
    const noList = lim.unit === 'words' && !part && LESS_LIST.test(lim.quote.text) && LIST_NAME.test(lim.quote.text);
    const text = part ? findPart(work, part) ?? onlyBlock(work, part) : noList ? beforeSources(work) : work;
    const count = text == null ? null : COUNTERS[lim.unit](text);
    let status = 'ok';
    if (count == null) status = 'tick';
    else if (lim.max != null && count > lim.max) status = 'over';
    else if (lim.min != null && count < lim.min) status = 'under';
    const name = (part ? `${part}, ${lim.unit}` : lim.unit).replace(/^./, (c) => c.toUpperCase());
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
        count == null && part
          ? `This limit is for one part of the work (${part}), and code could not tell where that part is. Count it yourself.`
          : count == null
          ? 'No heading such as "References" or "Works Cited" was found, so code cannot count these. Count them yourself.'
          : lim.unit === 'words'
            ? part ? `Counted in code, in the ${part} only.` : noList ? 'Counted in code. The source list at the end is left out.' : 'Counted in code. Every word you pasted is counted, a title and a reference list too.'
            : lim.unit === 'paragraphs' ? 'Counted in code. A title, headings and the source list are not counted.' : 'Counted in code.',
      instruction: lim.quote,
      work: null,
    };
  });
}

// ---- asks for a number of things: "at least five measurements", "two sources", "three examples" ----
// Claude points at each one with a quote. The number, the check of every quote and the count are plain code.

const SMALL = { ...WORDS, fifteen: 15, twenty: 20, both: 2, pair: 2, couple: 2 };
const N = `\\d{1,3}|${Object.keys(SMALL).join('|')}`;
const ASKED = new RegExp(`(?<![\\w.,/$-])(${N})(?:\\s*(?:-|\u2013|to|or)\\s*(${N}))?(\\s*\\+)?(?![\\w%/]|[.,]\\d)`, 'gi');
// The number is for each part ("two examples in each section"), so one total says nothing.
const PER = /\b(?:for|in|from|of|on|under|within|to|with) (?:each|every)\b(?! other)|\bper\b|^\W*(?:each|every) (?!of\b)[a-z]/i;
const LENGTH = /^\W*(?:[a-z-]+\s+)?(?:words?|sentences?|lines?|paragraphs?|pages?|minutes?|hours?|seconds?|characters?|points?|pts?|marks?|inch(?:es)?)\b/i;

// How many the sentence asks for, or null when code cannot tell. `hint` is the number the model read.
// { min, max, why }: max is set only when the sentence itself sets one.
export function neededIn(sentence, hint) {
  if (PER.test(sentence)) return { why: 'each' };
  const value = (t) => SMALL[t.toLowerCase()] ?? parseInt(t, 10);
  const all = [...sentence.matchAll(ASKED)].map((m) => ({
    a: value(m[1]), b: m[2] ? value(m[2]) : null, plus: Boolean(m[3]),
    before: sentence.slice(0, m.index).toLowerCase(), after: sentence.slice(m.index + m[0].length),
  })).filter((n) => !LENGTH.test(n.after));
  const found = all.find((n) => n.a === hint || n.b === hint) ?? (hint == null && all.length === 1 ? all[0] : null);
  if (!found) return { why: 'number' };
  const { a, b, plus, before, after } = found;
  if (b != null && b > a) return { min: a, max: null };
  if (plus || /^\W*(?:or more|minimum)\b/i.test(after)) return { min: a, max: null };
  if (/\b(?:no|not) more than\s*$|\b(?:up to|at most|maximum of|max|not exceed)\s*$/.test(before) || /^\W*(?:or fewer|or less|maximum|max)\b/i.test(after)) return { min: null, max: a };
  if (/\b(?:more than|over)\s*$/.test(before)) return { min: a + 1, max: null };
  return { min: a, max: /\bexactly\s*$/.test(before) ? a : null };
}

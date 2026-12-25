// Turns what the model returned into rows a student can trust.
// The model proposes. This code decides what is shown as covered.

import { findQuote, findLine, findEach, hasAddress } from './quotes.mjs';
import { countRows, countWords, neededIn, sentenceAround } from './counters.mjs';

const STRONG = /\b(must|shall|required|requires?|have to|has to|need to|needs to|mandatory|is expected|are expected|will not be accepted)\b/i;
const OPTIONAL = /\b(?:not|never) (?:strictly )?(?:required|mandatory|necessary|needed)\b/i; // "encouraged but not required"
const WEAK = /\b(should|may|can|could|recommended|encouraged|optional|ideally|where appropriate|consider)\b/i;

// Must or should, decided by the wording of the instructions. The model's own
// flag is used only when the sentence has neither kind of word.
export function mustByWording(sentence, modelFlag) {
  if (OPTIONAL.test(sentence)) return false;
  if (STRONG.test(sentence)) return true;
  if (WEAK.test(sentence)) return false;
  return Boolean(modelFlag);
}

// "Do not name any brand": no line in the work can prove that something is absent, so it is handed back.
const AVOID = new RegExp([
  // an order, at the start of a clause: "Do not name", "please avoid", "and never use"
  String.raw`(?:^|[.;:,(]\s*|\b(?:and|but|or|please|also|you)\s+)(?:do not|don['’]t|never|avoid|refrain from|evita|evite|nunca|vermeiden sie)\b`,
  String.raw`\b(?:must not|mustn['’]t|should not|shouldn['’]t|may not|cannot|can['’]t|not allowed|not permitted|prohibited|forbidden|interdit|proibido|prohibido|verboten)\b`,
  String.raw`(?:^|[.;:]\s*)no (?:menciones|mencione|uses|use|incluyas|incluya|escribas|escriba|debe|debes|puede|puedes|se permite)\b`,
].join('|'), 'i');
const REMIND = /\b(?:do not|don['\u2019]t|never) (?:forget|fail|neglect|hesitate)\b|\bnot only\b|\b(?:what|why|how|which|who|where) (?:you|we|they|it) (?:cannot|can['’]t|may not|should not)\b|\bno olvides?\b/i;
export const isProhibition = (ask) => AVOID.test(ask) && !REMIND.test(ask);

// An ask for a web address: "a link to your code", "repository URL". Not "link it to something from class".
const ASKS_LINK = /\burls?\b|\b(?:a|the|your|public|working|video|repo(?:sitory)?|github|demo|live|and|or)\s+(?:[a-z]+\s+)?links?\b(?! between)/i;

// One sentence can ask for several things ("setup, tech stack, demo link"), so the row itself has to be about the address.
const asksLink = (ask, requirement) => ASKS_LINK.test(ask) && /\b(?:links?|urls?|address(?:es)?|repo(?:sitory)?|website)\b/i.test(requirement);

const LINK_NOTE = 'The address is there. Whether it opens, only you can tell.';

const PLAIN_SOURCES = /\b(?:sources?|references?|citations?)\b/i;

// An ask for a number of things. Claude sent one quote for each thing it found. Code reads the number out
// of the instructions, looks up every quote, and counts the ones that are really there.
function countSeveral(m, ask, work) {
  const want = neededIn(ask, m.needed);
  const { found, lost, shared } = findEach(work, m.items || []);
  const n = found.length;
  const { min, max } = want;
  const row = { items: found, count: n, min: min ?? null, max: max ?? null };
  const cannot = (why) => ({ ...row, status: 'tick', note: `${why} Count this one yourself.` });
  if (want.why === 'each') return cannot('This number is for each part of the work, so one total would not answer it.');
  if (want.why) return cannot('Code could not read one clear number in this sentence.');
  if (!m.items) return cannot('Claude did not point at the separate things, so there was nothing to count.');
  if (min != null && n < min && n + lost + shared >= min) {
    return cannot(`Claude pointed at ${n + lost + shared}, but code could only tell ${n} apart, word for word.`);
  }
  const note = `Claude pointed at each one. Code found ${n === 1 ? 'it' : 'every one'} word for word and counted ${n === 1 ? 'it' : 'them'}. Whether each one is good enough is yours to say.`;
  if (max != null && n > max) return { ...row, status: 'over', note };
  if (min != null && n === 0) return { ...row, status: 'not_found', note: '' };
  return { ...row, status: min != null && n < min ? 'under' : 'ok', note };
}

const overlaps = (a, b) => a.start < b.end && b.start < a.end;

// modelRows: [{requirement, must, kind, instruction_quote, work_quote, needed?, items?, closest_quote?}]
// Pass an empty list when the model is not connected. Counted rows still work.
export function buildRows({ modelRows = [], instructions, work }) {
  const counted = countRows(instructions, work).map((r) => ({
    ...r,
    must: mustByWording(r.instruction.text, true),
  }));
  const rows = [...counted];

  for (const m of modelRows) {
    const instruction = findQuote(instructions, m.instruction_quote);
    const base = {
      kind: m.kind,
      requirement: String(m.requirement || '').trim(),
      work: null,
      note: '',
    };
    if (!instruction) {
      // The sentence is not in the pasted instructions. Never shown as a real
      // requirement, and never counted in the headline.
      rows.push({ ...base, must: false, instruction: null, status: 'no_source',
        note: 'The sentence for this could not be found in your instructions, so it is set aside.' });
      continue;
    }
    // Wording of the quote first, then of the whole sentence around it.
    const whole = sentenceAround(instructions, instruction.start, instruction.end).text;
    const must = mustByWording(instruction.text, mustByWording(whole, m.must));
    // The line that comes closest is shown with a row that is handed back. It is a place to look, never a proof:
    // the row stays a box to tick. null means Claude found no such line. Missing means nobody looked.
    const closest = findQuote(work, m.closest_quote);
    const near = closest || m.closest_quote === null ? { closest } : {};
    if (m.kind === 'several') {
      const ask = neededIn(instruction.text, m.needed).why === 'number' ? whole : instruction.text;
      // A source list under its own heading is counted in code already. That count stands.
      const listed = PLAIN_SOURCES.test(ask) ? rows.findIndex((r) => r.unit === 'sources' && overlaps(r.instruction, instruction)) : -1;
      if (listed >= 0 && rows[listed].count != null) continue;
      // With no such heading, the ones Claude points at in the text take the place of "could not count".
      rows.splice(listed < 0 ? rows.length : listed, 1, { ...base, must, instruction, ...countSeveral(m, ask, work) });
      continue;
    }
    if (m.kind === 'count') {
      if (counted.some((c) => overlaps(c.instruction, instruction))) continue;
      rows.push({ ...base, must, instruction, status: 'tick',
        note: /\bpages?\b/i.test(instruction.text)
          ? `Pages depend on your font and spacing, so code cannot count them. Your text has ${countWords(work)} words.`
          : 'Code could not count this one. Count it yourself.' });
      continue;
    }
    if (m.kind === 'outside') {
      // A web address is the one part of these that text does show. Whether it opens is still not known.
      if (asksLink(instruction.text, base.requirement) && closest && hasAddress(closest.text)) {
        rows.push({ ...base, kind: 'text', must, instruction, work: closest, status: 'covered', note: LINK_NOTE });
        continue;
      }
      // A video, a picture, a file. Never marked covered, whatever the model says.
      rows.push({ ...base, must, instruction, ...near, status: 'tick',
        note: 'Text cannot show these. Tick them yourself.' });
      continue;
    }
    if (m.kind === 'quality') {
      // Creative, clear, original. Saying yes or no to that would be a grade.
      rows.push({ ...base, must, instruction, ...near, status: 'tick',
        note: 'These are judgements, not lines to find. Tick them yourself.' });
      continue;
    }
    if (isProhibition(instruction.text) || (m.kind === 'avoid' && !REMIND.test(instruction.text))) {
      rows.push({ ...base, kind: 'avoid', must, instruction, ...near, status: 'tick',
        note: 'No line can prove that something is absent. Check these yourself.' });
      continue;
    }
    const found = findQuote(work, m.work_quote) || findLine(work, m.work_quote);
    if (found && asksLink(instruction.text, base.requirement)) {
      const there = hasAddress(found.text);
      rows.push({ ...base, kind: there ? 'text' : 'outside', must, instruction,
        ...(there ? { work: found, status: 'covered', note: LINK_NOTE }
          : { closest: found, status: 'tick', note: 'A line mentions it, but holds no web address. Pasting can drop links, so check it yourself.' }) });
      continue;
    }
    rows.push({ ...base, kind: 'text', must, instruction, work: found,
      status: found ? 'covered' : 'not_found' });
  }

  return sortRows(rows).map((r, i) => ({ id: i + 1, ...r }));
}

const MISSING = new Set(['not_found', 'over', 'under']);

function rank(r) {
  if (MISSING.has(r.status)) return r.must ? 0 : 1;
  if (r.status === 'again') return 2;
  if (r.status === 'tick') return r.must ? 3 : 4;
  if (r.status === 'no_source') return 6;
  return 5;
}

// Missing musts first. Order inside a group stays as it came.
export function sortRows(rows) {
  return rows
    .map((r, i) => [r, i])
    .sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1])
    .map(([r]) => r);
}

function headline(musts, shoulds) {
  const n = musts + shoulds;
  return n ? `${n} missing` : 'Nothing left out that text can show';
}

export function summary(rows) {
  const n = (f) => rows.filter(f).length;
  const mustsMissing = n((r) => r.must && MISSING.has(r.status));
  const shouldsMissing = n((r) => !r.must && MISSING.has(r.status));
  const toTick = n((r) => r.status === 'tick');
  const found = n((r) => r.status === 'covered' || r.status === 'ok');
  const setAside = n((r) => r.status === 'no_source');
  const again = n((r) => r.status === 'again');
  return {
    mustsMissing, shouldsMissing, toTick, found, setAside, ...(again && { again }),
    headline: headline(mustsMissing, shouldsMissing),
  };
}

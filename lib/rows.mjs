// Turns what the model returned into rows a student can trust.
// The model proposes. This code decides what is shown as covered.

import { findQuote } from './quotes.mjs';
import { countRows, sentenceAround } from './counters.mjs';

const STRONG = /\b(must|shall|required|requires?|have to|has to|need to|needs to|mandatory|is expected|are expected|will not be accepted)\b/i;
const WEAK = /\b(should|may|can|could|recommended|encouraged|optional|ideally|where appropriate|consider)\b/i;

// Must or should, decided by the wording of the instructions. The model's own
// flag is used only when the sentence has neither kind of word.
export function mustByWording(sentence, modelFlag) {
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

const overlaps = (a, b) => a.start < b.end && b.start < a.end;

// modelRows: [{requirement, must, kind, instruction_quote, work_quote}]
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
    if (m.kind === 'count') {
      if (counted.some((c) => overlaps(c.instruction, instruction))) continue;
      rows.push({ ...base, must, instruction, status: 'tick',
        note: 'Code could not count this one. Count it yourself.' });
      continue;
    }
    if (m.kind === 'outside') {
      // A video, a link, a file. Never marked covered, whatever the model says.
      rows.push({ ...base, must, instruction, status: 'tick',
        note: 'Text cannot show these. Tick them yourself.' });
      continue;
    }
    if (m.kind === 'quality') {
      // Creative, clear, original. Saying yes or no to that would be a grade.
      rows.push({ ...base, must, instruction, status: 'tick',
        note: 'These are judgements, not lines to find. Tick them yourself.' });
      continue;
    }
    if (isProhibition(instruction.text)) {
      rows.push({ ...base, kind: 'avoid', must, instruction, status: 'tick',
        note: 'No line can prove that something is absent. Check these yourself.' });
      continue;
    }
    const found = findQuote(work, m.work_quote);
    rows.push({ ...base, kind: 'text', must, instruction, work: found,
      status: found ? 'covered' : 'not_found' });
  }

  return sortRows(rows).map((r, i) => ({ id: i + 1, ...r }));
}

const MISSING = new Set(['not_found', 'over', 'under']);

function rank(r) {
  if (MISSING.has(r.status)) return r.must ? 0 : 1;
  if (r.status === 'tick') return r.must ? 2 : 3;
  if (r.status === 'no_source') return 5;
  return 4;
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
  return {
    mustsMissing, shouldsMissing, toTick, found, setAside,
    headline: headline(mustsMissing, shouldsMissing),
  };
}

// What the second reader may change. It names gaps, each with a quote from the instructions. This code decides the rest:
// a gap whose quote is not in the instructions is dropped, a count made by code is never overruled, and a row that says
// "found" is never turned into "not found". It becomes "look again", with the line and the doubt side by side.

import { findQuote } from './quotes.mjs';
import { mustByWording, sortRows, isProhibition } from './rows.mjs';
import { sentenceAround } from './counters.mjs';

const overlaps = (a, b) => a.start < b.end && b.start < a.end;
const MISSING = ['not_found', 'under', 'over'];

const SKIP = new Set(('a an and any are as at be by do does for from has have how if in into is it its least more must need needs no not of on one or '
  + 'say says should that the their there this to two three use used was were what which who why will with work you your give gives given name names '
  + 'state states describe describes explain explains include includes list lists missing').split(' '));
const stem = (w) => w.replace(/(?:ations?|ings?|ies|es|ed|s|e|y)$/, '');
const words = (t) => new Set((t.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter((w) => w.length > 1 && !SKIP.has(w)).map(stem));

// How well a row fits the gap: shared words, weighed by how many the row has to share.
function fit(gap, row) {
  const g = words(gap.what);
  const r = words(row.requirement);
  const both = [...g].filter((w) => r.has(w)).length;
  return both ? both / Math.sqrt(Math.max(1, r.size) * Math.max(1, g.size)) : 0;
}

const SAME = 0.4; // this much alike is the same ask, also when it stands in another sentence
const COUNTS = (r) => r.kind === 'count' || (r.kind === 'several' && r.status !== 'tick');
const ABOUT_LENGTH = /\b(?:words?|paragraphs?|pages?|sentences?|length|long|short|limit|range)\b/i;

export function applySecond(rows, gaps, instructions) {
  const out = rows.map((r) => ({ ...r }));
  for (const gap of gaps) {
    const instruction = findQuote(instructions, gap.instruction_quote);
    if (!instruction) continue; // no proof that anybody asked for it
    if (isProhibition(instruction.text)) continue; // a thing to leave out cannot be missing
    const all = out.map((r) => ({ r, f: r.instruction ? fit(gap, r) : 0 }));
    // Instructions often ask for one thing twice. A row that already says it is missing is enough.
    if (all.some(({ r, f }) => MISSING.includes(r.status) && f >= SAME)) continue;
    const near = out.filter((r) => r.instruction && overlaps(r.instruction, instruction)).map((r) => ({ r, f: fit(gap, r) })).sort((a, b) => b.f - a.f);
    // "Two sources where three are asked" is already said by the row that counted them.
    if (near.some(({ r }) => COUNTS(r) && MISSING.includes(r.status)) && gap.how === 'too few') continue;
    // Lengths are counted by code. What the second reader thinks of them is not used.
    if (near.some(({ r }) => r.kind === 'count') && ABOUT_LENGTH.test(gap.what)) continue;
    const far = near.length ? null : all.filter(({ f }) => f >= SAME).sort((a, b) => b.f - a.f)[0]?.r;
    const best = near[0]?.f ? near[0].r : far;
    if (best ? MISSING.includes(best.status) || best.status === 'again' || COUNTS(best) : near.some(({ r }) => MISSING.includes(r.status))) continue; // already said, or counted by code
    const row = best || (near.length === 1 && !COUNTS(near[0].r) ? near[0].r : null);
    if (row) {
      row.status = 'again';
      row.second = gap.says;
      continue;
    }
    const whole = sentenceAround(instructions, instruction.start, instruction.end).text;
    out.push({ kind: 'text', requirement: gap.what.replace(/^./, (c) => c.toUpperCase()), work: null, note: '', instruction, status: 'not_found',
      must: mustByWording(instruction.text, mustByWording(whole, true)), second: gap.says });
  }
  return sortRows(out).map((r, i) => ({ ...r, id: i + 1 }));
}

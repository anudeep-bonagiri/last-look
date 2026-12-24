// Spike: one real call to the Claude API with one set of instructions and one
// piece of work, then the plain code check on every quote that comes back.
//
//   npm run spike                         the event rules against the draft write-up
//   npm run spike -- brief.txt work.txt   your own pair
//
// Exits non-zero when the key is missing or wrong, when the call fails, when
// it takes over 60 seconds, or when more than 1 in 5 quotes fail the check.

import { readFileSync, existsSync } from 'node:fs';
import { askClaude, DEFAULT_MODEL } from '../lib/claude.mjs';
import { findQuote } from '../lib/quotes.mjs';
import { buildRows, summary } from '../lib/rows.mjs';
import { HACKATHON_RULES, DRAFT_WRITEUP } from '../lib/samples.mjs';

// Read .env.local when the key is not already in the environment.
if (!process.env.ANTHROPIC_API_KEY && existsSync('.env.local')) {
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"\n]*)"?\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2];
  }
}

const [briefPath, workPath] = process.argv.slice(2);
const instructions = briefPath ? readFileSync(briefPath, 'utf8') : HACKATHON_RULES;
const work = workPath ? readFileSync(workPath, 'utf8') : DRAFT_WRITEUP;
const model = process.env.LAST_LOOK_MODEL || DEFAULT_MODEL;
const words = (t) => (t.match(/\S+/g) || []).length;

console.log(`instructions: ${words(instructions)} words. work: ${words(work)} words. model asked for: ${model}`);

let out;
try {
  out = await askClaude({ key: process.env.ANTHROPIC_API_KEY, instructions, work, model });
} catch (e) {
  if (e.code === 'no_key') {
    console.error('MISSING: ANTHROPIC_API_KEY is not set. Run `hack secret set ANTHROPIC_API_KEY`, then `hack secret env`, then run this again.');
  } else {
    console.error(`FAILED: ${e.message}`);
  }
  process.exit(1);
}

const secs = (out.ms / 1000).toFixed(1);
console.log(`answered in ${secs} s by ${out.model}. stop reason: ${out.stop}. tokens in: ${out.usage?.input_tokens}, out: ${out.usage?.output_tokens}`);
console.log(`rows returned in the set schema: ${out.rows.length}`);

let instrOk = 0, workSent = 0, workOk = 0;
for (const r of out.rows) {
  const a = findQuote(instructions, r.instruction_quote);
  if (a) instrOk++;
  let w = 'none sent';
  if (r.work_quote != null) {
    workSent++;
    const b = findQuote(work, r.work_quote);
    if (b) workOk++;
    w = b ? 'EXACT' : 'NOT IN TEXT';
  }
  console.log(`- [${r.must ? 'must' : 'should'}/${r.kind}] ${r.requirement}`);
  console.log(`    instructions quote ${a ? 'EXACT' : 'NOT IN TEXT'}: "${r.instruction_quote}"`);
  console.log(`    work quote ${w}${r.work_quote != null ? `: "${r.work_quote}"` : ''}`);
}

const sent = out.rows.length + workSent;
const failed = sent - instrOk - workOk;
console.log(`quotes from the instructions found word for word: ${instrOk} of ${out.rows.length}`);
console.log(`quotes from the work found word for word: ${workOk} of ${workSent}`);
console.log(`quotes that failed the check: ${failed} of ${sent}`);

const rows = buildRows({ modelRows: out.rows, instructions, work });
const sum = summary(rows);
console.log(`on screen: ${sum.headline}; ${sum.shouldsMissing} shoulds not found; ${sum.found} found; ${sum.toTick} to tick; ${sum.setAside} set aside`);
console.log('Still to do by hand: count the requirements in the instructions and compare with the rows above.');

let bad = false;
if (out.rows.length === 0) { console.error('FAIL: no rows came back.'); bad = true; }
if (out.stop === 'max_tokens') { console.error('FAIL: the answer was cut off at the token limit.'); bad = true; }
if (out.ms > 60000) { console.error(`FAIL: ${secs} s is longer than a visitor will wait (60 s).`); bad = true; }
if (sent && failed / sent > 0.2) { console.error('FAIL: more than 1 in 5 quotes are not word for word.'); bad = true; }
if (bad) process.exit(1);
console.log('PASS: schema followed, quotes word for word within the limit, under 60 s.');

// How often is it wrong? Runs each pair twice, live: once with one required
// thing taken out of the work, once complete. Writes accuracy/results.json.
//   node --env-file=.env.local accuracy/run.mjs
import { writeFileSync } from 'node:fs';
import { askClaude } from '../lib/claude.mjs';
import { buildRows } from '../lib/rows.mjs';
import { PAIRS } from './pairs.mjs';

const key = process.env.ANTHROPIC_API_KEY;

async function read(pair, work) {
  const at = pair.instructions.indexOf(pair.ask);
  const end = at + pair.ask.length;
  const out = await askClaude({ key, instructions: pair.instructions, work });
  const all = buildRows({ modelRows: out.rows, instructions: pair.instructions, work });
  const rows = all.filter((r) => r.instruction && r.instruction.start < end && at < r.instruction.end);
  // An ask for a number of things is met ("ok") or falls short ("under").
  const covered = rows.filter((r) => ['covered', 'ok'].includes(r.status));
  const isMissing = (r) => ['not_found', 'under', 'over'].includes(r.status);
  const missing = rows.filter(isMissing);
  const says = !rows.length ? 'no row' : covered.length && missing.length ? 'split' : covered.length ? 'found' : missing.length ? 'not found' : 'tick box';
  const sent = out.rows.flatMap((r) => [r.instruction_quote, r.work_quote, ...(r.items || [])]).filter((q) => q != null).length;
  return { says, quote: covered[0]?.work?.text ?? covered[0]?.items?.[0]?.text ?? null, seconds: Math.round(out.ms / 100) / 10, model: out.model,
    otherMissing: all.filter((r) => isMissing(r) && !rows.includes(r)).map((r) => r.instruction.text), quotes: sent };
}

for (const p of PAIRS) {
  if (p.work.split(p.line).length !== 2 || !p.instructions.includes(p.ask)) throw new Error(`Bad pair: ${p.name}`);
}
const jobs = PAIRS.flatMap((p, i) => [[i, 'removed', p.work.replace(p.line, '')], [i, 'complete', p.work]]);
const got = PAIRS.map((p) => ({ name: p.name, what: p.what, ask: p.ask, line: p.line.trim() }));
// Five at a time.
await Promise.all(Array.from({ length: 5 }, async () => {
  for (let j; (j = jobs.shift()); ) got[j[0]][j[1]] = await read(PAIRS[j[0]], j[2]);
}));
const n = (f) => got.filter(f).length;
const res = {
  at: new Date().toISOString(), model: got[0].removed.model, pairs: got.length,
  caught: n((g) => g.removed.says === 'not found'),
  foundWhenThere: n((g) => g.complete.says === 'found'),
  falseAlarms: got.reduce((a, g) => a + g.complete.otherMissing.length, 0),
  results: got,
};
writeFileSync('accuracy/results.json', JSON.stringify(res, null, 1) + '\n');
for (const g of got) console.log(`${g.name}: removed -> ${g.removed.says}${g.removed.quote ? ` ("${g.removed.quote}")` : ''}; complete -> ${g.complete.says}; other rows missing in complete work: ${JSON.stringify(g.complete.otherMissing)}`);
console.log(`caught ${res.caught} of ${res.pairs}. found when it was there: ${res.foundWhenThere} of ${res.pairs}. false alarms on complete work: ${res.falseAlarms}`);

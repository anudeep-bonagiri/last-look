// A lab report with 4 of 5 measurements and 1 of 2 sources, and no heading over the source. Run live.
//   node --env-file=.env.local spike/short-counts.mjs [runs]
// Exits non-zero when any run does not call both of them short.
import { askClaude } from '../lib/claude.mjs';
import { buildRows, summary } from '../lib/rows.mjs';

const instructions = 'Write a lab report on plant growth. State your hypothesis in the first paragraph. Include a table or list of at least 5 measurements. Name one source of error. The conclusion must be under 40 words. Cite at least 2 sources.';
const work = 'We thought bean plants under blue light would grow faster than under red light.\n\nMeasurements: day 1, 2 cm. Day 3, 4 cm. Day 5, 7 cm. Day 7, 9 cm.\n\nConclusion: blue light plants grew 2 cm taller by day 7, so the result fits what we expected.\n\nSources: Smith, Plant Biology, 2020.';
const runs = Number(process.argv[2]) || 3;
let right = 0;

for (let n = 1; n <= runs; n++) {
  const out = await askClaude({ key: process.env.ANTHROPIC_API_KEY, instructions, work });
  const rows = buildRows({ modelRows: out.rows, instructions, work });
  const short = (min, count) => rows.some((r) => r.status === 'under' && r.min === min && r.count === count);
  if (short(5, 4) && short(2, 1)) right++;
  console.log(`run ${n}: ${(out.ms / 1000).toFixed(1)} s, ${summary(rows).headline}`);
  for (const r of rows.filter((x) => x.items)) console.log(`    ${r.requirement}: found ${r.count} of ${r.min}: ${r.items.map((w) => `"${w.text}"`).join(', ')}`);
}
console.log(`both short counts called missing in ${right} of ${runs} live runs`);
process.exit(right === runs ? 0 : 1);

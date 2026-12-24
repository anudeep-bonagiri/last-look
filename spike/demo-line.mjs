// The demo line, run live. Adds one line to the draft write-up and checks it
// against the event rules, the same way the Check button does.
//   node --env-file=.env.local spike/demo-line.mjs [runs]
// Exits non-zero when any run leaves the primary area row not covered.
import { askClaude } from '../lib/claude.mjs';
import { buildRows } from '../lib/rows.mjs';
import { HACKATHON_RULES, DRAFT_WRITEUP } from '../lib/samples.mjs';

const LINE = 'Primary area: Education & Learning Innovation.';
const RULE = 'focus on one primary area';
const runs = Number(process.argv[2]) || 3;
const work = `${DRAFT_WRITEUP}\n\n${LINE}`;
let covered = 0;

for (let n = 1; n <= runs; n++) {
  let out;
  try {
    out = await askClaude({ key: process.env.ANTHROPIC_API_KEY, instructions: HACKATHON_RULES, work });
  } catch (e) {
    console.log(`run ${n}: FAILED: ${e.message}`);
    continue;
  }
  const rows = buildRows({ modelRows: out.rows, instructions: HACKATHON_RULES, work });
  const row = rows.find((r) => r.instruction?.text.includes(RULE));
  const ok = row?.status === 'covered' && row.work.text.includes(LINE.slice(0, -1));
  if (ok) covered++;
  console.log(`run ${n}: ${(out.ms / 1000).toFixed(1)} s, model ${out.model}, ${rows.length} rows. primary area row: ${row ? row.status : 'not listed'}`);
  if (row) console.log(`    rule quote: "${row.instruction.text}"\n    work quote found by code: ${row.work ? `"${row.work.text}"` : 'none'}`);
}
console.log(`typed line: "${LINE}"`);
console.log(`row covered in ${covered} of ${runs} live runs`);
process.exit(covered === runs ? 0 : 1);

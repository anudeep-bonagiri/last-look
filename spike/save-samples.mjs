// Runs both samples live and saves what came back, so the one-click samples
// need no Claude call. Nothing in the saved files is edited by hand.
//   node --env-file=.env.local spike/save-samples.mjs [hackathon|assignment]
// With a name, only that sample is run again and the other one stays as it was saved.
import { readFileSync, writeFileSync } from 'node:fs';
import { askClaude } from '../lib/claude.mjs';
import { buildRows, summary } from '../lib/rows.mjs';
import * as S from '../lib/samples.mjs';

const pairs = { hackathon: [S.HACKATHON_RULES, S.DRAFT_WRITEUP], assignment: [S.ASSIGNMENT, S.ESSAY] };
const only = process.argv[2];
const saved = only ? JSON.parse(readFileSync('lib/saved.json', 'utf8')) : {};
await Promise.all(Object.entries(pairs).filter(([name]) => !only || name === only).map(async ([name, [instructions, work]]) => {
  const out = await askClaude({ key: process.env.ANTHROPIC_API_KEY, instructions, work });
  const rows = buildRows({ modelRows: out.rows, instructions, work });
  saved[name] = { claude: 'connected', message: '', model: out.model, savedAt: new Date().toISOString(), seconds: Math.round(out.ms / 100) / 10, rows, summary: summary(rows) };
}));
writeFileSync('lib/saved.json', JSON.stringify({ hackathon: saved.hackathon, assignment: saved.assignment }, null, 1) + '\n');
for (const [n, r] of Object.entries(saved)) {
  console.log(`\n${n}: ${r.summary.headline} | ${JSON.stringify(r.summary)} | ${r.seconds} s`);
  for (const x of r.rows) console.log(` ${x.status.padEnd(9)} ${x.must ? 'must  ' : 'should'} ${x.kind.padEnd(7)} ${x.requirement} | ${x.instruction?.text} | ${x.work?.text ?? '-'}`);
}

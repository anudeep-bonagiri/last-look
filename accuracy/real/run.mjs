// Fifteen real briefs, each checked twice through the app's own route: once with the complete work, once with
// the gaps. PLAN.md says what counts as right, and was committed before the first run.
//   node accuracy/real/run.mjs http://localhost:3000   (30 calls to Claude; the server holds the key)
//   node accuracy/real/run.mjs --check                 (no calls: are the texts, the asks and the lines all there?)
//   node accuracy/real/run.mjs --score                 (no calls: score the saved answers again)
// Each brief has to be copied from its page into accuracy/real/pages/<id>.txt first. That folder is not published.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { findQuote } from '../../lib/quotes.mjs';
import { countBodyParagraphs } from '../../lib/counters.mjs';
import { BRIEFS, complete, withGaps } from './briefs.mjs';

const dir = new URL('./', import.meta.url);
const page = (id) => readFileSync(new URL(`pages/${id}.txt`, dir), 'utf8').trim();
const answers = new URL('pages/answers.json', dir);
const MISSING = ['not_found', 'under', 'over'];
const FOUND = ['covered', 'ok'];
const words = (t, n = 14) => (t.split(/\s+/).length > n ? `${t.split(/\s+/).slice(0, n).join(' ')}...` : t);

for (const b of BRIEFS) {
  const text = page(b.id);
  if (!findQuote(text, b.from) || !findQuote(text, b.to)) throw new Error(`${b.id}: the page text does not run from "${b.from}" to "${b.to}"`);
  for (const g of b.gaps) if (!findQuote(text, g.ask)) throw new Error(`${b.id}: "${g.ask}" is not in the page text`);
}
const mode = process.argv[2] || '';
if (mode === '--check') {
  const gaps = BRIEFS.flatMap((b) => b.gaps);
  console.log(`${BRIEFS.length} briefs, ${gaps.length} gaps, ${gaps.filter((g) => g.short).length} of them a count that falls short`);
  const o = BRIEFS.find((b) => b.id === 'occc');
  console.log('paragraphs in the evaluation essay:', countBodyParagraphs(complete(o.work)), 'and', countBodyParagraphs(withGaps(o.work)));
  process.exit(0);
}

// One answer for each text. A call that fails on the way is sent again. An answer that came back is never asked for twice.
if (mode !== '--score') {
  const got = existsSync(answers) ? JSON.parse(readFileSync(answers, 'utf8')) : { at: new Date().toISOString(), calls: 0, runs: {} };
  const jobs = BRIEFS.flatMap((b) => [[b, 'complete', complete(b.work)], [b, 'gaps', withGaps(b.work)]]).filter(([b, v]) => !got.runs[`${b.id}.${v}`]);
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let j; (j = jobs.shift()); ) {
      const [b, v, work] = j;
      for (let tries = 0; tries < 3; tries++) {
        got.calls += 1;
        const res = await fetch(`${mode}/api/check`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ instructions: page(b.id), work }) }).then((r) => r.json()).catch((e) => ({ claude: 'failed', message: e.message }));
        if (res.claude === 'connected') { got.runs[`${b.id}.${v}`] = res; console.log(`${b.id}.${v}: ${res.rows.length} rows, ${res.seconds} s`); break; }
        console.log(`${b.id}.${v}: ${res.message || res.error}`);
      }
      writeFileSync(answers, JSON.stringify(got, null, 1));
    }
  }));
}

const got = JSON.parse(readFileSync(answers, 'utf8'));
// What the app said about one gap, over every row that is about it.
function says(b, g, rows) {
  const at = findQuote(page(b.id), g.ask);
  const mine = rows.filter((r) => r.instruction && r.instruction.start < at.end && at.start < r.instruction.end && g.about.test(r.requirement) && !g.not?.test(r.requirement));
  const miss = mine.filter((r) => MISSING.includes(r.status));
  const found = mine.filter((r) => FOUND.includes(r.status));
  const say = !mine.length ? 'not listed' : miss.length && found.length ? 'split' : miss.length ? 'missing' : found.length ? 'found' : 'handed back';
  const first = miss[0] || found[0];
  return { mine, say, count: first?.items ? `${first.count} of ${first.min}` : first?.kind === 'count' ? first.requirement : undefined, quote: found[0]?.work?.text };
}
const brief = (r) => ({ requirement: r.requirement, ask: words(r.instruction.text), ...(r.items && { found: `${r.count} of ${r.min}` }) });
const results = BRIEFS.map((b) => {
  const full = got.runs[`${b.id}.complete`];
  const cut = got.runs[`${b.id}.gaps`];
  const gaps = b.gaps.map((g) => {
    const { mine, ...with_ } = says(b, g, cut.rows);
    return { what: g.what, ask: g.ask, short: g.short === true, ...with_, whenThere: says(b, g, full.rows).say };
  });
  const own = new Set(b.gaps.flatMap((g) => says(b, g, cut.rows).mine));
  const n = (rows, list) => rows.filter((r) => list.includes(r.status)).length;
  return { id: b.id, name: b.name, who: b.who, url: b.url, chars: page(b.id).length, sha256: createHash('sha256').update(page(b.id)).digest('hex'),
    seconds: [full.seconds, cut.seconds], gaps,
    complete: { rows: full.rows.length, found: n(full.rows, FOUND), handedBack: n(full.rows, ['tick']), missing: full.rows.filter((r) => MISSING.includes(r.status)).map(brief) },
    others: cut.rows.filter((r) => MISSING.includes(r.status) && !own.has(r)).map(brief) };
});
const all = results.flatMap((r) => r.gaps);
const say = (s, list = all) => list.filter((g) => g.say === s).length;
const short = all.filter((g) => g.short);
const sum = { at: got.at, calls: got.calls, briefs: results.length, gaps: all.length, caught: say('missing'), handedBack: say('handed back'),
  missed: say('found') + say('split') + say('not listed'), short: short.length, shortCaught: say('missing', short),
  calledMissingInComplete: results.reduce((a, r) => a + r.complete.missing.length, 0), rowsInComplete: results.reduce((a, r) => a + r.complete.rows, 0) };
// The readers' answers (reading.json) say which of the rows called missing in complete work were really there.
const reading = new URL('reading.json', dir);
if (existsSync(reading)) {
  const { verdicts } = JSON.parse(readFileSync(reading, 'utf8'));
  for (const r of results) for (const [v, list] of [['complete', r.complete.missing], ['gaps', r.others]]) list.forEach((m, i) => { m.really = verdicts[`${r.id}.${v}.${i}`]; });
  const count = (w) => results.flatMap((r) => r.complete.missing).filter((m) => m.really === w).length;
  sum.falseMissing = count('there');
  sum.trulyAbsent = count('absent');
  sum.falseInGapRuns = results.flatMap((r) => r.others).filter((m) => m.really === 'there').length;
}
writeFileSync(new URL('results.json', dir), JSON.stringify({ ...sum, results }, null, 1) + '\n');
writeFileSync(new URL('summary.json', dir), JSON.stringify(sum, null, 1) + '\n'); // the few numbers the first page shows
for (const r of results) {
  console.log(`\n${r.id} (${r.complete.rows} rows)`);
  for (const g of r.gaps) console.log(`  ${g.say.padEnd(11)} ${g.what}${g.count ? ` [${g.count}]` : ''}${g.quote ? ` "${words(g.quote)}"` : ''} | when there: ${g.whenThere}`);
  r.complete.missing.forEach((m, i) => console.log(`  called missing in complete ${r.id}.complete.${i}: ${m.requirement} | ${m.ask} ${m.found || ''} ${m.really || ''}`));
  r.others.forEach((m, i) => console.log(`  also called missing ${r.id}.gaps.${i}: ${m.requirement} | ${m.ask} ${m.found || ''} ${m.really || ''}`));
}
console.log(`\n${JSON.stringify(sum)}`);

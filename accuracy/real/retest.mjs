// Live version, new version and the plain question on ten new briefs. RETEST_PLAN.md has the rules.
//   node --env-file=.env.local accuracy/real/retest.mjs run
//   node accuracy/real/retest.mjs texts     (no calls: writes the answers out for the readers)
//   node accuracy/real/retest.mjs score     (no calls)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { askClaude, askSecond, DEFAULT_MODEL } from '../../lib/claude.mjs';
import { buildRows } from '../../lib/rows.mjs';
import { applySecond } from '../../lib/second.mjs';
import { findQuote } from '../../lib/quotes.mjs';
import { complete, withGaps } from './briefs.mjs';
import { BRIEFS2 } from './briefs2.mjs';
import { message, quotesIn } from './chatbot.mjs';

const LIVE = '738eeb7';
const MAX_CALLS = 55;
const WAIT_MS = 2500; // as in app/api/check/route.js
const dir = new URL('./pages/two/', import.meta.url);
const page = (id) => readFileSync(new URL(`${id}.txt`, dir), 'utf8').trim();
const load = (f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
const save = (f, d, at = dir) => writeFileSync(new URL(f, at), JSON.stringify(d, null, 1) + '\n');
const work = (b, v) => (v === 'gaps' ? withGaps : complete)(b.work);

async function run() {
  const key = process.env.ANTHROPIC_API_KEY;
  const got = { at: new Date().toISOString(), calls: 0, failed: [], runs: {} };
  const fetchFn = (...a) => {
    if (got.calls >= MAX_CALLS) throw new Error('the limit of calls is reached');
    got.calls += 1;
    return fetch(...a);
  };
  const plain = async (instructions, w) => {
    const res = await fetchFn('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: DEFAULT_MODEL, max_tokens: 8000, messages: [{ role: 'user', content: message(instructions, w) }] }) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return { text: (await res.json()).content.filter((c) => c.type === 'text').map((c) => c.text).join('') };
  };
  const text = async (b, v) => {
    const a = { instructions: page(b.id), work: work(b, v) };
    const [rows, second, chat] = await Promise.all([askClaude({ key, ...a, fetchFn }), askSecond({ key, ...a, fetchFn }), plain(a.instructions, a.work)]
      .map((p, i) => p.catch((e) => { got.failed.push(`${b.id}.${v} ${['rows', 'second', 'plain'][i]}: ${e.message}`); return null; })));
    got.runs[`${b.id}.${v}`] = { rows, second, chat };
    console.log(`${b.id}.${v}: rows ${rows?.ms} ms, second ${second?.ms} ms, ${second?.gaps.length} gaps, plain ${chat?.text.split(/\s+/).length} words, ${got.calls} calls`);
    save('answers.json', got);
  };
  const queue = [...BRIEFS2];
  await Promise.all([1, 2].map(async () => { for (let b; (b = queue.shift()); ) await text(b, 'gaps'); }));
  for (const b of BRIEFS2) {
    if (MAX_CALLS - got.calls < 4) { console.log(`stopped before ${b.id}.complete`); break; }
    await text(b, 'complete');
  }
  console.log(`${got.calls} calls, failed: ${got.failed.join('; ') || 'none'}`);
}

// The version on the public page, taken from git, so it is the code that was live and not a memory of it.
async function liveRows() {
  mkdirSync(new URL('live/', dir), { recursive: true });
  for (const f of ['rows', 'quotes', 'counters']) writeFileSync(new URL(`live/${f}.mjs`, dir), execFileSync('git', ['show', `${LIVE}:lib/${f}.mjs`], { cwd: new URL('../../', import.meta.url) }));
  return (await import(new URL('live/rows.mjs', dir))).buildRows;
}

const q = (t) => `"${t.replace(/\s+/g, ' ').trim()}"`;
const MISSING = ['not_found', 'under', 'over'];
function write(rows) {
  const line = (r) => {
    const asked = `The instructions say: ${q(r.instruction.text)}`;
    const items = r.items?.length ? ` Found ${r.count} of ${r.min ?? r.max}: ${r.items.map((w) => q(w.text)).join('; ')}.` : '';
    if (MISSING.includes(r.status)) return `- ${r.requirement}.${items} ${asked}${r.second ? ` ${r.second}` : ''}`;
    if (r.status === 'again') return `- ${r.requirement}. ${r.second} ${r.work ? `The line found in your work: ${q(r.work.text)}` : ''} ${asked}`;
    if (r.status === 'tick') return `- ${r.requirement}. ${r.note}`;
    return `- ${r.requirement}: ${r.work ? q(r.work.text) : items || 'counted.'} ${asked}`;
  };
  const part = (name, f) => { const list = rows.filter((r) => r.instruction && f(r)); return list.length ? `${name}\n${list.map(line).join('\n')}\n` : ''; };
  return [part('MISSING', (r) => MISSING.includes(r.status)), part('LOOK AGAIN', (r) => r.status === 'again'), part('FOUND', (r) => ['covered', 'ok'].includes(r.status)), part('ONLY YOU CAN TELL', (r) => r.status === 'tick')].filter(Boolean).join('\n');
}

const NAMES = ['live', 'new', 'plain'];
const label = (i, k) => 'PQR'[(k + i) % 3]; // the order changes from brief to brief
async function answersOf(got, b, v, build) {
  const a = got.runs[`${b.id}.${v}`];
  if (!a?.rows || !a.chat) return null;
  const at = { modelRows: a.rows.rows, instructions: page(b.id), work: work(b, v) };
  const fresh = buildRows(at);
  const inTime = a.second && a.second.ms <= a.rows.ms + WAIT_MS;
  return { live: write(build(at)), new: write(inTime ? applySecond(fresh, a.second.gaps, at.instructions) : fresh), plain: a.chat.text.trim() };
}

async function texts() {
  const got = load('answers.json');
  const build = await liveRows();
  const out = {};
  for (const [i, b] of BRIEFS2.entries()) for (const v of ['gaps', 'complete']) {
    const three = await answersOf(got, b, v, build);
    if (three) out[`${b.id}.${v}`] = Object.fromEntries(NAMES.map((n, k) => [label(i, k), three[n]]));
  }
  save('texts.json', out);
  console.log(`${Object.keys(out).length} texts written out`);
}

function score() {
  const got = load('answers.json');
  const texts_ = load('texts.json');
  const one = load('reader1.json');
  const two = load('reader2.json');
  const out = Object.fromEntries(NAMES.map((n) => [n, { gapsNamed: 0, shortNamed: 0, wrongInComplete: 0, wrongInGapRuns: 0, statements: 0, withRealQuote: 0, gaps: [], claims: [] }]));
  let reached = 0;
  for (const [i, b] of BRIEFS2.entries()) for (const v of ['gaps', 'complete']) {
    const three = texts_[`${b.id}.${v}`];
    if (!three) continue;
    if (v === 'complete') reached += 1;
    const brief = page(b.id);
    NAMES.forEach((n, k) => {
      const l = label(i, k);
      const o = out[n];
      const mark = one[b.id][v][l];
      if (v === 'gaps') for (const g of b.gaps) {
        const marks = [mark.gaps[g.id], two.gaps[b.id][l][g.id]];
        const named = marks.includes('named');
        o.gaps.push({ brief: b.id, what: g.what, short: g.short === true, marks, named });
        o.gapsNamed += named;
        o.shortNamed += named && g.short === true;
      }
      mark.missing.forEach((m, x) => {
        const marks = [m.verdict, two.claims[`${b.id}.${v}.${l}.${x}`]];
        const wrong = marks.every((y) => y === 'there');
        o.claims.push({ brief: b.id, work: v, what: m.what, marks, wrong });
        if (wrong) o[v === 'complete' ? 'wrongInComplete' : 'wrongInGapRuns'] += 1;
      });
      if (v === 'complete') return;
      const lines = n === 'plain' ? mark.statements.map((s) => { const x = three[l].split('\n').find((y) => y.includes(s.line)); if (!x) throw new Error(`${b.id} ${l}: no line "${s.line}"`); return x; })
        : three[l].split('ONLY YOU CAN TELL')[0].split('\n').filter((x) => x.startsWith('- '));
      for (const line of lines) {
        o.statements += 1;
        o.withRealQuote += quotesIn(line).some((x) => findQuote(work(b, v), x) || findQuote(brief, x));
      }
    });
  }
  const ms = Object.values(got.runs).filter((r) => r.rows && r.second).map((r) => [r.rows.ms, r.second.ms]);
  const result = { at: got.at, model: DEFAULT_MODEL, liveCommit: LIVE, calls: got.calls, failed: got.failed, briefs: BRIEFS2.length, gaps: BRIEFS2.flatMap((b) => b.gaps).length,
    short: BRIEFS2.flatMap((b) => b.gaps).filter((g) => g.short).length, completeWorksRead: reached,
    secondReader: { answers: ms.length, slowerThanTheRows: ms.filter(([r, s]) => s > r).length, leftOutForTime: ms.filter(([r, s]) => s > r + WAIT_MS).length }, ...out };
  save('retest.json', result, new URL('./', import.meta.url));
  for (const n of NAMES) {
    const { gaps, claims, ...nums } = out[n];
    console.log(n, nums, '\n  not named:', gaps.filter((g) => !g.named).map((g) => `${g.brief}: ${g.what} [${g.marks}]`).join('; '), '\n  wrong or disputed:', claims.filter((c) => c.marks.includes('there')).map((c) => `${c.brief} ${c.work}: ${c.what} [${c.marks}]`).join('; '));
  }
  console.log(result.secondReader, 'complete works read', reached);
}

const mode = process.argv[2];
if (mode === 'run' && existsSync(new URL('answers.json', dir))) throw new Error('There is an answers.json already. This test is run once.');
if (mode === 'run') await run();
if (mode === 'texts') await texts();
if (mode === 'score') score();

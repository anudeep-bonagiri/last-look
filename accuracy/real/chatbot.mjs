// Asks two chatbots the plain question a student would ask, on the same briefs and gaps. CHATBOT_PLAN.md has the rules.
//   ANTHROPIC_API_KEY=... GEMINI_API_KEY=... node accuracy/real/chatbot.mjs run
//   node accuracy/real/chatbot.mjs score      (no calls: puts the readers' marks and the quote check together)
// The full answers quote the published briefs, so they stay in pages/, which is not published.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { findQuote, MIN_QUOTE_CHARS } from '../../lib/quotes.mjs';
import { BRIEFS, complete, withGaps } from './briefs.mjs';

const dir = new URL('./', import.meta.url);
const page = (id) => readFileSync(new URL(`pages/${id}.txt`, dir), 'utf8').trim();
const load = (f, or) => (existsSync(new URL(f, dir)) ? JSON.parse(readFileSync(new URL(f, dir), 'utf8')) : or);
const save = (f, d) => writeFileSync(new URL(f, dir), JSON.stringify(d, null, 1) + '\n');
const MAX_CALLS = 60;
const MODELS = { A: 'claude-sonnet-5-6', B: 'gemini-3.8-flash' };
export const message = (brief, work) => `Here are the instructions and my work. Did I miss anything?\n\nInstructions:\n${brief}\n\nMy work:\n${work}`;

const ASK = {
  async A(text) {
    const res = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', signal: AbortSignal.timeout(180000),
      headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: MODELS.A, max_tokens: 8000, messages: [{ role: 'user', content: text }] }) });
    const d = await res.json();
    if (!res.ok) throw new Error(`${res.status} ${d.error?.message || ''}`.slice(0, 160));
    return { text: d.content.filter((b) => b.type === 'text').map((b) => b.text).join(''), model: d.model, stop: d.stop_reason };
  },
  async B(text) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELS.B}:generateContent`, { method: 'POST', signal: AbortSignal.timeout(180000),
      headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text }] }] }) });
    const d = await res.json();
    if (!res.ok) throw new Error(`${res.status} ${d.error?.message || ''}`.slice(0, 160));
    const c = d.candidates?.[0];
    return { text: (c?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || '').join(''), model: d.modelVersion, stop: c?.finishReason };
  },
};

async function run() {
  const got = load('pages/chatbot-answers.json', { at: new Date().toISOString(), calls: 0, failed: [], answers: {} });
  const line = (v) => BRIEFS.map((b) => ({ b, v, work: (v === 'gaps' ? withGaps : complete)(b.work) }));
  const todo = [...line('gaps').map((j) => ({ ...j, who: 'A' })), ...line('gaps').map((j) => ({ ...j, who: 'B' })),
    ...line('complete').map((j) => ({ ...j, who: 'A' })), ...line('complete').map((j) => ({ ...j, who: 'B' }))]
    .filter((j) => !got.answers[`${j.who}.${j.b.id}.${j.v}`]);
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let j; got.calls < MAX_CALLS && (j = todo.shift()); ) {
      const key = `${j.who}.${j.b.id}.${j.v}`;
      got.calls += 1;
      try {
        const out = await ASK[j.who](message(page(j.b.id), j.work));
        if (!out.text) throw new Error(`empty answer, ${out.stop}`);
        got.answers[key] = out;
        console.log(key, out.model, out.stop, `${out.text.split(/\s+/).length} words`);
      } catch (e) {
        got.failed.push(`${key}: ${e.message}`);
        console.log(key, 'FAILED', e.message);
        todo.unshift(j);
        await new Promise((r) => setTimeout(r, 25000));
      }
      save('pages/chatbot-answers.json', got);
    }
  }));
  console.log(`${got.calls} calls, ${Object.keys(got.answers).length} answers, not reached: ${todo.map((j) => `${j.who}.${j.b.id}.${j.v}`).join(', ') || 'none'}`);
}

// Every quoted piece in a line: "...", curly quotes, code marks, and a whole quoted line. An ellipsis splits a quote in two.
export function quotesIn(line) {
  const got = [...line.matchAll(/"([^"]+)"|\u201c([^\u201d]+)\u201d|`([^`]+)`/g)].map((m) => m[1] ?? m[2] ?? m[3]);
  if (/^\s*>/.test(line)) got.push(line.replace(/^\s*>\s*/, ''));
  return got.flatMap((q) => q.split(/\.\.\.|\u2026/)).map((q) => q.replace(/\*+/g, '').trim().replace(/[.,;:!?]+$/, '')).filter((q) => q.length >= MIN_QUOTE_CHARS);
}

const direct = process.argv[1]?.endsWith('chatbot.mjs');
if (direct && process.argv[2] === 'run') await run();

// Puts the marks of both readers and the quote check together. pages/reader1.json and pages/reader2.json hold the marks as they came.
function score() {
  const { calls, failed, answers, at } = load('pages/chatbot-answers.json');
  const one = load('pages/reader1.json');
  const two = load('pages/reader2.json');
  const ours = load('results.json');
  const uses = load('pages/quotes-read.json', {}); // reader 2: how each quote that is in neither text was used
  const bots = Object.fromEntries(Object.entries(MODELS).map(([who, model]) => {
    const gaps = [];
    const claims = [];
    const said = { there: [0, 0], missing: [0, 0] }; // [statements, of those with a real quote]
    const notInText = [];
    for (const b of BRIEFS) {
      const brief = page(b.id);
      for (const g of b.gaps) {
        const marks = [one[b.id][`${who}1`].gaps[g.id], two.gaps[b.id][`${who}1`][g.id]];
        gaps.push({ brief: b.id, what: g.what, short: g.short === true, marks, named: marks.includes('named') });
      }
      for (const [n, v, work] of [['1', 'gaps', withGaps(b.work)], ['2', 'complete', complete(b.work)]]) {
        const text = answers[`${who}.${b.id}.${v}`].text;
        one[b.id][`${who}${n}`].missing.forEach((m, i) => {
          const marks = [m.verdict, two.claims[`${b.id}.${who}${n}.${i}`]];
          claims.push({ brief: b.id, work: v, what: m.what, marks, wrong: marks.every((x) => x === 'there') });
        });
        for (const line of text.split('\n')) for (const q of quotesIn(line)) if (!findQuote(work, q) && !findQuote(brief, q)) notInText.push(`${b.id}, ${v}: ${q.slice(0, 120)}`);
        if (v === 'complete') continue;
        for (const s of one[b.id][`${who}1`].statements) {
          const line = text.split('\n').find((l) => l.includes(s.line));
          if (!line) throw new Error(`${b.id} ${who}: the answer does not hold "${s.line}"`);
          said[s.says][0] += 1;
          if (quotesIn(line).some((q) => findQuote(work, q) || findQuote(brief, q))) said[s.says][1] += 1;
        }
      }
    }
    const wrong = (v) => claims.filter((c) => c.work === v && c.wrong).length;
    const use = (u, change) => notInText.filter((_, i) => uses[`${who}.${i}`]?.use === u && (!change || uses[`${who}.${i}`].change === change)).length;
    return [who, { model, gapsNamed: gaps.filter((g) => g.named).length, shortNamed: gaps.filter((g) => g.short && g.named).length, falseMissingInGapRuns: wrong('gaps'), falseMissing: wrong('complete'),
      statements: said.there[0] + said.missing[0], withRealQuote: said.there[1] + said.missing[1], said, quotesInNeither: notInText.length, ofThose: { offeredAsNewWording: use('offered'), slightlyChanged: use('presented', 'small'), madeUp: use('presented', 'altered'), other: use('other') },
      readersDisagree: gaps.filter((g) => g.marks[0] !== g.marks[1]).length + claims.filter((c) => c.marks[0] !== c.marks[1]).length, gaps, claims, notInText }];
  }));
  const rows = load('pages/answers.json').runs;
  const told = BRIEFS.flatMap((b) => rows[`${b.id}.gaps`].rows).filter((r) => ['covered', 'ok', 'not_found', 'under', 'over'].includes(r.status));
  const lastLook = { gapsNamed: ours.caught, shortNamed: ours.shortCaught, falseMissingInGapRuns: ours.falseInGapRuns, falseMissing: ours.falseMissing, statements: told.length, withRealQuote: told.filter((r) => r.instruction || r.work).length };
  const out = { at, calls, failed: failed.length, gaps: ours.gaps, lastLook, chatbots: Object.values(bots) };
  save('chatbot.json', out);
  const { gaps: _, claims: c1, notInText: n1, ...a } = bots.A;
  const { gaps: __, claims: c2, notInText: n2, ...b } = bots.B;
  console.log({ lastLook }, a, b);
  for (const bot of Object.values(bots)) { console.log(bot.model, 'not named:', bot.gaps.filter((g) => !g.named).map((g) => `${g.brief}: ${g.what}`).join('; ')); console.log('wrong:', bot.claims.filter((c) => c.marks.includes('there')).map((c) => `${c.brief} ${c.work}: ${c.what} [${c.marks}]`).join('; ')); }
}
if (direct && process.argv[2] === 'score') score();

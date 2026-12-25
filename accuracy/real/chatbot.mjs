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

if (process.argv[2] === 'run') await run();

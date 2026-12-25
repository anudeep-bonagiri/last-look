import { askClaude, askSecond, MAX_CHARS, DEFAULT_MODEL } from '../../../lib/claude.mjs';
import { applySecond } from '../../../lib/second.mjs';
import { makeLimiter } from '../../../lib/limit.mjs';
import { buildRows, summary } from '../../../lib/rows.mjs';

export const maxDuration = 60;

// The second reader is quicker than the first call. If it is not done this long after it, the page goes on without it.
const SECOND_WAIT_MS = 2500;

const allowed = makeLimiter();

const bad = (status, message) => Response.json({ error: message }, { status });

// The page asks this before it offers a check on your own texts. It never sends the key.
export const dynamic = 'force-dynamic';
export function GET() {
  return Response.json({ live: Boolean(process.env.ANTHROPIC_API_KEY) });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return bad(400, 'Send the two texts as JSON.');
  }
  const { instructions, work } = body || {};
  if (typeof instructions !== 'string' || typeof work !== 'string') {
    return bad(400, 'Both the instructions and the work are needed.');
  }
  if (!instructions.trim() || !work.trim()) {
    return bad(400, 'Paste the instructions on the left and your work on the right.');
  }
  // Cap the size before any call to Claude, so one visitor cannot send a
  // very large and costly request.
  if (instructions.length > MAX_CHARS || work.length > MAX_CHARS) {
    return bad(413, `Each text can be at most ${MAX_CHARS} characters.`);
  }

  // Only on the public link. Vercel sets this header itself.
  if (process.env.VERCEL && !allowed(request.headers.get('x-real-ip') || 'unknown')) {
    return bad(429, 'Too many checks from this network.');
  }

  const key = process.env.ANTHROPIC_API_KEY;
  let claude = 'not_connected';
  let message = 'The instructions could not be read just now. Only limits that plain code can count are shown.';
  let modelRows = [];
  let seconds = null;
  let gaps = null; // what the second reader named, or null when it did not answer

  if (key) {
    const model = process.env.LAST_LOOK_MODEL || DEFAULT_MODEL;
    const stop = new AbortController();
    const second = askSecond({ key, instructions, work, model, signal: stop.signal }).then((d) => d.gaps, () => null);
    try {
      const out = await askClaude({ key, instructions, work, model });
      modelRows = out.rows;
      seconds = Math.round(out.ms / 100) / 10;
      claude = 'connected';
      message = '';
      gaps = await Promise.race([second, new Promise((done) => setTimeout(done, SECOND_WAIT_MS, null))]);
    } catch (e) {
      claude = 'failed';
      message = `${e.message} The instructions were not read. Only limits that plain code can count are shown.`;
    }
    stop.abort();
  }

  let rows = buildRows({ modelRows, instructions, work });
  if (gaps) rows = applySecond(rows, gaps, instructions);
  return Response.json({ claude, message, seconds, second: gaps !== null, rows, summary: summary(rows) });
}

'use client';

import { useRef, useState } from 'react';
import { HACKATHON_RULES, DRAFT_WRITEUP, HACKATHON_RULES_NOTE } from '../lib/samples.mjs';

const MAX_CHARS = 20000;

const LABEL = {
  not_found: 'not found',
  over: 'over the limit',
  under: 'under the limit',
  tick: 'tick it yourself',
  covered: 'found',
  ok: 'within the limit',
  no_source: 'set aside',
};
const TONE = {
  not_found: 'red', over: 'red', under: 'red', tick: 'amber', covered: 'green', ok: 'green', no_source: 'grey',
};

export default function Page() {
  const [instructions, setInstructions] = useState('');
  const [work, setWork] = useState('');
  const [note, setNote] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [stale, setStale] = useState(false);
  const [ticked, setTicked] = useState({});
  const leftRef = useRef(null);
  const rightRef = useRef(null);

  async function check(a = instructions, b = work) {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/check', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ instructions: a, work: b }),
      });
      const data = await res.json().catch(() => null);
      if (res.status === 429) {
        setError('Too many checks from this network. Wait a few minutes and try again.');
      } else if (!res.ok || !data) {
        setError(data?.error || 'The check did not run. Try again.');
      } else {
        setResult(data);
        setStale(false);
        setTicked({});
      }
    } catch {
      setError('The check did not run. Try again.');
    }
    setBusy(false);
  }

  function trySample() {
    setInstructions(HACKATHON_RULES);
    setWork(DRAFT_WRITEUP);
    setNote(HACKATHON_RULES_NOTE);
    check(HACKATHON_RULES, DRAFT_WRITEUP);
  }

  // Jump to the quoted line in the pasted text.
  function show(ref, span) {
    const el = ref.current;
    if (!el || !span || stale) return;
    el.focus();
    el.setSelectionRange(span.start, span.end);
    const before = el.value.slice(0, span.start).split('\n').length;
    const total = el.value.split('\n').length || 1;
    el.scrollTop = Math.max(0, (before / total) * el.scrollHeight - el.clientHeight / 2);
  }

  const edit = (set) => (e) => {
    set(e.target.value);
    setNote('');
    if (result) setStale(true);
  };

  const sum = result?.summary;
  const hasModelRows = result?.claude === 'connected';

  return (
    <main>
      <header>
        <h1>Last Look</h1>
        <p className="lead">Paste the instructions and your work. See what they asked for that you left out.</p>
        <p className="points">It only points. It never writes, fixes or grades.</p>
      </header>

      <section className="panes">
        <label>
          <span>The instructions</span>
          <textarea ref={leftRef} value={instructions} onChange={edit(setInstructions)} maxLength={MAX_CHARS}
            placeholder="Paste the assignment brief, the rubric or the rules here." />
          <small>{instructions.length} of {MAX_CHARS} characters</small>
        </label>
        <label>
          <span>Your finished work</span>
          <textarea ref={rightRef} value={work} onChange={edit(setWork)} maxLength={MAX_CHARS}
            placeholder="Paste your work here." />
          <small>{work.length} of {MAX_CHARS} characters</small>
        </label>
      </section>

      {note && <p className="note">{note}</p>}

      <div className="actions">
        <button className="primary" disabled={busy || !instructions.trim() || !work.trim()} onClick={() => check()}>
          {busy ? 'Checking' : result ? 'Check again' : 'Check'}
        </button>
        <button disabled={busy} onClick={trySample}>Try it on this hackathon</button>
      </div>

      {error && <p className="banner red">{error}</p>}

      {result && (
        <section className="results" aria-live="polite">
          {result.message && <p className="banner amber">{result.message}</p>}
          {stale && <p className="banner grey">You changed the text after this check. Check again to update the rows.</p>}

          {hasModelRows && (
            <div className="headline">
              <strong className={sum.mustsMissing ? 'red' : 'green'}>{sum.headline}</strong>
              <span>
                {sum.shouldsMissing} {sum.shouldsMissing === 1 ? 'should' : 'shoulds'} not found. {sum.found} found. {sum.toTick} to tick yourself.
                {result.seconds != null && ` Read in ${result.seconds} s.`}
              </span>
            </div>
          )}

          {result.rows.length === 0 && !hasModelRows && (
            <p className="empty">No rows. These instructions hold no limit that plain code can count.</p>
          )}
          {result.rows.length === 0 && hasModelRows && (
            <p className="empty">No rows came back for these instructions.</p>
          )}

          <ol className="rows">
            {result.rows.map((r) => (
              <li key={r.id} className={`row ${TONE[r.status]}`}>
                <div className="what">
                  <span className={`tag ${r.must ? 'must' : 'should'}`}>{r.status === 'no_source' ? 'unknown' : r.must ? 'must' : 'should'}</span>
                  <span className="req">{r.requirement}</span>
                  {r.status === 'tick' ? (
                    <label className="tick">
                      <input type="checkbox" checked={!!ticked[r.id]}
                        onChange={(e) => setTicked({ ...ticked, [r.id]: e.target.checked })} />
                      {ticked[r.id] ? 'ticked by you' : LABEL.tick}
                    </label>
                  ) : (
                    <span className="status">{LABEL[r.status]}</span>
                  )}
                </div>
                <div className="quotes">
                  <button type="button" className="quote" disabled={!r.instruction} onClick={() => show(leftRef, r.instruction)}>
                    <small>From the instructions</small>
                    {r.instruction ? <q>{r.instruction.text}</q> : <em>not found in your instructions</em>}
                  </button>
                  <button type="button" className="quote" disabled={!r.work} onClick={() => show(rightRef, r.work)}>
                    <small>From your work</small>
                    {r.work ? <q>{r.work.text}</q> : <em>{r.kind === 'count' && r.count != null ? `${r.count} ${r.unit}, counted in code` : r.status === 'tick' ? 'cannot be seen from text' : 'not found'}</em>}
                  </button>
                </div>
                {r.note && <p className="rownote">{r.note}</p>}
              </li>
            ))}
          </ol>
        </section>
      )}

      <footer>
        <p>A row goes green only when its quote is found word for word in your own text. That check is plain code. A green row means the line exists, not that it is good.</p>
      </footer>
    </main>
  );
}

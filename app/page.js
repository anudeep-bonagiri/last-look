'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import Beam from './beam.js';
import {
  HACKATHON_RULES, DRAFT_WRITEUP, HACKATHON_RULES_NOTE, ASSIGNMENT, ESSAY, ASSIGNMENT_NOTE,
} from '../lib/samples.mjs';
import saved from '../lib/saved.json';

const MAX_CHARS = 20000;
const MISSING = ['not_found', 'over', 'under'];
const SAMPLES = {
  hackathon: { instructions: HACKATHON_RULES, work: DRAFT_WRITEUP, note: HACKATHON_RULES_NOTE },
  assignment: { instructions: ASSIGNMENT, work: ESSAY, note: ASSIGNMENT_NOTE },
};

const when = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/Chicago' });
const verdict = (r) =>
  r.status === 'over' ? 'Over the limit' : r.status === 'under' ? 'Under the limit' : 'Not found in your work';
const overlaps = (a, b) => a && b && a.start < b.end && b.start < a.end;

function Line({ className = '' }) {
  return (
    <svg className={`line ${className}`} viewBox="0 0 400 10" preserveAspectRatio="none" aria-hidden="true">
      <path d="M2 6 Q120 2 220 5 T398 4" fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Tick() {
  return (
    <svg className="mark" viewBox="0 0 22 20" aria-hidden="true">
      <path pathLength="1" d="M2 11 L8 17 L20 3" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Page() {
  const [instructions, setInstructions] = useState('');
  const [work, setWork] = useState('');
  const [note, setNote] = useState('');
  const [result, setResult] = useState(null);
  const [fresh, setFresh] = useState([]); // rows covered now that were missing in the check before
  const [run, setRun] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [stale, setStale] = useState(false);
  const [ticked, setTicked] = useState({});
  const leftRef = useRef(null);
  const rightRef = useRef(null);
  const topRef = useRef(null);

  function land(data, before) {
    const was = (before?.rows || []).filter((r) => MISSING.includes(r.status));
    setFresh(data.rows.filter((r) => ['covered', 'ok'].includes(r.status) && was.some((w) => overlaps(w.instruction, r.instruction))).map((r) => r.id));
    setResult(data);
    setRun((n) => n + 1);
    setStale(false);
    setTicked({});
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ block: 'start' }));
  }

  async function check() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/check', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ instructions, work }),
      });
      const data = await res.json().catch(() => null);
      if (res.status === 429) setError('Too many checks from this network. Wait ten minutes and try again. The two samples still open.');
      else if (!res.ok || !data) setError(data?.error || 'The check did not run. Try again.');
      else land(data, result);
    } catch {
      setError('The check did not run. Try again.');
    }
    setBusy(false);
  }

  // A sample opens the saved result of a real run, with no call to Claude.
  function trySample(name) {
    const s = SAMPLES[name];
    setInstructions(s.instructions);
    setWork(s.work);
    setNote(s.note);
    setError('');
    land(saved[name], null);
  }

  // Jump to the quoted line in the pasted text.
  function show(ref, span) {
    const el = ref.current;
    if (!el || !span || stale) return;
    el.focus();
    el.setSelectionRange(span.start, span.end);
    const before = el.value.slice(0, span.start).length / (el.value.length || 1);
    el.scrollTop = Math.max(0, before * el.scrollHeight - el.clientHeight / 2);
  }

  const edit = (set) => (e) => {
    set(e.target.value);
    if (result) setStale(true);
  };

  const sum = result?.summary;
  const read = result?.claude === 'connected';
  const missing = result?.rows.filter((r) => MISSING.includes(r.status)) || [];
  const [lit, ...waiting] = missing;
  const toTick = result?.rows.filter((r) => r.status === 'tick') || [];
  const done = (result?.rows.filter((r) => ['covered', 'ok'].includes(r.status)) || [])
    .sort((a, b) => fresh.includes(b.id) - fresh.includes(a.id));
  const aside = result?.rows.filter((r) => r.status === 'no_source') || [];
  const mood = busy ? 'reading' : !result ? 'idle' : lit ? 'lit' : 'clear';

  const Asked = ({ r }) => (
    <button type="button" className="quote" disabled={!r.instruction || stale} onClick={() => show(leftRef, r.instruction)}>
      <q>{r.instruction.text}</q>
    </button>
  );

  return (
    <main className={result ? 'has-result' : ''}>
      <header className="bar">
        <button type="button" className="name" onClick={() => window.location.reload()}>Last Look</button>
        <Link href="/how-often-wrong">How often is it wrong?</Link>
      </header>

      {!result ? (
        <section className="hero">
          <div>
            <h1 className="chalk">Find the must you missed before you submit</h1>
            <p>Paste the instructions and your work. Each thing they asked for gets a quote from both. Anything left out stays lit at the top. It never writes, fixes or grades.</p>
          </div>
          <Beam mood={mood} />
        </section>
      ) : (
        <section ref={topRef} className={`lit ${mood}`} aria-live="polite">
          <Beam mood={mood} />
          <div className="says" key={run}>
            <p className="count">
              {read ? <><b>{sum.headline}.</b> {sum.found} covered. {sum.toTick > 0 && `${sum.toTick} to check yourself.`}</> : <b>{result.message}</b>}
            </p>
            {lit ? (
              <>
                <h1><span className="chalk">{lit.requirement}</span><Line className="accent" /></h1>
                <Asked r={lit} />
                <p className="verdict">{verdict(lit)}.<span> This one is a {lit.must ? 'must' : 'should'}.</span></p>
                <button type="button" className="plain jump" onClick={() => rightRef.current?.focus()}>Go to your work</button>
              </>
            ) : (
              <h1><span className="chalk">{read ? 'Every line they asked for is there' : result.rows.length ? 'Every limit is met' : 'No limit here that code can count'}</span></h1>
            )}
          </div>
        </section>
      )}

      <section className="panes" aria-label="Your two texts">
        <label>
          <span>The instructions</span>
          <textarea ref={leftRef} value={instructions} onChange={edit(setInstructions)} maxLength={MAX_CHARS} spellCheck="false"
            placeholder="Paste the assignment brief, the rubric or the rules here." />
        </label>
        <label>
          <span>Your finished work</span>
          <textarea ref={rightRef} value={work} onChange={edit(setWork)} maxLength={MAX_CHARS} spellCheck="false"
            placeholder="Paste your work here." />
        </label>
        <div className="actions">
          <button type="button" className="go" disabled={busy || !instructions.trim() || !work.trim()} onClick={check}>
            {busy ? 'Reading both' : result ? 'Check again' : 'Check my work'}
          </button>
          <button type="button" className="plain" disabled={busy} onClick={() => trySample('hackathon')}>Try it on this hackathon</button>
          <button type="button" className="plain" disabled={busy} onClick={() => trySample('assignment')}>Try a class assignment</button>
        </div>
        {error && <p className="say" role="alert">{error}</p>}
        {busy && <p className="say" role="status">Reading both texts. This usually takes about ten seconds.</p>}
        {!error && !busy && stale && <p className="say">You changed the text. Check again to update the board.</p>}
        {!error && !busy && !stale && result?.savedAt && <p className="say">Saved from a real run on {when(result.savedAt)}. Check again runs it live. {note}</p>}
        {!error && !busy && !stale && result?.seconds != null && !result.savedAt && <p className="say">Read live in {result.seconds} seconds.</p>}
      </section>

      {result && (
        <div className="board" key={run}>
          {waiting.length > 0 && (
            <section>
              <h2>Still to cover</h2>
              <ul className="waiting">
                {waiting.map((r) => (
                  <li key={r.id}>
                    <div className="top"><b>{r.requirement}</b><span>{r.must ? 'must' : 'should'}, {r.status === 'not_found' ? 'not found' : r.status === 'over' ? 'over' : 'under'}</span></div>
                    <Asked r={r} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {done.length > 0 && (
            <section>
              <h2>Covered</h2>
              <div className="cols" aria-hidden="true"><span>They asked</span><span>You wrote</span></div>
              <ul className="done">
                {done.map((r, i) => (
                  <li key={r.id} className={fresh.includes(r.id) ? 'fresh' : ''} style={{ '--i': Math.min(i, 12) }}>
                    <Tick />
                    <div><b>{r.requirement}</b><Asked r={r} /></div>
                    <button type="button" className="quote mine" disabled={!r.work || stale} onClick={() => show(rightRef, r.work)}>
                      {r.work ? <q>{r.work.text}</q> : `${r.count} ${r.unit}, counted in code`}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {toTick.length > 0 && (
            <section>
              <h2>Only you can tell</h2>
              {[...new Set(toTick.map((r) => r.note))].map((why) => <div className="why" key={why}>
              <p className="soft">{why}</p>
              <ul className="ticks">
                {toTick.filter((r) => r.note === why).map((r) => (
                  <li key={r.id}>
                    <label>
                      <input type="checkbox" checked={!!ticked[r.id]} onChange={(e) => setTicked({ ...ticked, [r.id]: e.target.checked })} />
                      <b>{r.requirement}</b>
                    </label>
                  </li>
                ))}
              </ul>
              </div>)}
            </section>
          )}
          {aside.length > 0 && (
            <section>
              <h2>Set aside</h2>
              <p className="soft">Claude listed {aside.length === 1 ? 'one more thing' : `${aside.length} more things`}, but the sentence is not in your instructions: {aside.map((r) => r.requirement).join('; ')}.</p>
            </section>
          )}
          <p className="soft end">A row counts as covered only when its quote is found word for word in your text. That check is plain code. It means the line is there, not that it is good.</p>
        </div>
      )}
      <div className="tray" aria-hidden="true" />
    </main>
  );
}

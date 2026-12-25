'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Roof, Room, Face, Horn } from './beam.js';
import { spring, step, makeSound, pieces } from './lamp.js';
import {
  HACKATHON_RULES, DRAFT_WRITEUP, HACKATHON_RULES_NOTE, ASSIGNMENT, ESSAY, ASSIGNMENT_NOTE,
} from '../lib/samples.mjs';
import { sourcesEnd } from '../lib/counters.mjs';
import saved from '../lib/saved.json';
import real from '../accuracy/real/summary.json';

const MAX_CHARS = 20000;
const MISSING = ['not_found', 'over', 'under'];
const FOUND = ['covered', 'ok'];
const DOUBT = [...MISSING, 'again']; // again: a line was found, and the second reader is not convinced
const SAMPLES = {
  hackathon: { instructions: HACKATHON_RULES, work: DRAFT_WRITEUP, note: HACKATHON_RULES_NOTE, tag: 'draft write-up (saved run)', asked: 'the rules (section 1 only)' },
  assignment: { instructions: ASSIGNMENT, work: ESSAY, note: ASSIGNMENT_NOTE, tag: 'sample essay' },
};
const DETENT = 56; // pixels of drag for one requirement
const SWEEP = 1400; // the search for a missing line, top to bottom

const when = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/Chicago' });
const overlaps = (a, b) => a && b && a.start < b.end && b.start < a.end;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const steppable = (data) => (data?.rows || []).filter((r) => r.instruction);
// Why a row is handed back, in a few words. The full reason is on the slate and in the list.
const WHY = { outside: 'text cannot show it', quality: 'a judgement, not a line to find', avoid: 'no line can prove an absence', count: 'code could not count it', several: 'code could not count it' };
// "Found 4 of 5" for an ask that names a number of things.
const tallyOf = (r) => (r.min != null ? `${r.count} of ${r.min}` : `${r.count}, limit ${r.max}`);
const short = (t, n = 70) => (t.length > n ? `${t.slice(0, n).replace(/\s+\S*$/, '')}...` : t);
const clock = (ms) => new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const said = (r) =>
  r.kind === 'several' && ['ok', 'under', 'over'].includes(r.status) ? `found ${tallyOf(r)}${r.status === 'under' ? ', not met yet' : ''}`
    : r.status === 'covered' ? 'found, word for word'
    : r.status === 'ok' ? 'inside the limit'
      : r.status === 'over' ? 'over the limit'
        : r.status === 'under' ? 'too few'
          : r.status === 'again' ? 'look again'
          : r.status === 'tick' ? `only you can tell: ${WHY[r.kind] || 'tick it yourself'}` : 'not found';

// The lamp steps through everything missing first, then the rest. It opens on
// something truly left out: a count over the limit waits behind the others.
function autoOrder(steps) {
  const idx = steps.map((_, n) => n);
  const found = idx.filter((n) => FOUND.includes(steps[n].status));
  const missing = idx.filter((n) => MISSING.includes(steps[n].status))
    .sort((a, b) => (steps[a].status === 'over') - (steps[b].status === 'over'));
  const ticks = idx.filter((n) => steps[n].status === 'tick');
  const again = idx.filter((n) => steps[n].status === 'again');
  return [...missing, ...again, ...found, ...ticks, steps.length];
}

// Where in the work the card for a row with no line goes, so it never covers the
// text. Too few sources: right under the last one listed. Anything else: the
// end of the work, which is where an added line lands.
function placeOf(row, work) {
  const end = work.replace(/\s+$/, '').length;
  return (row.kind === 'count' && row.unit === 'sources' && sourcesEnd(work)) || end;
}

function Text({ text, spans, className = '' }) {
  const parts = useMemo(() => pieces(text, spans), [text, spans]);
  return (
    <p className={`txt ${className}`}>
      {parts.map((p) => (p.cls
        ? <span key={p.start} className={p.cls} data-s={p.start} data-e={p.end}>{p.text}</span>
        : p.text.split(/(?<=\n\n)/).map((para, n) => <span key={`${p.start}.${n}`}>{para}</span>)))}
    </p>
  );
}

// The box of every piece of one quote, measured from the top left of `from`.
function boxOf(root, span, from) {
  if (!root || !span) return null;
  let box = null;
  for (const el of root.querySelectorAll('[data-s]')) {
    if (+el.dataset.s < span.start || +el.dataset.e > span.end) continue;
    const r = el.getBoundingClientRect();
    box = box
      ? { l: Math.min(box.l, r.left), t: Math.min(box.t, r.top), r: Math.max(box.r, r.right), b: Math.max(box.b, r.bottom) }
      : { l: r.left, t: r.top, r: r.right, b: r.bottom };
  }
  if (!box) return null;
  const f = from.getBoundingClientRect();
  return { l: box.l - f.left, r: box.r - f.left, t: box.t - f.top, b: box.b - f.top };
}

// The page opens on the class assignment: its first catch is a source left out, counted in code.
const FIRST = 'assignment';
const first = saved[FIRST];

// The whole result as one sentence: "3 missing (all musts). 7 found. 3 only you can tell."
// or "No musts missing. 1 should left out. 1 found. 9 only you can tell."
function tally(sum) {
  const { mustsMissing: m, shouldsMissing: s, again = 0 } = sum;
  const n = m + s;
  const kind = !s ? (n === 1 ? 'a must' : 'all musts')
    : !m ? (n === 1 ? 'a should' : 'all shoulds')
      : `${m} ${m === 1 ? 'must' : 'musts'}, ${s} ${s === 1 ? 'should' : 'shoulds'}`;
  const rest = `${again ? `${again} to look at again. ` : ''}${sum.found} found.${sum.toTick ? ` ${sum.toTick} only you can tell.` : ''}`;
  // Only shoulds left out: say first that no must is missing.
  if (n && !m) return { missing: 'No musts missing', kind: '', rest: `${s} ${s === 1 ? 'should' : 'shoulds'} left out. ${rest}` };
  return { missing: n ? `${n} missing` : again ? 'Look again' : 'Nothing missing', kind: n ? `(${kind})` : '', rest };
}

export default function Page() {
  const [instructions, setInstructions] = useState(SAMPLES[FIRST].instructions);
  const [work, setWork] = useState(SAMPLES[FIRST].work);
  const [sample, setSample] = useState(FIRST);
  const [result, setResult] = useState(first);
  const [mode, setMode] = useState('light'); // light: the lamp over both texts. edit: the two boxes.
  const [i, setI] = useState(() => autoOrder(steppable(first))[0]);
  const [hand, setHand] = useState(false); // false: the lamp runs by itself
  const [live, setLive] = useState(false); // true once the server says it can read your own texts
  useEffect(() => {
    fetch('/api/check').then((r) => r.json()).then((d) => setLive(d.live === true)).catch(() => {});
  }, []);
  const [swept, setSwept] = useState(false);
  const [fresh, setFresh] = useState([]); // rows covered now that were missing in the check before
  const [run, setRun] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [ticked, setTicked] = useState({});
  const [line, setLine] = useState('');
  const [sound, setSound] = useState(false);
  const [still, setStill] = useState(false); // reduced motion
  const [, bump] = useState(0); // measure again after a resize or a font load

  const sceneRef = useRef(null);
  const lampRef = useRef(null);
  const viewL = useRef(null);
  const viewR = useRef(null);
  const slideL = useRef(null);
  const slideR = useRef(null);
  const barRef = useRef(null);
  const barIn = useRef(null);
  const slateRef = useRef(null);
  const pathL = useRef(null);
  const pathR = useRef(null);
  const raysLit = useRef(null);
  const raysMiss = useRef(null);
  const audio = useRef(null);
  const sweptIds = useRef(new Set());
  const drag = useRef(null);
  const cur = useRef({});
  const eng = useRef(null);
  if (!eng.current) {
    eng.current = {
      sL: spring(0, 150, 23), sR: spring(0, 150, 23), lean: spring(0, 320, 22),
      la: spring(0, 230, 17), lb: spring(0, 230, 17), ra: spring(0, 230, 17), rb: spring(0, 230, 17),
      lOn: false, rOn: false, tL: null, tR: null, hold: 0, sweep0: 0, sweptAt: 0,
      fill0: 0, fan0: 0, rays: [], raf: 0, last: 0, look: '',
    };
  }

  const steps = useMemo(() => steppable(result), [result]);
  const order = useMemo(() => autoOrder(steps), [steps]);
  const light = mode === 'light';
  const fan = light && steps.length > 0 && i >= steps.length;
  const row = light && !fan ? steps[i] : null;
  const isTicked = (r) => !!ticked[r.id];
  const right = busy ? 'turn'
    : !row ? 'none'
      : row.status === 'again' ? 'hollow'
        : row.work ? 'mark'
        : row.status === 'not_found' ? (swept ? 'hollow' : 'sweep')
          : row.status === 'tick' ? (isTicked(row) ? 'lit' : 'blink')
            : row.status === 'ok' ? 'lit' : 'hollow';
  const slate = row && ['hollow', 'lit', 'blink'].includes(right);

  const sum = result?.summary;
  const read = result?.claude === 'connected';
  const missing = result?.rows.filter((r) => MISSING.includes(r.status)) || [];
  const again = result?.rows.filter((r) => r.status === 'again') || [];
  const toTick = result?.rows.filter((r) => r.status === 'tick') || [];
  const done = (result?.rows.filter((r) => FOUND.includes(r.status)) || [])
    .sort((a, b) => fresh.includes(b.id) - fresh.includes(a.id));
  const aside = result?.rows.filter((r) => r.status === 'no_source') || [];
  const untick = toTick.filter((r) => !isTicked(r)).length;
  const said3 = sum ? tally(sum) : null;
  const gone = sum ? sum.mustsMissing + sum.shouldsMissing : 0;
  const slot = slate ? placeOf(row, work) : 0;
  const shut = !busy && (!light || !steps.length || (fan && !missing.length && !again.length && !untick));
  const mood = shut && fan ? 'shut' : right === 'mark' ? 'smile' : right === 'hollow' ? 'flat' : 'rest';

  const spansL = useMemo(() => (
    fan ? steps.filter((r) => FOUND.includes(r.status) || DOUBT.includes(r.status) || ticked[r.id])
      .map((r) => ({ ...r.instruction, cls: DOUBT.includes(r.status) ? 'q miss' : 'q on' }))
      : row ? [{ ...row.instruction, cls: 'q' }] : []
  ), [fan, steps, row, ticked]);
  const spansR = useMemo(() => (
    fan ? steps.filter((r) => r.status !== 'again').flatMap((r) => [r.work, ...(r.items || [])]).filter(Boolean).map((w) => ({ ...w, cls: 'q on' }))
      : row?.work ? [{ ...row.work, cls: row.status === 'again' ? 'q on' : 'q' }]
        : (row?.items || []).map((w) => ({ ...w, cls: 'q on' }))
  ), [fan, steps, row]);
  const none = useMemo(() => [], []);

  cur.current = { right, fan, busy, light, still, row, onSwept: () => {
    if (row) sweptIds.current.add(`${run}:${row.id}`);
    setSwept(true);
    audio.current?.horn();
  } };

  // ---- the lamp ----------------------------------------------------------

  function frame(now) {
    const e = eng.current;
    const c = cur.current;
    const scene = sceneRef.current;
    e.raf = 0;
    if (!scene || !lampRef.current) return;
    const dt = clamp((now - e.last) / 1000, 0.001, 0.034);
    e.last = now;
    const S = scene.getBoundingClientRect();
    const wide = S.width >= 900;
    const lb = lampRef.current.getBoundingClientRect();
    const L = { x: lb.left + lb.width / 2 - S.left, y: lb.top + lb.height / 2 - S.top };
    const box = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { l: r.left - S.left, r: r.right - S.left, t: r.top - S.top, b: r.bottom - S.top };
    };
    const VL = box(viewL.current);
    const VR = box(viewR.current);
    let rest = true;
    const move = (s) => { if (c.still) { s.x = s.to; s.v = 0; } else if (!step(s, dt)) rest = false; };

    // Both texts slide so the quote sits under the light.
    move(e.sL); move(e.sR);
    if (!drag.current) move(e.lean);
    if (slideL.current) slideL.current.style.transform = `translate3d(0,${(e.sL.x + e.lean.x).toFixed(1)}px,0)`;
    if (slideR.current) slideR.current.style.transform = `translate3d(0,${(e.sR.x + e.lean.x).toFixed(1)}px,0)`;

    // Where each wedge lands: the edge of the quote that faces the lamp.
    const edge = (T, V, side, tight) => {
      if (!T || !V) return null;
      if (wide) {
        const a = clamp(T.t, V.t, V.b);
        const b = clamp(T.b, V.t, V.b);
        if (b - a < 2) return null;
        // The wedge stops at the edge of the column, so it never crosses words that are not the quote.
        return { fix: side === 'l' ? Math.max(T.r, V.r) + (tight ? 0 : 8) : Math.min(T.l, V.l) - (tight ? 0 : 8), a, b };
      }
      // On a phone the answer wedge stops at the top edge of the work, above the words.
      return { fix: side === 'l' ? V.b + 5 : V.t - 5, a: T.l, b: T.r };
    };
    const pt = (fix, v) => (wide ? `${fix.toFixed(1)} ${v.toFixed(1)}` : `${v.toFixed(1)} ${fix.toFixed(1)}`);
    const home = wide ? L.y : L.x;
    const draw = (path, E, sa, sb, on, key, g = 1) => {
      if (!E) {
        if (e[on]) { e[on] = false; path.setAttribute('d', ''); }
        delete scene.dataset[key];
        return;
      }
      if (!e[on]) { e[on] = true; sa.x = home; sb.x = home; sa.v = 0; sb.v = 0; }
      sa.to = E.a; sb.to = E.b;
      if (E.snap) { sa.x = E.a; sb.x = E.b; sa.v = 0; sb.v = 0; } else { move(sa); move(sb); }
      const fx = wide ? L.x + (E.fix - L.x) * g : L.y + (E.fix - L.y) * g;
      const a = home + (sa.x - home) * g;
      const b = home + (sb.x - home) * g;
      path.setAttribute('d', `M${pt(fx, a)} L${L.x.toFixed(1)} ${L.y.toFixed(1)} L${pt(fx, b)} Z`);
      const near = g >= 1 && Math.abs(sa.x - sa.to) < 9 && Math.abs(sb.x - sb.to) < 9;
      if (near) scene.dataset[key] = '1'; else delete scene.dataset[key];
    };

    let EL = null;
    let ER = null;
    let g = 1;
    if (c.busy && VL && VR) {
      // While Claude reads, the lamp turns steadily.
      const p = (now / 1900) % 1;
      const span = (V, q) => {
        const lo = wide ? V.t : V.l;
        const len = (wide ? V.b - V.t : V.r - V.l);
        const w = len * 0.16;
        const a = lo + q * (len - w);
        return { fix: wide ? 0 : 0, a, b: a + w, snap: true };
      };
      EL = span(VL, p); EL.fix = wide ? VL.r + 8 : VL.b + 5;
      ER = span(VR, 1 - p); ER.fix = wide ? VR.l - 8 : VR.t - 5;
      rest = false;
    } else if (c.light && !c.fan && c.row) {
      EL = edge(box(e.tL), VL, 'l');
      if (c.right === 'sweep' && VR && barRef.current) {
        const p = clamp((now - e.sweep0) / SWEEP, 0, 1);
        const h = barRef.current.offsetHeight;
        const y = p * (VR.b - VR.t - h);
        barRef.current.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
        barIn.current.style.transform = `translate3d(0,${(e.sR.x - y).toFixed(1)}px,0)`;
        ER = wide ? { fix: VR.l, a: VR.t + y, b: VR.t + y + h, snap: true } : { fix: VR.t, a: VR.l, b: VR.r, snap: true };
        rest = false;
        if (p >= 1 && e.sweeping) { e.sweeping = false; e.sweptAt = now; c.onSwept(); }
      } else if (now >= e.hold) {
        ER = edge(box(e.tR), VR, 'r', c.right !== 'mark');
      } else {
        rest = false;
        ER = e.rOn ? { fix: e.rFix ?? 0, a: e.ra.to, b: e.rb.to } : null;
      }
      if (e.fill0) {
        // After a live check, the wedge fills from the lamp outward.
        g = clamp((now - e.fill0) / 600, 0, 1);
        if (g >= 1) e.fill0 = 0; else rest = false;
      }
    }
    draw(pathL.current, EL, e.la, e.lb, 'lOn', 'll');
    draw(pathR.current, ER, e.ra, e.rb, 'rOn', 'lr', g);
    if (ER) e.rFix = ER.fix;
    if (now < e.hold) delete scene.dataset.lr;

    // All rows at once: one thin ray to every quoted line.
    if (c.fan && VL && VR) {
      const fg = c.still ? 1 : clamp((now - e.fan0) / 520, 0, 1);
      const ease = 1 - (1 - fg) ** 3;
      if (fg < 1) rest = false;
      const d = { lit: '', miss: '' };
      for (const ray of e.rays) {
        const V = ray.side === 'l' ? VL : VR;
        const T = { l: V.l + ray.l, r: V.l + ray.r, t: V.t + ray.t + (ray.side === 'l' ? e.sL.x : e.sR.x), b: V.t + ray.b + (ray.side === 'l' ? e.sL.x : e.sR.x) };
        if (T.b < V.t + 2 || T.t > V.b - 2) continue;
        // On a phone the rays cross the text, so they are thin and drawn behind it.
        const at = T.l + (T.r - T.l) * ray.spread;
        const E = wide ? edge(T, V, ray.side) : { fix: ray.side === 'l' ? clamp(T.b, V.t, V.b) : clamp(T.t, V.t, V.b), a: at - 5, b: at + 5 };
        if (!E) continue;
        const fx = wide ? L.x + (E.fix - L.x) * ease : L.y + (E.fix - L.y) * ease;
        const a = home + (E.a - home) * ease;
        const b = home + (E.b - home) * ease;
        d[ray.miss ? 'miss' : 'lit'] += `M${pt(fx, a)} L${L.x.toFixed(1)} ${L.y.toFixed(1)} L${pt(fx, b)} `;
      }
      raysLit.current.setAttribute('d', d.lit);
      raysMiss.current.setAttribute('d', d.miss);
    } else if (raysLit.current.getAttribute('d')) {
      raysLit.current.setAttribute('d', '');
      raysMiss.current.setAttribute('d', '');
    }

    // Beam's eyes follow the answer beam. On not found they then look at you.
    let ex = 0;
    let ey = 0;
    const you = c.right === 'hollow' && c.row?.status === 'not_found' && now - e.sweptAt > 800;
    if (c.right === 'hollow' && now - e.sweptAt <= 900) rest = false;
    if (ER && !you) {
      const tx = wide ? ER.fix : (e.ra.x + e.rb.x) / 2;
      const ty = wide ? (e.ra.x + e.rb.x) / 2 : ER.fix + 60;
      const fy = L.y + (wide ? 110 : 120);
      const len = Math.hypot(tx - L.x, ty - fy) || 1;
      ex = (tx - L.x) / len; ey = (ty - fy) / len;
      if (!wide && c.right === 'sweep') ey = clamp((now - e.sweep0) / SWEEP, 0, 1) * 2 - 1;
    }
    const look = `${ex.toFixed(1)},${ey.toFixed(1)}`;
    if (look !== e.look) {
      e.look = look;
      scene.style.setProperty('--ex', ex.toFixed(2));
      scene.style.setProperty('--ey', ey.toFixed(2));
    }

    if (!rest || drag.current) kick();
  }

  function kick() {
    const e = eng.current;
    if (!e.raf) e.raf = requestAnimationFrame(frame);
  }

  // After each turn: find what the wedges point at, and where the texts slide.
  useLayoutEffect(() => {
    const e = eng.current;
    const scene = sceneRef.current;
    const L = viewL.current;
    const R = viewR.current;
    if (!scene || !L || !R) return;
    delete scene.dataset.ll;
    delete scene.dataset.lr;
    const wide = scene.clientWidth >= 900;
    const now = performance.now();
    e.last = now;
    e.tL = light && !fan ? L.querySelector('.q') : null;
    e.tR = right === 'mark' ? R.querySelector('.slide .q') : slate ? slateRef.current : null;
    if (wide && lampRef.current) {
      // The quote is brought to within reach of the lamp, and no further.
      const anchor = lampRef.current.getBoundingClientRect().top - L.getBoundingClientRect().top + 44;
      scene.style.setProperty('--ay', `${anchor}px`);
      for (const [view, slide, s, t] of [[L, slideL.current, e.sL, e.tL], [R, slideR.current, e.sR, e.tR]]) {
        if (!slide) continue;
        if (fan) { s.to = 0; continue; }
        if (!t) continue;
        const b = t.getBoundingClientRect();
        const mid = (b.top + b.bottom) / 2 - slide.getBoundingClientRect().top;
        const reach = Math.min(120, view.clientHeight / 4);
        s.to = clamp(s.to, anchor - reach - mid, anchor + reach - mid);
      }
    } else {
      if (fan) { e.sL.to = 0; e.sR.to = 0; }
      if (e.tL && slideL.current) e.sL.to = L.clientHeight - 5 - (e.tL.getBoundingClientRect().bottom - slideL.current.getBoundingClientRect().top);
      if (right === 'mark' && e.tR && slideR.current) e.sR.to = 5 - (e.tR.getBoundingClientRect().top - slideR.current.getBoundingClientRect().top);
      if (slate && e.tR && slideR.current) {
        // The card sits at the foot of the view, so the lines above its place stay in sight.
        const b = e.tR.getBoundingClientRect();
        const top = slideR.current.getBoundingClientRect().top;
        e.sR.to = Math.min(0, Math.max(R.clientHeight - 2 - (b.bottom - top), 4 - (b.top - top)));
      }
    }
    if (fan) {
      e.fan0 = now;
      const rays = [];
      const seen = new Set();
      const add = (side, root, slide, span, miss) => {
        const b = boxOf(root, span, slide);
        const key = b && `${side}${Math.round(b.t)}:${Math.round(b.b)}:${miss}`;
        if (!b || seen.has(key)) return;
        seen.add(key);
        rays.push({ side, miss, ...b });
      };
      for (const r of steps) {
        const lit = FOUND.includes(r.status) || ticked[r.id];
        const miss = DOUBT.includes(r.status);
        if (!lit && !miss) continue;
        add('l', L, slideL.current, r.instruction, miss);
        if (r.status !== 'again') for (const w of [r.work, ...(r.items || [])]) if (w) add('r', R, slideR.current, w, false);
      }
      for (const side of ['l', 'r']) {
        const mine = rays.filter((r) => r.side === side);
        mine.forEach((r, n) => { r.spread = (n + 1) / (mine.length + 1); });
      }
      e.rays = rays;
    }
    kick();
  });

  // A new row: the answer wedge waits a beat, and a missing row is searched for once.
  useLayoutEffect(() => {
    const e = eng.current;
    const now = performance.now();
    e.hold = still || !row ? 0 : now + 250;
    if (row?.status === 'not_found') {
      const seen = still || sweptIds.current.has(`${run}:${row.id}`);
      setSwept(seen);
      e.sweep0 = now + 250;
      e.sweeping = !seen;
      if (seen) e.sweptAt = now - 2000;
    }
  }, [i, run, mode, still]); // eslint-disable-line react-hooks/exhaustive-deps

  // The lamp runs by itself until the first touch.
  useEffect(() => {
    if (hand || still || !light || busy || !steps.length) return undefined;
    // On the hackathon sample the lamp stays on the not found row, so the box to type a line stays too.
    if (sample === 'hackathon' && row?.status === 'not_found') return undefined;
    const wait = fan ? 4600 : row?.status === 'not_found' ? 4400 : MISSING.includes(row?.status) ? 3400 : 2200;
    const t = setTimeout(() => setI(order[(order.indexOf(i) + 1) % order.length]), wait);
    return () => clearTimeout(t);
  }, [i, hand, still, light, busy, steps, order, fan, row, sample]);

  // A row that text cannot prove blinks until its box is ticked.
  useEffect(() => {
    const scene = sceneRef.current;
    if (right !== 'blink' || still) { delete scene.dataset.blink; return undefined; }
    scene.dataset.blink = 'on';
    const t = setInterval(() => { scene.dataset.blink = scene.dataset.blink === 'on' ? 'off' : 'on'; }, 650);
    return () => { clearInterval(t); delete scene.dataset.blink; };
  }, [right, still, i]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const set = () => setStill(mq.matches);
    set();
    mq.addEventListener('change', set);
    const again = () => bump((n) => n + 1);
    window.addEventListener('resize', again);
    document.fonts?.ready.then(again);
    return () => { mq.removeEventListener('change', set); window.removeEventListener('resize', again); cancelAnimationFrame(eng.current.raf); eng.current.raf = 0; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- turning the lamp --------------------------------------------------

  function turn(by, wrap) {
    if (!light || busy || !steps.length) return;
    setHand(true);
    setI((n) => {
      const next = wrap ? (n + by + steps.length + 1) % (steps.length + 1) : clamp(n + by, 0, steps.length);
      if (next !== n) audio.current?.tick();
      return next;
    });
  }
  const turnRef = useRef(turn);
  turnRef.current = turn;

  useEffect(() => {
    const scene = sceneRef.current;
    let acc = 0;
    let last = 0;
    let turns = 0; // the wheel turns the lamp three times, then the page scrolls as usual
    const wheel = (ev) => {
      const c = cur.current;
      if (window.scrollY > 4) turns = 0;
      if (!c.light || c.busy || window.scrollY > 4 || turns >= 3 || ev.target.closest('textarea')) return;
      if (c.fan && ev.deltaY > 0) return; // past the last row the page scrolls on
      ev.preventDefault();
      acc += ev.deltaY;
      const now = performance.now();
      if (Math.abs(acc) < 40 || now - last < 170) return;
      last = now;
      turnRef.current(acc > 0 ? 1 : -1);
      turns += 1;
      acc = 0;
    };
    const key = (ev) => {
      if (ev.target.closest('input:not([type=checkbox]), textarea, select') || ev.metaKey || ev.ctrlKey || ev.altKey || window.scrollY > 80) return;
      const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key];
      if (!by || !cur.current.light) return;
      if (cur.current.fan && by > 0) return;
      ev.preventDefault();
      turnRef.current(by);
    };
    scene.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('keydown', key);
    return () => { scene.removeEventListener('wheel', wheel); window.removeEventListener('keydown', key); };
  }, []);

  function down(ev) {
    if (!light || busy || ev.button > 0 || ev.target.closest('button, a, input, textarea, label, .foot, .slate')) return;
    drag.current = { y: ev.clientY, from: ev.clientY, moved: false };
    ev.currentTarget.setPointerCapture?.(ev.pointerId);
  }
  function moved(ev) {
    const d = drag.current;
    if (!d) return;
    const dy = ev.clientY - d.from;
    if (Math.abs(ev.clientY - d.y) > 6) d.moved = true;
    const e = eng.current;
    e.lean.x = clamp(dy * 0.3, -17, 17);
    e.lean.v = 0;
    if (Math.abs(dy) >= DETENT) {
      turn(dy < 0 ? 1 : -1);
      d.from = ev.clientY;
      e.lean.v = dy < 0 ? 260 : -260; // the detent kicks back
    }
    kick();
  }
  function up() {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    eng.current.lean.to = 0;
    if (!d.moved) turn(1, true); // a tap is one turn
    kick();
  }

  function toggleSound() {
    audio.current = audio.current || makeSound();
    if (sound) { audio.current.off(); setSound(false); } else if (audio.current.on()) { setSound(true); setTimeout(() => audio.current.tick(), 60); }
  }

  // ---- the check ---------------------------------------------------------

  function land(data, before, own) {
    const was = (before?.rows || []).filter((r) => DOUBT.includes(r.status));
    const now = data.rows.filter((r) => FOUND.includes(r.status) && was.some((w) => overlaps(w.instruction, r.instruction))).map((r) => r.id);
    const st = steppable(data);
    sweptIds.current = new Set();
    setFresh(now);
    setResult(own ? { ...data, at: Date.now() } : data);
    setRun((n) => n + 1);
    setTicked({});
    setMode('light');
    setLine('');
    setHand(own);
    if (!own) { setI(autoOrder(st)[0]); return; }
    const at = st.findIndex((r) => now.includes(r.id));
    if (at < 0) { setI(st.length); return; }
    // The row that was missing fills with light, then every row is thrown at once.
    setI(at);
    eng.current.fill0 = performance.now() + 300;
    setTimeout(() => setI((n) => (n === at ? st.length : n)), 2300);
  }

  async function check() {
    const added = line.trim();
    const w = added ? `${work.replace(/\s+$/, '')}\n\n${added}` : work;
    if (w.length > MAX_CHARS) { setError(`Each text can be at most ${MAX_CHARS} characters.`); return; }
    const back = mode;
    setWork(w);
    setLine('');
    setSample(null);
    setBusy(true);
    setMode('light');
    setError('');
    let ok = false;
    try {
      const res = await fetch('/api/check', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ instructions, work: w }),
      });
      const data = await res.json().catch(() => null);
      if (res.status === 429) setError('Too many checks from this network. Wait ten minutes and try again. The two samples still open.');
      else if (!res.ok || !data) setError(data?.error || 'The check did not run. Try again.');
      else { ok = true; land(data, result, true); }
    } catch {
      setError('The check did not run. Try again.');
    }
    if (!ok) setMode(back);
    setBusy(false);
  }

  // A sample opens the saved result of a real run, with no call to Claude.
  function trySample(name) {
    const s = SAMPLES[name];
    setInstructions(s.instructions);
    setWork(s.work);
    setSample(name);
    setError('');
    land(saved[name], null, false);
  }

  function pasteOwn() {
    if (sample) { setInstructions(''); setWork(''); setResult(null); setSample(null); }
    setError('');
    setLine('');
    setMode('edit');
    requestAnimationFrame(() => document.getElementById('instructions')?.focus());
  }

  // From the list below: turn the lamp to that row.
  function show(r) {
    const at = steps.findIndex((s) => s.id === r.id);
    if (at < 0 || !light) return;
    setHand(true);
    setI(at);
    window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
    sceneRef.current?.focus({ preventScroll: true });
  }

  const tooLong = Math.max(instructions.length, work.length) > MAX_CHARS ? `Each text can be at most ${MAX_CHARS.toLocaleString('en-US')} characters. ${instructions.length > MAX_CHARS ? 'The instructions have' : 'Your work has'} ${Math.max(instructions.length, work.length).toLocaleString('en-US')}.` : '';
  const ready = !busy && !tooLong && instructions.trim() && work.trim();
  const canCheck = mode === 'edit' ? ready : ready && line.trim();
  const workTag = sample ? SAMPLES[sample].tag
    : result?.at && result.seconds != null ? `your work (read live at ${clock(result.at)}, in ${result.seconds} seconds)` : 'your work';
  const Closest = ({ r }) => (r.closest ? <p className="near">Closest line: <q>{short(r.closest.text, 160)}</q></p>
    : r.closest === null ? <p className="near">No line in your work comes close.</p> : null);
  const Asked = ({ r }) => (
    <button type="button" className="quote" disabled={!r.instruction || !light} onClick={() => show(r)}>
      <q>{r.instruction.text}</q>
    </button>
  );

  // Every thing found for one ask, each a quote of its own.
  const Each = ({ r }) => (
    <button type="button" className="quote mine" disabled={!light} onClick={() => show(r)}>
      {r.items.map((w) => <q key={w.start}>{w.text}</q>)}
    </button>
  );

  return (
    <main>
      <section
        ref={sceneRef}
        className={`scene ${mode}${fan ? ' fan' : ''}${shut ? ' shut' : ''}${busy ? ' busy' : ''}`}
        tabIndex={-1}
        aria-label="The lamp. Drag, scroll or use the arrow keys to turn it."
        onPointerDown={down}
        onPointerMove={moved}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <h1>Find what you missed before you submit</h1>
        <nav className="top">
          <button type="button" className="horn" aria-pressed={sound} aria-label={sound ? 'Sound is on. Turn it off' : 'Sound is off. Turn it on'} onClick={toggleSound}>
            <Horn on={sound} />
          </button>
        </nav>

        <div className="pane left">
          {light ? <h2 className="tag">{(sample && SAMPLES[sample].asked) || 'the instructions'}</h2> : <label className="tag" htmlFor="instructions">The instructions</label>}
          <div className="view" ref={viewL}>
            {light ? (
              <div className="slide" ref={slideL}><Text text={instructions} spans={spansL} /></div>
            ) : (
              <textarea id="instructions" value={instructions} onChange={(e) => setInstructions(e.target.value)} spellCheck="false"
                placeholder="Paste the assignment brief, the rubric or the rules here." />
            )}
          </div>
        </div>

        <div className="tower">
          <i className="lift" />
          <Roof />
          <Room lampRef={lampRef} />
          <p className="rail">Last Look</p>
          <div className="body">
            <span className="neck"><Face mood={mood} /></span>
          </div>
        </div>

        <div className="pane right">
          {light ? <h2 className="tag">{workTag}</h2> : <label className="tag" htmlFor="work">Your finished work</label>}
          <div className="view" ref={viewR}>
            {light ? (
              <>
                <div className="slide" ref={slideR}>
                  {slate ? (
                    <>
                      <Text text={work.slice(0, slot)} spans={spansR} />
                      <div ref={slateRef} className={`slate ${right}`} key={row.id}>
                        {row.status === 'not_found' && (
                          <>
                            <b className="big">Not found</b>
                            <p>{row.requirement.replace(/\.$/, '')}. {row.must ? 'This is a must.' : 'This is a should.'}</p>
                          </>
                        )}
                        {row.status === 'again' && (
                          <>
                            <b className="big">Look again</b>
                            <p>{row.requirement.replace(/\.$/, '')}.</p>
                            <p><b>Second reader:</b> {row.second}</p>
                            {(row.work || row.closest) && <p><b>{row.work ? 'The line I found:' : 'Closest line:'}</b> <q>{short((row.work || row.closest).text, 160)}</q></p>}
                          </>
                        )}
                        {['not_found', 'again'].includes(row.status) && (
                          <>
                            {live && <form onSubmit={(e) => { e.preventDefault(); if (canCheck) check(); }}>
                              <label htmlFor="line">Add your own line, then press Check</label>
                              <input id="line" value={line} maxLength={600} autoComplete="off" spellCheck="false"
                                onFocus={() => setHand(true)} onChange={(e) => setLine(e.target.value)} placeholder="Type the line you left out" />
                            </form>}
                          </>
                        )}
                        {row.status === 'tick' && (
                          <>
                            <label className="tick">
                              <input type="checkbox" checked={isTicked(row)} onChange={(e) => { setHand(true); setTicked({ ...ticked, [row.id]: e.target.checked }); }} />
                              <b>{row.requirement}</b>
                            </label>
                            <p>{row.note}</p>
                            <Closest r={row} />
                          </>
                        )}
                        {row.kind === 'several' && ['ok', 'under', 'over'].includes(row.status) && (
                          <>
                            <b className="big">Found {tallyOf(row)}</b>
                            <p>{row.requirement.replace(/\.$/, '')}.{row.status === 'under' && ' Not met yet.'}</p>
                            <ul className="each">{row.items.slice(0, 5).map((w) => <li key={w.start}><q>{short(w.text)}</q></li>)}{row.items.length > 5 && <li>and {row.items.length - 5} more</li>}</ul>
                          </>
                        )}
                        {row.kind === 'count' && row.status !== 'tick' && (
                          <>
                            <b className="big">{row.requirement}</b>
                            <p>{said(row)[0].toUpperCase() + said(row).slice(1)}. Counted in code.</p>
                          </>
                        )}
                      </div>
                      {work.slice(slot).trim() && <Text text={work.slice(slot).replace(/^\s*\n/, '')} spans={none} />}
                    </>
                  ) : <Text text={work} spans={spansR} />}
                </div>
                {right === 'sweep' && (
                  <div className="sweep" ref={barRef} aria-hidden="true">
                    <div ref={barIn}><Text text={work} spans={none} /></div>
                  </div>
                )}
              </>
            ) : (
              <textarea id="work" value={work} onChange={(e) => setWork(e.target.value)} spellCheck="false"
                placeholder="Paste your work here." />
            )}
          </div>
        </div>

        <svg className="beams" aria-hidden="true">
          <path ref={pathL} className="wedge" />
          <path ref={pathR} className={`wedge ${right}`} />
          <path ref={raysLit} className="wedge" />
          <path ref={raysMiss} className="wedge hollow" />
        </svg>

        <div className="foot">
          <div className="cap" aria-live="polite">
            {error ? <p role="alert">{error}</p>
              : busy ? <p role="status">Reading both texts. This usually takes about ten seconds.</p>
                : !light ? <p role={tooLong ? 'alert' : undefined}>{tooLong || 'Paste both texts, then press Check.'}</p>
                  : !steps.length ? <p><b className="paint">{read ? 'Nothing here to check' : 'The check could not run'}</b></p>
                    : (
                      <p>
                        <b className="paint">{read
                          ? <><span>{steps.length} {steps.length === 1 ? 'thing' : 'things'} asked.</span> <span className="gone">{gone ? `${gone} missing.` : !again.length && 'Nothing missing.'}</span>{again.length > 0 && <> <span>Look again at {again.length}.</span></>}</>
                          : 'The check could not run'}</b>
                        {fan ? read && <span className="num">{gone > 0 && !sum.mustsMissing ? `${said3.missing}. ` : said3.kind && `${said3.kind} `}{said3.rest}{sample && ' Saved example.'}</span>
                          : !slate && <span className="num"><b>{row.requirement.replace(/\.$/, '')}</b>: {said(row)}.</span>}
                        {!hand && <span className="hint"><span className="wide">Scroll to turn the lamp.</span><span className="narrow">Drag to turn the lamp.</span></span>}
                      </p>
                    )}
          </div>
          <div className="door">
            {light && !canCheck && live && <button type="button" className="go" disabled={busy} onClick={pasteOwn}>{sample || !result ? 'Check your own work' : 'Change your texts'}</button>}
            {(canCheck || !light) && <button type="button" className="go" disabled={!canCheck} onClick={check}>Check</button>}
            {light && sample === 'assignment' && <button type="button" className={live || !light ? 'plain' : 'go'} disabled={busy} onClick={() => trySample('hackathon')}>Try it on this hackathon</button>}
            {!(light && sample === 'assignment') && <button type="button" className={live || !light ? 'plain' : 'go'} disabled={busy} onClick={() => trySample('assignment')}>{sample ? 'Try a class assignment' : 'Back to the sample'}</button>}
          </div>
        </div>
      </section>

      <section id="rows" className="fold" key={run}>
        <p className="proof">Tested on {real.briefs} real briefs: caught {real.caught} of {real.gaps} gaps, {real.falseMissing} false alarms. <Link href="/how-often-wrong">How often is it wrong?</Link></p>
        {result && (
          <>
            {result.savedAt && sample && <p>Saved example, run on {when(result.savedAt)}. {SAMPLES[sample].note}</p>}
            {result.at && !sample && read && <p><b>Read live at {clock(result.at)}, in {result.seconds} seconds.</b></p>}
            <h2 className="paint">{read ? `${said3.missing}${said3.kind && ` ${said3.kind}`}. ${said3.rest}` : result.message}</h2>
            {missing.length > 0 && (
              <details open>
                <summary>Still to cover</summary>
                <ul className="waiting">
                  {missing.map((r) => (
                    <li key={r.id}>
                      <div className="head"><b>{r.requirement}</b><span>{r.must ? 'must' : 'should'}, {said(r)}</span></div>
                      <Asked r={r} />
                      {r.items?.length > 0 && <Each r={r} />}
                    </li>
                  ))}
                </ul>
              </details>
            )}
            {again.length > 0 && (
              <details open>
                <summary>Look again ({again.length})</summary>
                <p className="soft">A second reader was asked, &quot;Did I miss anything?&quot; It does not agree with the row, so both are here.</p>
                <ul className="waiting">
                  {again.map((r) => (
                    <li key={r.id}>
                      <div className="head"><b>{r.requirement}</b><span>{r.second}</span></div>
                      <Asked r={r} />
                      {r.work ? <button type="button" className="quote mine" disabled={!light} onClick={() => show(r)}><q>{r.work.text}</q></button> : <Closest r={r} />}
                    </li>
                  ))}
                </ul>
              </details>
            )}
            {done.length > 0 && (
              <details>
                <summary>Found ({done.length})</summary>
                <ul className="done">
                  {done.map((r) => (
                    <li key={r.id} className={fresh.includes(r.id) ? 'fresh' : ''}>
                      <b>{r.requirement}</b>
                      <div className="pair">
                        <Asked r={r} />
                        {r.items ? <Each r={r} /> : <button type="button" className="quote mine" disabled={!light} onClick={() => show(r)}>
                          {r.work ? <q>{r.work.text}</q> : `${r.count} ${r.unit}, counted in code`}
                        </button>}
                      </div>
                    </li>
                  ))}
                </ul>
              </details>
            )}
            {toTick.length > 0 && (
              <details>
                <summary>Only you can tell ({toTick.length})</summary>
                {[...new Set(toTick.map((r) => r.note))].map((why) => (
                  <div className="why" key={why}>
                    <p className="soft">{why}</p>
                    <ul className="ticks">
                      {toTick.filter((r) => r.note === why).map((r) => (
                        <li key={r.id}>
                          <label>
                            <input type="checkbox" checked={isTicked(r)} onChange={(e) => setTicked({ ...ticked, [r.id]: e.target.checked })} />
                            <b>{r.requirement}</b>
                          </label>
                          <Closest r={r} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </details>
            )}
            {aside.length > 0 && (
              <details>
                <summary>Set aside</summary>
                <p className="soft">Claude listed {aside.length === 1 ? 'one more thing' : `${aside.length} more things`}, but the sentence is not in your instructions: {aside.map((r) => r.requirement).join('; ')}.</p>
              </details>
            )}
          </>
        )}
        <details>
          <summary>Read both texts</summary>
          <div className="pair whole">
            <p><b>The instructions</b>{'\n\n'}{instructions}</p>
            <p><b>Your work</b>{'\n\n'}{work}</p>
          </div>
        </details>
        <details>
          <summary>How the light decides</summary>
          <p className="soft">Claude lists what the instructions ask for and proposes a line from your work for each. A row is lit only when that line is found word for word in your text. That check is plain code. A second reader gets the plain question, &quot;Did I miss anything?&quot; When it doubts a row, the row says &quot;Look again&quot; and shows both sides. It cannot change a count, and what it says is dropped when it cannot quote the instructions. What cannot be proved is not guessed. It is handed back to you with the reason. It means the line is there, not that it is good. Words, paragraphs and a source list are counted in code. When the instructions ask for a number of things, like five measurements, Claude points at each one, and code looks up every quote and counts them. A video, a picture or a judgement becomes a box you tick yourself, with the line that comes closest.</p>
        </details>
        <p className="back"><button type="button" className="go" onClick={() => { window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); if (live) pasteOwn(); else trySample(sample === 'hackathon' ? 'assignment' : 'hackathon'); }}>{live ? 'Check your own work' : sample === 'hackathon' ? 'Try a class assignment' : 'Try it on this hackathon'}</button></p>
      </section>
    </main>
  );
}

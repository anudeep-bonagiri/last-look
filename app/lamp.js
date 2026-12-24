// The small machinery of the lamp: a spring, the two sounds, and the text cut
// into pieces so a quote can be lit.

// A heavy spring. k is stiffness, c is damping. Low damping overshoots a little,
// like a big lens that takes a moment to settle.
export function spring(x = 0, k = 210, c = 19) {
  return { x, v: 0, to: x, k, c };
}

export function step(s, dt) {
  const a = (s.to - s.x) * s.k - s.v * s.c;
  s.v += a * dt;
  s.x += s.v * dt;
  if (Math.abs(s.to - s.x) < 0.3 && Math.abs(s.v) < 4) {
    s.x = s.to;
    s.v = 0;
    return true;
  }
  return false;
}

// Sound is off until the horn switch is tapped. Both sounds are made here, in
// Web Audio. No files.
export function makeSound() {
  let ctx = null;
  const tone = (type, freq, at, len, peak) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = type === 'square' ? 3200 : 520;
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + Math.min(0.06, len / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(f).connect(g).connect(ctx.destination);
    o.start(at);
    o.stop(at + len + 0.02);
  };
  return {
    on() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = ctx || new AC();
      ctx.resume();
      return true;
    },
    off() { ctx?.suspend(); },
    // One clockwork tick per detent.
    tick() { if (ctx?.state === 'running') tone('square', 1500, ctx.currentTime, 0.03, 0.05); },
    // One low two-tone horn on not found.
    horn() {
      if (ctx?.state !== 'running') return;
      tone('sawtooth', 147, ctx.currentTime, 0.55, 0.16);
      tone('sawtooth', 110, ctx.currentTime + 0.5, 0.8, 0.16);
    },
  };
}

// Cut text at every quote edge. Each piece knows which quotes cover it.
// spans: [{start, end, cls}]
export function pieces(text, spans) {
  const good = spans.filter((s) => s && s.end > s.start);
  const cuts = [...new Set([0, text.length, ...good.flatMap((s) => [s.start, s.end])])]
    .filter((n) => n >= 0 && n <= text.length)
    .sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const start = cuts[i];
    const end = cuts[i + 1];
    const cls = [...new Set(good.filter((s) => s.start <= start && s.end >= end).map((s) => s.cls))].join(' ');
    out.push({ start, end, cls, text: text.slice(start, end) });
  }
  return out;
}

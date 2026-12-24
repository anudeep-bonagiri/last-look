// A simple per-visitor limit, kept in memory. Each server copy counts on its
// own, so this is a backstop. The firewall rule and the spending cap on the key
// are the real limits.
export const MAX_CHECKS = 5;
export const WINDOW_MS = 10 * 60 * 1000;

export function makeLimiter(max = MAX_CHECKS, windowMs = WINDOW_MS) {
  const seen = new Map();
  return (who, now = Date.now()) => {
    for (const [k, times] of seen) if (now - times[times.length - 1] >= windowMs) seen.delete(k);
    const times = (seen.get(who) || []).filter((t) => now - t < windowMs);
    if (times.length >= max) return false;
    seen.set(who, [...times, now]);
    return true;
  };
}

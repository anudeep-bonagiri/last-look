import test from 'node:test';
import assert from 'node:assert/strict';
import { makeLimiter } from '../lib/limit.mjs';

test('the sixth check inside the window is refused, for that visitor only', () => {
  const ok = makeLimiter(5, 1000);
  for (let i = 0; i < 5; i++) assert.equal(ok('a', i), true);
  assert.equal(ok('a', 10), false);
  assert.equal(ok('b', 10), true);
  assert.equal(ok('a', 1004), true);
});

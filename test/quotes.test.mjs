import test from 'node:test';
import assert from 'node:assert/strict';
import { findQuote } from '../lib/quotes.mjs';
import { HACKATHON_RULES, DRAFT_WRITEUP } from '../lib/samples.mjs';

test('finds a quote and returns the original wording and place', () => {
  const text = 'Intro line.\nIt never writes,   fixes or grades. End.';
  const hit = findQuote(text, 'it never writes, fixes or GRADES.');
  assert.equal(hit.text, 'It never writes,   fixes or grades.');
  assert.equal(text.slice(hit.start, hit.end), hit.text);
});

test('ignores curly versus straight quote marks', () => {
  const hit = findQuote('She said \u201Cnot found\u201D and the hackathon\u2019s scope.', `"not found" and the hackathon's scope`);
  assert.ok(hit);
});

test('a quote across a line break still matches', () => {
  assert.ok(findQuote('one primary\narea or combine', 'one primary area or combine'));
});

test('a changed word is not found', () => {
  assert.equal(findQuote(HACKATHON_RULES, 'They must focus on one primary area'), null);
});

test('a quote joined with dots is not found', () => {
  assert.equal(findQuote(HACKATHON_RULES, 'Participants may select ... multidisciplinary scope'), null);
});

test('very short quotes, empty quotes and null are not found', () => {
  assert.equal(findQuote('the cat sat on the mat', 'the'), null);
  assert.equal(findQuote('the cat sat on the mat', ''), null);
  assert.equal(findQuote('the cat sat on the mat', null), null);
});

test('real sentences from the event rules are found', () => {
  assert.ok(findQuote(HACKATHON_RULES, 'They should focus on one primary area or combine multiple fields where appropriate.'));
  assert.ok(findQuote(HACKATHON_RULES, 'expected to submit an original project'));
  assert.ok(findQuote(DRAFT_WRITEUP, 'Last Look is an original project built for this hackathon.'));
});

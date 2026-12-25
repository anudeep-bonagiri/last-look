import test from 'node:test';
import assert from 'node:assert/strict';
import { applySecond } from '../lib/second.mjs';
import { buildRows, summary } from '../lib/rows.mjs';
import { askSecond, buildSecondRequest, parseGaps } from '../lib/claude.mjs';
import { findLine, findQuote } from '../lib/quotes.mjs';

// Rows and gaps here are written by hand. They stand in for what a model might send.
const RULES = 'Say who your target users are. Name the tools you used. Show the price. Give at least 3 examples. The essay must be no more than 50 words. Do not name a brand.';
const WORK = 'Small museums film their tours. We used Python.\nOne: a tour. Two: a talk. Three: a walk.';
const row = (instruction_quote, kind, more) => ({ requirement: instruction_quote, must: true, kind, instruction_quote, work_quote: null, ...more });
const ROWS = () => buildRows({ instructions: RULES, work: WORK, modelRows: [
  row('Say who your target users are.', 'text', { work_quote: 'Small museums film their tours.' }),
  row('Name the tools you used.', 'text', { work_quote: 'We used Python.' }),
  row('Give at least 3 examples.', 'several', { needed: 3, items: ['One: a tour', 'Two: a talk', 'Three: a walk'] }),
] });
const gap = (what, instruction_quote, how = 'absent') => ({ what, how, says: `No line gives ${what}.`, instruction_quote });
const of = (rows, req) => rows.find((r) => r.requirement === req);

test('a doubt about a found row becomes look again, with the line and the doubt', () => {
  const rows = applySecond(ROWS(), [gap('the target users', 'Say who your target users are.', 'only hinted at')], RULES);
  const r = of(rows, 'Say who your target users are.');
  assert.deepEqual([r.status, r.work.text, r.second], ['again', 'Small museums film their tours.', 'No line gives the target users.']);
  assert.equal(of(rows, 'Name the tools you used.').status, 'covered');
  assert.equal(summary(rows).again, 1);
  assert.equal(summary(rows).mustsMissing, 0);
});

test('a gap with no row becomes a new row, and only with a real quote', () => {
  const rows = applySecond(ROWS(), [gap('the price', 'Show the price.'), gap('a team photo', 'Add a photo of the team.')], RULES);
  assert.deepEqual([of(rows, 'The price').status, of(rows, 'The price').must], ['not_found', true]);
  assert.equal(of(rows, 'A team photo'), undefined);
});

test('a count made by code is never overruled', () => {
  const before = ROWS();
  const rows = applySecond(before, [gap('a third example', 'Give at least 3 examples.', 'too few'), gap('the full length', 'The essay must be no more than 50 words.', 'too few')], RULES);
  assert.deepEqual(rows, before);
});

test('what is already missing is not said twice, and a ban cannot be missing', () => {
  const missing = buildRows({ instructions: RULES, work: WORK, modelRows: [row('Show the price.', 'text')] });
  assert.equal(applySecond(missing, [gap('the price', 'Show the price.')], RULES).length, missing.length);
  assert.equal(applySecond(missing, [gap('a brand', 'Do not name a brand.')], RULES).length, missing.length);
});

test('no gaps changes nothing', () => {
  const before = ROWS();
  assert.deepEqual(applySecond(before, [], RULES), before);
});

test('the second reader gets the plain question, and a broken answer is an error', async () => {
  const req = buildSecondRequest('do x', 'did x');
  assert.equal(req.messages[0].content, 'Here are the instructions and my work. Did I miss anything?\n\nInstructions:\ndo x\n\nMy work:\ndid x');
  const body = (t) => ({ content: [{ type: 'text', text: t }] });
  assert.deepEqual(parseGaps(body(JSON.stringify({ gaps: [{ what: 'A', how: 'absent', says: 'b', instruction_quote: 'c' }, { what: 'A' }] }))), [{ what: 'A', how: 'absent', says: 'b', instruction_quote: 'c' }]);
  assert.throws(() => parseGaps(body('hello')));
  await assert.rejects(askSecond({ key: 'x', instructions: 'a', work: 'b', fetchFn: async () => ({ ok: false, status: 529 }) }));
});

test('a short heading counts when it is a whole line, never inside a sentence', () => {
  assert.equal(findLine('Hello\n# README\nMore', 'README').text, '# README');
  assert.equal(findLine('The README is short.', 'README'), null);
  assert.equal(findQuote('README', 'README'), null);
  const rows = buildRows({ instructions: 'The README file is mandatory.', work: 'README\n\nRun it.', modelRows: [row('The README file is mandatory.', 'text', { work_quote: 'README' })] });
  assert.equal(rows[0].status, 'covered');
});

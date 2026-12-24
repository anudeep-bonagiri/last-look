import test from 'node:test';
import assert from 'node:assert/strict';
import { askClaude, buildRequest, parseRows } from '../lib/claude.mjs';

// No test here calls the real API. They check the request shape and how
// errors are reported. The live call is proven by the spike, not by tests.

test('the request asks for the row format and forces no tool', () => {
  const req = buildRequest('do x', 'did x');
  assert.equal(req.tool_choice, undefined);
  assert.equal(req.output_config.format.type, 'json_schema');
  assert.deepEqual(req.output_config.format.schema.properties.rows.items.required,
    ['requirement', 'must', 'kind', 'instruction_quote', 'work_quote']);
  assert.match(req.messages[0].content, /<instructions>\ndo x\n<\/instructions>/);
});

test('a missing key is reported in plain words and no call is made', async () => {
  let called = false;
  await assert.rejects(
    askClaude({ key: '', instructions: 'a', work: 'b', fetchFn: () => { called = true; } }),
    (e) => e.code === 'no_key' && e.message === 'ANTHROPIC_API_KEY is not set.'
  );
  assert.equal(called, false);
});

test('a refused key is reported as a refused key', async () => {
  const fetchFn = async () => ({ status: 401, ok: false, json: async () => ({}) });
  await assert.rejects(askClaude({ key: 'x', instructions: 'a', work: 'b', fetchFn }), (e) => e.code === 'bad_key');
});

test('an answer in the wrong shape is refused', () => {
  assert.throws(() => parseRows({ content: [{ type: 'text', text: 'hello' }] }), (e) => e.code === 'shape');
});

test('rows of the wrong shape are dropped, others are cleaned', () => {
  const rows = parseRows({ content: [{ type: 'text', text: JSON.stringify({ rows: [
    { requirement: 'A', must: 'yes', kind: 'weird', instruction_quote: 'q', work_quote: 5 },
    { requirement: 7 },
    null,
  ] }) }] });
  assert.deepEqual(rows, [{ requirement: 'A', must: false, kind: 'text', instruction_quote: 'q', work_quote: null }]);
});

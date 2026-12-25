import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRows, summary, mustByWording } from '../lib/rows.mjs';
import { HACKATHON_RULES, DRAFT_WRITEUP } from '../lib/samples.mjs';

// These rows are written by hand for the tests. They stand in for what a
// model might send, including the ways it can be wrong. They are not Claude
// output and are never shown in the app.
const handRows = [
  { requirement: 'Submit an original project', must: true, kind: 'text',
    instruction_quote: 'expected to submit an original project',
    work_quote: 'Last Look is an original project built for this hackathon.' },
  { requirement: 'Focus on one primary area', must: true, kind: 'text',
    instruction_quote: 'They should focus on one primary area or combine multiple fields where appropriate.',
    work_quote: null },
  { requirement: 'Present the work clearly', must: false, kind: 'text',
    instruction_quote: 'present their work in a clear, structured, and understandable manner',
    work_quote: 'Our work is presented in a clear and structured way.' }, // not in the draft
  { requirement: 'Include a demo video', must: true, kind: 'outside',
    instruction_quote: 'practical implementation',
    work_quote: 'It never writes, fixes or grades.' }, // model wrongly claims a quote
  { requirement: 'Add a team photo', must: true, kind: 'text',
    instruction_quote: 'Every team must upload a photo.', // not in the rules
    work_quote: 'It only points.' },
];

test('must or should comes from the wording', () => {
  assert.equal(mustByWording('You must include a title.', false), true);
  assert.equal(mustByWording('They should focus on one primary area.', true), false);
  assert.equal(mustByWording('Include a title page.', true), true);
  assert.equal(mustByWording('Include a title page.', false), false);
});

test('the whole sentence is read when the quote alone has no such word', () => {
  const rows = buildRows({ modelRows: [handRows[0]], instructions: HACKATHON_RULES, work: DRAFT_WRITEUP });
  assert.equal(rows[0].must, true); // "are expected to submit"
  const flipped = buildRows({ modelRows: [{ ...handRows[0], must: false }], instructions: HACKATHON_RULES, work: DRAFT_WRITEUP });
  assert.equal(flipped[0].must, true);
});

test('a row is covered only when its quote is in the work', () => {
  const rows = buildRows({ modelRows: handRows, instructions: HACKATHON_RULES, work: DRAFT_WRITEUP });
  const by = (name) => rows.find((r) => r.requirement === name);
  assert.equal(by('Submit an original project').status, 'covered');
  assert.equal(by('Focus on one primary area').status, 'not_found');
  assert.equal(by('Present the work clearly').status, 'not_found');
});

test('a thing outside the text is never covered, even if the model sends a quote', () => {
  const rows = buildRows({ modelRows: handRows, instructions: HACKATHON_RULES, work: DRAFT_WRITEUP });
  const video = rows.find((r) => r.requirement === 'Include a demo video');
  assert.equal(video.status, 'tick');
  assert.equal(video.work, null);
});

test('a requirement whose sentence is not in the instructions is set aside', () => {
  const rows = buildRows({ modelRows: handRows, instructions: HACKATHON_RULES, work: DRAFT_WRITEUP });
  const photo = rows.find((r) => r.requirement === 'Add a team photo');
  assert.equal(photo.status, 'no_source');
  assert.equal(rows.at(-1), photo);
  // The set-aside row was sent as a must, and it does not count as one.
  const sum = summary(rows);
  assert.equal(sum.mustsMissing, 0);
  assert.equal(sum.shouldsMissing, 2);
  assert.equal(sum.setAside, 1);
});

test('missing musts sort to the top and the headline counts them', () => {
  const rows = buildRows({
    modelRows: [
      { requirement: 'Has a title', must: true, kind: 'text',
        instruction_quote: 'You must include a title', work_quote: 'My Title Here' },
      { requirement: 'Has a reflection', must: true, kind: 'text',
        instruction_quote: 'You must include a short reflection', work_quote: null },
      { requirement: 'Has a picture', must: false, kind: 'outside',
        instruction_quote: 'You may add a picture', work_quote: null },
    ],
    instructions: 'You must include a title. You must include a short reflection. You may add a picture. The essay must be no more than 5 words.',
    work: 'My Title Here\n\nThis essay is far too long for it.',
  });
  assert.deepEqual(rows.map((r) => r.status), ['over', 'not_found', 'tick', 'covered']);
  assert.equal(summary(rows).headline, '2 missing');
  assert.deepEqual(rows.map((r) => r.id), [1, 2, 3, 4]);
});

test('the demo moment: one typed line turns the row green', () => {
  const run = (work) =>
    buildRows({
      modelRows: [{ ...handRows[1], work_quote: 'Primary area: Education & Learning Innovation.' }],
      instructions: HACKATHON_RULES, work,
    })[0].status;
  assert.equal(run(DRAFT_WRITEUP), 'not_found');
  assert.equal(run('Primary area: Education & Learning Innovation.\n\n' + DRAFT_WRITEUP), 'covered');
});

test('with no model rows, only counted rows come back', () => {
  const rows = buildRows({ instructions: 'Write at least 3 words.', work: 'one two three four' });
  assert.equal(rows.length, 1);
  assert.equal(rows[0].status, 'ok');
});

test('a model count row is replaced by the code count', () => {
  const rows = buildRows({
    modelRows: [{ requirement: 'Stay under the word limit', must: true, kind: 'count',
      instruction_quote: 'Write at least 3 words.', work_quote: null }],
    instructions: 'Write at least 3 words.', work: 'one two',
  });
  assert.equal(rows.length, 1);
  assert.equal(rows[0].count, 2);
  assert.equal(rows[0].status, 'under');
});

test('a general quality is never found or missing, it is a box to tick', () => {
  const rows = buildRows({
    instructions: 'Your essay must be creative and clear.',
    work: 'This is a creative essay about bees.',
    modelRows: [{ requirement: 'Be creative', must: true, kind: 'quality', instruction_quote: 'must be creative', work_quote: 'This is a creative essay' }],
  });
  assert.equal(rows[0].status, 'tick');
  assert.equal(rows[0].work, null);
});

test('the headline counts everything missing, or says nothing is', () => {
  const row = (must) => ({ must, status: 'not_found' });
  assert.equal(summary([row(true), row(false)]).headline, '2 missing');
  assert.equal(summary([row(false)]).headline, '1 missing');
  assert.equal(summary([{ must: true, status: 'covered' }]).headline, 'Nothing left out that text can show');
});

test('a thing to leave out is handed back, never called missing or found', () => {
  const instructions = 'Name the town. Do not name any brand. No menciones ninguna marca comercial. Do not forget to add a title.';
  const work = 'Harlow Bend';
  const ask = (q, w = null) => ({ requirement: q, must: true, kind: 'text', instruction_quote: q, work_quote: w });
  const rows = buildRows({ instructions, work, modelRows: [ask('Name the town.', 'Harlow Bend'), ask('Do not name any brand.'), ask('No menciones ninguna marca comercial.'), ask('Do not forget to add a title.')] });
  const by = (q) => rows.find((r) => r.requirement === q).status;
  assert.deepEqual([by('Name the town.'), by('Do not name any brand.'), by('No menciones ninguna marca comercial.'), by('Do not forget to add a title.')], ['covered', 'tick', 'tick', 'not_found']);
});

test('an ask that only contains a "not" is still an ask', async () => {
  const { isProhibition } = await import('../lib/rows.mjs');
  for (const ask of ['Then explain why that point does not change your mind.', 'Point out one thing the source does not tell us.', 'Do not forget to add a title.', 'Say what you cannot find out.', 'Sum up the plot without giving away the ending.'])
    assert.equal(isProhibition(ask), false, ask);
  for (const ask of ['Do not name any brand.', 'Use your own words and never copy a sentence.', 'You must not use AI.', 'Please avoid first person.', 'Phones are not allowed in the photo.'])
    assert.equal(isProhibition(ask), true, ask);
});

test('"what the study cannot establish" asks for something, it does not forbid it', async () => {
  const { isProhibition } = await import('../lib/rows.mjs');
  for (const ask of ['Say what the study cannot establish.', 'Explain why your data cannot answer this.']) assert.equal(isProhibition(ask), false, ask);
  for (const ask of ['You cannot use a calculator.', 'The report cannot name the client.']) assert.equal(isProhibition(ask), true, ask);
});

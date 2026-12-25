import test from 'node:test';
import assert from 'node:assert/strict';
import { neededIn, countRows, countBodyParagraphs, findLimits } from '../lib/counters.mjs';
import { findEach, hasAddress } from '../lib/quotes.mjs';
import { buildRows, summary, mustByWording } from '../lib/rows.mjs';
import { askClaude, parseRows } from '../lib/claude.mjs';

// The rows here are written by hand. They stand in for what a model might send. They are not Claude output.
const LAB = 'Include a table or list of at least 5 measurements. Name one source of error. Cite at least 2 sources.';
const REPORT = 'Measurements: day 1, 2 cm. Day 3, 4 cm. Day 5, 7 cm. Day 7, 9 cm.\n\nSources: Smith, Plant Biology, 2020.';
const several = (instruction_quote, needed, items, more = {}) => ({ requirement: instruction_quote, must: true, kind: 'several', instruction_quote, work_quote: null, needed, items, ...more });
const one = (instructions, work, row) => buildRows({ modelRows: [row], instructions, work }).find((r) => r.requirement === row.requirement);

test('4 of 5 measurements and 1 of 2 sources are both called missing, with the ones found quoted', () => {
  const rows = buildRows({ instructions: LAB, work: REPORT, modelRows: [
    several('Include a table or list of at least 5 measurements.', 5, ['day 1, 2 cm', 'Day 3, 4 cm', 'Day 5, 7 cm', 'Day 7, 9 cm']),
    several('Cite at least 2 sources.', 2, ['Smith, Plant Biology, 2020.']),
  ] });
  assert.deepEqual(rows.map((r) => [r.kind, r.status, r.count, r.min]), [['several', 'under', 1, 2], ['several', 'under', 4, 5]]);
  assert.deepEqual(rows[1].items.map((w) => w.text), ['day 1, 2 cm', 'Day 3, 4 cm', 'Day 5, 7 cm', 'Day 7, 9 cm']);
  assert.equal(summary(rows).mustsMissing, 2);
});

test('enough of them is met, none of them is not found', () => {
  const ask = several('Include a table or list of at least 5 measurements.', 5, []);
  assert.equal(one(LAB, REPORT, ask).status, 'not_found');
  const work = 'day 1, 2 cm. Day 3, 4 cm. Day 5, 7 cm. Day 7, 9 cm. Day 9, 12 cm.';
  assert.equal(one(LAB, work, { ...ask, items: ['day 1, 2 cm', 'Day 3, 4 cm', 'Day 5, 7 cm', 'Day 7, 9 cm', 'Day 9, 12 cm'] }).status, 'ok');
});

test('a quote that is not in the work is never counted, and a near miss is handed back', () => {
  const row = one(LAB, REPORT, several('Cite at least 2 sources.', 2, ['Smith, Plant Biology, 2020.', 'Lee, Botany, 2019.']));
  assert.equal(row.status, 'tick');
  assert.equal(row.count, 1);
  assert.match(row.note, /Claude pointed at 2, but code could only tell 1 apart/);
});

test('the same thing pointed at twice counts once', () => {
  assert.equal(one(LAB, REPORT, several('Cite at least 2 sources.', 2, ['Smith, Plant Biology, 2020.', 'Smith, Plant Biology, 2020.'])).status, 'under');
  const twice = findEach('(Smith, 2020) says so. Later (Smith, 2020) says it again.', ['(Smith, 2020)', '(Smith, 2020)']);
  assert.deepEqual([twice.found.length, twice.shared], [1, 1]); // the same words in two places: code cannot say
  assert.equal(findEach('It was 14 cm.', ['4 cm']).lost, 1); // whole words only
});

test('a source list under its own heading is still counted in code, not by the model', () => {
  const work = 'Essay.\n\nReferences\nSmith, J. The river.\nLee, K. The town.';
  const rows = buildRows({ instructions: 'Cite at least 3 sources.', work, modelRows: [several('Cite at least 3 sources.', 3, ['Smith, J. The river.'])] });
  assert.deepEqual(rows.map((r) => [r.kind, r.status, r.count]), [['count', 'under', 2]]);
});

test('when code cannot count, it says so', () => {
  const each = one('Give two examples for each point.', 'One. Two.', several('Give two examples for each point.', 2, ['One.', 'Two.']));
  assert.equal(each.status, 'tick');
  assert.match(each.note, /for each part/);
  assert.equal(one('Give several examples.', 'Look at this one.', several('Give several examples.', null, ['Look at this one.'])).status, 'tick');
  const silent = several('Give two examples.', 2, []);
  delete silent.items;
  assert.equal(one('Give two examples.', 'One. Two.', silent).status, 'tick');
});

test('the number is read out of the instructions, not taken from the model', () => {
  const n = (s, hint) => { const { min = null, max = null, why } = neededIn(s, hint); return why ?? [min, max]; };
  assert.deepEqual(n('Take at least five measurements, each with a unit.', 5), [5, null]);
  assert.deepEqual(n('Provide 3-4 clear steps.', 3), [3, null]);
  assert.deepEqual(n('Use 5+ tests.', 5), [5, null]);
  assert.deepEqual(n('with at least TWO peer-reviewed journal articles', 2), [2, null]);
  assert.deepEqual(n('Add no more than three images.', 3), [null, 3]);
  assert.deepEqual(n('Name exactly two risks.', 2), [2, 2]);
  assert.deepEqual(n('Write 200 words with three examples.', 3), [3, null]);
  assert.equal(n('Write three paragraphs.', 3), 'number'); // a length, counted elsewhere
  assert.equal(n('Give two reasons.', 7), 'number'); // the model's number is not in the sentence
  assert.equal(n('Add two quotes per page.', 2), 'each');
});

test('sources of error and quotes in the body are not the source list', () => {
  assert.deepEqual(findLimits('Name at least two sources of error.'), []);
  assert.deepEqual(findLimits('Include at least two in-text citations.'), []);
  assert.deepEqual(findLimits('Quotes from at least three sources in the body.'), []);
  assert.deepEqual(findLimits('Cite two sources.').map((l) => [l.unit, l.min, l.max]), [['sources', 2, null]]);
});

test('a title, headings and the source list are not paragraphs', () => {
  const work = 'My Town\n\nThe river came first.\n\nWhat it cost\n\nThe mill closed.\n\nWorks Cited\n\nSmith, J. The river.\n\nLee, K. The town.';
  assert.equal(countBodyParagraphs(work), 2);
  assert.equal(countBodyParagraphs(work.replace('My Town', 'Is My Town Worth It?')), 2);
  assert.equal(countRows('Write at least three paragraphs.', work)[0].status, 'under');
});

test('words are counted without the source list when the instructions say so', () => {
  const work = 'one two three four\n\nReferences\nSmith, J. The river.';
  assert.equal(countRows('Write no more than 5 words, not including the references.', work)[0].count, 4);
  assert.equal(countRows('Write no more than 5 words.', work)[0].count, 9);
});

test('a judgement stays a box to tick and shows the line that comes closest', () => {
  const ask = { requirement: 'Be creative', must: true, kind: 'quality', instruction_quote: 'must be creative', work_quote: null };
  const run = (closest_quote) => one('Your essay must be creative.', 'The bees kept a diary.', { ...ask, closest_quote });
  assert.deepEqual([run('The bees kept a diary.').status, run('The bees kept a diary.').closest.text, run('The bees kept a diary.').work], ['tick', 'The bees kept a diary.', null]);
  assert.equal(run(null).closest, null); // Claude looked and found none
  assert.equal('closest' in run('Not in the work at all.'), false); // a made-up line is never shown
});

test('a web address can be seen in text, whether it opens cannot', () => {
  const ask = (work_quote, kind = 'text', closest_quote) => ({ requirement: 'Link to the code', must: true, kind, instruction_quote: 'A link to your code repo', work_quote, ...(closest_quote && { closest_quote }) });
  const work = 'Code: github.com/me/tidy\nThe code is in my repo.';
  assert.equal(one('A link to your code repo.', work, ask('Code: github.com/me/tidy')).status, 'covered');
  assert.equal(one('A link to your code repo.', work, ask(null, 'outside', 'Code: github.com/me/tidy')).status, 'covered');
  assert.equal(one('A link to your code repo.', work, ask('The code is in my repo.')).status, 'tick');
  assert.equal(one('A link to your code repo.', work, ask(null)).status, 'not_found');
  const cls = { requirement: 'Link to class', must: true, kind: 'text', instruction_quote: 'Link it to something we covered in class.', work_quote: 'The code is in my repo.' };
  assert.equal(one('Link it to something we covered in class.', work, cls).status, 'covered'); // "link" as a verb
  assert.deepEqual([hasAddress('see example.org/x'), hasAddress('It ran fine. Then it stopped.'), hasAddress('mail me@example.org')], [true, false, false]);
});

test('encouraged but not required is not a must', () => {
  assert.equal(mustByWording('A short video is encouraged but not required.', true), false);
});

test('the three new fields come through only when they have the right shape', () => {
  const row = { requirement: 'A', must: true, kind: 'several', instruction_quote: 'q', work_quote: null };
  const parse = (r) => parseRows({ content: [{ type: 'text', text: JSON.stringify({ rows: [r] }) }] })[0];
  assert.deepEqual(parse({ ...row, needed: 3, items: ['a', 4], closest_quote: null }), { ...row, needed: 3, items: ['a'], closest_quote: null });
  assert.deepEqual(parse({ ...row, needed: 'x', items: 'y', closest_quote: 7 }), row);
});

test('a work that is only an abstract is counted as that abstract, without its title', () => {
  const [row] = countRows('The abstract should be no longer than 8 words.', 'Shade and the Bus Stop\n\nPeople wait in the sun at most stops in town.');
  assert.deepEqual([row.status, row.count], ['over', 10]);
  assert.equal(countRows('The abstract should be no longer than 8 words.', 'One paragraph is here.\n\nAnd another one is here.')[0].status, 'tick');
});

test('"it" points back at the part named in the sentence before', () => {
  const work = 'Title: Shade at Bus Stops\n\n' + 'word '.repeat(40);
  const [row] = countRows('Title of Presentation. It should be clear and no more than 30 words.', work);
  assert.deepEqual([row.status, row.count], ['ok', 4]);
  assert.equal(countRows('Write about your town. It should be no more than 30 words.', work)[0].status, 'over');
});

test('an answer in the wrong shape is asked for once more, not twice', async () => {
  const good = JSON.stringify({ rows: [{ requirement: 'A', must: true, kind: 'text', instruction_quote: 'q', work_quote: null }] });
  const reply = (texts) => { let n = 0; const fetchFn = async () => ({ ok: true, status: 200, json: async () => ({ content: [{ type: 'text', text: texts[n++] }] }) }); return { fetchFn, calls: () => n }; };
  const second = reply(['{"rows": [', good]);
  assert.equal((await askClaude({ key: 'x', instructions: 'a', work: 'b', fetchFn: second.fetchFn })).rows.length, 1);
  const never = reply(['no', 'no', good]);
  await assert.rejects(askClaude({ key: 'x', instructions: 'a', work: 'b', fetchFn: never.fetchFn }), (e) => e.code === 'shape');
  assert.equal(never.calls(), 2);
});

test('a link asked for in the same sentence does not touch the other rows', () => {
  const instructions = 'README.md (setup instructions, tech stack, demo link).';
  const row = (requirement, work_quote) => ({ requirement, must: true, kind: 'text', instruction_quote: instructions, work_quote });
  const rows = buildRows({ instructions, work: 'Run npm install.\nBuilt with Postgres.\nThe demo is online.', modelRows: [row('Gives the setup instructions', 'Run npm install.'), row('Gives the demo link', 'The demo is online.')] });
  const by = (r) => rows.find((x) => x.requirement === r).status;
  assert.deepEqual([by('Gives the setup instructions'), by('Gives the demo link')], ['covered', 'tick']);
});

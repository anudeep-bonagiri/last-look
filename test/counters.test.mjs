import test from 'node:test';
import assert from 'node:assert/strict';
import { countWords, countParagraphs, countSources, sourcesEnd, findLimits, countRows } from '../lib/counters.mjs';
import { HACKATHON_RULES, DRAFT_WRITEUP } from '../lib/samples.mjs';

test('counts words, paragraphs and sources', () => {
  assert.equal(countWords('  one two\nthree  '), 3);
  assert.equal(countWords(''), 0);
  assert.equal(countParagraphs('a b\n\nc d\n\n\n e'), 3);
  assert.equal(countSources('Essay text.\n\nReferences\nSmith 2020.\n\nLee 2021.\n'), 2);
  assert.equal(countSources('Essay text with no list.'), null);
});

test('reads limits out of instructions', () => {
  const lims = findLimits(
    'Write an essay of 800 to 1,000 words. Use at least three scholarly sources. The abstract is separate.\nNo more than 6 paragraphs.'
  );
  assert.deepEqual(
    lims.map((l) => [l.unit, l.min, l.max]),
    [['words', 800, 1000], ['sources', 3, null], ['paragraphs', null, 6]]
  );
  assert.equal(lims[0].quote.text, 'Write an essay of 800 to 1,000 words.');
  assert.equal(lims[1].quote.text, 'Use at least three scholarly sources.');
});

test('reads other ways of writing a limit', () => {
  const one = (s) => findLimits(s).map((l) => [l.unit, l.min, l.max])[0];
  assert.deepEqual(one('There is a 500-word limit.'), ['words', null, 500]);
  assert.deepEqual(one('Keep it under 300 words.'), ['words', null, 299]);
  assert.deepEqual(one('Maximum 250 words.'), ['words', null, 250]);
  assert.deepEqual(one('A minimum of 5 references is needed.'), ['sources', 5, null]);
  assert.deepEqual(one('Write exactly five paragraphs.'), ['paragraphs', 5, 5]);
  assert.deepEqual(findLimits('Use your own words. Cite sources.'), []);
});

test('rows show the real count next to the limit', () => {
  const work = 'word '.repeat(520);
  const [over] = countRows('The essay must be no more than 500 words.', work);
  assert.equal(over.status, 'over');
  assert.equal(over.count, 520);
  assert.equal(over.requirement, 'Words: 520. Limit: no more than 500.');
  const [under] = countRows('Write at least 600 words.', work);
  assert.equal(under.status, 'under');
  const [ok] = countRows('Write 500 to 600 words.', work);
  assert.equal(ok.status, 'ok');
});

test('sources with no reference list become a row to tick, not a guess', () => {
  const [row] = countRows('Cite at least 3 sources.', 'An essay with (Smith, 2020) in it.');
  assert.equal(row.status, 'tick');
  assert.equal(row.count, null);
});

test('the event rules hold no countable limit, so no counted row is made up', () => {
  assert.deepEqual(countRows(HACKATHON_RULES, DRAFT_WRITEUP), []);
});

test('finds where the source list ends', () => {
  const text = 'Essay text.\n\nReferences\nSmith 2020.\n\nLee 2021.\n\nThanks.';
  assert.equal(text.slice(0, sourcesEnd(text)).endsWith('Thanks.'), true);
  const two = 'Essay.\n\nReferences\nSmith 2020.\nLee 2021.\n';
  assert.equal(two.slice(0, sourcesEnd(two)), 'Essay.\n\nReferences\nSmith 2020.\nLee 2021.');
  assert.equal(sourcesEnd('Essay.\n\nReferences\n'), 'Essay.\n\nReferences'.length);
  assert.equal(sourcesEnd('Essay text with no list.'), null);
});

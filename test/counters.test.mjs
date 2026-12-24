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

test('one source wrapped over two lines counts once', () => {
  const list = (s) => countSources(`My essay.\n\nReferences\n${s}`);
  assert.equal(list('Smith, J. (2020). The river and\nthe town it made. Harbor Press.'), 1);
  assert.equal(list('Smith, J. (2020). The river. Harbor Press.\nhttps://example.org/river'), 1);
  assert.equal(list('Smith, J. The river.\nLee, K. The town.'), 2);
  assert.equal(list('[1] Smith, J. The river.\n[2] Lee, K. The town.\n[3] Diaz, M. The bridge.'), 3);
  assert.equal(list('Smith, J. The river\n    and the town. Harbor Press.\nLee, K. The town.'), 2);
  assert.equal(list('Smith, J. The river.\nHarbor Press.\n\nLee, K. The town.\nHill Press.'), 2);
  assert.equal(list('Smith, J. The river.\nLee, K. The town.\n\nAppendix A\nMy notes.'), 2);
});

test('a limit on one part is counted in that part only', () => {
  const work = 'The River Town\n\nAbstract\nThis paper looks at one river and one town.\n\nIntroduction\n' + 'word '.repeat(150).trim();
  const row = (ask) => countRows(ask, work)[0];
  assert.deepEqual([row('The abstract must be no more than 50 words.').status, row('The abstract must be no more than 50 words.').count], ['ok', 9]);
  assert.equal(row('Your title should be under 12 words.').count, 3);
  assert.equal(row('The paper must be no more than 120 words.').status, 'over');
  assert.equal(row('Your conclusion must be at least 40 words.').status, 'tick');
  assert.equal(row('Write at least 80 words for each question.').status, 'tick');
  assert.equal(row('Your essay must be 100 to 250 words in total, including the abstract.').status, 'ok');
});

test('an abstract with no heading after it stops at the first empty line', () => {
  const work = 'Abstract\nOne river and one town.\n\nThe town began at the ford. ' + 'word '.repeat(90);
  assert.equal(countRows('The abstract must be no more than 50 words.', work)[0].count, 5);
});

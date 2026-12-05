import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateDictionary } from '../tools/lib/dictionary.mjs';

// Placeholder words only: the tests check the rules, not the content of the dictionary.
const approved = (word, meaning, extra = {}) => ({
  file: `${word.replace(/\s+/g, '-')}.md`,
  data: { word, part_of_speech: 'noun', status: 'approved', category: 'general', meaning, ...extra },
});
const notApproved = (word, alternative, extra = {}) => ({
  file: `${word}.md`,
  data: { word, part_of_speech: 'noun', status: 'not-approved', alternative, ...extra },
});
const messages = (entries) => validateDictionary({ entries }).errors.map((e) => e.message).join('\n');

test('a valid dictionary has no errors', () => {
  const result = validateDictionary({
    entries: [
      approved('alpha', 'The first thing.'),
      approved('beta term', 'The second thing.'),
      notApproved('gamma', 'alpha'),
    ],
  });
  assert.deepEqual(result.errors, []);
});

test('rule 1: one word, one entry', () => {
  const entries = [approved('alpha', 'One.'), { file: 'alpha.md', data: { ...approved('Alpha', 'Two.').data } }];
  assert.match(messages(entries), /rule 1/);
});

test('rule 2: one word, one meaning', () => {
  assert.match(messages([approved('alpha', ['One.', 'Two.'])]), /rule 2/);
  assert.match(messages([approved('alpha', '')]), /rule 2/);
});

test('rule 3: one meaning, one word (case, space and full stop ignored)', () => {
  const entries = [approved('alpha', 'The first thing.'), approved('beta', 'the  first thing')];
  assert.match(messages(entries), /rule 3.*"beta" has the same meaning as "alpha"/);
});

test('rule 4: one part of speech', () => {
  assert.match(messages([approved('alpha', 'One.', { part_of_speech: ['noun', 'verb'] })]), /rule 4/);
  assert.match(messages([approved('alpha', 'One.', { part_of_speech: 'thing' })]), /part_of_speech/);
});

test('rule 5: a word that is not approved points to an approved word', () => {
  assert.match(messages([notApproved('gamma', 'missing')]), /rule 5.*not in the dictionary/);
  assert.match(messages([notApproved('gamma', 'delta'), notApproved('delta', 'gamma')]), /rule 5.*not an approved word/);
  assert.match(messages([notApproved('gamma', undefined)]), /rule 5.*needs an "alternative"/);
  assert.match(messages([approved('alpha', 'One.'), notApproved('gamma', 'alpha', { meaning: 'x' })]), /cannot have a "meaning"/);
});

test('rule 6: mappings use a known relationship', () => {
  const entry = approved('alpha', 'One.', {
    category: 'defined-term',
    mappings: [{ source: 'ISO/IEC 27000', ref: '3.1', relationship: 'similar' }],
  });
  assert.match(messages([entry]), /rule 6/);
});

test('a defined term without mappings is a warning, not an error', () => {
  const result = validateDictionary({ entries: [approved('alpha', 'One.', { category: 'defined-term' })] });
  assert.deepEqual(result.errors, []);
  assert.equal(result.warnings.length, 1);
});

test('the file name must match the word', () => {
  const entry = { file: 'wrong.md', data: approved('alpha', 'One.').data };
  assert.match(messages([entry]), /file name must be "alpha.md"/);
});

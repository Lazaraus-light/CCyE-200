import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { splitFrontmatter, parseYaml } from '../tools/lib/frontmatter.mjs';

test('parses scalars, quotes and comments', () => {
  const data = parseYaml('a: one # comment\nb: "two # not a comment"\nc: \'it\'\'s\'\nd: 3\ne: true\nf:');
  assert.deepEqual(data, { a: 'one', b: 'two # not a comment', c: "it's", d: 3, e: true, f: null });
});

test('parses nested maps and lists of scalars', () => {
  const data = parseYaml('examples:\n  approved:\n    - "x"\n    - y\n  not_approved: []');
  assert.deepEqual(data, { examples: { approved: ['x', 'y'], not_approved: [] } });
});

test('parses lists of maps, also at the same indent as the key', () => {
  const data = parseYaml('versions:\n- version: "1"\n  status: draft\nmappings:\n  - source: A\n    ref: "3.1"\n  - source: B\n    ref: "2"');
  assert.deepEqual(data, {
    versions: [{ version: '1', status: 'draft' }],
    mappings: [{ source: 'A', ref: '3.1' }, { source: 'B', ref: '2' }],
  });
});

test('reads the dictionary template', () => {
  const { data, body } = splitFrontmatter(readFileSync(new URL('../dictionary/_template.md', import.meta.url), 'utf8'));
  assert.equal(data.word, 'example');
  assert.equal(data.status, 'approved');
  assert.equal(data.mappings[0].relationship, 'intersects-with');
  assert.match(body, /Free notes/);
});

test('reads the Report Exporter frontmatter in the front matter file', () => {
  const { data } = splitFrontmatter(readFileSync(new URL('../spec/00-front-matter.md', import.meta.url), 'utf8'));
  assert.equal(data.acronym, 'CCyE-200');
  assert.equal(data.tlp, 'CLEAR');
  assert.equal(data.versions[0].version, '{{VERSION}}');
});

test('text with no frontmatter is all body', () => {
  assert.deepEqual(splitFrontmatter('# Title\n'), { data: {}, raw: '', body: '# Title\n' });
});

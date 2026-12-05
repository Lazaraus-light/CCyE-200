import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { nextVersion, releaseLabel, issueStatus } from '../tools/lib/version.mjs';
import { build } from '../tools/build.mjs';

test('next version from the latest tag and the label', () => {
  assert.equal(nextVersion('', 'release:minor'), '0.1.0');
  assert.equal(nextVersion('v0.1.0', 'release:patch'), '0.1.1');
  assert.equal(nextVersion('v0.1.3', 'release:minor'), '0.2.0');
  assert.equal(nextVersion('v1.2.3', 'release:major'), '2.0.0');
  assert.equal(nextVersion('v1.2.3', 'release:none'), null);
});

test('release:major is refused on 0.x', () => {
  assert.throws(() => nextVersion('v0.4.0', 'release:major'), /0\.x/);
});

test('a pull request needs exactly one release label', () => {
  assert.equal(releaseLabel(['docs', 'release:patch']), 'release:patch');
  assert.throws(() => releaseLabel(['docs']), /exactly one/);
  assert.throws(() => releaseLabel(['release:patch', 'release:minor']), /exactly one/);
});

test('issue status', () => {
  assert.equal(issueStatus('0.1.0'), 'Draft');
  assert.equal(issueStatus('1.0.0'), 'Released');
  assert.equal(issueStatus('0.0.0-dev'), 'Working draft');
});

test('build assembles the spec, fills values and generates tables', () => {
  const root = mkdtempSync(join(tmpdir(), 'ccye-'));
  const spec = join(root, 'spec');
  const terms = join(root, 'terms');
  mkdirSync(spec);
  mkdirSync(terms);
  writeFileSync(join(spec, '00-a.md'), '---\ntitle: T\nversion: "{{VERSION}}"\n---\n# A\n');
  writeFileSync(join(spec, '10-b.md'), '---\nignored: yes\n---\n# B\n\n<!-- generated:approved-words -->\n');
  writeFileSync(join(terms, 'alpha.md'), '---\nword: alpha\npart_of_speech: noun\nstatus: approved\ncategory: general\nmeaning: "The first | thing."\n---\n');

  const out = build({ specDir: spec, termsDir: terms, version: '0.1.0', date: '2026-12-05' });
  assert.match(out, /^---\ntitle: T\nversion: "0\.1\.0"\n---/);
  assert.doesNotMatch(out, /ignored/);
  assert.match(out, /\\pagebreak/);
  assert.match(out, /\| \*\*alpha\*\* \| noun \| The first \\\| thing\. \|/);
});

test('build stops when the dictionary has errors', () => {
  const root = mkdtempSync(join(tmpdir(), 'ccye-'));
  mkdirSync(join(root, 'spec'));
  mkdirSync(join(root, 'terms'));
  writeFileSync(join(root, 'spec', '00-a.md'), '# A\n');
  writeFileSync(join(root, 'terms', 'alpha.md'), '---\nword: alpha\nstatus: approved\n---\n');
  assert.throws(() => build({ specDir: join(root, 'spec'), termsDir: join(root, 'terms') }), /dictionary has/);
});

test('the real spec builds', () => {
  const out = build({ version: '0.1.0', date: '2026-12-05' });
  assert.match(out, /status: "Draft"/);
  assert.match(out, /# Part 1 — Writing rules/);
  assert.match(out, /No defined terms in this issue/);
  assert.doesNotMatch(out, /<!-- generated:/);
});

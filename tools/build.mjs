#!/usr/bin/env node
// Assembles spec/ and dictionary/terms/ into one Markdown file for the PDF renderer.
// Usage: node tools/build.mjs [--version 0.1.0] [--date 2026-12-05] [--out dist/CCyE-200.md]

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { splitFrontmatter } from './lib/frontmatter.mjs';
import { loadDictionary, validateDictionary } from './lib/dictionary.mjs';
import { GENERATORS } from './lib/generate.mjs';
import { issueStatus } from './lib/version.mjs';

const PAGE_BREAK = '\\pagebreak'; // Report Exporter page-break syntax

export function build({ specDir = 'spec', termsDir = 'dictionary/terms', version = '0.0.0-dev', date } = {}) {
  const dictionary = loadDictionary(termsDir);
  const { errors } = validateDictionary(dictionary);
  if (errors.length > 0) {
    throw new Error(`the dictionary has ${errors.length} error(s); run "npm run validate"`);
  }

  const files = readdirSync(specDir).filter((f) => /^\d+.*\.md$/.test(f)).sort();
  if (files.length === 0) throw new Error(`no spec files in ${specDir}`);

  const values = {
    VERSION: version,
    DATE: date ?? new Date().toISOString().slice(0, 10),
    STATUS: issueStatus(version),
  };
  const fill = (text) => text.replace(/\{\{(VERSION|DATE|STATUS)\}\}/g, (_, key) => values[key]);

  const parts = files.map((file, index) => {
    const text = readFileSync(join(specDir, file), 'utf8');
    const { raw, body } = splitFrontmatter(text);
    const withGenerated = body.replace(/<!-- generated:([a-z-]+) -->/g, (marker, name) => {
      const generator = GENERATORS[name];
      if (!generator) throw new Error(`${file}: unknown marker "${marker}"`);
      return generator(dictionary.entries);
    });
    // Only the first file keeps its frontmatter: it fills the cover of the report.
    const head = index === 0 && raw ? `---\n${raw}\n---\n\n` : '';
    return head + withGenerated.trim() + '\n';
  });

  return fill(parts.join(`\n${PAGE_BREAK}\n\n`));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { values } = parseArgs({
    options: {
      version: { type: 'string', default: '0.0.0-dev' },
      date: { type: 'string' },
      out: { type: 'string', default: 'dist/CCyE-200.md' },
    },
  });
  try {
    const markdown = build({ version: values.version, date: values.date });
    mkdirSync(dirname(values.out), { recursive: true });
    writeFileSync(values.out, markdown);
    console.log(`wrote ${values.out} (Issue ${values.version})`);
  } catch (err) {
    console.error(`error: ${err.message}`);
    process.exit(1);
  }
}

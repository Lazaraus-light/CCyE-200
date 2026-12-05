#!/usr/bin/env node
// Checks the CCyE-200 dictionary. Exit code 1 if there is an error.
// Usage: node tools/validate-dictionary.mjs [dictionary/terms]

import { loadDictionary, validateDictionary } from './lib/dictionary.mjs';

const dir = process.argv[2] ?? 'dictionary/terms';
const dictionary = loadDictionary(dir);
const { errors, warnings } = validateDictionary(dictionary);
const annotate = process.env.GITHUB_ACTIONS === 'true';

for (const w of warnings) {
  console.log(annotate ? `::warning file=${dir}/${w.file}::${w.message}` : `warning  ${w.file}: ${w.message}`);
}
for (const e of errors) {
  console.log(annotate ? `::error file=${dir}/${e.file}::${e.message}` : `error    ${e.file}: ${e.message}`);
}

console.log(`\n${dictionary.entries.length} entries, ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length > 0 ? 1 : 0);

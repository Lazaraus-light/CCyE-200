// Turns dictionary entries into the Markdown that replaces the
// <!-- generated:... --> markers in spec/.

const cell = (value) => String(value ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ').trim();
const byWord = (a, b) => a.data.word.localeCompare(b.data.word, 'en', { sensitivity: 'base' });
const firstExample = (data, kind) => (Array.isArray(data.examples?.[kind]) ? data.examples[kind][0] : '') ?? '';

function table(header, rows, empty) {
  if (rows.length === 0) return `*${empty}*`;
  return [
    `| ${header.join(' | ')} |`,
    `|${header.map(() => '---').join('|')}|`,
    ...rows.map((r) => `| ${r.map(cell).join(' | ')} |`),
  ].join('\n');
}

export function approvedWords(entries) {
  const rows = entries
    .filter((e) => e.data.status === 'approved' && e.data.category === 'general')
    .sort(byWord)
    .map(({ data }) => [`**${data.word}**`, data.part_of_speech, data.meaning, firstExample(data, 'approved')]);
  return table(['Word', 'Part of speech', 'Meaning', 'Example'], rows, 'No approved words in this issue.');
}

export function definedTerms(entries) {
  const rows = entries
    .filter((e) => e.data.status === 'approved' && e.data.category === 'defined-term')
    .sort(byWord)
    .map(({ data }) => [`**${data.word}**`, data.part_of_speech, data.meaning, firstExample(data, 'approved')]);
  return table(['Term', 'Part of speech', 'Meaning', 'Example'], rows, 'No defined terms in this issue.');
}

export function notApproved(entries) {
  const rows = entries
    .filter((e) => e.data.status === 'not-approved')
    .sort(byWord)
    .map(({ data }) => [data.word, data.part_of_speech, `**${data.alternative}**`, firstExample(data, 'not_approved')]);
  return table(['Not approved', 'Part of speech', 'Use instead', 'Not-approved example'], rows, 'No words in this list in this issue.');
}

export function concordance(entries) {
  const rows = [];
  for (const { data } of entries.filter((e) => e.data.category === 'defined-term').sort(byWord)) {
    for (const m of Array.isArray(data.mappings) ? data.mappings : []) {
      rows.push([`**${data.word}**`, m.source, m.ref, m.relationship?.replace(/-/g, ' '), m.note]);
    }
  }
  return table(['Term', 'Source', 'Reference', 'Relationship', 'Reason'], rows, 'No mappings in this issue.');
}

export const GENERATORS = {
  'approved-words': approvedWords,
  'defined-terms': definedTerms,
  'not-approved': notApproved,
  concordance,
};

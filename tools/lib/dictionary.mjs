import { readdirSync, readFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import { splitFrontmatter } from './frontmatter.mjs';

export const PARTS_OF_SPEECH = ['noun', 'verb', 'adjective', 'adverb', 'preposition', 'conjunction', 'pronoun', 'article'];
export const STATUSES = ['approved', 'not-approved'];
export const CATEGORIES = ['general', 'defined-term'];
export const RELATIONSHIPS = ['equal', 'subset-of', 'superset-of', 'intersects-with', 'not-related'];

export function slugify(word) {
  return String(word).trim().toLowerCase().replace(/\s+/g, '-');
}

function normalizeMeaning(meaning) {
  return String(meaning).trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.\s]+$/, '');
}

export function loadDictionary(dir) {
  let files;
  try {
    files = readdirSync(dir).filter((f) => f.endsWith('.md')).sort();
  } catch (err) {
    if (err.code === 'ENOENT') return { entries: [], parseErrors: [] };
    throw err;
  }
  const entries = [];
  const parseErrors = [];
  for (const file of files) {
    const path = join(dir, file);
    try {
      const { data } = splitFrontmatter(readFileSync(path, 'utf8'));
      entries.push({ file: basename(file), data: data ?? {} });
    } catch (err) {
      parseErrors.push({ file: basename(file), message: `cannot parse frontmatter: ${err.message}` });
    }
  }
  return { entries, parseErrors };
}

export function validateDictionary({ entries, parseErrors = [] }) {
  const errors = [...parseErrors];
  const warnings = [];
  const err = (file, message) => errors.push({ file, message });
  const warn = (file, message) => warnings.push({ file, message });

  const byWord = new Map();
  for (const { file, data } of entries) {
    const word = data.word;
    if (typeof word !== 'string' || word.trim() === '') {
      err(file, 'missing "word"');
      continue;
    }
    const key = word.trim().toLowerCase();
    if (byWord.has(key)) {
      err(file, `rule 1 (one word, one entry): "${word}" is also in ${byWord.get(key).file}`);
    } else {
      byWord.set(key, { file, data });
    }
    if (`${slugify(word)}.md` !== file) {
      err(file, `file name must be "${slugify(word)}.md"`);
    }
  }

  const byMeaning = new Map();
  for (const { file, data } of entries) {
    if (typeof data.word !== 'string') continue;
    const { word, status, part_of_speech: pos } = data;

    if (!STATUSES.includes(status)) {
      err(file, `"status" must be one of: ${STATUSES.join(', ')}`);
      continue;
    }
    if (Array.isArray(pos)) {
      err(file, 'rule 4 (one part of speech): "part_of_speech" must be one value, not a list');
    } else if (!PARTS_OF_SPEECH.includes(pos)) {
      err(file, `"part_of_speech" must be one of: ${PARTS_OF_SPEECH.join(', ')}`);
    }

    if (status === 'approved') {
      if (Array.isArray(data.meaning)) {
        err(file, 'rule 2 (one word, one meaning): "meaning" must be one text, not a list');
      } else if (typeof data.meaning !== 'string' || data.meaning.trim() === '') {
        err(file, 'rule 2 (one word, one meaning): an approved word needs a "meaning"');
      } else {
        const m = normalizeMeaning(data.meaning);
        if (byMeaning.has(m)) {
          err(file, `rule 3 (one meaning, one word): "${word}" has the same meaning as "${byMeaning.get(m)}"`);
        } else {
          byMeaning.set(m, word);
        }
      }
      if (!CATEGORIES.includes(data.category)) {
        err(file, `"category" must be one of: ${CATEGORIES.join(', ')}`);
      }
      if (data.alternative != null) {
        err(file, 'an approved word cannot have an "alternative"');
      }
      if (data.category === 'defined-term' && (!Array.isArray(data.mappings) || data.mappings.length === 0)) {
        warn(file, 'a defined term has no "mappings" yet');
      }
    } else {
      if (data.meaning != null) {
        err(file, 'a word that is not approved cannot have a "meaning"; give an "alternative"');
      }
      const alt = data.alternative;
      if (typeof alt !== 'string' || alt.trim() === '') {
        err(file, 'rule 5: a word that is not approved needs an "alternative"');
      } else {
        const target = byWord.get(alt.trim().toLowerCase());
        if (!target) {
          err(file, `rule 5: the alternative "${alt}" is not in the dictionary`);
        } else if (target.data.status !== 'approved') {
          err(file, `rule 5: the alternative "${alt}" is not an approved word`);
        }
      }
    }

    if (data.mappings != null) {
      if (!Array.isArray(data.mappings)) {
        err(file, '"mappings" must be a list');
      } else {
        data.mappings.forEach((m, i) => {
          if (!m || typeof m !== 'object') return err(file, `mapping ${i + 1} must be a map`);
          if (!m.source) err(file, `mapping ${i + 1}: missing "source"`);
          if (!m.ref) err(file, `mapping ${i + 1}: missing "ref"`);
          if (!RELATIONSHIPS.includes(m.relationship)) {
            err(file, `rule 6: mapping ${i + 1} "relationship" must be one of: ${RELATIONSHIPS.join(', ')}`);
          }
        });
      }
    }
  }

  return { errors, warnings };
}

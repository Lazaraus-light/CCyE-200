// Minimal, dependency-free parser for the YAML subset used in CCyE-200 frontmatter:
// scalars, quoted strings, nested maps, lists of scalars and lists of maps.

export function splitFrontmatter(text) {
  const normalized = text.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) return { data: {}, raw: '', body: normalized };
  return { data: parseYaml(match[1]), raw: match[1], body: match[2] };
}

function stripComment(line) {
  let quote = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) {
      if (c === '\\' && quote === '"') { i++; continue; }
      if (c === quote) quote = null;
    } else if (c === '"' || c === "'") {
      quote = c;
    } else if (c === '#' && (i === 0 || /\s/.test(line[i - 1]))) {
      return line.slice(0, i);
    }
  }
  return line;
}

function parseScalar(value) {
  const v = value.trim();
  if (v === '') return null;
  if (v.startsWith('"') && v.endsWith('"') && v.length >= 2) {
    return v.slice(1, -1).replace(/\\"/g, '"').replace(/\\n/g, '\n').replace(/\\\\/g, '\\');
  }
  if (v.startsWith("'") && v.endsWith("'") && v.length >= 2) {
    return v.slice(1, -1).replace(/''/g, "'");
  }
  if (v.startsWith('[') && v.endsWith(']')) {
    const inner = v.slice(1, -1).trim();
    return inner === '' ? [] : inner.split(',').map((s) => parseScalar(s));
  }
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (v === 'null' || v === '~') return null;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  return v;
}

function tokenize(text) {
  return text
    .split('\n')
    .map((line, index) => ({ raw: stripComment(line).replace(/\s+$/, ''), lineNo: index + 1 }))
    .filter((l) => l.raw.trim() !== '')
    .map((l) => ({ indent: l.raw.match(/^ */)[0].length, content: l.raw.trim(), lineNo: l.lineNo }));
}

export function parseYaml(text) {
  const lines = tokenize(text);
  const [value] = parseBlock(lines, 0, lines.length ? lines[0].indent : 0);
  return value ?? {};
}

function parseBlock(lines, start, indent) {
  if (start >= lines.length) return [null, start];
  return lines[start].content.startsWith('- ') || lines[start].content === '-'
    ? parseList(lines, start, indent)
    : parseMap(lines, start, indent);
}

function splitKey(content, lineNo) {
  const m = content.match(/^([^:]+?):(?:\s+(.*)|)$/);
  if (!m) throw new Error(`Line ${lineNo}: expected "key: value", found "${content}"`);
  return [m[1].trim(), m[2] ?? ''];
}

function parseMap(lines, start, indent) {
  const result = {};
  let i = start;
  while (i < lines.length && lines[i].indent === indent && !lines[i].content.startsWith('- ')) {
    const [key, rest] = splitKey(lines[i].content, lines[i].lineNo);
    i++;
    if (rest.trim() !== '') {
      result[key] = parseScalar(rest);
    } else if (i < lines.length && lines[i].indent > indent) {
      const [child, next] = parseBlock(lines, i, lines[i].indent);
      result[key] = child;
      i = next;
    } else if (i < lines.length && lines[i].indent === indent && lines[i].content.startsWith('- ')) {
      const [child, next] = parseList(lines, i, indent);
      result[key] = child;
      i = next;
    } else {
      result[key] = null;
    }
  }
  if (i < lines.length && lines[i].indent > indent) {
    throw new Error(`Line ${lines[i].lineNo}: unexpected indentation`);
  }
  return [result, i];
}

function parseList(lines, start, indent) {
  const result = [];
  let i = start;
  while (i < lines.length && lines[i].indent === indent && (lines[i].content.startsWith('- ') || lines[i].content === '-')) {
    const itemText = lines[i].content === '-' ? '' : lines[i].content.slice(2);
    const itemIndent = indent + 2;
    i++;
    if (itemText.trim() === '') {
      if (i < lines.length && lines[i].indent > indent) {
        const [child, next] = parseBlock(lines, i, lines[i].indent);
        result.push(child);
        i = next;
      } else {
        result.push(null);
      }
    } else if (/^[^"'\[][^:]*:(\s|$)/.test(itemText)) {
      // A map inside a list: the first key is on the "- " line.
      const synthetic = [{ indent: itemIndent, content: itemText.trim(), lineNo: lines[i - 1].lineNo }];
      let j = i;
      while (j < lines.length && lines[j].indent >= itemIndent) {
        synthetic.push(lines[j]);
        j++;
      }
      const [child] = parseMap(synthetic, 0, itemIndent);
      result.push(child);
      i = j;
    } else {
      result.push(parseScalar(itemText));
    }
  }
  return [result, i];
}

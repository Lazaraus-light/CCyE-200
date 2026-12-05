export const RELEASE_LABELS = ['release:patch', 'release:minor', 'release:major', 'release:none'];

export function parseVersion(tag) {
  if (tag == null || String(tag).trim() === '') return [0, 0, 0];
  const m = String(tag).trim().match(/^v?(\d+)\.(\d+)\.(\d+)$/);
  if (!m) throw new Error(`"${tag}" is not a version tag (expected v1.2.3)`);
  return m.slice(1).map(Number);
}

// Returns the one release label of a pull request, or throws a message for the author.
export function releaseLabel(labels) {
  const found = labels.filter((l) => RELEASE_LABELS.includes(l));
  if (found.length !== 1) {
    throw new Error(`a pull request needs exactly one of these labels: ${RELEASE_LABELS.join(', ')} (found: ${found.join(', ') || 'none'})`);
  }
  return found[0];
}

// Returns the next version ("0.1.0", no "v"), or null for release:none.
export function nextVersion(latestTag, label) {
  const [major, minor, patch] = parseVersion(latestTag);
  switch (label) {
    case 'release:none':
      return null;
    case 'release:patch':
      return `${major}.${minor}.${patch + 1}`;
    case 'release:minor':
      return `${major}.${minor + 1}.0`;
    case 'release:major':
      if (major === 0) {
        throw new Error('CCyE-200 is on 0.x until the first complete issue: use release:minor, not release:major');
      }
      return `${major + 1}.0.0`;
    default:
      throw new Error(`unknown release label "${label}"`);
  }
}

export function issueStatus(version) {
  if (!version || version.includes('-')) return 'Working draft';
  return parseVersion(version)[0] === 0 ? 'Draft' : 'Released';
}

#!/usr/bin/env node
// Prints the next issue number. Prints nothing for release:none. Exit code 1 on a bad label.
// Usage: node tools/next-version.mjs <latest-tag or ""> <comma-separated PR labels>

import { nextVersion, releaseLabel } from './lib/version.mjs';

const [latestTag = '', labels = ''] = process.argv.slice(2);
try {
  const label = releaseLabel(labels.split(',').map((l) => l.trim()).filter(Boolean));
  const version = nextVersion(latestTag, label);
  if (version) console.log(version);
} catch (err) {
  console.error(`error: ${err.message}`);
  process.exit(1);
}

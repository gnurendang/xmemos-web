// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import fs from 'node:fs';
import path from 'node:path';

const MODE = process.argv[2] ?? '--check';
if (MODE !== '--check' && MODE !== '--add') {
  console.error('Usage: node scripts/license-markup.mjs <--check | --add>');
  process.exit(1);
}

const SPDX_TOKEN = 'SPDX-License-Identifier: AGPL-3.0-or-later';
const IGNORED_DIRS = new Set(['node_modules', 'dist', '.astro', '.vercel', '.netlify', '.git', 'coverage']);

const ASTRO_HEADER = [
  '// Xmemos — Official Website',
  '// Copyright (C) 2026 Xmemos Contributors',
  '// SPDX-License-Identifier: AGPL-3.0-or-later',
].join('\n');

const SVELTE_HEADER = [
  '<!--',
  '  Xmemos — Official Website',
  '  Copyright (C) 2026 Xmemos Contributors',
  '  SPDX-License-Identifier: AGPL-3.0-or-later',
  '-->',
].join('\n');

function walk(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, results);
    } else if (entry.name.endsWith('.astro') || entry.name.endsWith('.svelte')) {
      results.push(full);
    }
  }
  return results;
}

const files = walk(process.cwd());
const missing = [];

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  if (content.slice(0, 600).includes(SPDX_TOKEN)) {
    continue;
  }

  if (MODE === '--check') {
    missing.push(path.relative(process.cwd(), file));
    continue;
  }

  let updated = content;
  if (file.endsWith('.astro')) {
    if (content.startsWith('---\n')) {
      updated = `---\n${ASTRO_HEADER}\n\n${content.slice(4)}`;
    } else {
      updated = `---\n${ASTRO_HEADER}\n---\n${content}`;
    }
  } else if (file.endsWith('.svelte')) {
    updated = `${SVELTE_HEADER}\n${content}`;
  }

  fs.writeFileSync(file, updated, 'utf8');
  console.log(`[license-markup] Injected SPDX header -> ${path.relative(process.cwd(), file)}`);
}

if (MODE === '--check' && missing.length > 0) {
  console.error('[license-markup] Missing SPDX AGPL-3.0-or-later header in:');
  for (const m of missing) {
    console.error(`  - ${m}`);
  }
  process.exit(1);
}

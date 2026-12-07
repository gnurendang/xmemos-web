// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Ensures dependencies are installed and up-to-date before `pnpm dev` starts.
 * Skips immediately (< 5ms) when `node_modules/.modules.yaml` is newer than
 * `package.json` and `pnpm-lock.yaml`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const rootDir = process.cwd();
const modulesMarker = path.join(rootDir, 'node_modules', '.modules.yaml');
const watchFiles = [
  path.join(rootDir, 'package.json'),
  path.join(rootDir, 'pnpm-lock.yaml'),
];

function needsInstall() {
  if (!fs.existsSync(modulesMarker)) {
    return true;
  }

  const markerMtime = fs.statSync(modulesMarker).mtimeMs;
  for (const file of watchFiles) {
    if (fs.existsSync(file) && fs.statSync(file).mtimeMs > markerMtime) {
      return true;
    }
  }
  return false;
}

if (needsInstall()) {
  console.log('[ensure-deps] Dependencies missing or out of date — running `pnpm install`...');
  const pnpmCmd = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
  const result = spawnSync(pnpmCmd, ['install'], {
    cwd: rootDir,
    stdio: 'inherit',
  });

  if (result.error) {
    console.error('[ensure-deps] Failed to invoke pnpm:', result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

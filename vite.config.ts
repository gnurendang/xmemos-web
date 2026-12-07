// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { defineConfig, type UserConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

/**
 * Single Source of Truth Vite 8 configuration.
 * Imported by `astro.config.ts` so plugins are registered once without duplication.
 */
export const viteConfig: UserConfig = {
  plugins: [tailwindcss()],
  server: {
    host: true,
  },
  build: {
    target: 'es2022',
    cssMinify: 'lightningcss',
    sourcemap: false,
  },
};

export default defineConfig(viteConfig);

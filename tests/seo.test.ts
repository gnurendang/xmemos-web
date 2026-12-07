// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { FAQ_ITEMS } from '../src/config/faq.ts';
import { SITE } from '../src/config/site.ts';
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildSoftwareApplicationSchema,
  buildWebSiteSchema,
  serializeJsonLd,
} from '../src/lib/seo/jsonld.ts';

describe('SEO JSON-LD Structured Data Builders', () => {
  it('escapes script-closing sequences safely in serializeJsonLd', () => {
    const raw = serializeJsonLd({
      '@type': 'WebSite',
      name: 'Test </script><script>alert(1)</script>',
    });
    assert.equal(raw.includes('</script>'), false);
    assert.equal(raw.includes('\\u003c/script\\u003e'), true);
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    assert.equal(parsed['@context'], 'https://schema.org');
  });

  it('builds valid SoftwareApplication schema for Xmemos FOSS release', () => {
    const schema = buildSoftwareApplicationSchema({ softwareVersion: 'v1.0.2' });
    assert.equal(schema['@type'], 'SoftwareApplication');
    assert.equal(schema.name, SITE.name);
    assert.equal(schema.softwareVersion, 'v1.0.2');
    assert.equal(schema.applicationCategory, 'ProductivityApplication');
    assert.equal(schema.operatingSystem, 'Android, GNU/Linux, Windows, macOS');
    assert.equal(schema.isAccessibleForFree, true);
    assert.equal(schema.license, 'https://www.gnu.org/licenses/agpl-3.0.en.html');
    assert.equal(schema.downloadUrl, 'https://xmemos.unix.my.id/download');
    assert.equal(
      schema.screenshot,
      'https://xmemos.unix.my.id/images/xmemos-home.webp',
    );
  });

  it('builds valid WebSite, FAQPage, and BreadcrumbList schemas', () => {
    const website = buildWebSiteSchema();
    assert.equal(website['@type'], 'WebSite');
    assert.equal(website.url, 'https://xmemos.unix.my.id/');

    const faq = buildFaqSchema(FAQ_ITEMS);
    assert.equal(faq['@type'], 'FAQPage');
    assert.equal(Array.isArray(faq.mainEntity), true);
    assert.equal((faq.mainEntity as unknown[]).length, FAQ_ITEMS.length);

    const crumbs = buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Download', path: '/download' },
    ]);
    assert.equal(crumbs['@type'], 'BreadcrumbList');
    const items = crumbs.itemListElement as Array<{ position: number; item: string }>;
    assert.equal(items[0]?.item, 'https://xmemos.unix.my.id/');
    assert.equal(items[1]?.item, 'https://xmemos.unix.my.id/download');
  });
});

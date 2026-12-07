// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { SITE } from '../../config/site.ts';
import type { FaqItem } from '../../config/faq.ts';

export type JsonLdNode = Readonly<Record<string, unknown>>;

export interface BreadcrumbItem {
  readonly name: string;
  readonly path: string;
}

export interface SoftwareAppSchemaOptions {
  readonly siteUrl?: string;
  readonly softwareVersion?: string;
}

/**
 * Safely serializes a Schema.org JSON-LD object or graph array for inline `<script type="application/ld+json">`.
 * Escapes `<`, `>`, `&`, and JS line separators so embedded text can never break out of `<script>`.
 */
export function serializeJsonLd(data: JsonLdNode | readonly JsonLdNode[]): string {
  const payload = Array.isArray(data)
    ? {
        '@context': 'https://schema.org',
        '@graph': data,
      }
    : {
        '@context': 'https://schema.org',
        ...data,
      };

  return JSON.stringify(payload)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function buildWebSiteSchema(siteUrl: string = SITE.url): JsonLdNode {
  return {
    '@type': 'WebSite',
    name: SITE.name,
    url: new URL('/', siteUrl).toString(),
    description: SITE.description,
    inLanguage: 'en',
  };
}

export function buildSoftwareApplicationSchema(
  options: SoftwareAppSchemaOptions = {},
): JsonLdNode {
  const siteUrl = options.siteUrl ?? SITE.url;
  const screenshotUrl = new URL(SITE.ogImage, siteUrl).toString();
  const downloadUrl = new URL('/download', siteUrl).toString();

  const schema: Record<string, unknown> = {
    '@type': 'SoftwareApplication',
    name: SITE.name,
    description: SITE.description,
    url: new URL('/', siteUrl).toString(),
    downloadUrl,
    applicationCategory: 'ProductivityApplication',
    operatingSystem: 'Android, GNU/Linux, Windows, macOS',
    isAccessibleForFree: true,
    license: SITE.licenseUrl,
    screenshot: screenshotUrl,
    sameAs: [SITE.repoUrl],
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  if (options.softwareVersion && options.softwareVersion.trim().length > 0) {
    schema.softwareVersion = options.softwareVersion.trim();
  }

  return schema;
}

export function buildFaqSchema(items: readonly FaqItem[]): JsonLdNode {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.paragraphs.join(' '),
      },
    })),
  };
}

export function buildBreadcrumbSchema(
  items: readonly BreadcrumbItem[],
  siteUrl: string = SITE.url,
): JsonLdNode {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: new URL(item.path, siteUrl).toString(),
    })),
  };
}

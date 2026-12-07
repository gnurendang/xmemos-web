// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { neon } from '@neondatabase/serverless';
import type { Config } from '@netlify/functions';
import { validateMetricPayload } from '../../src/lib/metrics/schema.ts';

const MAX_BODY_BYTES = 256;

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  }

  // Reject cross-site spam requests when Sec-Fetch-Site header is present.
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    return new Response(null, { status: 403 });
  }

  const rawText = await request.text();
  if (rawText.length === 0 || rawText.length > MAX_BODY_BYTES) {
    return new Response(null, { status: 400 });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return new Response(null, { status: 400 });
  }

  const payload = validateMetricPayload(parsed);
  if (!payload) {
    return new Response(null, { status: 400 });
  }

  // Supports both Netlify DB (`NETLIFY_DATABASE_URL`) and standalone Neon (`DATABASE_URL`).
  const dbUrl = process.env.NETLIFY_DATABASE_URL ?? process.env.DATABASE_URL;
  if (!dbUrl) {
    return new Response(null, { status: 204 });
  }

  try {
    const sql = neon(dbUrl);
    await sql`
      INSERT INTO daily_metrics (day, event_type, label, count)
      VALUES (CURRENT_DATE, ${payload.event}, ${payload.label}, 1)
      ON CONFLICT (day, event_type, label)
      DO UPDATE SET count = daily_metrics.count + 1
    `;
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 500 });
  }
}

export const config: Config = {
  path: '/api/metrics',
};

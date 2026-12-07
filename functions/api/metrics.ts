// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { neon } from '@neondatabase/serverless';
import { validateMetricPayload } from '../../src/lib/metrics/schema.ts';

interface CloudflarePagesEnv {
  readonly DATABASE_URL?: string;
}

interface CloudflarePagesContext {
  readonly request: Request;
  readonly env: CloudflarePagesEnv;
}

const MAX_BODY_BYTES = 256;

export async function onRequestPost(context: CloudflarePagesContext): Promise<Response> {
  const { request, env } = context;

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

  const dbUrl = env.DATABASE_URL;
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

export function onRequest(): Response {
  return new Response(null, { status: 405, headers: { Allow: 'POST' } });
}

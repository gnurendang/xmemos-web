-- Xmemos — Official Website
-- Copyright (C) 2026 Xmemos Contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later
--
-- Anonymous daily aggregate metrics table for Neon PostgreSQL.
-- Stores ZERO personal data (no IP addresses, no User-Agent, no cookies).

CREATE TABLE IF NOT EXISTS daily_metrics (
  day        DATE    NOT NULL,
  event_type TEXT    NOT NULL,
  label      TEXT    NOT NULL,
  count      BIGINT  NOT NULL DEFAULT 1,
  PRIMARY KEY (day, event_type, label)
);

CREATE INDEX IF NOT EXISTS idx_daily_metrics_day
  ON daily_metrics (day DESC);

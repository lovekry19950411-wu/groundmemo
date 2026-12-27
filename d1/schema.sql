-- GroundMemo D1 schema (free配套第3件, 2026-12-25, worker 0.15.6)
-- Binding name in the Worker: DB. KV binding TRACKER stays for claim files
-- (claim:402index / claim:handora) and as fallback when DB is not bound.
-- Ledger tables keep typed columns (for SQL reconciliation) plus `data`,
-- the exact JSON object shape the KV ledger used, so API responses are
-- byte-compatible with the KV era. The adapter writes both from one object.
-- Apply (after deploy pipeline is ready, NOT done yet):
--   wrangler d1 execute groundmemo-ledger --remote --file=d1/schema.sql

-- Buyer funnel counters: one row per Taipei day / shop kind / stage.
-- Written with atomic UPSERT (count = count + 1), no read-modify-write race.
-- KV equivalent: funnel:<YYYY-MM-DD>:<stage>:<kind>
CREATE TABLE IF NOT EXISTS counters (
  day        TEXT    NOT NULL,              -- Asia/Taipei YYYY-MM-DD
  kind       TEXT    NOT NULL,              -- shop kind, e.g. prediction
  stage      TEXT    NOT NULL,              -- free | quote | settled | credit
  count      INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT,
  PRIMARY KEY (day, kind, stage)
);
CREATE INDEX IF NOT EXISTS idx_counters_day ON counters (day);

-- Earn-page tracker: aggregate counts per whitelisted event name only
-- (no cookies/IP/UA/wallet, same privacy shape as KV). Aggregate rows,
-- not one row per event, so write volume stays 1 row per event name.
-- KV equivalent: count:<event>
CREATE TABLE IF NOT EXISTS tracker_events (
  event      TEXT    PRIMARY KEY,           -- page_view | earn_check | ...
  count      INTEGER NOT NULL DEFAULT 0,
  first_seen TEXT,
  updated_at TEXT
);

-- Small key/value meta (e.g. tracker "since"). KV equivalent: since
CREATE TABLE IF NOT EXISTS meta (
  key   TEXT PRIMARY KEY,
  value TEXT
);

-- Referral ledger: 30% of settled calls accrues to the referrer wallet.
-- KV equivalent: ref:<wallet> -> {referrer,calls,gross_usd,accrued_usd,
-- paid_out_usd,last_tx,updated_at}
CREATE TABLE IF NOT EXISTS referral_ledger (
  referrer     TEXT PRIMARY KEY,            -- lowercase 0x wallet
  calls        INTEGER NOT NULL DEFAULT 0,
  gross_usd    REAL    NOT NULL DEFAULT 0,
  accrued_usd  REAL    NOT NULL DEFAULT 0,
  paid_out_usd REAL    NOT NULL DEFAULT 0,
  last_tx      TEXT,
  updated_at   TEXT,
  data         TEXT    NOT NULL             -- exact KV-era JSON shape
);

-- Free-credit ledger (money-adjacent: 20 trial calls per airdrop wallet).
-- KV equivalent: credit:<wallet> -> {wallet,eligible,total,used,source,
-- updated_at[,remaining]}
CREATE TABLE IF NOT EXISTS credit_ledger (
  wallet     TEXT PRIMARY KEY,              -- lowercase 0x wallet
  eligible   INTEGER NOT NULL DEFAULT 0,    -- 0/1
  total      INTEGER NOT NULL DEFAULT 0,
  used       INTEGER NOT NULL DEFAULT 0,
  remaining  INTEGER NOT NULL DEFAULT 0,    -- max(0, total-used), kept in sync by adapter
  source     TEXT,
  updated_at TEXT,
  data       TEXT NOT NULL                  -- exact KV-era JSON shape
);

-- GMEMO airdrop opt-in entries. One entry per wallet/email/X handle,
-- enforced by UNIQUE constraints (KV used 3 extra index keys for this).
-- KV equivalent: airdrop:entry:<wallet> + airdrop:wallet:/email:/x: indexes
CREATE TABLE IF NOT EXISTS airdrop_entries (
  wallet                 TEXT PRIMARY KEY,  -- lowercase 0x wallet
  email                  TEXT NOT NULL UNIQUE,
  x_handle               TEXT NOT NULL UNIQUE,  -- stored with leading @, as in KV JSON
  role                   TEXT,              -- developer | agent_user | community
  repost_url             TEXT,
  endpoint               TEXT,
  referrer               TEXT,
  updates_opt_in         INTEGER NOT NULL DEFAULT 0,
  consent_no_pool_no_return INTEGER NOT NULL DEFAULT 0,
  created_at             TEXT,
  status                 TEXT,              -- pending_review
  data                   TEXT NOT NULL      -- exact KV-era JSON shape
);
CREATE INDEX IF NOT EXISTS idx_airdrop_entries_status ON airdrop_entries (status);

-- First-time external payers auto-recorded for airdrop review.
-- KV equivalent: airdrop_candidate:<wallet> -> {wallet,first_seen,
-- first_kind,first_tx,status}
CREATE TABLE IF NOT EXISTS airdrop_candidates (
  wallet     TEXT PRIMARY KEY,              -- lowercase 0x wallet
  first_seen TEXT,
  first_kind TEXT,
  first_tx   TEXT,
  status     TEXT,                          -- pending_airdrop_review
  data       TEXT NOT NULL                  -- exact KV-era JSON shape
);
CREATE INDEX IF NOT EXISTS idx_airdrop_candidates_status ON airdrop_candidates (status);

-- payment-identifier idempotency cache (replay returns cached response,
-- same id + different fingerprint is 409). KV used expirationTtl=900;
-- D1 has no TTL, so expiry is explicit and checked on read.
-- KV equivalent: payid:<id> -> {fingerprint,body,receipt}
CREATE TABLE IF NOT EXISTS payid_cache (
  id          TEXT PRIMARY KEY,             -- payment-identifier id
  fingerprint TEXT NOT NULL,
  body        TEXT NOT NULL,                -- JSON response body
  receipt     TEXT,                         -- JSON receipt
  created_at  INTEGER NOT NULL,             -- unix seconds
  expires_at  INTEGER NOT NULL              -- unix seconds, created_at + 900
);
CREATE INDEX IF NOT EXISTS idx_payid_cache_expires ON payid_cache (expires_at);

-- Launch official-address registry (2026-12-27, worker 0.23.0): stored in
-- the meta table above as launchreg:<chain>:<token> and
-- launchreg:symbol:<SYMBOL> JSON values (no new table; writes only on
-- registration). Verified entries require on-chain registrant proof.

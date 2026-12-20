// Tables for the cookie-free visit counter (lib/visits.ts). Additive only: every statement is "if not exists".
// lib/db.ts runs it on first use; db/migrations/2026-12-21-visits.sql is the same SQL for running by hand
// (test/schema.test.mjs keeps them equal). No raw IP address is stored anywhere: visitor_hashes holds one-way codes
// that change every day and are deleted after 35 days.
export const VISITS_SCHEMA = `
create table if not exists visits_daily (
  day date primary key,
  views integer not null default 0,
  visitors integer not null default 0
);
create table if not exists visitor_hashes (
  day date not null,
  hash text not null,
  primary key (day, hash)
);
`;

-- OGP visit counter: daily page views and visitors, cookie-free (lib/visits-schema.ts). No raw IP addresses.
-- Additive only ("if not exists"); safe to run more than once. The site also runs it itself on first use.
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

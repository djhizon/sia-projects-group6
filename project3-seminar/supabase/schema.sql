-- TEMPLATE: run this in Supabase > SQL Editor when you set up Supabase.
-- Mirrors the local SQLite "participants" table in app.py.
create table if not exists public.participants (
  id            bigint generated always as identity primary key,
  ticket_code   text unique not null,
  token         text unique not null,
  full_name     text not null,
  email         text unique not null,
  organization  text not null,
  contact       text not null,
  position      text,
  qr_file       text,
  email_status  text default 'pending',
  email_error   text,
  registered_at timestamptz not null default now(),
  checked_in    boolean default false,
  checked_in_at timestamptz
);

-- Row Level Security is ON: with no policies, the public "anon" key can read
-- or write nothing (attendee emails/phones stay private). The server should use
-- the service_role key, which bypasses RLS.
-- TODO: add policies only if a browser/client ever needs direct access.
alter table public.participants enable row level security;

-- TODO: create a PRIVATE Storage bucket named "qrcodes" (Storage > New bucket,
-- leave "Public bucket" unchecked) and serve QR images through signed URLs.

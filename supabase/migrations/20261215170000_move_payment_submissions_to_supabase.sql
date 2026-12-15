create table if not exists public.payment_submissions (
  id uuid primary key default gen_random_uuid(),
  uid text not null,
  email text not null default '',
  amount integer not null check (amount = 50000),
  currency text not null check (currency = 'NGN'),
  method text not null check (method = 'OPay'),
  account_number text not null check (account_number = '8061793658'),
  account_name text not null check (account_name = 'Victor Emeka Ottoh'),
  transaction_reference text not null check (length(trim(transaction_reference)) between 5 and 100),
  receipt_path text not null,
  receipt_provider text not null default 'supabase' check (receipt_provider = 'supabase'),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  submitted_at timestamptz not null default now(),
  admin_note text,
  reviewed_at timestamptz,
  reviewed_by text
);
create index if not exists payment_submissions_status_submitted_idx
  on public.payment_submissions (status, submitted_at desc);
create index if not exists payment_submissions_uid_idx
  on public.payment_submissions (uid);
alter table public.payment_submissions enable row level security;
revoke all on public.payment_submissions from anon, authenticated;
grant all on public.payment_submissions to service_role;

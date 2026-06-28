create extension if not exists pgcrypto;

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  status text not null default 'pending',
  product_slug text not null,
  baray_intent_id text unique,
  baray_bank_code text,
  download_token text not null unique default encode(gen_random_bytes(24), 'hex'),
  license_key text not null unique default ('EA-' || upper(substr(encode(gen_random_bytes(8), 'hex'), 1, 8))),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.purchases enable row level security;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists purchases_set_updated_at on public.purchases;
create trigger purchases_set_updated_at
before update on public.purchases
for each row
execute function public.set_updated_at();

create index if not exists purchases_product_slug_created_at_idx
on public.purchases (product_slug, created_at desc);

create index if not exists purchases_product_slug_status_idx
on public.purchases (product_slug, status);

create index if not exists purchases_product_slug_email_idx
on public.purchases (product_slug, email);

insert into storage.buckets (id, name, public)
values ('ea-bot-files', 'ea-bot-files', false)
on conflict (id) do nothing;

-- Keep the bucket private. The Next.js server uses SUPABASE_SERVICE_ROLE_KEY
-- to generate short-lived signed URLs after a paid purchase is found.

create table if not exists public.bots (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  version text not null default 'v1.0',
  description text not null default '',
  file_path text not null,
  proof_notes text not null default '',
  proof_image_path text,
  price_amount integer not null default 14900,
  stripe_price_id text,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.bots enable row level security;

drop trigger if exists bots_set_updated_at on public.bots;
create trigger bots_set_updated_at
before update on public.bots
for each row
execute function public.set_updated_at();

create index if not exists bots_status_idx on public.bots (status);
create index if not exists bots_slug_idx on public.bots (slug);

create table if not exists public.indicators (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  version text not null default 'v1.0',
  description text not null default '',
  file_path text not null,
  proof_notes text not null default '',
  proof_image_path text,
  price_amount integer not null default 0,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.indicators enable row level security;

drop trigger if exists indicators_set_updated_at on public.indicators;
create trigger indicators_set_updated_at
before update on public.indicators
for each row
execute function public.set_updated_at();

create index if not exists indicators_status_idx on public.indicators (status);
create index if not exists indicators_slug_idx on public.indicators (slug);

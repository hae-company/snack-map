create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.spots (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category_id uuid not null references public.categories(id) on delete restrict,
  address text not null,
  lat double precision not null,
  lng double precision not null,
  rating numeric(2, 1) not null default 0,
  price text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  spot_id uuid not null references public.spots(id) on delete cascade,
  author text not null,
  rating numeric(2, 1) not null,
  comment text not null,
  created_at timestamptz not null default now()
);

create index if not exists reviews_spot_id_idx on public.reviews(spot_id);
create index if not exists spots_category_id_idx on public.spots(category_id);
create extension if not exists "pgcrypto";

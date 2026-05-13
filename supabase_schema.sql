-- ============================================================
-- TECH-INSIDE Madagascar - Schema Supabase
-- Executez ce SQL dans Supabase -> SQL Editor
-- ============================================================

-- 1. UTILISATEURS
create table if not exists users (
  id bigint generated always as identity primary key,
  email text unique not null,
  password text not null,
  name text not null,
  role text not null default 'client' check (role in ('admin','vendeur','client')),
  avatar text,
  shop_name text default '',
  phone text default '',
  city text default 'Antananarivo',
  banned boolean default false,
  created_at timestamptz default now()
);

-- Admin par defaut (password: Admin@2024)
insert into users (email, password, name, role, avatar)
values ('admin@techinside.mg', 'Admin@2024', 'Admin TECH-INSIDE', 'admin', 'AD')
on conflict (email) do nothing;

-- 2. PRODUITS
create table if not exists products (
  id bigint generated always as identity primary key,
  vendeur_id bigint references users(id) on delete cascade,
  name text not null,
  description text default '',
  price numeric not null default 0,
  original_price numeric default 0,
  category text default '',
  brand text default '',
  condition text default 'Neuf',
  color text default '',
  warranty text default '',
  stock integer not null default 0,
  sold integer default 0,
  rating numeric default 0,
  reviews integer default 0,
  image text default '',
  created_at timestamptz default now()
);

-- 3. COMMANDES
create table if not exists orders (
  id text primary key,
  client_id bigint references users(id) on delete set null,
  client_name text,
  items jsonb not null default '[]',
  subtotal numeric default 0,
  livraison numeric default 0,
  total numeric not null default 0,
  adresse jsonb default '{}',
  payment text default 'paiement a la livraison',
  status text default 'en attente' check (status in ('en attente','en cours','livre','annule')),
  created_at timestamptz default now(),
  date text
);

-- 4. PAIEMENTS ABONNEMENTS
create table if not exists payments (
  id bigint generated always as identity primary key,
  user_id bigint references users(id) on delete cascade,
  amount numeric not null default 100000,
  note text default 'Abonnement mensuel 100 000 Ar',
  status text default 'valide' check (status in ('valide','annule')),
  valid_until timestamptz,
  created_at timestamptz default now()
);

-- ============================================================
-- SECURITE : Row Level Security (optionnel mais recommande)
-- ============================================================

-- Activer RLS sur toutes les tables
alter table users enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
alter table payments enable row level security;

-- Politique : service role peut tout faire (utilise par le backend)
create policy "Service role acces complet users" on users for all using (true) with check (true);
create policy "Service role acces complet products" on products for all using (true) with check (true);
create policy "Service role acces complet orders" on orders for all using (true) with check (true);
create policy "Service role acces complet payments" on payments for all using (true) with check (true);

-- ============================================================
-- STORAGE : Bucket pour les images produits
-- ============================================================
-- Dans Supabase -> Storage -> New bucket -> "products" -> Public: true
-- Ou executez:
-- insert into storage.buckets (id, name, public) values ('products', 'products', true);

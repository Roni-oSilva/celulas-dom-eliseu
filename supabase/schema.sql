-- =====================================================================
-- ENCONTRE SUA CÉLULA — Igreja do Evangelho Pleno (Dom Eliseu – PA)
-- Execute este arquivo inteiro no Supabase: SQL Editor > New query > Run
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------

create table if not exists public.churches (
  id           uuid primary key default gen_random_uuid(),
  name         text not null default 'Igreja do Evangelho Pleno',
  address      text,
  description  text,
  latitude     double precision,
  longitude    double precision,
  phone        text,
  whatsapp     text,
  instagram    text,
  service_times text,
  logo_url     text,
  updated_at   timestamptz not null default now()
);

create table if not exists public.cells (
  id                uuid primary key default gen_random_uuid(),
  name              text not null,
  description       text,
  neighborhood      text not null,
  address           text,
  reference_point   text,
  latitude          double precision,          -- null = localização a confirmar
  longitude         double precision,
  location_approx   boolean not null default false, -- pino na rua, sem o número exato
  leader_name       text,
  leader_whatsapp   text,
  whatsapp_public   boolean not null default false, -- líder autorizou divulgar o contato?
  meeting_day       smallint not null check (meeting_day between 0 and 6), -- 0 = domingo
  meeting_time      time not null,
  target_audience   text,          -- ex.: Jovens, Casais, Mulheres, Homens, Crianças, Geral
  age_group         text,          -- ex.: 12 a 17 anos, 18 a 30 anos, Todas as idades
  extra_info        text,
  participants_count integer check (participants_count is null or participants_count >= 0),
  cover_image       text,
  status            text not null default 'active' check (status in ('active','inactive')),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists cells_status_idx on public.cells (status);
create index if not exists cells_neighborhood_idx on public.cells (neighborhood);

create table if not exists public.admins (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null unique references auth.users(id) on delete cascade,
  role       text not null default 'admin' check (role in ('admin','editor')),
  created_at timestamptz not null default now()
);

create table if not exists public.analytics (
  id         bigint generated always as identity primary key,
  event_type text not null check (event_type in ('map_view','cell_view','contact_click','route_click','search','nearby')),
  cell_id    uuid references public.cells(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists analytics_type_idx on public.analytics (event_type, created_at);

-- ---------------------------------------------------------------------
-- updated_at automático
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists cells_touch on public.cells;
create trigger cells_touch before update on public.cells
for each row execute function public.touch_updated_at();

drop trigger if exists churches_touch on public.churches;
create trigger churches_touch before update on public.churches
for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Função auxiliar: o usuário logado é administrador?
-- ---------------------------------------------------------------------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------
-- View pública: só células ativas e SEM o WhatsApp do líder,
-- a não ser que ele tenha autorizado (whatsapp_public = true)
-- ---------------------------------------------------------------------
create or replace view public.public_cells
with (security_invoker = false) as
select
  id, name, description, neighborhood, address, reference_point,
  latitude, longitude, location_approx, leader_name,
  case when whatsapp_public then leader_whatsapp else null end as leader_whatsapp,
  whatsapp_public, meeting_day, meeting_time, target_audience, age_group,
  extra_info, participants_count, cover_image, status, created_at, updated_at
from public.cells
where status = 'active';

grant select on public.public_cells to anon, authenticated;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.churches  enable row level security;
alter table public.cells     enable row level security;
alter table public.admins    enable row level security;
alter table public.analytics enable row level security;

-- churches: leitura pública, escrita só admin
drop policy if exists churches_read on public.churches;
create policy churches_read on public.churches for select using (true);
drop policy if exists churches_write on public.churches;
create policy churches_write on public.churches for all
  using (public.is_admin()) with check (public.is_admin());

-- cells: a tabela bruta só é lida/alterada por admin.
-- O público lê pela view public_cells (sem telefones não autorizados).
drop policy if exists cells_admin_all on public.cells;
create policy cells_admin_all on public.cells for all
  using (public.is_admin()) with check (public.is_admin());

-- admins: cada um vê o próprio registro; admin vê todos
drop policy if exists admins_read on public.admins;
create policy admins_read on public.admins for select
  using (user_id = auth.uid() or public.is_admin());

-- analytics: qualquer visitante registra eventos; só admin lê
drop policy if exists analytics_insert on public.analytics;
create policy analytics_insert on public.analytics for insert to anon, authenticated
  with check (true);
drop policy if exists analytics_read on public.analytics;
create policy analytics_read on public.analytics for select using (public.is_admin());

-- ---------------------------------------------------------------------
-- Storage: imagens das células e logo
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists media_public_read on storage.objects;
create policy media_public_read on storage.objects for select
  using (bucket_id = 'media');
drop policy if exists media_admin_write on storage.objects;
create policy media_admin_write on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
drop policy if exists media_admin_update on storage.objects;
create policy media_admin_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin());
drop policy if exists media_admin_delete on storage.objects;
create policy media_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());

-- ---------------------------------------------------------------------
-- Registro inicial da igreja (SEM coordenadas — defina no painel)
-- ---------------------------------------------------------------------
insert into public.churches (name)
select 'Igreja do Evangelho Pleno'
where not exists (select 1 from public.churches);

-- ---------------------------------------------------------------------
-- PRIMEIRO ADMINISTRADOR
-- 1) Supabase > Authentication > Users > Add user (e-mail + senha)
-- 2) Rode a linha abaixo trocando o e-mail:
--
-- insert into public.admins (user_id, role)
-- select id, 'admin' from auth.users where email = 'seu-email@exemplo.com';
-- ---------------------------------------------------------------------

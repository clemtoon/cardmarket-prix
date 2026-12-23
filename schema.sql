-- Appliqué au projet Supabase whatstock (table à part).
create table if not exists public.cardmarket_prix (
  id text primary key,            -- identifiant de la carte côté cardmarket.pro
  nom text not null,
  extension text,
  prix numeric,                   -- EUR
  maj timestamptz not null default now()
);
-- Lecture publique, aucune écriture avec la clé publique.
alter table public.cardmarket_prix enable row level security;
revoke all on public.cardmarket_prix from anon, authenticated;
grant select on public.cardmarket_prix to anon;
create policy "lecture publique" on public.cardmarket_prix for select to anon using (true);

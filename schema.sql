-- Appliqué au projet Supabase whatstock (tables à part de "cards").
create table public.cardtrader_prix (
  jour date not null,
  blueprint_id int not null,       -- identifiant de la carte chez CardTrader
  langue text not null,            -- fr, en, jp
  etat text not null,
  ed1 boolean not null,
  carte text not null,
  numero text,
  extension text not null,
  prix numeric not null,           -- EUR, offre la moins chère dans cette langue
  offres int not null,
  primary key (jour, blueprint_id, langue, etat, ed1)
);
alter table public.cardtrader_prix enable row level security;
revoke all on public.cardtrader_prix from anon, authenticated;
grant select on public.cardtrader_prix to anon;
create policy "lecture publique" on public.cardtrader_prix for select to anon using (true);
create view public.cardtrader_prix_actuel with (security_invoker = true) as
  select * from public.cardtrader_prix where jour = (select max(jour) from public.cardtrader_prix);
revoke all on public.cardtrader_prix_actuel from anon, authenticated;
grant select on public.cardtrader_prix_actuel to anon;

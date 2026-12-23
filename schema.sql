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
  liste numeric[],                 -- tous les prix des offres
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

-- Prix Cardmarket (FR, Good minimum) saisis avec le favori cm-bouton.js.
create table public.cm_prix (
  produit int not null,            -- idProduct Cardmarket
  ed1 boolean not null,
  etat text not null check (etat in ('MT', 'NM', 'EX', 'GD')),
  prix numeric not null check (prix > 0),
  rang int not null,               -- une ligne par offre affichée
  maj timestamptz not null default now(),
  primary key (produit, ed1, rang)
);
alter table public.cm_prix enable row level security;
revoke all on public.cm_prix from anon, authenticated;
grant select on public.cm_prix to anon;
create policy "lecture publique" on public.cm_prix for select to anon using (true);

-- Sans mot de passe (choix assumé) : n'importe qui peut écrire dans cm_prix, et seulement là.
create function public.cm_ajouter(produit int, premiere boolean, offres jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if jsonb_array_length(cm_ajouter.offres) not between 1 and 2000 then
    raise exception 'nombre d''offres invalide';
  end if;
  -- shortcut: pas d'historique, la saisie remplace la précédente
  delete from public.cm_prix p where p.produit = cm_ajouter.produit and p.ed1 = premiere;
  insert into public.cm_prix (produit, ed1, rang, etat, prix)
    select cm_ajouter.produit, premiere, o.rang, o.v->>0, (o.v->>1)::numeric
    from jsonb_array_elements(cm_ajouter.offres) with ordinality as o(v, rang);
end $$;
revoke all on function public.cm_ajouter(int, boolean, jsonb) from public, authenticated;
grant execute on function public.cm_ajouter(int, boolean, jsonb) to anon;

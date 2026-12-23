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

-- Prix Cardmarket (FR, Good minimum) saisis avec le favori cm-bouton.js.
create table public.cm_prix (
  produit int not null,            -- idProduct Cardmarket
  ed1 boolean not null,
  etat text not null check (etat in ('MT', 'NM', 'EX', 'GD')),
  prix numeric not null check (prix > 0),
  offres int not null check (offres > 0),
  maj timestamptz not null default now(),
  primary key (produit, ed1, etat)
);
alter table public.cm_prix enable row level security;
revoke all on public.cm_prix from anon, authenticated;
grant select on public.cm_prix to anon;
create policy "lecture publique" on public.cm_prix for select to anon using (true);

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table private.cm_cle (empreinte text primary key);
-- À lancer soi-même, avec un mot de passe long (jamais dans le dépôt) :
--   insert into private.cm_cle values (encode(sha256(convert_to('MOT_DE_PASSE', 'utf8')), 'hex'));

create function public.cm_ajouter(cle text, produit int, premiere boolean, prix jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from private.cm_cle c where c.empreinte = encode(sha256(convert_to(cle, 'utf8')), 'hex')) then
    raise exception 'mot de passe refusé';
  end if;
  -- shortcut: pas d'historique, la saisie remplace la précédente
  delete from public.cm_prix p where p.produit = cm_ajouter.produit and p.ed1 = premiere;
  insert into public.cm_prix (produit, ed1, etat, prix, offres)
    select cm_ajouter.produit, premiere, e.key, (e.value->>'prix')::numeric, (e.value->>'offres')::int
    from jsonb_each(cm_ajouter.prix) e;
end $$;
revoke all on function public.cm_ajouter(text, int, boolean, jsonb) from public, authenticated;
grant execute on function public.cm_ajouter(text, int, boolean, jsonb) to anon;

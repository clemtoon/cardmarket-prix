// Offres CardTrader d'une extension -> une ligne par carte holo, langue, état et édition (tous les prix dans liste, prix = le plus bas).
export const HOLOS = new Set(['Holo Rare', 'Shiny Holo Rare', 'Secret Rare']);

export function resume(cartes, offres, extension, langue, jour) {
  const lignes = new Map();
  for (const c of cartes) {
    if (!HOLOS.has(c.fixed_properties?.pokemon_rarity)) continue;
    for (const o of offres[c.id] ?? []) {
      const p = o.properties_hash;
      if (p.pokemon_language !== langue || p.signed || p.altered || o.graded || o.on_vacation) continue;
      if (o.price.currency !== 'EUR') throw new Error('devise inattendue: ' + o.price.currency);
      const cle = `${c.id}|${p.condition}|${!!p.first_edition}`;
      const prix = o.price.cents / 100;
      const l = lignes.get(cle);
      if (l) { l.offres++; l.prix = Math.min(l.prix, prix); l.liste.push(prix); }
      else lignes.set(cle, { jour, blueprint_id: c.id, langue, etat: p.condition, ed1: !!p.first_edition,
        carte: c.name, numero: c.fixed_properties.collector_number ?? null, extension, prix, offres: 1, liste: [prix] });
    }
  }
  return [...lignes.values()];
}

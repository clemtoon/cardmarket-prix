import assert from 'node:assert';
import { resume } from './resume.js';
const offre = (cents, extra = {}, o = {}) => ({ price: { cents, currency: 'EUR' },
  properties_hash: { condition: 'Played', pokemon_language: 'fr', first_edition: false, ...extra }, ...o });
const cartes = [
  { id: 1, name: 'Gengar', fixed_properties: { pokemon_rarity: 'Holo Rare', collector_number: '005' } },
  { id: 2, name: 'Gengar', fixed_properties: { pokemon_rarity: 'Rare' } },
];
const l = resume(cartes, { 1: [offre(500), offre(300), offre(900, { first_edition: true }), offre(1, { signed: true }),
  offre(1, { pokemon_language: 'en' }), offre(1, {}, { graded: true }), offre(1, {}, { on_vacation: true })], 2: [offre(1)] }, 'Fossile', 'fr', '2026-12-23');
assert.deepEqual(l.map(x => [x.blueprint_id, x.ed1, x.prix, x.offres]), [[1, false, 3, 2], [1, true, 9, 1]]);
assert.deepEqual(l[0].liste, [5, 3]);
console.log('ok');

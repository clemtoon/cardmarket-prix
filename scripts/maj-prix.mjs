// Relevé quotidien. DRY=1 : lit CardTrader et n'écrit rien.
import { resume } from './resume.js';

// Base Set, Jungle, Fossil, Team Rocket, Neo, Expedition, Aquapolis. Le japonais a ses propres extensions chez CardTrader.
const OCCIDENT = [
  [1472, 'Set de Base'], [1473, 'Jungle'], [1476, 'Fossile'], [1479, 'Team Rocket'], [1482, 'Neo Genesis'],
  [1483, 'Neo Discovery'], [1485, 'Neo Revelation'], [1486, 'Neo Destiny'], [1488, 'Expedition'], [1491, 'Aquapolis'],
];
const JAPON = [
  [1970, 'Expansion Pack'], [1972, 'Pokémon Jungle'], [1973, 'Mystery of the Fossils'], [1974, 'Rocket Gang'],
  [1977, 'Gold, Silver, to a New World'], [1979, 'Crossing the Ruins'], [1981, 'Awakening Legends'],
  [1983, 'Darkness, and to Light'], [1986, 'Base Expansion Pack'], [1987, 'The Town on No Map'], [1988, 'Wind from the Sea'],
];
const RELEVES = [['fr', OCCIDENT], ['en', OCCIDENT], ['jp', JAPON]];
const { CARDTRADER_TOKEN, SUPABASE_SECRET_KEY, DRY } = process.env;
if (!CARDTRADER_TOKEN || (!SUPABASE_SECRET_KEY && !DRY)) throw new Error('secret manquant : CARDTRADER_TOKEN / SUPABASE_SECRET_KEY');

if (!DRY && !SUPABASE_SECRET_KEY.startsWith('sb_secret_')) throw new Error('SUPABASE_SECRET_KEY doit commencer par sb_secret_');

async function appel(url, init) {
  const r = await fetch(url, { ...init, signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error(`${r.status} ${url} ${(await r.text()).slice(0, 200)}`);
  return r;
}
const ct = async (chemin) => (await appel('https://api.cardtrader.com/api/v2' + chemin,
  { headers: { Authorization: `Bearer ${CARDTRADER_TOKEN}` } })).json();

const jour = new Date().toISOString().slice(0, 10);
const lignes = [];
for (const [langue, extensions] of RELEVES) {
  for (const [id, nom] of extensions) {
    const cartes = await ct(`/blueprints/export?expansion_id=${id}`);
    const l = resume(cartes, await ct(`/marketplace/products?expansion_id=${id}&language=${langue}`), nom, langue, jour);
    console.log(langue, nom, l.length);
    lignes.push(...l);
    await new Promise((ok) => setTimeout(ok, 1100));
  }
}
if (!lignes.length) throw new Error('aucune offre : rien écrit');
// Un seul envoi : la journée est complète ou absente.
if (!DRY) await appel('https://kgxxqzmpqseaukqybikt.supabase.co/rest/v1/cardtrader_prix', {
  method: 'POST',
  headers: { apikey: SUPABASE_SECRET_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal,resolution=merge-duplicates' },
  body: JSON.stringify(lignes),
});
console.log(lignes.length, 'lignes', DRY ? '(rien écrit)' : 'enregistrées');

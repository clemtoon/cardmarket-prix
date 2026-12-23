# Génère cartes.json : toutes les holos (vignette CardTrader, ids Cardmarket). À relancer seulement si la liste des extensions change.
import json, os, re, time, urllib.request as u
src = open('scripts/maj-prix.mjs').read()
tok = os.environ.get('CARDTRADER_TOKEN')
out = []
for groupe in ('OCCIDENT', 'JAPON'):
    bloc = re.search(groupe + r' = \[(.*?)\n\];', src, re.S)[1]
    for i, ext in re.findall(r"\[(\d{4}), '([^']+)'\]", bloc):
        h = {'User-Agent': 'prix-cartes', **({'Authorization': 'Bearer ' + tok} if tok else {})}
        for c in json.load(u.urlopen(u.Request(f'https://api.cardtrader.com/api/v2/blueprints/export?expansion_id={i}', headers=h), timeout=60)):
            if c['fixed_properties'].get('pokemon_rarity') in ('Holo Rare', 'Shiny Holo Rare', 'Secret Rare'):
                out.append({'id': c['id'], 'carte': c['name'], 'numero': c['fixed_properties'].get('collector_number'), 'extension': ext,
                            'jp': groupe == 'JAPON', 'img': ((c.get('image') or {}).get('show') or {}).get('url'), 'cm': c.get('card_market_ids') or []})
        time.sleep(1.1)
assert len(out) > 200, len(out)
json.dump(out, open('cartes.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(out), 'cartes', sum(1 for c in out if c['cm']), 'avec id Cardmarket')

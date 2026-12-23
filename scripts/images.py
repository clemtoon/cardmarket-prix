# Génère images.json (blueprint_id -> vignette CardTrader). À relancer seulement si la liste des extensions change.
import json, os, re, time, urllib.request as u
ids = re.findall(r"\[(\d{4}), '", open('scripts/maj-prix.mjs').read())
tok = os.environ.get('CARDTRADER_TOKEN')
out = {}
for i in ids:
    h = {'User-Agent': 'prix-cartes', **({'Authorization': 'Bearer ' + tok} if tok else {})}
    for c in json.load(u.urlopen(u.Request(f'https://api.cardtrader.com/api/v2/blueprints/export?expansion_id={i}', headers=h), timeout=60)):
        if c['fixed_properties'].get('pokemon_rarity') in ('Holo Rare', 'Shiny Holo Rare', 'Secret Rare'):
            show = ((c.get('image') or {}).get('show') or {}).get('url')
            if show: out[c['id']] = show
    time.sleep(1.1)
assert len(out) > 200, len(out)
json.dump(out, open('images.json', 'w'), separators=(',', ':'))
print(len(ids), 'extensions', len(out), 'images')

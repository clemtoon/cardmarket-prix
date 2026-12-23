// Favori : lit la fiche Cardmarket affichée (FR, Good minimum, Ed1 ou Ed2) et l'ouvre dans saisie.html pour confirmation.
(() => {
  const SITE = 'https://clemtoon.github.io/cardmarket-prix/saisie.html';
  const stop = (m) => alert('Rien envoyé : ' + m);
  if (!/(^|\.)cardmarket\.com$/.test(location.hostname) || !location.pathname.includes('/Pokemon/')) return stop('ouvre une fiche carte Pokémon sur Cardmarket.');
  const url = new URL(location.href), q = url.searchParams;
  if (q.get('language') !== '2' || q.get('minCondition') !== '4' || !['Y', 'N'].includes(q.get('isFirstEd'))) {
    q.set('language', '2'); // français
    q.set('minCondition', '4'); // Good minimum
    q.set('isFirstEd', confirm('OK = 1re édition (Ed1)\nAnnuler = Ed2') ? 'Y' : 'N');
    alert('Je pose les filtres. Reclique sur le favori quand la page est rechargée.');
    location.href = url.href;
    return;
  }
  const ed1 = q.get('isFirstEd') === 'Y';
  const id = document.querySelector('input[name="idProduct"]')?.value
    || [...document.images].map((i) => (i.getAttribute('src') || '').match(/\/(\d+)\/\1\.(?:jpe?g|png)/)?.[1]).find(Boolean);
  if (!id) return stop('numéro du produit introuvable.');
  const offres = [];
  for (const row of document.querySelectorAll('.article-row')) {
    const labels = [...row.querySelectorAll('[aria-label],[title],[data-bs-original-title],[data-original-title]')]
      .flatMap((e) => ['aria-label', 'title', 'data-bs-original-title', 'data-original-title'].map((a) => e.getAttribute(a))).filter(Boolean).map((t) => t.trim());
    const etat = row.querySelector('.article-condition')?.textContent.trim();
    const texte = row.querySelector('.price-container')?.textContent.match(/\d[\d.,\s]*(?=\s*€)/)?.[0].replace(/\s/g, '');
    if (!etat || !texte) return stop('une offre est illisible (la page a changé ?).');
    if (!labels.some((t) => /^(français|french|französisch)$/i.test(t))) return stop('une offre n’est pas reconnue comme française.');
    if (!['MT', 'NM', 'EX', 'GD'].includes(etat)) return stop('état inattendu : ' + etat);
    const marqueEd1 = labels.some((t) => /first edition|1st edition|(premi[eè]re|1[eè]?re) édition|erste auflage/i.test(t));
    if (marqueEd1 !== ed1) return stop('l’édition d’une offre ne correspond pas au filtre ' + (ed1 ? 'Ed1.' : 'Ed2.'));
    if (labels.some((t) => /^(signed|altered|signée?|altérée?|playset)$/i.test(t))) continue;
    const dec = texte.match(/[.,](\d{2})$/);
    offres.push([etat, Number(texte.slice(0, dec ? -3 : undefined).replace(/[.,]/g, '') + '.' + (dec ? dec[1] : '0'))]);
  }
  if (!offres.length) return stop('aucune offre affichée.');
  const min = {};
  for (const [etat, prix] of offres) {
    min[etat] ??= { prix, offres: 0 };
    min[etat].prix = Math.min(min[etat].prix, prix);
    min[etat].offres++;
  }
  const data = { id: Number(id), ed1, nom: document.querySelector('h1')?.textContent.trim().slice(0, 100), min };
  window.open(SITE + '#' + encodeURIComponent(JSON.stringify(data)), '_blank');
})();

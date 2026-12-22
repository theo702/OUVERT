// Outil de démonstration : ce que fait le client arrive en direct dans l'espace de gestion.
// Tout reste dans le navigateur du visiteur. Rien n'est envoyé, rien n'est débité.
const pad = n => String(n).padStart(2, '0');
const paris = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
const cle = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const jour = c => { const [a, m, j] = c.split('-').map(Number); return new Date(a, m - 1, j, 12); };
const plus = (c, n) => { const d = jour(c); d.setDate(d.getDate() + n); return cle(d); };
const dit = (c, o = { weekday: 'long', day: 'numeric', month: 'long' }) => jour(c).toLocaleDateString('fr-FR', o);
const hh = m => Math.floor(m / 60) + '\u00a0h' + (m % 60 ? '\u00a0' + pad(m % 60) : '');
const euro = n => n.toLocaleString('fr-FR') + '\u00a0€';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const photo = (i, w) => 'https://images.pexels.com/photos/' + i + '/pexels-photo-' + i + '.jpeg?auto=compress&cs=tinysrgb&w=' + w;
const auj = cle(paris()), maintenant = () => paris().getHours() * 60 + paris().getMinutes();
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); return (h ^ h >>> 13) >>> 0; };
const ferie = c => /-(12-25|01-01|05-01)$/.test(c);

const MODES = {
  rdv: {
    nom: 'Chez Jo', patron: 'Jo', c: '#C24A1F', e: '#14263B', f: '#EEF2F6', onglets: ['Agenda', 'Accueil', 'Mails'],
    presta: [{ id: 'cf', n: 'Coupe femme', d: 45, p: 38 }, { id: 'ch', n: 'Coupe homme', d: 30, p: 24 }, { id: 'co', n: 'Couleur et coupe', d: 105, p: 79 }, { id: 'ba', n: 'Barbe', d: 20, p: 15 }],
    qui: ['Jo', 'Nadia', 'Marco'],
  },
  boutique: {
    nom: 'Les fleurs de Camille', patron: 'Camille', c: '#B3255B', e: '#1B2B22', f: '#EEF3EE', onglets: ['Commandes', 'Stock', 'Mails'],
    produits: [{ id: 'a', n: 'Renoncules et pivoines', p: 53, ph: '31763560', s: 4 }, { id: 'b', n: 'Roses rouges', p: 45, ph: '36982258', s: 6 }, { id: 'c', n: 'Roses blanches', p: 36, ph: '2306263', s: 3 }, { id: 'd', n: 'Jaune soleil', p: 32, ph: '13576274', s: 5 }],
  },
  location: {
    nom: 'Le Chalet des Combes', patron: 'Anne', c: '#23684A', e: '#17261F', f: '#EEF3F0', onglets: ['Calendrier', 'Séjours', 'Stock', 'Mails'], nuit: 90, menage: 45, ph: '36095860',
  },
};

/* ---------- données de départ, recalculées chaque jour ---------- */
const ouvertsRdv = n => { const l = []; for (let k = 0; l.length < n; k++) { const c = plus(auj, k), w = jour(c).getDay(); if (w > 1 && !ferie(c) && !(k === 0 && maintenant() > 1020)) l.push(c); } return l; };
const depart = m => {
  const base = { jour: auj, mails: [], vus: 0 };
  if (m === 'rdv') {
    const noms = ['Mme Roche', 'Karim B.', 'Sophie L.', 'M. Petit', 'Inès D.', 'Paul G.', 'Claire V.', 'Hugo M.', 'Fatou S.', 'Louis T.'], r = [];
    ouvertsRdv(5).forEach(c => MODES.rdv.qui.forEach(q => { let t = 540; while (t < 1080) { const h = hash(c + q + t), p = MODES.rdv.presta[(h >>> 6) % 4]; if (h % 9 < 4 && t + p.d <= 1110) { r.push({ c, q, t, d: p.d, p: p.p, n: p.n, qui: noms[(h >>> 12) % 10] }); t += Math.ceil(p.d / 30) * 30; } else t += 30; } }));
    return { ...base, rdv: r };
  }
  if (m === 'boutique') return { ...base, no: 1044, stock: Object.fromEntries(MODES.boutique.produits.map(p => [p.id, p.s])), cmd: [{ no: 1043, qui: 'Sophie L.', l: ['1 Roses rouges'], t: 45, liv: 'Retrait en boutique', et: 0, h: '16\u00a0h\u00a020' }, { no: 1042, qui: 'M. Petit', l: ['1 Jaune soleil', '1 Roses blanches'], t: 74, liv: 'Livraison', et: 1, h: '11\u00a0h\u00a005' }] };
  return { ...base, sej: [{ de: plus(auj, 3), a: plus(auj, 6), s: 'airbnb', qui: 'Airbnb' }, { de: plus(auj, 10), a: plus(auj, 13), s: 'direct', qui: 'Famille Roux', t: 315 }, { de: plus(auj, 17), a: plus(auj, 21), s: 'booking', qui: 'Booking' }, { de: plus(auj, 27), a: plus(auj, 29), s: 'airbnb', qui: 'Airbnb' }], stock: { 'Papier toilette': 9, 'Capsules de café': 14, 'Draps propres': 3, 'Savon': 4 } };
};

/* ---------- état partagé entre le téléphone du client et celui du commerçant ---------- */
const fil = 'BroadcastChannel' in window ? new BroadcastChannel('ouvert-outil') : null;
const lis = m => { try { const s = JSON.parse(localStorage.getItem('ouvert-outil-' + m)); if (s && s.jour === auj) return s; } catch {} return depart(m); };
const garde = (m, s, ev) => { try { localStorage.setItem('ouvert-outil-' + m, JSON.stringify(s)); } catch {} fil && fil.postMessage({ m, s, ev }); };

/* ---------- morceaux communs ---------- */
const coche = '<svg viewBox="0 0 52 52" class="ok" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l8 8 15-17"/></svg>';
const mail = (de, sujet, corps) => '<div class="mail"><p class="de">Mail de ' + esc(de) + '</p><p class="su">' + esc(sujet) + '</p><p>' + corps + '</p></div>';
const mois = (m0, classe, action) => { // m0 : aaaa-mm
  const [a, m] = m0.split('-').map(Number), p = new Date(a, m - 1, 1, 12), n = new Date(a, m, 0).getDate(), vide = (p.getDay() + 6) % 7;
  let h = '<div class="mois"><div class="mh"><button data-a="mois" data-v="-1" aria-label="Mois précédent"' + (m0 <= auj.slice(0, 7) ? ' disabled' : '') + '></button><b>' + p.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) + '</b><button data-a="mois" data-v="1" aria-label="Mois suivant"></button></div><div class="mg">' + ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => '<i>' + x + '</i>').join('') + '<span></span>'.repeat(vide);
  for (let d = 1; d <= n; d++) { const c = m0 + '-' + pad(d), k = classe(c); h += '<button data-a="' + action + '" data-v="' + c + '" class="' + k + '"' + (c < auj || (/pris/.test(k) && !/sortie/.test(k) && action === 'nuit') ? ' disabled' : '') + ' aria-label="' + dit(c) + '">' + d + '</button>'; }
  return h + '</div></div>';
};
const nuitPrise = (s, c) => s.sej.find(x => c >= x.de && c < x.a);
const decale = (m0, n) => { const [a, m] = m0.split('-').map(Number), d = new Date(a, m - 1 + n, 1, 12); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };

/* ================= côté client ================= */
function monteClient(el, mode) {
  let s = lis(mode); const M = MODES[mode];
  const v0 = () => mode === 'rdv' ? { e: 1, q: 'Jo' } : mode === 'boutique' ? { e: 1, pa: {}, liv: 0 } : { e: 1, m: plus(auj, 12).slice(0, 7), tot: false };
  let v = v0();
  el.classList.add('outil'); el.style.setProperty('--c', M.c); el.style.setProperty('--e', M.e); el.style.setProperty('--f', M.f);
  const libres = (c, q, d) => { const l = []; for (let t = 540; t + d <= 1110; t += 30) { if (c === auj && t < maintenant() + 30) continue; if (!s.rdv.some(r => r.c === c && r.q === q && t < r.t + r.d && t + d > r.t)) l.push(t); } return l; };
  const nb = () => Object.values(v.pa).reduce((a, b) => a + b, 0);
  const total = () => M.produits.reduce((a, p) => a + p.p * (v.pa[p.id] || 0), 0) + (v.liv ? 6 : 0);
  const nuits = () => v.de && v.a ? Math.round((jour(v.a) - jour(v.de)) / 864e5) : 0;
  const prixSej = () => nuits() * M.nuit + M.menage + (v.tot ? 20 : 0);
  const tete = (t, r) => '<div class="ct">' + (r ? '<button class="ret" data-a="ret" aria-label="Revenir"></button>' : '') + '<h3>' + t + '</h3></div>';
  const qui = b => '<label>Votre prénom et votre nom<input id="q" autocomplete="off" value="' + esc(v.nom || '') + '" placeholder="Léa Martin"></label><p class="err" role="alert"></p><button class="go" data-a="fin">' + b + '</button>';
  const demo = '<p class="pd">Démonstration : aucune carte n’est demandée, rien n’est débité.</p>';
  const vues = {
    rdv: () => {
      if (v.e === 1) return tete('On vous fait quoi ?') + '<div class="li">' + M.presta.map(p => '<button data-a="presta" data-v="' + p.id + '"><b>' + p.n + '</b><span>' + (p.d >= 60 ? hh(p.d) : p.d + '\u00a0min') + '</span><em>' + euro(p.p) + '</em></button>').join('') + '</div>';
      const p = M.presta.find(x => x.id === v.p);
      if (v.e === 2) { const js = ouvertsRdv(5); v.c = v.c || js.find(c => libres(c, v.q, p.d).length) || js[0]; const l = libres(v.c, v.q, p.d);
        return tete('Quel moment vous va ?', 1) + '<div class="seg" role="group" aria-label="Avec qui">' + M.qui.map(q => '<button data-a="avec" data-v="' + q + '" aria-pressed="' + (q === v.q) + '">' + q + '</button>').join('') + '</div><div class="jrs">' + js.map(c => '<button data-a="jour" data-v="' + c + '" aria-pressed="' + (c === v.c) + '"><span>' + dit(c, { weekday: 'short' }).replace('.', '') + '</span><b>' + jour(c).getDate() + '</b></button>').join('') + '</div>' + (l.length ? '<div class="cr">' + l.map(t => '<button data-a="heure" data-v="' + t + '">' + hh(t) + '</button>').join('') + '</div>' : '<p class="vide">Complet ce jour-là avec ' + v.q + '. Essayez un autre jour.</p>'); }
      if (v.e === 3) return tete('C’est presque fait', 1) + '<div class="rec"><b>' + p.n + ' avec ' + v.q + '</b><span>' + dit(v.c) + ' à ' + hh(v.t) + '</span><em>' + euro(p.p) + ', à régler au salon</em></div>' + qui('Confirmer le rendez-vous');
      return '<div class="fait">' + coche + '<h3>C’est réservé</h3><p>' + esc(p.n) + ' avec ' + v.q + ', ' + dit(v.c) + ' à ' + hh(v.t) + '.</p>' + mail(M.nom, 'Votre rendez-vous de ' + hh(v.t), 'Bonjour ' + esc(v.nom.split(' ')[0]) + ', on vous attend ' + dit(v.c) + ' à ' + hh(v.t) + '. Un empêchement ? Un clic dans ce mail suffit pour annuler.') + '<button class="sec" data-a="zero">Prendre un autre rendez-vous</button></div>';
    },
    boutique: () => {
      if (v.e === 1) return tete('Les bouquets du jour') + '<div class="pr">' + M.produits.map(p => { const r = s.stock[p.id] - (v.pa[p.id] || 0); return '<article><img src="' + photo(p.ph, 400) + '" alt="" loading="lazy"><b>' + p.n + '</b><span>' + euro(p.p) + '</span><small' + (s.stock[p.id] < 3 ? ' class="peu"' : '') + '>' + (s.stock[p.id] <= 0 ? 'Épuisé' : s.stock[p.id] < 3 ? 'Plus que ' + s.stock[p.id] : 'En stock') + '</small>' + (v.pa[p.id] ? '<div class="q"><button data-a="moins" data-v="' + p.id + '" aria-label="Retirer un ' + p.n + '">−</button><i>' + v.pa[p.id] + '</i><button data-a="ajoute" data-v="' + p.id + '" aria-label="Ajouter un ' + p.n + '"' + (r <= 0 ? ' disabled' : '') + '>+</button></div>' : '<button class="aj" data-a="ajoute" data-v="' + p.id + '"' + (r <= 0 ? ' disabled' : '') + '>Ajouter</button>') + '</article>'; }).join('') + '</div>' + (nb() ? '<button class="go bas" data-a="panier"><span>' + nb() + (nb() > 1 ? ' articles' : ' article') + '</span><span>Commander, ' + euro(total()) + '</span></button>' : '');
      if (v.e === 2) return tete('Votre commande', 1) + '<div class="rec">' + M.produits.filter(p => v.pa[p.id]).map(p => '<span>' + v.pa[p.id] + ' ' + p.n + '<i>' + euro(p.p * v.pa[p.id]) + '</i></span>').join('') + '</div><div class="seg" role="group" aria-label="Livraison"><button data-a="liv" data-v="0" aria-pressed="' + !v.liv + '">Je viens le chercher</button><button data-a="liv" data-v="1" aria-pressed="' + !!v.liv + '">Livraison, 6\u00a0€</button></div>' + qui('Payer ' + euro(total())) + demo;
      return '<div class="fait">' + coche + '<h3>Commande payée</h3><p>' + euro(v.t) + ', commande n°\u00a0' + v.no + '.</p>' + mail(M.nom, 'Merci pour votre commande', 'Bonjour ' + esc(v.nom.split(' ')[0]) + ', c’est bien payé. Je vous écris dès que votre bouquet est prêt.') + '<button class="sec" data-a="zero">Revenir à la boutique</button></div>';
    },
    location: () => {
      if (v.e === 1) { const n = nuits();
        return '<img class="ch" src="' + photo(M.ph, 800) + '" alt="Le chalet, son balcon fleuri et son tas de bois">' + tete(M.nom) + '<p class="ss">Pour 4 personnes, ' + euro(M.nuit) + ' la nuit</p>' + mois(v.m, c => (nuitPrise(s, c) ? 'pris' + (v.de && !v.a && c > v.de && nuitPrise(s, c).de === c && !entre(v.de, c) ? ' sortie' : '') : '') + (c === v.de ? ' de' : '') + (c === v.a ? ' a' : '') + (v.de && v.a && c > v.de && c < v.a ? ' in' : ''), 'nuit')
          + (n ? '<label class="opt"><input type="checkbox" data-a="tot"' + (v.tot ? ' checked' : '') + '>Arriver dès 11\u00a0h, 20\u00a0€</label><button class="go bas" data-a="resa"><span>' + n + (n > 1 ? ' nuits' : ' nuit') + '</span><span>Réserver, ' + euro(prixSej()) + '</span></button>' : '<p class="aide">' + (v.de ? 'Et le jour du départ ?' : 'Touchez votre jour d’arrivée.') + '</p>'); }
      if (v.e === 2) return tete('Votre séjour', 1) + '<div class="rec"><b>Du ' + dit(v.de, { day: 'numeric', month: 'long' }) + ' au ' + dit(v.a, { day: 'numeric', month: 'long' }) + '</b><span>' + nuits() + ' nuits<i>' + euro(nuits() * M.nuit) + '</i></span><span>Ménage<i>' + euro(M.menage) + '</i></span>' + (v.tot ? '<span>Arrivée dès 11\u00a0h<i>20\u00a0€</i></span>' : '') + '</div>' + qui('Payer ' + euro(prixSej())) + demo;
      return '<div class="fait">' + coche + '<h3>Séjour réservé</h3><p>Du ' + dit(v.de, { day: 'numeric', month: 'long' }) + ' au ' + dit(v.a, { day: 'numeric', month: 'long' }) + ', ' + euro(v.t) + ' payés.</p>' + mail(M.nom, 'Votre séjour est confirmé', 'Bonjour ' + esc(v.nom.split(' ')[0]) + ', à bientôt au chalet. Le code de la porte arrive la veille, par mail.') + '<button class="sec" data-a="zero">Choisir d’autres dates</button></div>';
    },
  };
  const entre = (de, a) => { for (let c = de; c < a; c = plus(c, 1)) if (nuitPrise(s, c)) return true; return false; };
  const rend = haut => { const p = el.querySelector('.vue'), y = p ? p.scrollTop : 0; el.innerHTML = '<div class="barre-c">' + (v.e < 4 ? '<i style="transform:scaleX(' + (mode === 'rdv' ? v.e / 3 : v.e / 2) + ')"></i>' : '') + '</div><div class="vue">' + vues[mode]() + '</div>'; el.querySelector('.vue').scrollTop = haut ? 0 : y; };
  const fin = () => {
    const i = el.querySelector('#q'), n = i.value.trim();
    if (n.length < 2) { el.querySelector('.err').textContent = 'Écrivez votre nom, pour qu’on sache qui vient.'; i.setAttribute('aria-invalid', 'true'); i.focus(); return; }
    v.nom = n.slice(0, 40); const court = v.nom, b = el.querySelector('.go');
    const valide = () => {
      s = lis(mode); let ev;
      if (mode === 'rdv') { const p = M.presta.find(x => x.id === v.p);
        if (!libres(v.c, v.q, p.d).includes(v.t)) { v.e = 2; rend(1); return; }
        s.rdv.push({ c: v.c, q: v.q, t: v.t, d: p.d, p: p.p, n: p.n, qui: court, neuf: 1 }); ev = { ti: 'Nouveau rendez-vous', tx: court + ', ' + p.n.toLowerCase() + ', ' + dit(v.c, { weekday: 'long', day: 'numeric' }) + ' à ' + hh(v.t), c: v.c }; }
      if (mode === 'boutique') { v.no = s.no++; v.t = total(); M.produits.forEach(p => { s.stock[p.id] = Math.max(0, s.stock[p.id] - (v.pa[p.id] || 0)); });
        s.cmd.unshift({ no: v.no, qui: court, l: M.produits.filter(p => v.pa[p.id]).map(p => v.pa[p.id] + ' ' + p.n), t: v.t, liv: v.liv ? 'Livraison' : 'Retrait en boutique', et: 0, h: hh(maintenant()), neuf: 1 }); ev = { ti: 'Nouvelle commande payée', tx: court + ', ' + euro(v.t) }; }
      if (mode === 'location') { if (entre(v.de, v.a)) { v.de = v.a = null; v.e = 1; rend(1); return; } v.t = prixSej(); s.sej.push({ de: v.de, a: v.a, s: 'direct', qui: court, t: v.t, neuf: 1 }); ev = { ti: 'Nouvelle réservation payée', tx: court + ', ' + nuits() + ' nuits, ' + euro(v.t), c: v.de }; }
      s.mails.unshift({ a: 'vous', t: ev.ti, x: ev.tx, h: hh(maintenant()) }, { a: court, t: mode === 'rdv' ? 'Votre rendez-vous est confirmé' : mode === 'boutique' ? 'Merci pour votre commande' : 'Votre séjour est confirmé', x: 'Envoyé tout seul, juste après la réservation.', h: hh(maintenant()) });
      v.e = 4; garde(mode, s, ev); parent !== window && parent.postMessage({ outil: mode }, location.origin); rend(1); el.querySelector('.fait h3').tabIndex = -1; el.querySelector('.fait h3').focus({ preventScroll: true });
    };
    if (mode === 'rdv') valide(); else { b.classList.add('attend'); b.disabled = true; b.textContent = 'Paiement en cours…'; setTimeout(valide, 1100); }
  };
  el.onclick = e => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, x = b.dataset.v;
    if (a === 'tot') { v.tot = b.checked; rend(); return; }
    if (a === 'presta') { v.p = x; v.c = null; v.e = 2; } if (a === 'avec') { v.q = x; } if (a === 'jour') v.c = x; if (a === 'heure') { v.t = +x; v.e = 3; }
    if (a === 'ajoute') v.pa[x] = (v.pa[x] || 0) + 1; if (a === 'moins') { v.pa[x]--; if (!v.pa[x]) delete v.pa[x]; } if (a === 'panier' || a === 'resa') v.e = 2; if (a === 'liv') { v.nom = el.querySelector('#q').value; v.liv = +x; }
    if (a === 'mois') v.m = decale(v.m, +x); if (a === 'nuit') { if (!v.de || v.a || x <= v.de || entre(v.de, x)) { v.de = x; v.a = null; } else v.a = x; }
    if (a === 'ret') { const i = el.querySelector('#q'); if (i) v.nom = i.value; v.e--; } if (a === 'zero') { const n = v.nom; v = v0(); v.nom = n; s = lis(mode); }
    if (a === 'fin') { fin(); return; }
    rend(['presta', 'heure', 'panier', 'resa', 'ret', 'zero'].includes(a));
  };
  el.onkeydown = e => { if (e.key === 'Enter' && e.target.id === 'q') { e.preventDefault(); fin(); } };
  const recu = d => { if (d.m !== mode) return; s = d.s; if (v.e < 3 && !el.querySelector('#q')) rend(); };
  if (fil) fil.addEventListener('message', e => recu(e.data));
  rend(1);
  return { choisit: p => { v = v0(); v.p = p; v.e = 2; s = lis(mode); rend(1); }, stop: () => { el.onclick = el.onkeydown = null; } };
}

/* ================= côté gestion ================= */
function monteGestion(el, mode) {
  const M = MODES[mode]; let s = lis(mode), o = 0, c0 = mode === 'rdv' ? ouvertsRdv(5)[0] : null, m0 = plus(auj, 12).slice(0, 7), minut;
  el.classList.add('outil', 'gest'); el.style.setProperty('--c', M.c); el.style.setProperty('--e', M.e); el.style.setProperty('--f', M.f);
  const chiffres = l => '<div class="kp">' + l.map(([a, b]) => '<p><b>' + a + '</b>' + b + '</p>').join('') + '</div>';
  const barre = (n, x, min) => '<div class="st' + (x <= min ? ' bas' : '') + '"><p><b>' + esc(n) + '</b>' + (x <= 0 ? 'Épuisé' : x <= min ? 'Bientôt fini, un mail vous prévient' : 'Il en reste assez') + '</p><div class="q"><button data-a="st" data-v="-1" data-k="' + esc(n) + '" aria-label="Enlever un ' + esc(n) + '">−</button><i>' + x + '</i><button data-a="st" data-v="1" data-k="' + esc(n) + '" aria-label="Ajouter un ' + esc(n) + '">+</button></div></div>';
  const V = {
    Agenda: () => { const js = ouvertsRdv(5), l = s.rdv.filter(r => r.c === c0), k = .92; let h = ''; for (let t = 540; t < 1110; t += 60) h += '<i style="top:' + (t - 540) * k + 'px">' + Math.floor(t / 60) + '\u00a0h</i>';
      return '<div class="jrs">' + js.map(c => '<button data-a="jour" data-v="' + c + '" aria-pressed="' + (c === c0) + '"><span>' + dit(c, { weekday: 'short' }).replace('.', '') + '</span><b>' + jour(c).getDate() + '</b></button>').join('') + '</div><div class="ag"><div class="aq"><span></span>' + M.qui.map(q => '<b>' + q + '</b>').join('') + '</div><div class="grille" style="height:' + 570 * k + 'px"><div class="hs">' + h + '</div>' + M.qui.map(q => '<div class="col" data-q="' + q + '">' + l.filter(r => r.q === q).map(r => '<p class="' + (r.neuf ? 'neuf' : r.bl ? 'bl' : '') + (r.d < 30 ? ' mini' : '') + '" style="top:' + (r.t - 540) * k + 'px;height:' + (Math.max(r.d, 28) * k - 2) + 'px"><b>' + esc(r.qui) + '</b>' + (r.d > 40 ? '<span>' + r.n + '</span>' : '') + '</p>').join('') + '</div>').join('') + '</div></div><p class="aide">Touchez une case vide pour bloquer une pause.</p>'; },
    Accueil: () => { const l = s.rdv.filter(r => !r.bl && (r.c > auj || r.t > maintenant())).sort((a, b) => (a.c + pad(a.t)).localeCompare(b.c + pad(b.t)) || a.t - b.t), j = l.length ? l[0].c : auj, d = l.filter(r => r.c === j).sort((a, b) => a.t - b.t);
      return chiffres([[d.length, 'rendez-vous ' + (j === auj ? 'aujourd’hui' : dit(j, { weekday: 'long' }))], [euro(d.reduce((a, r) => a + r.p, 0)), 'prévus ce jour-là']]) + '<h4>Les prochains</h4><ul class="ls">' + [...l.filter(r => r.neuf), ...d.filter(r => !r.neuf)].slice(0, 7).map(r => '<li' + (r.neuf ? ' class="neuf"' : '') + '><b>' + esc(r.qui) + '</b><span>' + r.n + ' avec ' + r.q + '</span><em>' + (r.c !== j ? dit(r.c, { weekday: 'short' }) + ' ' : '') + hh(r.t) + '</em></li>').join('') + '</ul>'; },
    Commandes: () => chiffres([[s.cmd.filter(c => c.et === 0).length, 'à préparer'], [euro(s.cmd.reduce((a, c) => a + c.t, 0)), 'encaissés aujourd’hui']]) + '<ul class="ls cm">' + s.cmd.map((c, i) => '<li' + (c.neuf ? ' class="neuf"' : '') + '><b>' + esc(c.qui) + '</b><em>' + euro(c.t) + '</em><span>' + c.l.map(esc).join(', ') + '<br>' + c.liv + ', ' + c.h + (c.et ? ', ' + ['', 'client prévenu', 'terminée'][c.et] : '') + '</span>' + (c.et < 2 ? '<button data-a="et" data-v="' + i + '" class="e' + c.et + '">' + ['C’est prêt, prévenir le client', 'Remise au client'][c.et] + '</button>' : '') + '</li>').join('') + '</ul>',
    Calendrier: () => mois(m0, c => { const x = nuitPrise(s, c); return x ? 'pris s-' + x.s + (x.neuf ? ' neuf' : '') : ''; }, 'bloque') + '<p class="leg"><i class="s-direct"></i>Direct<i class="s-airbnb"></i>Airbnb<i class="s-booking"></i>Booking<i class="s-bloque"></i>Bloqué</p><p class="aide">Touchez une date libre pour la bloquer partout.</p>',
    'Séjours': () => { const d = s.sej.filter(x => x.s === 'direct'); return chiffres([[s.sej.filter(x => x.s !== 'bloque').length, 'séjours à venir'], [euro(d.reduce((a, x) => a + (x.t || 0), 0)), 'reçus en direct']]) + '<ul class="ls">' + [...s.sej].filter(x => x.s !== 'bloque').sort((a, b) => a.de.localeCompare(b.de)).map(x => '<li' + (x.neuf ? ' class="neuf"' : '') + '><b>' + esc(x.qui) + '</b><span>du ' + dit(x.de, { day: 'numeric', month: 'long' }) + ' au ' + dit(x.a, { day: 'numeric', month: 'long' }) + '</span><em>' + (x.t ? euro(x.t) : '') + '</em></li>').join('') + '</ul>'; },
    Stock: () => mode === 'boutique' ? '<p class="intro">Chaque vente enlève un bouquet, ici et sur le site.</p>' + M.produits.map(p => barre(p.n, s.stock[p.id], 2)).join('') : '<p class="intro">La personne qui fait le ménage note ce qu’elle utilise, vous voyez ce qu’il reste.</p>' + Object.entries(s.stock).map(([n, x]) => barre(n, x, 2)).join(''),
    Mails: () => '<p class="intro">Ces mails partent tout seuls, vous n’avez rien à écrire.</p>' + (s.mails.length ? '<ul class="ls ml">' + s.mails.slice(0, 8).map(m => '<li><b>' + esc(m.t) + '</b><em>' + m.h + '</em><span>Pour ' + esc(m.a) + '. ' + esc(m.x) + '</span></li>').join('') + '</ul>' : '<p class="vide">Rien pour l’instant. Faites une réservation côté client, vous verrez.</p>'),
  };
  const rend = haut => { const p = el.querySelector('.vue'), y = p ? p.scrollTop : 0; const n = M.onglets[o];
    el.innerHTML = '<div class="gh"><p>Bonjour ' + M.patron + '</p><b>' + dit(auj, { weekday: 'long', day: 'numeric', month: 'long' }) + '</b></div><div class="vue">' + V[n]() + '</div><nav class="gn" aria-label="Espace de gestion">' + M.onglets.map((x, i) => '<button data-a="on" data-v="' + i + '" aria-pressed="' + (i === o) + '">' + x + (x === 'Mails' && s.mails.length > s.vus ? '<i>' + (s.mails.length - s.vus) + '</i>' : '') + '</button>').join('') + '</nav><div class="notif" role="status"></div>';
    el.querySelector('.vue').scrollTop = haut ? 0 : y; };
  const annonce = ev => { const n = el.querySelector('.notif'); n.innerHTML = '<b>' + esc(ev.ti) + '</b><span>' + esc(ev.tx) + '</span>'; clearTimeout(minut); requestAnimationFrame(() => requestAnimationFrame(() => n.classList.add('la'))); minut = setTimeout(() => n.classList.remove('la'), 5200); const x = el.querySelector('.vue .neuf'); if (x) { const v = el.querySelector('.vue'), a = x.getBoundingClientRect(), b = v.getBoundingClientRect(); v.scrollTop += a.top - b.top - (b.height - a.height) / 2; } };
  el.onclick = e => {
    const col = e.target.closest('.col'), b = e.target.closest('[data-a]');
    if (col && !e.target.closest('p')) { const y = e.clientY - col.getBoundingClientRect().top, t = 540 + Math.floor(y / (.92 * 30)) * 30, q = col.dataset.q; if (t < 1110 && !s.rdv.some(r => r.c === c0 && r.q === q && t < r.t + r.d && t + 30 > r.t)) { s.rdv.push({ c: c0, q, t, d: 30, p: 0, n: '', qui: 'Pause', bl: 1 }); garde(mode, s); rend(); } return; }
    if (!b) return; const a = b.dataset.a, x = b.dataset.v;
    if (a === 'on') { o = +x; if (M.onglets[o] === 'Mails') { s.vus = s.mails.length; garde(mode, s); } rend(1); el.querySelectorAll('.gn button')[o].focus({ preventScroll: true }); return; }
    if (a === 'jour') c0 = x; if (a === 'mois') m0 = decale(m0, +x);
    if (a === 'et') { const c = s.cmd[+x]; c.et++; if (c.et === 1) s.mails.unshift({ a: c.qui, t: 'Votre commande est prête', x: 'Envoyé quand vous avez touché le bouton.', h: hh(maintenant()) }); garde(mode, s); }
    if (a === 'bloque') { const p = nuitPrise(s, x); if (!p) s.sej.push({ de: x, a: plus(x, 1), s: 'bloque', qui: 'Bloqué' }); else if (p.s === 'bloque') s.sej = s.sej.filter(z => z !== p); garde(mode, s); }
    if (a === 'st') { const k = mode === 'boutique' ? M.produits.find(p => p.n === b.dataset.k).id : b.dataset.k; s.stock[k] = Math.max(0, s.stock[k] + +x); if (+x < 0 && s.stock[k] === 2) s.mails.unshift({ a: 'vous', t: 'Bientôt fini : ' + b.dataset.k, x: 'Il en reste 2, pensez à en racheter.', h: hh(maintenant()) }); garde(mode, s); }
    rend();
  };
  const recu = d => { if (d.m !== mode) return; s = d.s; if (d.ev) { o = 0; if (mode === 'rdv') c0 = d.ev.c; if (mode === 'location') m0 = d.ev.c.slice(0, 7); } rend(!!d.ev); if (d.ev) annonce(d.ev); };
  if (fil) fil.addEventListener('message', e => recu(e.data));
  rend(1);
}

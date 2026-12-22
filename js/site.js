// Réglages. Tant que la clé est vide, le formulaire prévient et n'envoie rien.
const REGLAGES = { web3forms: '' };
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* menu */
const mb = $('.mb'), menu = $('#menu'), tete = $('.tete');
const ouvre = o => { menu.classList.toggle('la', o); mb.setAttribute('aria-expanded', o); };
mb.onclick = () => ouvre(!menu.classList.contains('la'));
menu.onclick = e => { if (e.target.closest('a')) ouvre(false); };
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('la')) { ouvre(false); mb.focus(); } });
const bord = () => tete.classList.toggle('bouge', scrollY > 8); addEventListener('scroll', bord, { passive: true }); bord();

/* aperçus : le vrai site, à l'échelle, qui défile au survol */
$$('.ecran').forEach(a => {
  const fen = $('.fen', a), f = $('iframe', a);
  const taille = () => { f.style.transform = 'scale(' + fen.clientWidth / 1280 + ')'; };
  new ResizeObserver(taille).observe(fen); taille();
  if (calme) return;
  let but = 0, y = 0, id = 0;
  const pas = () => { const w = f.contentWindow; if (!w) return; const d = but - y; y += Math.abs(d) < .6 ? d : Math.sign(d) * Math.min(Math.abs(d) * .06, but ? 5 : 40); w.scrollTo({ top: y, behavior: 'instant' }); id = y === but ? 0 : requestAnimationFrame(pas); };
  const va = b => { but = b; if (!id) id = requestAnimationFrame(pas); };
  const bas = () => { const d = f.contentDocument; va(d ? Math.min(1500, d.documentElement.scrollHeight - 800) : 0); };
  a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') bas(); }); a.addEventListener('pointerleave', () => va(0));
  a.addEventListener('focus', () => { if (a.matches(':focus-visible')) bas(); }); a.addEventListener('blur', () => va(0));
});

/* tarifs : le projecteur suit la souris */
{
  const ta = $('.ta'), cases = $$('.case'), grille = $('.offres');
  if (ta) {
    let fin = 0;
    const eclaire = c => { clearTimeout(fin); const s = ta.getBoundingClientRect(), r = c.getBoundingClientRect();
      ta.style.setProperty('--fx', r.left + r.width / 2 - s.left + 'px'); ta.style.setProperty('--fh', r.top - s.top + 260 + 'px');
      cases.forEach(x => x.classList.toggle('la', x === c)); ta.classList.add('scene'); };
    const eteint = d => { clearTimeout(fin); fin = setTimeout(() => { ta.classList.remove('scene'); cases.forEach(x => x.classList.remove('la')); }, d); };
    cases.forEach(c => {
      c.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') eclaire(c); });
      c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) / r.width * 100 + '%'); c.style.setProperty('--my', (e.clientY - r.top) / r.height * 100 + '%'); }, { passive: true });
      c.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) eclaire(c); });
    });
    grille.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') eteint(140); });
    grille.addEventListener('focusout', e => { if (!grille.contains(e.relatedTarget) && !grille.matches(':hover')) eteint(140); });
    /* au doigt : c'est l'offre au milieu de l'écran qui s'allume */
    addEventListener('touchstart', () => {
      let id = 0; const suit = () => { id = 0; const m = innerHeight / 2, c = cases.find(x => { const r = x.getBoundingClientRect(); return r.top <= m && r.bottom >= m; }); if (c) { if (!c.classList.contains('la')) eclaire(c); else clearTimeout(fin); } else if (ta.classList.contains('scene')) { const g = grille.getBoundingClientRect(); if (m < g.top || m > g.bottom) eteint(60); } };
      addEventListener('scroll', () => { if (!id) id = requestAnimationFrame(suit); }, { passive: true });
    }, { once: true, passive: true });
  }
}

/* gestion : deux téléphones, le client et le commerçant */
{
  const ge = $('.ge');
  if (ge) {
    const onglets = $$('.og button'), f = $$('.mob iframe'), un = $$('.un'), bt = $$('.bas2 button'), pas = $('.bas2 i'), vole = $('.vole');
    let mode = 'rdv', pret = false;
    const taille = () => f.forEach(i => { const w = i.parentNode.clientWidth; if (w) i.style.transform = 'scale(' + w / 390 + ')'; });
    new ResizeObserver(taille).observe($('.tels')); taille();
    const charge = () => { pret = true; f.forEach(i => { const u = '/demos/outil/' + i.dataset.c + '/#' + mode; const n = i.cloneNode(); n.src = u; i.replaceWith(n); f[f.indexOf(i)] = n; }); taille(); };
    const montre = k => { un.forEach((u, i) => u.classList.toggle('la', i === k)); bt.forEach((b, i) => b.setAttribute('aria-pressed', i === k)); if (k) pas.hidden = true; taille(); };
    const choisit = k => { onglets.forEach((o, i) => { o.setAttribute('aria-selected', i === k); o.tabIndex = i === k ? 0 : -1; }); if (mode !== onglets[k].dataset.m || !pret) { mode = onglets[k].dataset.m; charge(); montre(0); pas.hidden = true; } };
    onglets.forEach((o, k) => { o.onclick = () => choisit(k); o.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const n = (k + d + onglets.length) % onglets.length; choisit(n); onglets[n].focus(); } }; });
    bt.forEach((b, k) => { b.onclick = () => montre(k); });
    new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { io.disconnect(); if (!pret) charge(); } }, { rootMargin: '700px' }).observe($('.tels'));
    addEventListener('message', e => { if (e.origin !== location.origin || !e.data || !e.data.outil) return; if (!un[1].classList.contains('la')) pas.hidden = false; vole.classList.remove('part'); void vole.getBoundingClientRect(); vole.classList.add('part'); });
  }
}

/* questions : ouverture douce */
$$('details').forEach(d => { const p = $('p', d), s = $('summary', d); if (calme || !p.animate) return;
  s.onclick = e => { if (d.open) return; e.preventDefault(); d.open = true; p.style.overflow = 'hidden'; p.animate([{ height: 0, paddingBottom: 0, opacity: 0 }, { height: p.offsetHeight + 'px', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.75,.2,1)' }).onfinish = () => { p.style.overflow = ''; }; }; });

/* formulaire */
$$('[data-offre]').forEach(a => a.addEventListener('click', () => { const r = $('input[name=offre][value=' + a.dataset.offre + ']'); if (r) r.checked = true; }));
const fo = $('form');
if (fo) {
  $('.avis').hidden = !!REGLAGES.web3forms;
  const dit = $('.etat', fo), champs = [$('#nom'), $('#joindre')];
  const verifie = c => { const v = c.value.trim(); let m = '';
    if (c.id === 'nom' && v.length < 2) m = 'Écrivez votre nom, et celui de votre commerce si vous en avez un.';
    if (c.id === 'joindre' && !/^\S+@\S+\.\S{2,}$/.test(v) && v.replace(/\D/g, '').length < 10) m = v ? 'Vérifiez le numéro ou le mail\u00a0: il manque quelque chose.' : 'Laissez un numéro ou un mail pour que je puisse vous répondre.';
    $('#e-' + c.id).textContent = m; m ? c.setAttribute('aria-invalid', 'true') : c.removeAttribute('aria-invalid'); return !m; };
  champs.forEach(c => c.addEventListener('input', () => { if (c.hasAttribute('aria-invalid')) verifie(c); }));
  fo.addEventListener('submit', async e => { e.preventDefault(); dit.textContent = '';
    const faux = champs.filter(c => !verifie(c)); if (faux.length) { faux[0].focus(); return; }
    if (fo.site_web.value) return;
    if (!REGLAGES.web3forms) { dit.textContent = 'L’envoi n’est pas encore branché\u00a0: votre demande n’est pas partie.'; return; }
    const bt = $('button', fo); bt.disabled = true; bt.textContent = 'Envoi en cours…';
    try { const d = new FormData(fo); d.append('access_key', REGLAGES.web3forms); d.append('subject', 'Ouvert : nouvelle demande de site'); d.delete('site_web');
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: d, headers: { Accept: 'application/json' } }), j = await r.json(); if (!j.success) throw 0;
      dit.textContent = 'C’est envoyé. Je vous réponds très vite.'; fo.reset(); }
    catch { dit.textContent = 'L’envoi n’a pas marché. Vos réponses sont toujours là, réessayez dans un instant.'; }
    bt.disabled = false; bt.textContent = 'Envoyer ma demande'; });
}

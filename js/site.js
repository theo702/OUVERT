// Réglages. Tant que la clé est vide, le formulaire prévient et n'envoie rien.
const REGLAGES = { web3forms: '' };
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, petit = matchMedia('(max-width: 899px)');
const vu = (el, f, o = {}) => { if (el) new IntersectionObserver((e, io) => { if (e.some(x => x.isIntersecting)) { io.disconnect(); f(el); } }, { threshold: .25, ...o }).observe(el); };

/* menu */
const mb = $('.mb'), menu = $('#menu'), tete = $('.tete');
const ouvre = o => { menu.classList.toggle('la', o); mb.setAttribute('aria-expanded', o); };
mb.onclick = () => ouvre(!menu.classList.contains('la'));
menu.onclick = e => { if (e.target.closest('a')) ouvre(false); };
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('la')) { ouvre(false); mb.focus(); } });
const bord = () => tete.classList.toggle('bouge', scrollY > 8); addEventListener('scroll', bord, { passive: true }); bord();

/* accueil : la photo et le téléphone suivent un peu la souris */
{
  const v = $('.vue'), h = $('.hero'), f = $('.tel iframe');
  if (v) {
    const t = () => { const p = f.parentNode; f.style.width = '390px'; const k = p.clientWidth / 390; f.style.height = p.clientHeight / k + 'px'; f.style.transform = 'scale(' + k + ')'; };
    new ResizeObserver(t).observe(f.parentNode); t();
    if (!calme) h.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = h.getBoundingClientRect(); v.style.setProperty('--rx', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3)); v.style.setProperty('--ry', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3)); }, { passive: true });
  }
}

/* exemples : la liste à gauche, le vrai site à droite ; au téléphone, on glisse */
{
  const sc = $('.sc');
  if (sc) {
    const a = $$('article', sc); let k = 0;
    const taille = i => { const f = $('iframe', a[i]); if (!f) return; const p = f.parentNode, l = petit.matches ? 390 : 1280, z = p.clientWidth / l; if (!z) return; f.style.width = l + 'px'; f.style.height = p.clientHeight / z + 'px'; f.style.transform = 'scale(' + z + ')'; };
    const charge = i => { const f = a[i] && $('iframe', a[i]); if (f && f.dataset.src) { const n = f.cloneNode(); n.src = f.dataset.src; n.removeAttribute('data-src'); f.replaceWith(n); } if (a[i]) taille(i); };
    const va = n => { if (n === k) return; k = n; a.forEach((x, i) => { x.classList.toggle('on', i === n); x.classList.toggle('ap', i < n); }); charge(n); charge(n + 1); };
    new ResizeObserver(() => a.forEach((_, i) => taille(i))).observe(sc);
    vu(sc, () => { charge(0); charge(1); if (petit.matches) a.forEach((_, i) => charge(i)); }, { rootMargin: '500px', threshold: 0 });
    let id; a.forEach((x, i) => { const d = $('.dit', x);
      d.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !petit.matches) { clearTimeout(id); id = setTimeout(() => va(i), 90); } });
      d.addEventListener('pointerleave', () => clearTimeout(id));
      $('h3 a', x).addEventListener('focus', () => { if (!petit.matches) va(i); });
      const part = () => { if (!x.contains($('.vrai'))) $('.fen', x).style.viewTransitionName = 'site'; };
      $$('a', x).forEach(l => l.addEventListener('click', part)); });
    addEventListener('pageshow', () => $$('.fen', sc).forEach(f => { f.style.viewTransitionName = ''; }));
  }
}

/* offres */
{
  const o = $('.offres'), c = $$('.case'), t = $$('.ong button');
  if (o) {
    let k = 2, id;
    const faisceau = () => { const r = c[k]; o.style.setProperty('--fx', r.offsetLeft + r.offsetWidth / 2 + 'px'); };
    const allume = n => { k = n; c.forEach((x, i) => x.classList.toggle('la', i === n)); t.forEach((x, i) => x.setAttribute('aria-pressed', i === n)); faisceau(); };
    new ResizeObserver(faisceau).observe(o); allume(2);
    c.forEach((x, i) => {
      x.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !petit.matches) { clearTimeout(id); id = setTimeout(() => allume(i), 130); } });
      x.addEventListener('pointerleave', () => clearTimeout(id));
      x.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = x.getBoundingClientRect(); x.style.setProperty('--mx', (e.clientX - r.left) / r.width * 100 + '%'); x.style.setProperty('--my', (e.clientY - r.top) / r.height * 100 + '%'); }, { passive: true });
      x.addEventListener('focusin', () => { if (!petit.matches) allume(i); });
    });
    /* au doigt : chaque carte s'éclaire à mesure qu'elle arrive au centre */
    const centre = i => c[i].offsetLeft + c[i].offsetWidth / 2 - o.clientWidth / 2;
    let f = 0; const suit = () => { f = 0; if (!petit.matches) { c.forEach(x => { $('.jour', x).style.cssText = ''; }); return; } let m = 0, d0 = 1e9; c.forEach((x, i) => { const d = Math.abs(o.scrollLeft - centre(i)), j = $('.jour', x); j.style.transition = 'none'; j.style.opacity = Math.max(0, 1 - d / (x.offsetWidth * .8)); if (d < d0) { d0 = d; m = i; } }); if (m !== k) allume(m); };
    o.addEventListener('scroll', () => { if (!f) f = requestAnimationFrame(suit); }, { passive: true });
    t.forEach((b, i) => { b.onclick = () => o.scrollTo({ left: centre(i), behavior: calme ? 'auto' : 'smooth' }); });
    const place = () => { if (petit.matches) { o.scrollLeft = centre(k); suit(); } else suit(); }; place(); petit.addEventListener('change', place); document.fonts && document.fonts.ready.then(place);
    /* les prix montent une fois */
    if (!calme) vu(o, () => $$('.prix', o).forEach((p, i) => { const v = +p.dataset.p, t0 = performance.now() + i * 110; const r = n => { const q = Math.min(1, Math.max(0, (n - t0) / 900)); p.textContent = Math.round(v * (1 - (1 - q) ** 4)) + '\u00a0€'; if (q < 1) requestAnimationFrame(r); }; requestAnimationFrame(r); }));
  }
}

/* outils : deux téléphones, le client et le commerçant */
{
  const ge = $('.ge');
  if (ge) {
    const onglets = $$('.og button'), f = $$('.mob iframe'), un = $$('.un'), bt = $$('.bas2 button'), pas = $('.bas2 i'), vole = $('.vole'), mot = $('.mot');
    let mode = 'rdv', pret = false;
    const taille = () => f.forEach(i => { const p = i.parentNode, w = p.clientWidth; if (!w) return; const z = petit.matches ? 1 : w / 390; i.style.width = w / z + 'px'; i.style.height = p.clientHeight / z + 'px'; i.style.transform = z === 1 ? '' : 'scale(' + z + ')'; });
    new ResizeObserver(taille).observe($('.tels')); addEventListener('resize', taille); taille();
    const charge = () => { pret = true; f.forEach(i => { const n = i.cloneNode(); n.src = '/demos/outil/' + i.dataset.c + '/#' + mode; i.replaceWith(n); f[f.indexOf(i)] = n; }); taille(); };
    const montre = k => { un.forEach((u, i) => u.classList.toggle('la', i === k)); bt.forEach((b, i) => b.setAttribute('aria-pressed', i === k)); if (k) pas.hidden = true; taille(); };
    const dit = k => { mot.innerHTML = '<b>' + $('em', onglets[k]).textContent + '.</b> ' + $('.ds', onglets[k]).textContent; };
    const choisit = k => { onglets.forEach((o, i) => { o.setAttribute('aria-selected', i === k); o.tabIndex = i === k ? 0 : -1; }); dit(k); if (mode !== onglets[k].dataset.m || !pret) { mode = onglets[k].dataset.m; charge(); montre(0); pas.hidden = true; } };
    onglets.forEach((o, k) => { o.onclick = () => choisit(k); o.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const n = (k + d + onglets.length) % onglets.length; choisit(n); onglets[n].focus(); } }; });
    bt.forEach((b, k) => { b.onclick = () => montre(k); }); dit(0);
    vu($('.tels'), () => { if (!pret) charge(); }, { rootMargin: '700px', threshold: 0 });
    addEventListener('message', e => { if (e.origin !== location.origin || !e.data || !e.data.outil) return; if (!un[1].classList.contains('la')) pas.hidden = false; vole.classList.remove('part'); void vole.getBoundingClientRect(); vole.classList.add('part'); });
  }
}

/* fabrication : l'IA assemble, Théo corrige, le site ouvre */
{
  const fab = $('.fab');
  if (fab) {
    const page = $('.page', fab), bl = $$('.bl', fab), s = $('.saisi', fab), scan = $('.scan', fab), faute = $('.faute', fab), main = $('.main', fab), etp = $$('.etp li', fab);
    const dem = 'Épicerie de Sami, bocaux maison, ouvert du mardi au samedi';
    const fini = () => { s.textContent = dem; page.classList.remove('vide'); faute.textContent = 'samedi'; etp.forEach(e => e.classList.add('fait')); };
    if (calme) fini();
    else {
      let tour = 0;
      const joue = async () => {
        const t = ++tour, att = ms => new Promise((r, x) => setTimeout(() => t === tour ? r() : x(), ms));
        try {
          s.textContent = ''; page.classList.add('vide'); bl.forEach(b => b.classList.remove('pose', 'net')); faute.textContent = 'sammedi'; faute.classList.remove('sel'); main.style.opacity = 0; etp.forEach(e => { e.style.setProperty('--d', '0s'); e.classList.remove('fait'); }); await att(250);
          for (const c of dem) { s.textContent += c; await att(14 + Math.random() * 20); }
          await att(250); etp[0].style.setProperty('--d', '2.6s'); etp[0].classList.add('fait');
          for (const b of bl) { b.classList.add('pose'); await att(130); }
          await att(250); const h = page.clientHeight; scan.animate([{ transform: 'none' }, { transform: 'translateY(' + (h + 90) + 'px)' }], { duration: 1500, easing: 'cubic-bezier(.5,0,.4,1)' });
          for (const b of bl) { setTimeout(() => t === tour && b.classList.add('net'), 1500 * (b.offsetTop + 60) / (h + 90)); } await att(1700);
          const r = faute.getBoundingClientRect(), q = page.getBoundingClientRect(), au = (x, y) => { main.style.transform = 'translate(' + x + 'px,' + y + 'px)'; };
          main.style.transition = 'none'; au(q.width * .9, q.height * .95); void main.offsetWidth; main.style.transition = ''; main.style.opacity = 1; etp[1].style.setProperty('--d', '2.4s'); etp[1].classList.add('fait'); au(r.left - q.left + 14, r.top - q.top + 12); await att(1050);
          faute.classList.add('sel'); await att(420); for (let i = 6; i >= 2; i--) { faute.textContent = 'sammedi'.slice(0, i + 1); await att(55); } for (const c of 'edi') { faute.textContent += c; await att(110); } faute.textContent = 'samedi'; await att(250); faute.classList.remove('sel');
          const u = $('.b3 u', fab).getBoundingClientRect(); au(u.left - q.left + 40, u.top - q.top + 16); await att(1000); etp[2].style.setProperty('--d', '.6s'); etp[2].classList.add('fait'); page.animate([{ transform: 'none' }, { transform: 'scale(1.025)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }); main.style.opacity = 0;
          await att(6500); joue();
        } catch {}
      };
      page.classList.add('vide');
      new IntersectionObserver(e => { if (e[0].isIntersecting) { if (!fab.dataset.j) { fab.dataset.j = 1; joue(); } } else if (fab.dataset.j) { tour++; delete fab.dataset.j; } }, { threshold: .35 }).observe(fab);
    }
  }
}

/* la nuit passe */
{
  const n = $('.nuit');
  if (n && !calme) {
    const li = $$('li', n), h = $('.horl', n), pts = [19 * 60, 21 * 60 + 34, 22 * 60 + 15, 31 * 60]; let t = 19 * 60;
    const dit = m => { m = Math.round(m) % 1440; h.textContent = Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
    n.classList.add('joue'); dit(t);
    const vers = (but, ms) => new Promise(r => { const a = t, t0 = performance.now(); const p = x => { const k = Math.min(1, (x - t0) / ms); t = a + (but - a) * (k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2); dit(t); k < 1 ? requestAnimationFrame(p) : r(); }; requestAnimationFrame(p); });
    vu(n, async () => { for (let i = 0; i < 4; i++) { await vers(pts[i], i ? [0, 1500, 900, 2300][i] : 10); li[i].classList.add('vu'); if (i === 2) n.classList.add('msg'); if (i === 3) n.classList.add('matin'); await new Promise(r => setTimeout(r, i === 2 ? 900 : 650)); } }, { threshold: .4 });
  }
}

/* Théo : le « o » du logo s'allume autour de lui */
vu($('.tete2'), e => e.classList.add('vu'), { threshold: .6 });

/* arrivée des titres et des blocs */
if (!calme && 'IntersectionObserver' in window) {
  $$('.intro,.og button,.et li,.th .txt>*,details,form,.co .txt').forEach((e, i) => { const r = e.getBoundingClientRect(); if (r.top < innerHeight) return; const p = [...e.parentNode.children].indexOf(e); e.classList.add('ap1'); vu(e, () => { setTimeout(() => { e.classList.add('vu'); setTimeout(() => e.classList.remove('ap1', 'vu'), 1000); }, Math.min(p, 7) * 60); }, { threshold: 0, rootMargin: '0px 0px -7% 0px' }); });
}

/* questions : ouverture douce */
$$('details').forEach(d => { const p = $('p', d), s = $('summary', d); if (calme || !p.animate) return;
  s.onclick = e => { if (d.open) return; e.preventDefault(); d.open = true; p.style.overflow = 'hidden'; p.animate([{ height: 0, paddingBottom: 0, opacity: 0 }, { height: p.offsetHeight + 'px', opacity: 1 }], { duration: 280, easing: 'cubic-bezier(.2,.75,.2,1)' }).onfinish = () => { p.style.overflow = ''; }; }; });

/* formulaire */
$$('[data-offre]').forEach(a => a.addEventListener('click', () => { const r = $('input[name=offre][value=' + a.dataset.offre + ']'); if (r) r.checked = true; }));
const fo = $('form');
if (fo) {
  $('.avis').hidden = !!REGLAGES.web3forms;
  const dit = $('.etat', fo), champs = [$('#nom'), $('#joindre')];
  const verifie = c => { const v = c.value.trim(); let m = '';
    if (c.id === 'nom' && v.length < 2) m = 'Écrivez votre nom, et celui de votre commerce si vous en avez un.';
    if (c.id === 'joindre' && !/^\S+@\S+\.\S{2,}$/.test(v) && v.replace(/\D/g, '').length < 10) m = v ? 'Vérifiez le mail ou le numéro\u00a0: il manque quelque chose.' : 'Laissez un mail ou un numéro pour que je puisse vous répondre.';
    $('#e-' + c.id).textContent = m; m ? c.setAttribute('aria-invalid', 'true') : c.removeAttribute('aria-invalid'); return !m; };
  champs.forEach(c => c.addEventListener('input', () => { if (c.hasAttribute('aria-invalid')) verifie(c); }));
  fo.addEventListener('submit', async e => { e.preventDefault(); dit.textContent = '';
    const faux = champs.filter(c => !verifie(c)); if (faux.length) { faux[0].focus(); return; }
    if (fo.site_web.value) return;
    if (!REGLAGES.web3forms) { dit.textContent = 'L’envoi n’est pas encore branché\u00a0: votre demande n’est pas partie.'; return; }
    const bt = $('button', fo); bt.disabled = true; bt.textContent = 'Envoi en cours…';
    try { const d = new FormData(fo); d.append('access_key', REGLAGES.web3forms); d.delete('site_web');
      const v = fo.joindre.value.trim(), o = fo.offre.value; d.append('from_name', 'Site Ouvert'); d.append('subject', 'Demande de site : ' + fo.nom.value.trim() + ' (' + o + ')');
      if (v.includes('@')) d.append('email', v);
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: d, headers: { Accept: 'application/json' } }), j = await r.json(); if (!j.success) throw 0;
      dit.textContent = 'C’est envoyé. Je vous réponds très vite.'; fo.reset(); }
    catch { dit.textContent = 'L’envoi n’a pas marché. Vos réponses sont toujours là, réessayez dans un instant.'; }
    bt.disabled = false; bt.textContent = 'Envoyer ma demande'; });
}

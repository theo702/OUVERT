// Le plat apparaît sous la souris
const suit = document.querySelector('.suit');
if (suit) {
  const cols = document.querySelector('.cols');
  new IntersectionObserver((e, io) => { if (e[0].isIntersecting && innerWidth >= 900) { io.disconnect(); suit.querySelectorAll('img').forEach(i => { i.src = i.dataset.src; }); } }, { rootMargin: '400px' }).observe(cols);
  let x = 0, y = 0, X = 0, Y = 0, id = 0, vu = false;
  const pas = () => { x += (X - x) * .14; y += (Y - y) * .14; suit.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + (X - x) * .03 + 'deg)'; id = vu || Math.abs(X - x) > .5 ? requestAnimationFrame(pas) : 0; };
  document.querySelectorAll('.cols li').forEach(l => {
    const p = l.dataset.ph;
    l.addEventListener('pointerenter', e => { if (!p || e.pointerType !== 'mouse' || innerWidth < 900) return; l.classList.add('sous'); cols.classList.add('choisi'); suit.querySelectorAll('img').forEach(i => i.classList.toggle('on', i.dataset.ph === p)); if (!vu) { x = X = e.clientX; y = Y = e.clientY; } vu = true; suit.classList.add('la'); if (!id) id = requestAnimationFrame(pas); });
    l.addEventListener('pointerleave', () => { l.classList.remove('sous'); cols.classList.remove('choisi'); vu = false; suit.classList.remove('la'); });
  });
  addEventListener('pointermove', e => { X = e.clientX; Y = e.clientY; }, { passive: true });
}
// La réservation : les six prochains jours ouverts, puis une phrase claire
const jo = document.querySelector('.jours');
if (jo) {
  const auj = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' })), l = [];
  for (let k = 0; l.length < 6; k++) { const d = new Date(auj); d.setDate(d.getDate() + k); if (semaine[d.getDay()].length && !(k === 0 && auj.getHours() >= 20)) l.push([d, k]); }
  const nom = (d, k) => k === 0 ? 'Aujourd’hui' : k === 1 ? 'Demain' : d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric' });
  jo.innerHTML = l.map(([d, k], i) => '<label><input type="radio" name="j" value="' + (k < 2 ? nom(d, k).toLowerCase() : d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })) + '"' + (i ? '' : ' checked') + '><span>' + nom(d, k) + '</span></label>').join('');
  const f = document.querySelector('.resa form'), ph = f.querySelector('.phrase');
  const maj = () => { const n = f.n.value; ph.textContent = 'Une table pour ' + (n === '7' ? '7 personnes ou plus' : n + (n === '1' ? ' personne' : ' personnes')) + ', ' + f.j.value + ' à ' + f.h.value; };
  f.addEventListener('change', maj); maj();
}

// Le choix du bouquet : la photo, le texte, le prix et la commande suivent
const im = [...document.querySelectorAll('.ims div')], prix = document.querySelector('.prix'), det = document.querySelector('.det'), rec = document.querySelector('.recap');
const nomT = { 1: 'petite taille', 1.4: 'taille moyenne', 1.9: 'grande taille' };
let vu = 53, id = 0;
const maj = () => {
  const b = document.querySelector('[name=bq]:checked'), t = document.querySelector('[name=tl]:checked'), p = Math.round(b.dataset.p * t.value);
  im.forEach((d, i) => d.classList.toggle('on', i === +b.value));
  if (det.textContent !== b.dataset.t) { det.textContent = b.dataset.t; det.animate && det.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'ease-out' }); }
  rec.textContent = b.dataset.n + ', ' + nomT[t.value] + ', ' + p + '\u00a0€';
  cancelAnimationFrame(id); const d0 = vu, t0 = performance.now(), roule = n => { const k = Math.min(1, (n - t0) / 380); vu = Math.round(d0 + (p - d0) * (1 - (1 - k) ** 3)); prix.textContent = vu + '\u00a0€'; if (k < 1) id = requestAnimationFrame(roule); }; id = requestAnimationFrame(roule);
};
document.querySelectorAll('.choix input').forEach(i => i.addEventListener('change', maj));

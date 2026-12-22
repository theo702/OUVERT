// L'interrupteur du salon
const s = document.querySelector('.scene'), b = document.querySelector('.inter'), lb = b.querySelector('.lb');
const allume = o => { s.classList.toggle('nuit', !o); b.setAttribute('aria-pressed', o); lb.textContent = o ? 'Éteindre' : 'Allumer'; };
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  allume(false);
  new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { io.disconnect(); setTimeout(() => allume(true), 1300); } }, { threshold: .3 }).observe(s);
}
b.onclick = () => allume(s.classList.contains('nuit'));
// Le diagnostic
const on = [...document.querySelectorAll('[role=tab]')], pa = [...document.querySelectorAll('[role=tabpanel]')];
const va = k => { on.forEach((t, i) => { t.setAttribute('aria-selected', i === k); t.tabIndex = i === k ? 0 : -1; }); pa.forEach((p, i) => p.hidden = i !== k); };
on.forEach((t, k) => { t.onclick = () => va(k); t.onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = (k + d + on.length) % on.length; va(n); on[n].focus(); } }; });
// La bande de chantiers
const r = document.querySelector('.rail');
document.querySelectorAll('.fl button').forEach(x => x.onclick = () => r.scrollBy({ left: x.dataset.d * r.clientWidth * .6, behavior: 'smooth' }));

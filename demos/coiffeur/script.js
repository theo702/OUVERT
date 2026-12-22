// Le module de rendez-vous, et la prochaine place vraiment libre dans l'agenda
const outil = monteClient(document.querySelector('#outil'), 'rdv');
document.querySelectorAll('[data-presta]').forEach(a => a.addEventListener('click', () => outil.choisit(a.dataset.presta)));
{
  const s = lis('rdv'); let mieux = null;
  for (const c of ouvertsRdv(5)) { for (let t = 540; t <= 1080 && !mieux; t += 30) { if (c === auj && t < maintenant() + 30) continue; for (const q of MODES.rdv.qui) if (!mieux && !s.rdv.some(r => r.c === c && r.q === q && t < r.t + r.d && t + 45 > r.t)) mieux = [c, t, q]; } if (mieux) break; }
  if (mieux) document.querySelector('.cren').textContent = (mieux[0] === auj ? 'aujourd’hui' : mieux[0] === plus(auj, 1) ? 'demain' : dit(mieux[0], { weekday: 'long', day: 'numeric' })) + ' à ' + hh(mieux[1]) + ', avec ' + mieux[2];
}

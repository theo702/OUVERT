// Sites de démonstration : horaires en direct et formulaires qui n'envoient rien.
const h = (document.currentScript || document.querySelector('script[data-h]')).dataset.h;
const semaine = Object.fromEntries(h.split('|').map(l => { const [j, v] = l.split(':'); return [+j, v ? v.split(',').map(p => p.split('-').map(Number)) : []]; }));
const noms = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const heure = n => Math.floor(n) + '\u00a0h' + (n % 1 ? '\u00a0' + Math.round(n % 1 * 60) : '');
const etat = document.querySelector('[data-etat]');
if (etat) {
  const p = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' })), j = p.getDay(), t = p.getHours() + p.getMinutes() / 60;
  const ici = semaine[j].find(([a, b]) => t >= a && t < b);
  if (ici) { etat.textContent = 'Ouvert en ce moment, jusqu’à ' + heure(ici[1]); etat.classList.add('oui'); }
  else {
    for (let k = 0; k < 8; k++) { const d = (j + k) % 7, s = semaine[d].find(([a]) => k > 0 || a > t);
      if (s) { etat.textContent = 'Fermé, on ouvre ' + (k === 0 ? 'à ' : k === 1 ? 'demain à ' : noms[d] + ' à ') + heure(s[0]); etat.classList.add('non'); break; } }
  }
}
document.querySelectorAll('form[data-demo]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); f.querySelector('[role=status]').textContent = 'C’est une démonstration : rien n’a été envoyé.'; }));

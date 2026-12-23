/* Le décor du site change tout seul avec la date, comme une vitrine.
   Pour en voir un autre : liste en bas de page, ou adresse ?decor=halloween */
(() => {
const $ = (s, c = document) => c.querySelector(s), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MARINE = '#0C2352', ORANGE = '#FF8B3D', CLAIR = '#DFE7F4';

/* ---------- le calendrier ---------- */
const jour = (a, m, j) => new Date(a, m - 1, j), plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const paques = a => { const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30, i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11)), j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - j, m = 3 + Math.floor((l + 40) / 44); return jour(a, m, l + 28 - 31 * Math.floor(m / 4)); };
const dimanche = (a, m, n) => { const d = jour(a, m, 1); return plus(d, (7 - d.getDay()) % 7 + 7 * (n - 1)); };
const meres = a => { const f = jour(a, 5, 31), d = plus(f, -f.getDay()); return +d === +plus(paques(a), 49) ? dimanche(a, 6, 1) : d; };
function duJour(d) {
  const a = d.getFullYear(), t = +jour(a, d.getMonth() + 1, d.getDate()), entre = (x, y) => t >= +x && t <= +y, P = paques(a), M = meres(a), F = dimanche(a, 6, 3);
  return [
    ['nouvelan', jour(a, 1, 1), jour(a, 1, 5)], ['galette', jour(a, 1, 6), jour(a, 1, 14)], ['valentin', jour(a, 2, 7), jour(a, 2, 14)],
    ['paques', plus(P, -9), plus(P, 1)], ['muguet', jour(a, 4, 27), jour(a, 5, 1)], ['meres', plus(M, -7), M], ['musique', jour(a, 6, 21), jour(a, 6, 21)], ['peres', plus(F, -6), F],
    ['juillet', jour(a, 7, 9), jour(a, 7, 14)], ['rentree', jour(a, 8, 25), jour(a, 9, 10)], ['halloween', jour(a, 10, 18), jour(a, 10, 31)], ['noel', jour(a, 12, 1), jour(a, 12, 26)], ['nouvelan', jour(a, 12, 27), jour(a, 12, 31)],
    ['printemps', jour(a, 3, 20), jour(a, 6, 20)], ['ete', jour(a, 6, 21), jour(a, 9, 21)], ['automne', jour(a, 9, 22), jour(a, 11, 30)]
  ].find(x => entre(x[1], x[2]))?.[0] || 'hiver';
}

/* ---------- ce qui pend à la guirlande (boîte de 40 de large, accroché en 20,0) ---------- */
const fil = (y = 11) => `<path d="M20 0V${y}" stroke="${MARINE}" stroke-width="1.6"/>`;
const tour = (n, f) => Array.from({ length: n }, (_, i) => f(i * 360 / n, i)).join('');
const pts = (n, r1, r2, cx, cy) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI * i / n - Math.PI / 2, r = i % 2 ? r2 : r1; return (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1); }).join('L');
const COEUR = 'M20 45C8 36 3 29 3 21.5C3 15.5 7.5 11 13 11C16 11 18.7 12.5 20 15C21.3 12.5 24 11 27 11C32.5 11 37 15.5 37 21.5C37 29 32 36 20 45Z';
const FEUILLE = 'M20 9C31 15 35 27 30 38C27 43 23 46 20 47C17 46 13 43 10 38C5 27 9 15 20 9Z';
const M = {
  ampoule: c => `<circle class="halo" cx="20" cy="29" r="19" fill="${c}"/><path fill="${c}" d="M20 13C27 13 31 19 31 25C31 33 24 39 20 46C16 39 9 33 9 25C9 19 13 13 20 13Z"/><path d="M14.5 25C14.5 21.5 16 19.3 18 18.3" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".75"/><rect x="14" y="3" width="12" height="12" rx="3" fill="${MARINE}"/>`,
  etoile: c => fil() + `<path d="M${pts(5, 18, 8.5, 20, 29)}Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`,
  fanion: c => `<path d="M3 1.5H37L20 43Z" fill="${c}" stroke="${c === '#fff' ? '#C9D3E5' : c}" stroke-width="2" stroke-linejoin="round"/>`,
  boule: c => fil() + `<rect x="16" y="9" width="8" height="6" rx="1.5" fill="${MARINE}"/><circle cx="20" cy="30" r="16" fill="${c}"/><path d="M4.6 26.5Q20 35 35.4 26.5M5.2 34.5Q20 43 34.8 34.5" fill="none" stroke="#fff" stroke-width="2.2" opacity=".7"/>`,
  couronne: c => fil(15) + `<path d="M7 43L3.5 20L13 29L20 13L27 29L36.5 20L33 43Z" fill="${c}" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="12" cy="37" r="2.2" fill="#D8343A"/><circle cx="20" cy="37" r="2.2" fill="#2459B8"/><circle cx="28" cy="37" r="2.2" fill="#D8343A"/>`,
  galette: () => fil() + `<circle cx="20" cy="29" r="17" fill="#D98A2B"/><circle cx="20" cy="29" r="14" fill="#F0B04A"/><path d="M11 20Q22 24 26 38M17 17Q28 23 31 33M29 20Q18 24 14 38M23 17Q12 23 9 33" fill="none" stroke="#C97A1E" stroke-width="1.7" stroke-linecap="round"/>`,
  coeur: c => fil(14) + `<path d="${COEUR}" fill="${c}"/><path d="M9 21C9 18.5 10.7 17 12.8 16.8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`,
  oeuf: (c, d) => fil() + `<path d="M20 10C28.5 10 35 22.5 35 31.5A15 15 0 0 1 5 31.5C5 22.5 11.5 10 20 10Z" fill="${c}"/><path d="M6 26L11 22L15.5 26.5L20 22L24.5 26.5L29 22L34 26" fill="none" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><g fill="${d}"><circle cx="11.5" cy="35" r="2.2"/><circle cx="20" cy="38" r="2.2"/><circle cx="28.5" cy="35" r="2.2"/></g>`,
  cloche: () => fil() + `<circle cx="20" cy="41" r="4.5" fill="#B77814"/><path d="M20 10C28 10 31 17 31.5 25C32 31 34 34 36.5 37.5H3.5C6 34 8 31 8.5 25C9 17 12 10 20 10Z" fill="#F2B32C"/><path d="M13.5 24C14 19 15.5 16.5 18 15.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`,
  brin: () => `<path d="M20 0L32 9M20 0L13 13" stroke="${MARINE}" stroke-width="1.4"/><path d="M23 50C40 40 43 18 33 5C22 16 18 34 23 50Z" fill="#4FA763"/><path d="M23 50C31 38 34 24 33 8" fill="none" stroke="#3E8E4F" stroke-width="1.5"/><path d="M23 51C23 30 19 13 1 9" fill="none" stroke="#2F7A40" stroke-width="2.2" stroke-linecap="round"/>` + [[1, 9], [9, 12.5], [16, 19.5], [20.5, 29]].map(([x, y]) => `<path d="M${x - 5.5} ${y + 11}C${x - 5.5} ${y - .5} ${x + 5.5} ${y - .5} ${x + 5.5} ${y + 11}L${x + 2.8} ${y + 9}L${x} ${y + 12}L${x - 2.8} ${y + 9}Z" fill="#fff" stroke="#4F9160" stroke-width="1.7" stroke-linejoin="round"/>`).join(''),
  tulipe: c => fil(13) + `<path d="M20 30V50" stroke="#3E8E4F" stroke-width="2.6" stroke-linecap="round"/><path d="M20 48C12 47 8 41 8 35C15 36 19 41 20 48ZM20 48C28 47 32 41 32 35C25 36 21 41 20 48Z" fill="#4FA763"/><path d="M8 12L14.5 17L20 10L25.5 17L32 12C34 24 29 33 20 33C11 33 6 24 8 12Z" fill="${c}" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`,
  cravate: (c, d) => `<path d="M12 1H28L24.5 11H15.5Z" fill="${c}" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/><path d="M15.5 12H24.5L30 40L20 50L10 40Z" fill="${c}" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/><path d="M14.2 21L25 15M12.7 29.5L26.7 22M11 38.5L28.3 29.5M15.5 45L29.5 37.5" stroke="${d}" stroke-width="3"/>`,
  moustache: c => fil(24) + `<path d="M20 24C16 18 8 19 5 26C4 29 1.5 30 -1 29C1 37 14 38 20 30C26 38 39 37 41 29C38.5 30 36 29 35 26C32 19 24 18 20 24Z" fill="${c}"/>`,
  croche: c => fil(9) + `<path d="M22 10V38" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/><path d="M22 10C24 18 34 18 32 29C30 23 25 23 22 22Z" fill="${c}" stroke="${c}" stroke-width="1.4" stroke-linejoin="round"/><ellipse cx="15.5" cy="39" rx="8.5" ry="6.5" transform="rotate(-20 15.5 39)" fill="${c}"/>`,
  croches: c => fil(9) + `<path d="M12 39V14L33 9V34" fill="none" stroke="${c}" stroke-width="3.4" stroke-linejoin="round"/><path d="M12 14L33 9V16L12 21Z" fill="${c}"/><ellipse cx="7" cy="39.5" rx="7" ry="5.5" transform="rotate(-20 7 39.5)" fill="${c}"/><ellipse cx="28" cy="34.5" rx="7" ry="5.5" transform="rotate(-20 28 34.5)" fill="${c}"/>`,
  lampion: c => fil(7) + `<circle class="halo" cx="20" cy="27" r="22" fill="${c}"/><ellipse cx="20" cy="27" rx="17" ry="18" fill="${c}" stroke="${c === '#fff' ? '#C9D3E5' : c}" stroke-width="1.6"/><path d="M5 19.5Q20 24 35 19.5M3.3 27Q20 32 36.7 27M5 34.5Q20 39 35 34.5" fill="none" stroke="${c === '#fff' ? '#C9D3E5' : '#fff'}" stroke-width="1.8" opacity=".75"/><path d="M13 7H27V11H13ZM14 43H26V47H14Z" fill="${MARINE}"/>`,
  glace: c => fil(9) + `<path d="M9 27L20 53L31 27Z" fill="#E2A153"/><path d="M13 36L25 28M16 43.5L28 34M27 36L15 28M24 43.5L12 34" stroke="#C07F32" stroke-width="1.4"/><path d="M7 27C5 17 11 8 20 8C29 8 35 17 33 27C31 31 27.5 30 26 27.5C24.5 31.5 19 31.5 17.5 28C15.5 31.5 9 31 7 27Z" fill="${c}"/><path d="M12.5 19C13 16 15 13.8 17.5 13" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>`,
  pasteque: () => fil(12) + `<path d="M1 14H39C39 30 30 41 20 41C10 41 1 30 1 14Z" fill="#3E8E4F"/><path d="M5 14H35C35 27 28 36 20 36C12 36 5 27 5 14Z" fill="#F0525A"/><g fill="${MARINE}"><ellipse cx="13" cy="20" rx="1.5" ry="2.4"/><ellipse cx="20" cy="26" rx="1.5" ry="2.4"/><ellipse cx="27" cy="20" rx="1.5" ry="2.4"/></g>`,
  soleil: () => fil(8) + tour(10, a => `<path d="M20 13V8" transform="rotate(${a} 20 29)" stroke="#F7B52E" stroke-width="3.6" stroke-linecap="round"/>`) + `<circle cx="20" cy="29" r="11.5" fill="#F7B52E"/>`,
  feuille: (c, d) => fil(12) + `<path d="${FEUILLE}" fill="${c}"/><path d="M20 10V52M20 22L27 17M20 22L13 17M20 31L29 25M20 31L11 25M20 39L27 34M20 39L13 34" fill="none" stroke="${d}" stroke-width="1.7" stroke-linecap="round"/>`,
  erable: (c, d) => fil(8) + `<path d="M20 5L24 14L30 11L28.5 21L38 18L35 26L39 29L28 37L29 41L20 40L11 41L12 37L1 29L5 26L2 18L11.5 21L10 11L16 14Z" fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/><path d="M20 13V52M20 37L31 26M20 37L9 26" fill="none" stroke="${d}" stroke-width="1.7" stroke-linecap="round"/>`,
  citrouille: () => fil(9) + `<path d="M17.5 16C17.5 11 19 9 22.5 7.5L25 10.5C22.5 12 22 13.5 22 16Z" fill="#3E7A45"/><ellipse cx="10" cy="29" rx="9" ry="13" fill="#E9711C"/><ellipse cx="30" cy="29" rx="9" ry="13" fill="#E9711C"/><ellipse cx="20" cy="29" rx="10.5" ry="14" fill="#F7872F"/><path d="M9 27L13 20L17 27ZM23 27L27 20L31 27ZM8 32H32C31 38 26 40.5 20 40.5C14 40.5 9 38 8 32Z" fill="${MARINE}"/><path d="M14 32H18V35H14ZM23 40V37H27V39Z" fill="#F7872F"/>`,
  chauve: () => fil(20) + `<path d="M20 23L17 17L15.5 23C11 17 3 17 -3 21C1 22 3 26 3 31C6 28 10 28 12 32C15 30 18 32 20 38C22 32 25 30 28 32C30 28 34 28 37 31C37 26 39 22 43 21C37 17 29 17 24.5 23L23 17Z" fill="${MARINE}"/><circle cx="17.7" cy="26.5" r="1.3" fill="#FFC44D"/><circle cx="22.3" cy="26.5" r="1.3" fill="#FFC44D"/>`,
  fantome: () => fil(9) + `<path d="M7 26C7 15 12 9 20 9C28 9 33 15 33 26V47L28.5 42.5L24.5 47L20 42.5L15.5 47L11.5 42.5L7 47Z" fill="#fff" stroke="#AEBBD2" stroke-width="2" stroke-linejoin="round"/><ellipse cx="15.5" cy="23" rx="2.2" ry="3.2" fill="${MARINE}"/><ellipse cx="24.5" cy="23" rx="2.2" ry="3.2" fill="${MARINE}"/><ellipse cx="20" cy="31.5" rx="2.6" ry="3.4" fill="${MARINE}"/>`,
  flocon: c => fil(10) + tour(6, a => `<path d="M20 29V11M20 18L15 13.5M20 18L25 13.5" transform="rotate(${a} 20 29)" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`),
  moufle: c => fil(9) + `<path d="M11 18H29V36C29 43 25 47 20 47C15 47 11 43 11 36ZM29 27C32 24 36.5 24.5 37.5 28C38.5 32 33 37 28 38Z" fill="${c}"/><rect x="9" y="9" width="22" height="10" rx="4" fill="${CLAIR}"/><path d="M13 27.5H27M13 32.5H27" stroke="#fff" stroke-width="2" stroke-dasharray="2.5 2.5"/>`,
  fleur: c => fil(12) + tour(5, a => `<ellipse cx="20" cy="18.5" rx="7.5" ry="9.5" transform="rotate(${a} 20 29)" fill="${c}"/>`) + `<circle cx="20" cy="29" r="5.5" fill="#F7B52E"/>`,
  papillon: (c, d) => fil(18) + `<path d="M20 28C15 13 2 11 1 20C0 27 8 31 20 30ZM20 28C25 13 38 11 39 20C40 27 32 31 20 30Z" fill="${c}"/><path d="M20 30C10 30 5 37 9 42C13 46 19 40 20 30ZM20 30C30 30 35 37 31 42C27 46 21 40 20 30Z" fill="${d}"/><path d="M20 21V40" stroke="${MARINE}" stroke-width="3" stroke-linecap="round"/>`,
  crayon: c => fil(5) + `<rect x="13" y="3" width="14" height="6" rx="2" fill="#F08A93"/><path d="M13 9H27V13H13Z" fill="#B9C4D8"/><path d="M13 13H27V39H13Z" fill="${c}"/><path d="M18 13H22V39H18Z" fill="#fff" opacity=".35"/><path d="M13 39H27L20 53Z" fill="#F3D3A6"/><path d="M17.4 47.7H22.6L20 53Z" fill="${MARINE}"/>`,
  ardoise: () => fil(10) + `<rect x="1" y="9" width="38" height="32" rx="4" fill="#D9A15A"/><rect x="5" y="13" width="30" height="24" rx="2" fill="#23385F"/><path d="M9 21.5L11.5 20V30M16.5 25H23.5M20 21.5V28.5M28 21.5L30.5 20V30" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`
};

/* ---------- ce que porte le « o » du logo (repère du logo : centre 101,123, rayon 50) ---------- */
const O = {
  noel: `<path d="M57 86C60 40 90 10 122 17C147 23 160 42 163 60C152 53 143 54 138 60C143 68 146 77 146 86Z" fill="#D8343A"/><circle cx="164" cy="60" r="13" fill="${CLAIR}"/><rect x="45" y="74" width="113" height="25" rx="12.5" fill="${CLAIR}"/>`,
  hiver: `<path d="M56 88C54 46 76 30 101 30C126 30 148 46 146 88Z" fill="#2F6BC9"/><path d="M80 34C74 48 72 64 72 80M101 30V80M122 34C128 48 130 64 130 80" fill="none" stroke="#5B8FDF" stroke-width="6"/><rect x="47" y="74" width="108" height="25" rx="12.5" fill="${MARINE}"/><circle cx="101" cy="22" r="15" fill="${ORANGE}"/>`,
  nouvelan: `<g transform="rotate(-14 101 123)"><path d="M62 84L101 -8L140 84Q101 70 62 84Z" fill="#2459B8"/><path d="M71 62L118 32L111 15L82 34ZM66 76L128 55L140 84Q101 70 62 84Z" fill="#F2B32C"/><circle cx="101" cy="-8" r="13" fill="#D8343A"/></g>`,
  galette: `<path d="M58 88L47 32L77 58L101 20L125 58L155 32L144 88Q101 74 58 88Z" fill="#F2B32C" stroke="#F2B32C" stroke-width="7" stroke-linejoin="round"/><circle cx="101" cy="62" r="8" fill="#D8343A"/><circle cx="73" cy="70" r="6" fill="#2459B8"/><circle cx="129" cy="70" r="6" fill="#2459B8"/>`,
  valentin: `<g fill="#DB2F4B"><path d="${COEUR}" transform="translate(96 10) rotate(14) scale(1.5)"/><path d="${COEUR}" transform="translate(48 22) rotate(-10) scale(1.1)" fill="#F0708A"/><path d="${COEUR}" transform="translate(12 58) rotate(-24) scale(.85)"/></g>`,
  paques: `<g><path d="M84 88C62 62 56 10 72 -4C88 0 98 46 98 86Z" fill="#8A5637"/><path d="M118 88C140 62 146 10 130 -4C114 0 104 46 104 86Z" fill="#8A5637"/><path d="M84 74C71 52 68 22 74 12C83 22 89 50 90 74ZM118 74C131 52 134 22 128 12C119 22 113 50 112 74Z" fill="#F4B7BE"/></g>`,
  muguet: `<path d="M98 82C52 62 46 10 72 -12C98 12 108 48 102 82Z" fill="#4FA763"/><path d="M102 80C104 40 124 16 160 22" fill="none" stroke="#3E8E4F" stroke-width="6" stroke-linecap="round"/>` + [[118, 34], [140, 26], [163, 24]].map(([x, y]) => `<path d="M${x - 13} ${y + 26}C${x - 13} ${y + 2} ${x + 13} ${y + 2} ${x + 13} ${y + 26}L${x + 6} ${y + 21}L${x} ${y + 28}L${x - 6} ${y + 21}Z" fill="#fff" stroke="#6FA47E" stroke-width="4" stroke-linejoin="round"/>`).join(''),
  meres: tour(6, a => `<ellipse cx="80" cy="34" rx="15" ry="20" transform="rotate(${a} 80 58)" fill="#EE6F92"/>`) + `<circle cx="80" cy="58" r="13" fill="#F7C340"/><path d="M106 72C112 48 130 38 150 42C146 62 130 74 106 72Z" fill="#4FA763"/>`,
  peres: `<path d="M64 80C60 34 74 18 90 24C98 28 104 28 112 24C128 18 142 34 138 80Z" fill="${MARINE}"/><path d="M63 60H139V78H63Z" fill="${ORANGE}"/><path d="M34 74C60 88 142 88 166 74C162 96 132 100 101 100C70 100 38 96 34 74Z" fill="${MARINE}"/>`,
  musique: `<path d="M42 122C36 46 66 26 101 26C136 26 166 46 160 122" fill="none" stroke="${MARINE}" stroke-width="13" stroke-linecap="round"/><rect x="29" y="100" width="28" height="52" rx="12" fill="${MARINE}"/><rect x="145" y="100" width="28" height="52" rx="12" fill="${MARINE}"/>`,
  ete: `<path d="M42 106H160" stroke="${MARINE}" stroke-width="9" stroke-linecap="round"/><path d="M48 104H97V114C97 130 87 138 73 138C58 138 48 130 48 114ZM106 104H155V114C155 130 145 138 130 138C116 138 106 130 106 114Z" fill="${MARINE}"/><path d="M58 114L68 128M116 114L126 128" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>`,
  rentree: `<g transform="rotate(-24 101 70)"><path d="M30 58H52V84H30Z" fill="#F08A93"/><path d="M50 58H60V84H50Z" fill="#B9C4D8"/><path d="M60 58H146V84H60Z" fill="#F7B52E"/><path d="M60 66.5H146V75.5H60Z" fill="#FFD777"/><path d="M146 58L176 71L146 84Z" fill="#F3D3A6"/><path d="M164 65.8L176 71L164 76.2Z" fill="${MARINE}"/></g>`,
  automne: `<path d="M100 82C96 62 98 50 106 38" fill="none" stroke="#7A4A2A" stroke-width="7" stroke-linecap="round"/><path d="M100 70C60 74 34 50 32 16C70 14 98 36 100 70Z" fill="#C8461F"/><path d="M106 60C108 28 132 8 166 10C166 42 142 64 106 60Z" fill="#E0A02B"/><path d="M98 68C78 56 62 42 46 26M108 58C124 46 138 34 152 22" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`,
  halloween: `<path d="M64 84C72 50 82 18 108 -14C112 -20 124 -14 134 -4C122 -6 118 0 122 12C130 38 134 62 140 84Z" fill="${MARINE}"/><path d="M70 62C92 72 114 72 134 62L140 84H64Z" fill="${ORANGE}"/><path d="M92 66H112V84H92Z" fill="none" stroke="#FFD777" stroke-width="5"/><path d="M28 86C60 76 142 76 172 86C168 104 134 104 101 104C68 104 32 104 28 86Z" fill="${MARINE}"/>`
};
const petales = tour(9, a => `<ellipse cx="101" cy="60" rx="20" ry="26" transform="rotate(${a} 101 123)" fill="#F6A6B8"/>`);

/* ---------- les décors ---------- */
const T = {
  hiver: { nom: 'Hiver', mot: 'Il fait froid dehors, mais on reste ouvert.', m: [['flocon', '#7FA8E6'], ['moufle', '#D8343A'], ['flocon', '#7FA8E6'], ['flocon', '#A9C5F0'], ['moufle', '#2F6BC9'], ['flocon', '#7FA8E6']], p: 'neige', c: ['#B9CEEF', '#CFDEF6'], n: ['#fff'], t: '#E6EFFC' },
  noel: { nom: 'Noël', mot: 'Joyeuses fêtes à vous et à votre commerce.', m: [['ampoule', '#D8343A'], ['ampoule', '#F2B32C'], ['ampoule', '#2E8B57'], ['ampoule', '#2F6BC9'], ['ampoule', ORANGE]], pas: 48, f: '#1F6B47', p: 'neige', c: ['#B9CEEF', '#CFDEF6'], n: ['#fff'], t: '#FBEDEA' },
  nouvelan: { nom: 'Nouvel An', mot: d => d.getMonth() ? 'Très belle fin d’année à vous et à votre commerce.' : 'Bonne année ' + d.getFullYear() + ' à vous et à votre commerce.', m: [['etoile', '#F2B32C'], ['boule', '#2459B8'], ['etoile', '#F2B32C'], ['boule', '#D8343A']], p: 'confetti', c: ['#F2B32C', '#2459B8', '#D8343A', ORANGE], feu: ['#FFD25E', '#FF8B3D', '#8FB8FF', '#fff'], t: '#FFF3D6' },
  galette: { nom: 'Galette des rois', mot: 'La galette est servie, et la fève est pour vous.', m: [['couronne', '#F2B32C'], ['galette']], p: 'confetti', c: ['#F2B32C', '#E9A23B', '#F7D27A'], t: '#FFF3D6' },
  valentin: { nom: 'Saint-Valentin', mot: 'Les petits commerces, je les aime toute l’année.', m: [['coeur', '#DB2F4B'], ['coeur', '#F58BA0'], ['coeur', ORANGE]], pas: 52, p: 'coeur', c: ['#DB2F4B', '#F58BA0', '#F9B4C1'], t: '#FFE9ED' },
  printemps: { nom: 'Printemps', mot: 'C’est le printemps, on sort les tables en terrasse.', m: [['fleur', '#F58BA0'], ['papillon', ORANGE, '#F7B52E'], ['fleur', '#F9C9D3'], ['fleur', '#8FB8F2']], p: 'petale', c: ['#F6A6B8', '#F9C9D3', '#FBD9A6'], t: '#FFEFF2' },
  paques: { nom: 'Pâques', mot: 'Joyeuses Pâques à vous et à votre équipe.', m: [['oeuf', '#F58BA0', '#fff'], ['cloche'], ['oeuf', '#6FB7E0', '#FFE08A'], ['oeuf', '#F7C340', '#D8343A'], ['cloche'], ['oeuf', '#7CC48D', '#fff']], p: 'petale', c: ['#F6A6B8', '#F7D27A', '#A9D6EE', '#B5DDBE'], t: '#FFF6DD' },
  muguet: { nom: '1er Mai', mot: 'Un brin de muguet pour vous porter bonheur.', m: [['brin']], pas: 66, f: '#3E8E4F', p: 'petale', c: ['#BFE0C6', '#D6ECD9', '#A5D3AF'], t: '#E9F6EC' },
  meres: { nom: 'Fête des Mères', mot: 'Bonne fête à toutes les mamans.', m: [['tulipe', '#EE6F92'], ['coeur', '#DB2F4B'], ['tulipe', '#F7A83C'], ['tulipe', '#D8343A']], p: 'petale', c: ['#F6A6B8', '#EE8FA9', '#F9C9D3'], t: '#FFEAF0' },
  peres: { nom: 'Fête des Pères', mot: 'Bonne fête à tous les papas.', m: [['cravate', MARINE, ORANGE], ['moustache', '#5B3A25'], ['cravate', '#2F6BC9', '#fff'], ['moustache', MARINE], ['cravate', '#D8343A', '#F7D27A']], pas: 62, p: 'confetti', c: ['#2F6BC9', ORANGE, '#9DB8E6'], t: '#E8F0FD' },
  musique: { nom: 'Fête de la musique', mot: 'Bonne fête de la musique, montez le son.', m: [['croche', MARINE], ['croches', ORANGE], ['croche', '#D8343A'], ['croches', '#2F6BC9']], p: 'note', c: [ORANGE, '#2F6BC9', '#D8343A'], t: '#FFF0E4' },
  ete: { nom: 'Été', mot: 'Même quand vous partez en vacances, votre site reste ouvert.', m: [['glace', '#F58BA0'], ['soleil'], ['pasteque'], ['glace', '#8FD1C0'], ['soleil'], ['pasteque']], p: 'lueur', c: ['#FFD25E', '#FFB765', '#FFE08A'], t: '#FFF1CF' },
  juillet: { nom: '14 Juillet', mot: 'Bon 14 Juillet à vous.', m: [['fanion', '#2450B0'], ['fanion', '#fff'], ['fanion', '#E0393E']], pas: 38, p: 'confetti', c: ['#2450B0', '#C9D3E5', '#E0393E'], feu: ['#7FA5FF', '#fff', '#FF6A6E'], ray: ['#2450B0', '#C9D3E5', '#E0393E', '#2450B0'], t: '#EAF0FC' },
  rentree: { nom: 'Rentrée', mot: 'Bonne rentrée à vous et à votre commerce.', m: [['crayon', '#F7B52E'], ['ardoise'], ['crayon', '#2F6BC9'], ['crayon', '#D8343A'], ['ardoise'], ['crayon', '#3E8E4F']], p: 'avion', c: ['#9DB8E6', '#F7B52E', '#BFCDE6'], t: '#FFF4D9' },
  automne: { nom: 'Automne', mot: 'Les feuilles tombent, votre site tient bon.', m: [['feuille', '#E0A02B', '#9C6312'], ['erable', '#C8461F', '#8A2C10'], ['feuille', '#B5652B', '#7A3F17'], ['erable', '#E9711C', '#A4480B']], p: 'feuille', c: ['#E0A02B', '#C8461F', '#E9711C', '#B5652B'], t: '#FFEEDD' },
  halloween: { nom: 'Halloween', mot: 'Joyeux Halloween. Ici, les prix ne font pas peur.', m: [['citrouille'], ['chauve'], ['fantome'], ['citrouille'], ['chauve']], pas: 60, p: 'chauve', c: [MARINE, '#2B4373'], n: ['#7586A6', '#0B0F14', '#56657F'], t: '#FFE9D8' }
};

/* ---------- la guirlande ---------- */
const boite = (c, h = '') => { const d = document.createElement('div'); d.className = c; d.setAttribute('aria-hidden', 'true'); d.innerHTML = h; return d; };
let haut, ciels = [], actif = '';
function guirlande(t) {
  const L = innerWidth, p = L < 900, k = p ? .66 : Math.min(1.05, Math.max(.8, innerHeight / 760)), n = Math.max(2, Math.round(L / (p ? 150 : 260))), l = L / n, creux = p ? 9 : 17, pas = (t.pas || 58) * k;
  let w = 'M0 3', h = ''; for (let i = 0; i < n; i++) w += `Q${(l * (i + .5)).toFixed(1)} ${3 + creux * 2} ${(l * (i + 1)).toFixed(1)} 3`;
  const N = Math.round(L / pas), e = L / N;
  for (let i = 0; i < N; i++) { const x = e * (i + .5), u = x % l / l, y = 3 + creux * 4 * u * (1 - u), [nom, ...c] = t.m[i % t.m.length];
    h += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})"><g class="pend" style="--d:${-(i * .73 % 3.4).toFixed(2)}s;--r:${(i * .045 % .9).toFixed(2)}s"><g transform="translate(-20)">${M[nom](...c)}</g></g></g>`; }
  haut.innerHTML = `<svg width="${L}" height="100" fill="none"><path d="${w}" stroke="${t.f || MARINE}" stroke-width="${p ? 1.6 : 2.2}"/>${Array.from({ length: n + 1 }, (_, i) => `<circle cx="${(l * i).toFixed(1)}" cy="3" r="${p ? 2.6 : 3.6}" fill="${ORANGE}"/>`).join('')}${h}</svg>`;
}

/* ---------- ce qui tombe, ou vole ---------- */
const S = { coeur: new Path2D('M0 5C-6 0 -8 -3 -5 -6C-3 -7.5 -.8 -6.5 0 -4.5C.8 -6.5 3 -7.5 5 -6C8 -3 6 0 0 5Z'), petale: new Path2D('M0 -7C5 -4 5 4 0 7C-4 4 -4 -3 0 -7Z'), feuille: new Path2D('M0 -8C6 -4 6 4 0 8C-6 4 -6 -4 0 -8ZM-.5 7L-.5 12L.5 12L.5 7Z'), avion: new Path2D('M10 0L-9 -6L-4 0L-9 6Z'), note: new Path2D('M2 -9H3.8C4 -5 8 -5 7 0C6 -3 4 -3 3.8 -3V5A4 3 0 1 1 2 3Z'), chauve: new Path2D('M0 -2L-1.5 -4.5L-2.5 -2C-5 -5 -9 -5 -13 -3C-11 -2.5 -10 -.5 -10 2C-8 .5 -6 .5 -5 2.5C-3 1.5 -1 2.5 0 5C1 2.5 3 1.5 5 2.5C6 .5 8 .5 10 2C10 -.5 11 -2.5 13 -3C9 -5 5 -5 2.5 -2L1.5 -4.5Z') };
class Ciel {
  constructor(boite, t, nuit) {
    const c = this.c = document.createElement('canvas'); this.b = boite; this.t = t; this.nuit = nuit; this.x = c.getContext('2d'); this.v = 0; this.g = []; this.e = []; boite.append(c);
    this.coul = nuit && t.n || t.c; this.vol = t.p === 'avion' || t.p === 'chauve';
    (this.ro = new ResizeObserver(() => this.taille())).observe(boite); this.taille();
    (this.io = new IntersectionObserver(e => { this.vu = e[0].isIntersecting; this.va(); })).observe(boite);
    this.vis = () => this.va(); document.addEventListener('visibilitychange', this.vis);
  }
  taille() { const d = Math.min(2, devicePixelRatio || 1), l = this.b.clientWidth, h = this.b.clientHeight; if (!l || !h || l === this.l && h === this.h) return; this.l = l; this.h = h; this.c.width = l * d; this.c.height = h * d; this.x.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(this.vol ? 7 : this.t.p === 'neige' ? 60 : 30, l * h / (this.vol ? 130000 : this.t.p === 'neige' ? 14000 : 30000))) + (this.vol ? 2 : 4); this.g = Array.from({ length: n }, () => this.un(true)); }
  un(partout) { const r = Math.random, p = this.t.p, v = this.vol, haut = p === 'lueur';
    const s = p === 'neige' ? 1.6 + r() * 3 : p === 'lueur' ? 3 + r() * 6 : p === 'confetti' ? 3 + r() * 3 : v ? .7 + r() * .8 : .7 + r() * .75;
    const g = { s, a: r() * 6.28, w: (r() - .5) * 1.6, ph: r() * 6.28, vy: v ? 0 : haut ? -(8 + r() * 14) : p === 'neige' ? 16 + s * 9 : 22 + r() * 26, vx: v ? (r() < .5 ? -1 : 1) * (45 + r() * 50) : 0, c: this.coul[r() * this.coul.length | 0], x: r() * this.l, y: r() * this.h };
    if (!partout) { if (v) { g.x = g.vx > 0 ? -20 : this.l + 20; g.y = r() * this.h * .8; } else g.y = haut ? this.h + 12 : -14; } return g; }
  va() { const m = this.vu && !document.hidden && !this.fini; if (m && !this.r) { this.d = performance.now(); this.pf = this.d + 500; this.r = requestAnimationFrame(t => this.tic(t)); } else if (!m && this.r) { cancelAnimationFrame(this.r); this.r = 0; } }
  eclate(x, y, cs, n = 34, f = 150) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * .2, v = f * (.55 + Math.random() * .5); this.e.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, d: 1.1 + Math.random() * .7, c: cs[i % cs.length] }); } }
  forme(g) { const x = this.x, p = this.t.p; x.fillStyle = g.c;
    if (p === 'neige' || p === 'lueur') { x.beginPath(); x.arc(g.x, g.y, g.s, 0, 6.3); x.fill(); return; }
    x.save(); x.translate(g.x, g.y);
    if (p === 'confetti') { x.rotate(g.a); x.scale(1, Math.cos(g.a * 2.3)); x.fillRect(-g.s, -g.s * .6, g.s * 2, g.s * 1.2); }
    else if (this.vol) { const s = g.s * (g.vx < 0 && p === 'avion' ? -1 : 1); x.rotate(Math.sin(g.ph) * .14); x.scale(s, Math.abs(s) * (p === 'chauve' ? .55 + .45 * Math.abs(Math.sin(g.ph * 5)) : 1)); x.fill(S[p]); }
    else { x.rotate(p === 'coeur' || p === 'note' ? Math.sin(g.a) * .4 : g.a); x.scale(g.s, g.s); x.fill(S[p]); }
    x.restore(); }
  tic(t) { const d = Math.min(.05, (t - this.d) / 1000), x = this.x; this.d = t; this.v *= .96; x.clearRect(0, 0, this.l, this.h); x.globalAlpha = this.nuit ? .85 : this.t.p === 'neige' ? .95 : .62;
    this.g.forEach((g, i) => { g.ph += d * 1.1; g.a += g.w * d; g.y += g.vy * d + (this.vol ? Math.sin(g.ph * 1.7) * 16 * d : 0); g.x += (g.vx + Math.sin(g.ph) * 13 + this.v * (1 + g.s * .15)) * d; if (g.x < -30 && !this.vol) g.x = this.l + 20; else if (g.x > this.l + 30 && !this.vol) g.x = -20;
      if (g.y > this.h + 16 || g.y < -20 || this.vol && (g.x < -40 || g.x > this.l + 40)) this.g[i] = this.un(); this.forme(g); });
    if (this.nuit && this.t.feu && t > this.pf) { this.pf = t + 900 + Math.random() * 1100; const q = this.t.feu, c = q[Math.random() * q.length | 0]; this.eclate(this.l * (.22 + Math.random() * .7), this.h * (.1 + Math.random() * .3), [c, c, q[0]], 46, 130); }
    this.e = this.e.filter(e => { e.t += d; const k = 1 - e.t / e.d; if (k <= 0) return false; e.vx *= .975; e.vy = e.vy * .975 + 70 * d; const X = e.x, Y = e.y; e.x += e.vx * d; e.y += e.vy * d; x.globalAlpha = k; x.strokeStyle = e.c; x.lineWidth = this.nuit ? 2.2 : 3.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(X - (e.x - X) * 3, Y - (e.y - Y) * 3); x.lineTo(e.x, e.y); x.stroke(); return true; });
    this.r = requestAnimationFrame(t => this.tic(t)); }
  stop() { this.fini = true; this.va(); this.ro.disconnect(); this.io.disconnect(); document.removeEventListener('visibilitychange', this.vis); this.c.remove(); }
}

/* ---------- pose et dépose ---------- */
const NS = 'http://www.w3.org/2000/svg', groupe = (h, c) => { const g = document.createElementNS(NS, 'g'); g.setAttribute('class', c); g.innerHTML = h; return g; };
function pose(nom) {
  document.querySelectorAll('.orn,.orn2,.voeu').forEach(e => e.remove()); document.querySelectorAll('.ray').forEach(r => r.setAttribute('stroke', ORANGE)); ciels.forEach(c => c.stop()); ciels = []; if (haut) haut.innerHTML = '';
  const t = T[nom], H = document.documentElement; actif = nom; H.dataset.decor = nom; H.classList.toggle('coiffe', !!t && (nom === 'printemps' || nom in O && nom !== 'ete')); H.style.setProperty('--teinte', t ? t.t : 'transparent'); if (!t) return;
  document.querySelectorAll('svg.logo').forEach(s => { const o = $('.o', s); if (nom === 'printemps') o.before(groupe(petales, 'orn')); else if (O[nom]) $('.cur', s).before(groupe(O[nom], 'orn')); if (t.ray) s.querySelectorAll('.ray').forEach((r, i) => r.setAttribute('stroke', t.ray[i])); });
  const th = $('.tete2'); if (th && O[nom] && !['ete', 'musique'].includes(nom)) { const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'orn2'); s.setAttribute('viewBox', '41 63 120 120'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = O[nom]; th.append(s); }
  const q = $('.qui'); if (q) { const b = document.createElement('b'); b.className = 'voeu'; b.textContent = typeof t.mot === 'function' ? t.mot(nom === vrai ? jourJ : jour(jourJ.getFullYear() + 1, 1, 1)) : t.mot; q.append(b); }
  if (haut) guirlande(t);
  if (!calme) { const d = $('.decor'), p = $('.nuit .ph'); if (d) ciels.push(new Ciel(d, t)); if (p) { let n = $('.ciel', p); if (!n) { n = boite('ciel'); p.append(n); } ciels.push(new Ciel(n, t, true)); } }
}
const jourJ = new Date(), vrai = duJour(jourJ), dem = new URLSearchParams(location.search).get('decor');
let garde; try { garde = sessionStorage.getItem('decor'); } catch { /* rien */ }
const hero = $('.hero');
if (hero) {
  const m = hero.parentNode, d = boite('decor'); haut = boite('guirlande'); m.prepend(d, haut);
  new ResizeObserver(() => { d.style.height = hero.offsetHeight + 'px'; }).observe(hero); d.style.height = hero.offsetHeight + 'px';
  let l = innerWidth; addEventListener('resize', () => { if (innerWidth !== l && T[actif]) { l = innerWidth; guirlande(T[actif]); } });
  /* on touche la guirlande : elle bouge, et ça éclate un peu */
  haut.addEventListener('pointerover', e => { const p = e.target.closest('.pend'); if (p && !p.classList.contains('va')) { p.classList.add('va'); setTimeout(() => p.classList.remove('va'), 1500); } });
  haut.addEventListener('click', e => { const p = e.target.closest('.pend'), r = d.getBoundingClientRect(); if (p && ciels[0]) ciels[0].eclate(e.clientX - r.left, e.clientY - r.top, T[actif].c, 26, 170); });
  let mx = 0; if (!calme) hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && ciels[0]) { ciels[0].v = Math.max(-70, Math.min(70, ciels[0].v + (e.clientX - mx) * .35)); mx = e.clientX; } }, { passive: true });
}
pose(dem in T || dem === 'aucun' ? dem : garde in T || garde === 'aucun' ? garde : vrai);
const pied = $('.pied .w');
if (pied) { const p = document.createElement('p'); p.className = 'deco'; p.innerHTML = `<label>Décor du site <select><option value="">Celui du moment (${T[vrai].nom})</option>${Object.keys(T).map(k => `<option value="${k}">${T[k].nom}</option>`).join('')}<option value="aucun">Sans décor</option></select></label>`; $('nav', pied).after(p);
  const s = $('select', p); s.value = actif === vrai ? '' : actif; s.onchange = () => { try { s.value ? sessionStorage.setItem('decor', s.value) : sessionStorage.removeItem('decor'); } catch { /* rien */ } pose(s.value || vrai); scrollTo({ top: 0, behavior: calme ? 'auto' : 'smooth' }); }; }
window.decorDuJour = duJour;
})();

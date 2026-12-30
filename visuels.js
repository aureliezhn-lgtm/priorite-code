// Panneaux, scènes et voyants, dessinés en SVG.
const RG = '#d3111a', BL = '#0a55b5', NR = '#15171a', JN = '#ffc400';
const svg = (vb, c, l = '') => `<svg viewBox="${vb}" role="img" aria-label="${l}">${c}</svg>`;
const tri = c => `<path d="M50 9 94 86H6Z" fill="#fff" stroke="${RG}" stroke-width="10" stroke-linejoin="round"/>${c}`;
const rond = c => `<circle cx="50" cy="50" r="42" fill="#fff" stroke="${RG}" stroke-width="10"/>${c}`;
const bleu = c => `<circle cx="50" cy="50" r="46" fill="${BL}" stroke="#fff" stroke-width="2"/>${c}`;
const carre = c => `<rect x="4" y="4" width="92" height="92" rx="7" fill="${BL}" stroke="#fff" stroke-width="2"/>${c}`;
const tr = (d, c = NR, w = 7) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
const pl = (d, c = NR) => `<path d="${d}" fill="${c}"/>`;
const tx = (t, s, y, c = NR) => `<text x="50" y="${y}" text-anchor="middle" font-family="Overpass,Arial,sans-serif" font-weight="800" font-size="${s}" fill="${c}">${t}</text>`;
const auto = (x, y, c) => pl(`M${x} ${y}q0-5 3-6l3-8q1-2 4-2h9q3 0 4 2l3 8q3 1 3 6v9h-5v4h-5v-4h-9v4h-5v-4h-5z`, c);
const homme = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"><circle cx="0" cy="-22" r="4.500" fill="${c}" stroke="none"/><path d="M0-13V3M0 3-8 20M0 3 8 11 9 20M0-11-9-3M0-11 9-2"/></g>`;
const velo = c => `<g fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round"><circle cx="30" cy="59" r="12"/><circle cx="70" cy="59" r="12"/><path d="M30 59 42 39H62L50 59H30M42 39 50 59M58 32H64L70 59M37 35H46"/></g>`;
const FAM = { danger: 'Danger', prio: 'Priorité', inter: 'Interdiction', oblig: 'Obligation', indic: 'Indication' };
const PANNEAUX = {
  stop: ['prio', 'Stop', 'Arrêt complet obligatoire, puis je cède le passage des deux côtés.', pl('M30 3H70L97 30V70L70 97H30L3 70V30Z', '#fff') + pl('M32 7H68L93 32V68L68 93H32L7 68V32Z', RG) + tx('STOP', 32, 61, '#fff')],
  cedez: ['prio', 'Cédez le passage', 'Je cède le passage à droite et à gauche. L’arrêt n’est pas systématique.', `<path d="M50 91 94 14H6Z" fill="#fff" stroke="${RG}" stroke-width="10" stroke-linejoin="round"/>`],
  prioritaire: ['prio', 'Route prioritaire', 'Je suis prioritaire à toutes les intersections, jusqu’au panneau de fin.', `<path d="M50 5 95 50 50 95 5 50Z" fill="#fff" stroke="#c9ccd0" stroke-width="2"/>` + pl('M50 20 80 50 50 80 20 50Z', JN)],
  finprio: ['prio', 'Fin de route prioritaire', 'Je perds ma priorité : attention aux prochaines intersections.', `<path d="M50 5 95 50 50 95 5 50Z" fill="#fff" stroke="#c9ccd0" stroke-width="2"/>` + pl('M50 20 80 50 50 80 20 50Z', JN) + tr('M28 72 72 28', NR, 6)],
  croix: ['prio', 'Priorité à droite', 'À la prochaine intersection, je cède le passage à droite.', tri(tr('M36 45 64 75M64 45 36 75', NR, 8))],
  ponctuelle: ['prio', 'Priorité ponctuelle', 'Je suis prioritaire à la prochaine intersection seulement.', tri(tr('M50 78V42', NR, 9) + pl('M50 27 60 45H40Z') + tr('M34 62H66', NR, 4))],
  giratoire: ['prio', 'Carrefour à sens giratoire', 'Je céderai le passage aux véhicules déjà sur l’anneau.', tri([0, 120, 240].map(a => `<g transform="rotate(${a} 50 61)"><path d="M39.500 54A13 13 0 0 1 58 51" fill="none" stroke="${NR}" stroke-width="5"/><path d="M55 44 66 55 53 58Z" fill="${NR}"/></g>`).join(''))],
  prioface: ['prio', 'Priorité sur le sens inverse', 'Le passage est étroit : les véhicules d’en face me laissent passer.', carre(tr('M64 82V40', '#fff', 10) + pl('M64 18 78 42H50Z', '#fff') + tr('M33 18V62', RG, 7) + pl('M33 80 43 60H23Z', RG))],
  cederface: ['prio', 'Céder au sens inverse', 'Le passage est étroit : je laisse passer les véhicules d’en face.', rond(tr('M38 24V62', NR, 8) + pl('M38 80 49 58H27Z') + tr('M63 76V40', RG, 7) + pl('M63 22 73 42H53Z', RG))],
  virage: ['danger', 'Virage à droite', 'Je ralentis avant d’entrer dans le virage.', tri(tr('M43 78V61Q43 52 50 51T58 42', NR, 8) + pl('M57 29 67 45 48 44Z'))],
  doublesens: ['danger', 'Circulation dans les deux sens', 'La chaussée passe à double sens : je serre à droite.', tri(tr('M40 45V65M60 58V77', NR, 6) + pl('M40 79 48 63H32ZM60 43 68 59H52Z'))],
  dos: ['danger', 'Dos d’âne ou ralentisseur', 'Je ralentis avant l’obstacle.', tri(pl('M25 76H75V71H68Q62 71 59 63 56 54 50 54T41 63Q38 71 32 71H25Z'))],
  retreci: ['danger', 'Chaussée rétrécie', 'La route devient plus étroite : j’anticipe le croisement.', tri(tr('M36 78V66L43 55V40M64 78V66L57 55V40', NR, 6))],
  feux: ['danger', 'Feux tricolores', 'Des feux règlent la circulation un peu plus loin.', tri(`<rect x="41" y="33" width="18" height="46" rx="4" fill="${NR}"/><circle cx="50" cy="42" r="5.500" fill="#f22"/><circle cx="50" cy="56" r="5.500" fill="${JN}"/><circle cx="50" cy="70" r="5.500" fill="#19b34a"/>`)],
  ecole: ['danger', 'Endroit fréquenté par les enfants', 'École ou aire de jeux à proximité : je ralentis fortement.', tri(homme(40, 63, .72, NR) + homme(61, 66, .58, NR))],
  autre: ['danger', 'Autre danger', 'Un danger, parfois précisé par un panonceau.', tri(pl('M45 34H55L53 62H47Z') + `<circle cx="50" cy="72" r="5" fill="${NR}"/>`)],
  sensinterdit: ['inter', 'Sens interdit', 'Aucun véhicule ne peut entrer par ce côté.', `<circle cx="50" cy="50" r="46" fill="${RG}" stroke="#fff" stroke-width="2"/><rect x="18" y="41" width="64" height="18" fill="#fff"/>`],
  circinterdite: ['inter', 'Circulation interdite', 'Interdit à tous les véhicules, dans les deux sens.', rond('')],
  v50: ['inter', 'Vitesse limitée à 50 km/h', 'Je ne dépasse pas 50 km/h à partir du panneau.', rond(tx('50', 44, 66))],
  depasser: ['inter', 'Interdiction de dépasser', 'Tous véhicules à moteur, sauf deux-roues sans side-car.', rond(auto(20, 52, RG) + auto(52, 52, NR))],
  demitour: ['inter', 'Demi-tour interdit', 'Interdit jusqu’à la prochaine intersection comprise.', rond(tr('M62 76V44Q62 30 50 30T38 44V54', NR, 8) + pl('M38 72 50 52H26Z') + tr('M21 21 79 79', RG, 8))],
  velointerdit: ['inter', 'Accès interdit aux cyclistes', 'Les cyclistes ne peuvent pas emprunter cette voie.', rond(velo(NR))],
  stationner: ['inter', 'Stationnement interdit', 'L’arrêt bref reste autorisé.', `<circle cx="50" cy="50" r="42" fill="${BL}" stroke="${RG}" stroke-width="10"/>` + tr('M21 21 79 79', RG, 9)],
  arret: ['inter', 'Arrêt et stationnement interdits', 'Je ne peux même pas déposer un passager.', `<circle cx="50" cy="50" r="42" fill="${BL}" stroke="${RG}" stroke-width="10"/>` + tr('M21 21 79 79M79 21 21 79', RG, 9)],
  fininter: ['inter', 'Fin d’interdictions', 'Fin des interdictions signalées avant pour les véhicules en mouvement.', `<circle cx="50" cy="50" r="45" fill="#fff" stroke="${NR}" stroke-width="3"/>` + tr('M17 73 73 17M22 78 78 22M27 83 83 27', NR, 3)],
  droit: ['oblig', 'Aller tout droit', 'Direction obligatoire à la prochaine intersection.', bleu(tr('M50 82V44', '#fff', 12) + pl('M50 16 70 47H30Z', '#fff'))],
  adroite: ['oblig', 'Tourner à droite', 'Je tourne à droite avant le panneau.', bleu(tr('M18 50H56', '#fff', 12) + pl('M84 50 53 70V30Z', '#fff'))],
  cyclable: ['oblig', 'Piste réservée aux cyclistes', 'Obligatoire pour les vélos, interdite aux voitures.', bleu(velo('#fff'))],
  v30min: ['oblig', 'Vitesse minimale 30 km/h', 'Je roule au moins à 30 km/h, si les conditions le permettent.', bleu(tx('30', 44, 66, '#fff'))],
  pieton: ['indic', 'Passage piéton', 'Placé à l’endroit même du passage : je me tiens prêt à m’arrêter.', carre(pl('M50 14 88 80H12Z', '#fff') + homme(50, 57, .85, NR) + tr('M24 77H34M40 77H60M66 77H76', NR, 3))],
  unique: ['indic', 'Sens unique', 'Tous les véhicules circulent dans le même sens.', carre(tr('M50 85V44', '#fff', 14) + pl('M50 13 73 47H27Z', '#fff'))],
  impasse: ['indic', 'Impasse', 'Cette route n’a pas d’autre sortie.', carre(tr('M50 86V34', '#fff', 14) + tr('M27 27H73', RG, 14))],
  parking: ['indic', 'Parking', 'Lieu aménagé pour le stationnement.', carre(tx('P', 78, 78, '#fff'))],
  autoroute: ['indic', 'Autoroute', 'Début d’autoroute : 130 km/h au maximum, 110 par temps de pluie.', carre(pl('M42 16H47L42 88H20ZM53 16H58L80 88H58Z', '#fff') + pl('M18 38H82V46H18Z', '#fff') + tr('M42 38V46M58 38V46', BL, 2))]
};
const voiture = (x, y, a, c, t = '') => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-13" y="-21" width="30" height="46" rx="8" fill="#0003"/><rect x="-14" y="-23" width="28" height="46" rx="8" fill="${c}"/><path d="M-10-9Q0-14 10-9L8-2H-8ZM-8 13H8L10 18Q0 21-10 18Z" fill="#16202c"/><rect x="-9" y="0" width="18" height="11" rx="2" fill="#fff3"/><path d="M-11-21h6M5-21h6" stroke="#fff6c9" stroke-width="3"/></g>${t}`;
const fl = d => `<path d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="7 5" marker-end="url(#f)"/>`;
const carrefour = c => svg('0 0 360 220', `<defs><marker id="f" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 10 5 0 10Z" fill="#fff"/></marker></defs><rect width="360" height="220" fill="#5d9a57"/><g fill="#d9d4c8"><path d="M0 60H130V0H230V60H360V160H230V220H130V160H0Z"/></g><path d="M0 70H140V0H220V70H360V150H220V220H140V150H0Z" fill="#50565e"/><path d="M0 110H132M228 110H360M180 0V62M180 158V220" stroke="#fff" stroke-width="3" stroke-dasharray="12 9"/><g fill="#3c7a3f"><circle cx="50" cy="26" r="17"/><circle cx="84" cy="18" r="11"/><circle cx="306" cy="190" r="18"/><circle cx="272" cy="203" r="10"/></g><g fill="#c56a48"><rect x="268" y="10" width="62" height="36" rx="2"/><rect x="28" y="178" width="66" height="34" rx="2"/></g><path d="M268 28H330M28 195H94" stroke="#9b4c30" stroke-width="3"/>${c}`, 'Intersection vue du dessus');
const BV = '#2f86f0', RV = '#e3262e';
const SCENES = {
  droite: () => carrefour(fl('M200 160V92') + fl('M262 90H200') + voiture(200, 187, 0, BV) + voiture(290, 90, -90, RV)),
  gauche: () => carrefour(fl('M200 160V120Q200 90 160 90H120') + fl('M160 60V145') + voiture(200, 187, 0, BV) + voiture(160, 34, 180, RV)),
  stopscene: () => carrefour('<path d="M182 154H220" stroke="#fff" stroke-width="7"/>' + fl('M100 130H165') + voiture(200, 187, 0, BV) + voiture(70, 130, 90, RV) + `<g transform="translate(236 164) scale(.4)">${PANNEAUX.stop[3]}</g>`),
  camion: () => svg('0 0 360 220', `<rect width="360" height="220" fill="#5d9a57"/><rect x="80" width="200" height="220" fill="#50565e"/><path d="M88 0V220M272 0V220" stroke="#fff" stroke-width="3"/><path d="M180 0V220" stroke="#fff" stroke-width="3" stroke-dasharray="18 14"/><path d="M158 48 268 80V206H158Z" fill="#ffc40066"/><rect x="104" y="72" width="54" height="138" rx="3" fill="#eef0f2"/><path d="M104 105H158M104 140H158M104 175H158" stroke="#cfd4d9" stroke-width="2"/><rect x="106" y="32" width="50" height="37" rx="7" fill="${RV}"/><path d="M111 38H151L148 48H114Z" fill="#16202c"/>${voiture(218, 128, 0, BV)}`, 'Camion et voiture côte à côte, vus du dessus')
};
const feu = n => svg('0 0 360 220', `<rect width="360" height="220" fill="#9cc9ec"/><path d="M0 220V120H40V82H92V104H130V60H176V220ZM240 220V96H290V70H336V112H360V220Z" fill="#6d9cc4"/><rect x="176" y="150" width="8" height="70" fill="#3b4048"/><rect x="146" y="16" width="68" height="152" rx="14" fill="#1c1f24"/>${['#ff3b30', '#ffb800', '#22c55e'].map((c, i) => `<circle cx="180" cy="${46 + i * 46}" r="18" fill="${(n == 2 ? 0 : 1) == i ? c : '#3a3f47'}"/>`).join('')}`, n == 2 ? 'Feu rouge' : 'Feu jaune');
const VOY = {
  huile: '<path d="M22 50H34L40 42H58V50L84 38 88 42 64 68H34V56H22ZM44 42V36M38 35H50" /><path d="M88 52q5 8 0 11t0-11" fill="currentColor"/>',
  batterie: '<path d="M20 38H80V72H20ZM28 38V30H38V38M62 38V30H72V38M29 55H41M59 55H71M65 49V61"/>',
  temp: '<path d="M50 22V56M50 24H60M50 34H60M50 44H60"/><circle cx="50" cy="60" r="6" fill="currentColor"/><path d="M20 62q7-6 14 0M66 62q7-6 14 0M20 76q7.500-6 15 0t15 0 15 0 15 0"/>'
};
const voyant = n => svg('0 0 360 220', `<rect width="360" height="220" fill="#14171c"/><path d="M30 220A150 150 0 0 1 330 220" fill="none" stroke="#3a414b" stroke-width="3"/>${[...Array(11)].map((_, i) => `<path d="M42 220H${i % 2 ? 52 : 60}" stroke="#8d96a3" stroke-width="3" transform="rotate(${i * 18} 180 220)"/>`).join('')}<g transform="translate(110 70) scale(1.400)" color="#ff4a3d" fill="none" stroke="#ff4a3d" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${VOY[n]}</g>`, 'Voyant rouge au tableau de bord');
const panneau = k => svg('0 0 100 100', PANNEAUX[k][3], '');
const visuel = s => !s ? '' : s.startsWith('p:') ? `<div class="vis seul">${panneau(s.slice(2))}</div>` : `<div class="vis">${s.startsWith('feu:') ? feu(s.slice(4)) : s.startsWith('v:') ? voyant(s.slice(2)) : SCENES[s]()}</div>`;

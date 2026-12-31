{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const SEUIL = 35, NB = 40, SEC = 20, VALIDE = .8;
// Une couleur par thème, la même partout : onglets, séries, barres, questions
const TEINTE = { L: '#0a5bc8', C: '#7a35c4', R: '#4a5f75', U: '#c2410c', D: '#b5127a', A: '#c81e2b', P: '#4453c4', M: '#8a5a00', S: '#0f766e', E: '#2f7a22' };
const T = Object.keys(THEMES), par = {}; T.forEach(t => par[t] = QUESTIONS.filter(q => q.t === t));
const PAR_ID = new Map(QUESTIONS.map(q => [q.id, q]));
const jour = (d = 0) => { const x = new Date(); x.setDate(x.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
const pl = (n, s, p) => `${n} ${n > 1 ? p : s}`;

// Séries de 10 par thème ; un reste de moins de 5 questions rejoint la série précédente
const SERIES = {};
T.forEach(t => { const l = par[t], c = []; for (let i = 0; i < l.length; i += 10) c.push(l.slice(i, i + 10)); if (c.length > 1 && c.at(-1).length < 5) c[c.length - 2].push(...c.pop()); c.forEach((q, i) => SERIES[`${t}${i + 1}`] = { t, n: i + 1, l: q.map(x => x.id) }); });
const seriesDe = t => Object.keys(SERIES).filter(k => SERIES[k].t === t);
// 8 examens fixes : 320 questions distribuées thème par thème, sans doublon d'un examen à l'autre
const EXAMENS = Array.from({ length: 8 }, () => []);
T.flatMap(t => QUESTIONS.slice(0, 320).filter(q => q.t === t)).forEach((q, i) => EXAMENS[i % 8].push(q.id));

const juge = id => P.mem[id]?.[0];
const DELAI = [0, 1, 3, 7, 16]; // jours avant de revoir une question, selon le niveau de mémoire
const errs = () => QUESTIONS.filter(q => juge(q.id) === 0);
const dues = () => QUESTIONS.filter(q => { const m = P.mem[q.id]; return m && m[0] && Date.now() - m[2] > DELAI[m[1]] * JOUR; });
const favs = () => QUESTIONS.filter(q => P.fav[q.id]?.[0]);
const ok = t => par[t].filter(q => juge(q.id) === 1).length, part = t => ok(t) / par[t].length;
const vues = () => QUESTIONS.filter(q => P.mem[q.id]).length;
const sues = () => QUESTIONS.filter(q => juge(q.id) === 1).length, maitrise = () => Math.round(sues() / QUESTIONS.length * 100);
const valide = k => { const s = P.series[k]; return !!s && s[0] / s[1] >= VALIDE; };
const daffilee = () => { let n = 0, d = P.jours[jour()] ? 0 : -1; while (P.jours[jour(d)]) { n++; d--; } return n; };
const noter = (id, bon) => { const m = P.mem[id], recent = m && m[0] && Date.now() - m[2] < JOUR / 2; P.mem[id] = [bon ? 1 : 0, bon ? recent ? m[1] : Math.min(4, (m?.[1] ?? 0) + 1) : 0, Date.now()]; };
const compter = n => { P.jours[jour()] = (P.jours[jour()] || 0) + n; };
const fait = l => (P.faits[jour()] || '').includes(l), cocher = l => { if (!fait(l)) P.faits[jour()] = (P.faits[jour()] || '') + l; };

const IC = {
  accueil: '<path d="M3 11 12 3l9 8v10h-6v-6H9v6H3z"/>', cours: '<path d="M4 4h6q2 0 2 2v15q0-2-2-2H4zM20 4h-6q-2 0-2 2v15q0-2 2-2h6z"/>', series: '<path d="M9 6h12M9 12h12M9 18h12M3 6l1.500 1.500L7 5M3 12l1.500 1.500L7 11M3 18l1.500 1.500L7 17"/>',
  examens: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', progres: '<path d="M4 20V12M10 20V4M16 20v-6M21 20H3"/>',
  suivant: '<path d="M5 12h14M13 6l6 6-6 6"/>', son: '<path d="M4 9h4l5-4v14l-5-4H4zM16 9q3 3 0 6M19 6q6 6 0 12"/>', retour: '<path d="M19 12H5M11 6l-6 6 6 6"/>', oui: '<path d="m5 12 5 5L20 7"/>', non: '<path d="M6 6l12 12M18 6 6 18"/>', etoile: '<path d="m12 3 2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const btn = (txt, go, k = '', c = '') => `<button class="btn ${c}" data-go="${go}" data-k="${k}">${txt}</button>`;
const lien = (txt, h, c = 'btn') => `<a class="${c}" href="#${h}">${txt}</a>`;
const jauge = p => `<div class="bar"><i style="width:${p * 100}%"></i></div>`;
const teinte = t => `style="--t:${TEINTE[t]}"`;
const anneau = p => `<svg class="ann" viewBox="0 0 120 120" role="img" aria-label="${p} % maîtrisé"><circle cx="60" cy="60" r="50"/><circle cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="${p} 100" class="v"/><text x="60" y="62">${p} %</text><text x="60" y="80" class="p">maîtrisé</text></svg>`;
const onglets = (l, actif) => `<div class="onglets">${l.map(([h, n, c]) => `<a href="#${h}" ${h === actif ? 'aria-current="page"' : ''}>${n}${c ? `<b>${c}</b>` : ''}</a>`).join('')}</div>`;
const maVoiture = () => vehicule(P.profil.modele, P.profil.peinture, P.profil.prenom);

// ---------- Coach ----------
function prochaineSerie() {
  const l = T.filter(t => seriesDe(t).some(k => !valide(k)));
  const vus = l.filter(t => par[t].some(q => P.mem[q.id])).sort((a, b) => part(a) - part(b));
  const t = vus.find(x => part(x) < .6) || l[0]; // d'abord terminer un thème fragile, sinon avancer dans l'ordre
  return t && seriesDe(t).find(k => !valide(k));
}
function programme() {
  const r = errs().length + dues().length, s = prochaineSerie(), l = [], dernier = P.exam.at(-1)?.ts || 0;
  if (r || fait('r')) l.push({ c: 'r', h: 'Révision du jour', p: r ? `${pl(Math.min(15, r), 'question', 'questions')} à consolider avant de les oublier` : 'Tout est à jour', b: ['Réviser', 'revision'], t: 'M' });
  if (s) { const x = SERIES[s]; l.push({ c: 's', h: `${THEMES[x.t]}, série ${x.n}`, p: P.lus[x.t] ? `${x.l.length} questions pour avancer dans ce thème` : FICHES[x.t].i, b: ['Commencer la série', 'serie', s], fiche: !P.lus[x.t] && x.t, t: x.t }); }
  if (fait('e') || !s || maitrise() >= 30 && Date.now() - dernier > 2 * JOUR) { const n = EXAMENS.findIndex((_, i) => !P.series['X' + (i + 1)]) + 1; l.push({ c: 'e', h: n ? `Examen blanc ${n}` : 'Examen surprise', p: '40 questions pour mesurer ton niveau', b: ['Passer l’examen', 'examen', n || ''], t: 'C' }); }
  return l;
}
function verdict() {
  const d = P.exam.slice(-3).map(e => e.n), m = d.length ? Math.round(d.reduce((a, b) => a + b, 0) / d.length) : 0;
  if (!d.length) return ['Niveau à mesurer', 'Un premier examen blanc donnera une base à ton coach.'];
  if (d.length === 3 && d.every(n => n >= SEUIL)) return ['Tu as le niveau', `Trois examens réussis d’affilée, ${m} de moyenne. Tu peux réserver sereinement.`];
  if (m >= SEUIL) return ['Tu y es presque', `${m} de moyenne sur ${NB}. Confirme avec ${pl(3 - d.length || 1, 'autre examen réussi', 'autres examens réussis')}.`];
  return [`Encore ${pl(SEUIL - m, 'point', 'points')} à gagner`, `Ta moyenne récente est de ${m} sur ${NB}, il en faut ${SEUIL}.`];
}
function echeance() {
  const d = P.profil.date; if (!d) return null;
  const j = Math.round((new Date(d + 'T12:00') - new Date(jour() + 'T12:00')) / JOUR); if (j < 0) return ['Ta date d’examen est passée', 'Mets-la à jour dans ton profil.'];
  const reste = QUESTIONS.length - sues();
  return [j ? `Examen dans ${pl(j, 'jour', 'jours')}` : 'C’est aujourd’hui', !j ? 'Respire, lis chaque question jusqu’au bout.' : reste ? `Pour tout maîtriser à temps : environ ${pl(Math.ceil(reste / Math.max(1, j - 2)), 'nouvelle question', 'nouvelles questions')} par jour.` : 'Tout est maîtrisé. Entretiens avec la révision du jour.'];
}
const faible = () => T.filter(t => par[t].filter(q => P.mem[q.id]).length >= 5).map(t => { const l = par[t].filter(q => P.mem[q.id]); return [t, l.filter(q => juge(q.id)).length / l.length]; }).sort((a, b) => a[1] - b[1])[0];

// ---------- Séances ----------
// { mode, k, titre, t, liste, i, choix, res, vu, fin, fini }
let S = null, tick = null, fam = '', rech = '', efface = false, filtre = '';
const cleS = () => 'pc-seance-' + (Compte.moi?.id || 'invite');
const garder = () => { if (S && S.mode !== 'examen') ecrire(cleS(), S.fini ? null : S); }; // un examen ne se reprend pas
const signQ = k => {
  const [f, nom, sens] = PANNEAUX[k], h = [...k].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7);
  const autres = Object.keys(PANNEAUX).filter(x => x !== k).sort((a, b) => (PANNEAUX[a][0] !== f) - (PANNEAUX[b][0] !== f)).slice(0, 7);
  const r = [0, 1, 2].map(i => PANNEAUX[autres[(h + i) % 7]][1]); r.splice(h % 4, 0, nom);
  return { id: 'p:' + k, s: 'p:' + k, q: 'Que signifie ce panneau ?', r, b: [h % 4], e: sens };
};
const get = id => id.startsWith('p:') ? signQ(id.slice(2)) : PAR_ID.get(id);
const juste = (q, c = []) => c.length === q.b.length && q.b.every(x => c.includes(x));
const score = () => S.liste.filter((id, i) => juste(get(id), S.res[i])).length;
const reprise = () => { const s = lire(cleS()); return s?.liste?.length && s.res?.length && s.liste.every(id => typeof id === 'string' && (id.startsWith('p:') ? PANNEAUX[id.slice(2)] : get(id))) ? s : null; };
function lancer(mode, k = '') {
  const ids = l => l.map(q => q.id); let titre, liste, t = '';
  if (mode === 'serie') { const s = SERIES[k]; t = s.t; titre = `${THEMES[t]}, série ${s.n}`; liste = mix(s.l); }
  else if (mode === 'examen') {
    if (k) { titre = `Examen blanc ${k}`; liste = mix(EXAMENS[k - 1]); }
    else { const base = T.flatMap(x => mix(par[x]).slice(0, 2)); titre = 'Examen surprise'; liste = ids(mix([...base, ...mix(QUESTIONS.filter(q => !base.includes(q))).slice(0, NB - base.length)])); }
  } else if (mode === 'revision') { titre = 'Révision du jour'; liste = ids(mix([...mix(errs()), ...dues().sort((a, b) => P.mem[a.id][2] - P.mem[b.id][2])].slice(0, 15))); }
  else if (mode === 'erreurs') { titre = 'Mes erreurs'; liste = ids(mix(errs()).slice(0, 20)); }
  else if (mode === 'favoris') { titre = 'Mes favoris'; liste = ids(mix(favs()).slice(0, 20)); }
  else if (mode === 'panneaux') { titre = 'Panneaux'; liste = mix(Object.keys(PANNEAUX)).slice(0, 10).map(x => 'p:' + x); }
  else { titre = 'Série mélangée'; liste = ids(mix(QUESTIONS).sort((a, b) => (juge(a.id) ?? .5) - (juge(b.id) ?? .5)).slice(0, 10)); }
  if (!liste.length) return;
  filtre = ''; S = { mode, k, t, titre, liste, i: 0, choix: [], res: [], vu: false, fini: false, fin: Date.now() + SEC * 1000 };
  draw(true);
}
function valider() {
  if (!S || S.fini || S.vu) return;
  const q = get(S.liste[S.i]); S.res[S.i] = [...S.choix];
  if (S.mode === 'examen') return avancer();
  if (q.t) noter(q.id, juste(q, S.choix));
  compter(1); save(); S.vu = true; garder(); draw(); $('.exp')?.scrollIntoView({ block: 'nearest' });
}
function avancer() {
  S.i++; S.choix = []; S.vu = false; S.fin = Date.now() + SEC * 1000;
  if (S.i >= S.liste.length) {
    S.fini = true; const n = score(), N = S.liste.length, meilleur = k => { const a = P.series[k]; P.series[k] = [Math.max(n, a?.[0] ?? 0), N, Date.now()]; };
    if (S.mode === 'examen') { S.liste.forEach((id, i) => noter(id, juste(get(id), S.res[i]))); P.exam = [...P.exam, { n, ts: Date.now(), x: String(S.k || 'S') }].slice(-60); if (S.k) meilleur('X' + S.k); compter(NB); cocher('e'); }
    if (S.mode === 'serie') { meilleur(S.k); cocher('s'); }
    if (S.mode === 'revision') cocher('r');
    save();
  }
  garder(); draw(true);
}
const quitter = () => { garder(); S = null; draw(true); };

// ---------- Écrans ----------
const lignes = n => Array.from({ length: n }, (_, i) => i - n + 1).map(d => { const q = P.jours[jour(d)] || 0, x = new Date(); x.setDate(x.getDate() + d); return { q, d, nom: x.toLocaleDateString('fr-FR', { weekday: 'short' }).slice(0, 3), date: x.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) }; });
const semaine = () => `<div class="sem">${lignes(7).map(x => `<div class="${x.q >= P.profil.but ? 'plein' : ''}"><b>${x.q || ''}</b><span><i style="height:${Math.min(1, x.q / P.profil.but) * 100}%"></i></span>${x.nom}</div>`).join('')}</div>`;
const examensG = n => `<div class="scroll"><div class="hist"><u style="bottom:${SEUIL / NB * 110 + 22}px"></u>${P.exam.slice(-n).map(e => `<div class="${e.n >= SEUIL ? 'ok' : ''}"><b>${e.n}</b><i style="height:${e.n / NB * 110}px"></i><span>${e.x === 'S' || !e.x ? 'Surprise' : 'N° ' + esc(e.x)}</span></div>`).join('')}</div></div><p class="sub">Le trait marque les ${SEUIL} bonnes réponses nécessaires.</p>`;
const carteFiche = t => `<a class="carte" ${teinte(t)} href="#fiche-${t}">${ILLU[t]()}<div><h3>${THEMES[t]}</h3><p>${P.lus[t] ? 'Fiche lue' : `${FICHES[t].p.length} points à connaître`}</p>${jauge(part(t))}</div></a>`;
const vide_ = (h, p, b) => `<div class="videe"><h2>${h}</h2><p>${p}</p><div class="row">${b}</div></div>`;
const tabS = a => onglets([['series', 'Par thème'], ['erreurs', 'Mes erreurs', errs().length], ['favoris', 'Favoris', favs().length]], a);
const tabP = a => onglets([['progres', 'Vue d’ensemble'], ['themes', 'Par thème'], ['resultats', 'Examens']], a);
const tabC = a => onglets([['cours', 'Fiches'], ['panneaux', 'Panneaux']], a);
const tabM = a => onglets([['profil', 'Mon profil'], ['compte', 'Mon compte']], a);
const listeQ = l => l.map(q => `<details class="lq" ${teinte(q.t)}><summary><i></i><span>${q.q}</span></summary><div class="rev">${imageQ(q)}<div><p class="bo">Bonne réponse : ${q.b.map(i => q.r[i]).join(' ; ')}</p><p>${q.e}</p></div></div></details>`).join('');
let themeActif = 'L', affiche = '';

const V = {
  accueil() {
    const l = programme(), e = l.find(x => !fait(x.c)), r = reprise(), v = verdict(), d = echeance(), f = faible(), n = P.profil.prenom;
    const hero = r ? { h: r.titre, p: `Il te reste ${pl(r.liste.length - r.res.length, 'question', 'questions')} sur ${r.liste.length}.`, b: `${btn('Reprendre', 'reprendre')}`, t: r.t || 'L' }
      : e ? { h: e.h, p: e.p, b: e.fiche ? lien('Lire la fiche', 'fiche-' + e.fiche) + btn('Passer à la série', ...e.b.slice(1), 'o') : btn(...e.b), t: e.t }
      : { h: 'Programme du jour terminé', p: 'Beau travail. Tu peux t’arrêter là ou continuer sur ta lancée.', b: btn('Série mélangée', 'rapide'), t: 'E' };
    return `<section class="salut"><h1>${n ? `Bonjour ${esc(n)}` : 'Bonjour'}</h1>${n ? '' : lien('Personnaliser mon profil', 'profil', 'lien')}</section>
<section class="coach"><div><p>${r ? 'Série en cours' : e ? vues() ? 'Ton coach te propose' : 'On commence par ici' : 'Bravo'}</p><h2>${hero.h}</h2><p>${hero.p}</p><div class="row">${hero.b}</div></div>${ILLU[hero.t]()}</section>
<section class="duo"><div class="bloc"><h2>Programme du jour</h2><ul class="prog">${l.map(x => `<li class="${fait(x.c) ? 'fait' : ''}"><i>${fait(x.c) ? ic('oui') : ''}</i><div><b>${x.h}</b><span>${fait(x.c) && x.c === 's' ? 'Une série faite aujourd’hui, voici la suivante' : fait(x.c) ? 'Fait aujourd’hui' : x.p}</span></div><button data-go="${x.b[1]}" data-k="${x.b[2] ?? ''}" aria-label="${x.h}" ${x.c === 'r' && !(errs().length + dues().length) ? 'disabled' : ''}>${ic('suivant')}</button></li>`).join('')}</ul></div>
<div class="bloc"><h2>L’avis du coach</h2><div class="avis"><div><b>${v[0]}</b><p>${v[1]}</p></div>${f ? `<div ${teinte(f[0])} class="tt"><b>${f[1] < VALIDE ? `Point faible : ${THEMES[f[0]].toLowerCase()}` : 'Aucun point faible marqué'}</b><p>${f[1] < VALIDE ? `${Math.round(f[1] * 100)} % de réussite sur les questions déjà vues.` : 'Tous les thèmes commencés dépassent 80 % de réussite.'}</p></div>` : ''}<div>${d ? `<b>${d[0]}</b><p>${d[1]}</p>` : `<b>Ta date d’examen ?</b><p>Indique-la dans ${lien('ton profil', 'profil', 'lien')} et je calcule ton rythme.</p>`}</div></div></div></section>
<section class="duo"><div class="bloc cote">${anneau(maitrise())}<p>${vues() ? `<b>${pl(vues(), 'question vue', 'questions vues')}</b> sur ${QUESTIONS.length}, ${pl(sues(), 'réussie', 'réussies')}.` : 'Réponds à tes premières questions pour lancer le suivi.'}</p></div><div class="bloc"><h2>${daffilee() > 1 ? `${daffilee()} jours d’affilée` : 'Ta semaine'}</h2>${semaine()}</div></section>
<section><h2>Les 10 thèmes</h2><div class="cartes">${T.map(t => `<a class="carte" ${teinte(t)} href="#series-${t}">${ILLU[t]()}<div><h3>${THEMES[t]}</h3><p>${seriesDe(t).filter(valide).length} sur ${pl(seriesDe(t).length, 'série validée', 'séries validées')}</p>${jauge(part(t))}</div></a>`).join('')}</div></section>`;
  },
  cours: () => `<section><h1>Cours</h1>${tabC('cours')}<p class="sub">L’essentiel de chaque thème en cinq minutes, puis une série pour vérifier.</p><div class="cartes">${T.map(carteFiche).join('')}</div></section>`,
  series(t) {
    t = themeActif = t || themeActif; const l = seriesDe(t);
    return `<section><h1>Séries</h1>${tabS('series')}<div class="themes" role="group" aria-label="Thèmes">${T.map(x => `<a href="#series-${x}" ${teinte(x)} ${x === t ? 'aria-current="page"' : ''}>${THEMES[x]}<small>${seriesDe(x).filter(valide).length}/${seriesDe(x).length}</small></a>`).join('')}</div>
<div class="tete" ${teinte(t)}><div><h2>${THEMES[t]}</h2><p>${FICHES[t].i}</p><p><b>${pl(ok(t), 'question réussie', 'questions réussies')} sur ${par[t].length}</b></p>${lien('Lire la fiche', 'fiche-' + t)}</div>${ILLU[t]()}</div>
<div class="tuiles" ${teinte(t)}>${l.map(k => { const s = P.series[k], v = valide(k); return `<button data-go="serie" data-k="${k}" class="${v ? 'v' : s ? 'r' : ''}"><b>Série ${SERIES[k].n}</b><em>${v ? 'Validée' : s ? 'À reprendre' : 'À faire'}</em><strong>${s ? `${s[0]}<small> / ${s[1]}</small>` : `${SERIES[k].l.length}<small> questions</small>`}</strong>${jauge(s ? s[0] / s[1] : 0)}</button>`; }).join('')}</div><p class="sub">Une série est validée à partir de 80 % de bonnes réponses. Ton meilleur score est conservé.</p></section>
<section><h2>Envie de varier ?</h2><div class="row">${btn('10 questions mélangées', 'rapide', '', 'o')}</div></section>`;
  },
  erreurs() { const e = errs(); return `<section><h1>Séries</h1>${tabS('erreurs')}${e.length ? `<p class="sub">Une question quitte cette liste dès que tu y réponds juste.</p><div class="row">${btn(e.length > 20 ? 'Reprendre 20 erreurs' : 'Reprendre mes erreurs', 'erreurs')}</div><div class="lql">${listeQ(e)}</div>` : vide_('Aucune erreur en attente', 'Les questions ratées arriveront ici, avec leur explication.', lien('Choisir une série', 'series'))}</section>`; },
  favoris() { const f = favs(); return `<section><h1>Séries</h1>${tabS('favoris')}${f.length ? `<div class="row">${btn('M’entraîner sur mes favoris', 'favoris')}</div><div class="lql">${listeQ(f)}</div>` : vide_('Aucun favori', 'Touche l’étoile pendant une question pour la retrouver ici.', lien('Choisir une série', 'series'))}</section>`; },
  examens: () => `<section><h1>Examens blancs</h1><p class="sub">Aucune correction avant la fin, et la question passe toute seule quand le temps est écoulé.</p><div class="chif"><div><b>${NB}</b>questions, 10 thèmes</div><div><b>${SEC} s</b>par question</div><div><b>${SEUIL}</b>bonnes réponses pour réussir</div></div>
<div class="tuiles ex">${EXAMENS.map((_, i) => { const s = P.series['X' + (i + 1)], v = s && s[0] >= SEUIL; return `<button data-go="examen" data-k="${i + 1}" class="${v ? 'v' : s ? 'r' : ''}"><b>Examen ${i + 1}</b><em>${v ? 'Réussi' : s ? 'À repasser' : 'À passer'}</em><strong>${s ? `${s[0]}<small> / ${NB}</small>` : `${NB}<small> questions</small>`}</strong>${jauge(s ? s[0] / NB : 0)}</button>`; }).join('')}</div></section>
<section class="bande"><div><h2>Examen surprise</h2><p>Un tirage différent à chaque fois, avec tous les thèmes représentés.</p></div>${btn('Lancer un tirage', 'examen')}</section>${P.exam.length ? `<section><h2>Mes derniers résultats</h2>${examensG(8)}</section>` : ''}`,
  fiche(t) {
    const f = FICHES[t], n = T[T.indexOf(t) + 1], s = seriesDe(t).find(k => !valide(k)) || t + '1';
    return `<article class="fiche tt" ${teinte(t)}>${lien(ic('retour') + 'Toutes les fiches', 'cours', 'ret')}<h1>${THEMES[t]}</h1><p class="chapo">${f.i}</p><div class="chif">${f.c.map(([a, b]) => `<div><b>${a}</b>${b}</div>`).join('')}</div>
${f.p.map(([h, l, s]) => `<section class="${s ? 'img' : ''}"><div><h2>${h}</h2><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></div>${s ? imageQ({ s, t }) : ''}</section>`).join('')}
<div class="fin"><h2>À toi de jouer</h2><p>Vérifie tout de suite que c’est retenu.</p><div class="row">${btn(`Commencer la série ${SERIES[s].n}`, 'serie', s)}${n ? lien('Fiche suivante', 'fiche-' + n, 'btn o') : ''}</div></div></article>`;
  },
  panneaux: () => `<section><h1>Cours</h1>${tabC('panneaux')}<p class="sub">Le triangle avertit, le rond à bord rouge interdit, le rond bleu oblige, le carré renseigne.</p><div class="row">${btn('M’interroger sur 10 panneaux', 'panneaux')}</div><input id="rech" type="search" placeholder="Chercher un panneau" aria-label="Chercher un panneau" value="${esc(rech)}"><div class="f">${[['', 'Tous'], ...Object.entries(FAM)].map(([k, n]) => `<button data-fam="${k}" aria-pressed="${fam === k}">${n}</button>`).join('')}</div><div class="pan" id="pan">${liste()}</div></section>`,
  progres() {
    const N = QUESTIONS.length, m = QUESTIONS.map(q => P.mem[q.id]), c = [['Solides', m.filter(x => x?.[0] && x[1] >= 3).length, 'var(--ok)'], ['En cours', m.filter(x => x?.[0] && x[1] < 3).length, 'var(--link)'], ['À revoir', m.filter(x => x && !x[0]).length, 'var(--ko)'], ['Jamais vues', m.filter(x => !x).length, 'var(--line)']];
    const l = lignes(28), tot = Object.values(P.jours).reduce((a, b) => a + b, 0);
    return `<section><h1>Mes progrès</h1>${tabP('progres')}<div class="chif"><div><b>${maitrise()} %</b>de la banque maîtrisés</div><div><b>${tot}</b>réponses données</div><div><b>${daffilee()}</b>${daffilee() > 1 ? 'jours d’affilée' : 'jour d’affilée'}</div><div><b>${Object.keys(SERIES).filter(valide).length}/${Object.keys(SERIES).length}</b>séries validées</div></div></section>
<section><h2>Où en est ta mémoire</h2><div class="memo">${c.map(([, n, k]) => `<i style="width:${n / N * 100}%;background:${k}"></i>`).join('')}</div><div class="leg">${c.map(([n, x, k]) => `<div><i style="background:${k}"></i><b>${x}</b>${n}</div>`).join('')}</div><p class="sub">Une question devient solide après trois réussites espacées de plusieurs jours.</p></section>
<section><h2>Tes 4 dernières semaines</h2><div class="cal">${l.map(x => `<i title="${x.date} : ${x.q}" aria-label="${x.date} : ${x.q} questions" style="--n:${Math.min(1, x.q / P.profil.but) * 100}%"></i>`).join('')}</div><p class="sub">Plus la case est foncée, plus tu t’approches de ton objectif de ${P.profil.but} questions.</p></section>
<section><button class="btn o" id="raz">${efface ? 'Confirmer l’effacement' : 'Effacer ma progression'}</button></section>`;
  },
  themes: () => `<section><h1>Mes progrès</h1>${tabP('themes')}<div class="lt">${T.map(t => `<a href="#series-${t}" ${teinte(t)}><b>${THEMES[t]}</b><span>${ok(t)} sur ${par[t].length}</span>${jauge(part(t))}</a>`).join('')}</div></section>`,
  resultats() { const v = verdict(); return `<section><h1>Mes progrès</h1>${tabP('resultats')}${P.exam.length ? `<div class="bloc"><h2>${v[0]}</h2><p>${v[1]}</p></div><div style="margin-top:24px">${examensG(20)}</div>` : vide_('Pas encore d’examen', 'Ton premier résultat s’affichera ici, avec ta moyenne.', lien('Voir les examens', 'examens'))}</section>`; },
  profil() {
    const p = P.profil, ch = (nom, l, v, f) => `<fieldset><legend>${nom}</legend><div class="choix">${l.map(f).join('')}</div></fieldset>`;
    const op = (n, k, lib, sel, st = '', cl = '') => `<label class="${cl}" ${st}><input type="radio" name="${n}" value="${k}" ${sel ? 'checked' : ''}><span>${lib}</span></label>`;
    return `<section><h1>Mon profil</h1>${tabM('profil')}<div class="prof"><div class="garage"><div id="voit">${maVoiture()}</div><b id="nomv">${esc(p.prenom) || 'Ton prénom'}</b></div><form id="fprofil">
<label class="ch">Prénom ou surnom<input id="prenom" maxlength="20" autocomplete="given-name" value="${esc(p.prenom)}"></label>
${ch('Mon véhicule', Object.entries(MODELES), 0, ([k, n]) => op('modele', k, vehicule(k, p.peinture, n) + n, p.modele === k, '', 'mod'))}
${ch('Sa couleur', PEINTURES, 0, c => op('peinture', c, '', p.peinture === c, `style="--c:${c}" title="Couleur ${c}"`, 'past'))}
${ch('Couleur de l’application', Object.entries(ACCENTS), 0, ([k, [n, c]]) => op('accent', k, n, p.accent === k, `style="--c:${c}"`, 'acc'))}
${ch('Objectif par jour', [10, 20, 30, 40], 0, n => op('but', n, `${n} questions`, p.but === n))}
<label class="ch">Date de mon examen<input id="date" type="date" value="${p.date}" min="${jour()}"></label>
<label class="ch">Ma formation<select id="formule">${Object.entries(FORMULES).map(([k, n]) => `<option value="${k}" ${p.formule === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label><p class="sub">Tes choix sont enregistrés automatiquement.</p></form></div></section>`;
  },
  compte: () => `<section><h1>Mon profil</h1>${tabM('compte')}<div class="cpt">${pageCompte()}</div></section>`
};
const plat = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function liste() { return Object.entries(PANNEAUX).filter(([, p]) => (!fam || p[0] === fam) && plat(p[1] + ' ' + p[2]).includes(plat(rech.trim()))).map(([k, p]) => `<article>${panneau(k)}<div><h3>${p[1]}</h3><p>${p[2]}</p></div></article>`).join('') || '<p>Aucun panneau trouvé.</p>'; }

// ---------- Compte ----------
let F = { mode: 'inscription', msg: '', bon: false, code: '', email: '', ouvert: '' };
const champ = (id, lib, type, ac, aide = '') => `<label class="ch">${lib}<input id="${id}" name="${id}" type="${type}" autocomplete="${ac}" required ${type === 'email' ? `value="${esc(F.email)}"` : ''} ${ac === 'new-password' ? 'minlength="10"' : ''}>${aide ? `<small>${aide}</small>` : ''}</label>`;
const etatSync = () => ({ ok: 'Progression enregistrée sur ton compte.', encours: 'Enregistrement en cours…', attente: 'En attente de connexion. Ta progression est gardée sur cet appareil.' })[Compte.synchro];
function pageCompte() {
  const msg = F.msg ? `<p class="msg ${F.bon ? 'ok' : ''}" role="alert">${esc(F.msg)}</p>` : '';
  if (F.code) return `<div class="bloc"><h2>Note ton code de secours</h2><p>Il te permettra de choisir un nouveau mot de passe si tu l’oublies. Il ne sera plus affiché.</p><p class="code">${esc(F.code)}</p><div class="row"><button class="btn" data-cpt="copier">Copier</button><button class="btn o" data-cpt="note">Je l’ai noté</button></div>${msg}</div>`;
  if (Compte.etat === 'attente') return '<p class="sub">Vérification de ton compte…</p>';
  if (Compte.etat === 'absent') return `<div class="bloc"><h2>Les comptes ne sont pas disponibles ici</h2><p>Ils fonctionnent sur le site en ligne, une fois sa base de données reliée. En attendant, ton profil et ta progression sont gardés sur cet appareil.</p></div>`;
  if (Compte.etat === 'connecte' && Compte.moi) return `<div class="bloc"><h2>${esc(Compte.moi.email)}</h2><p id="sync">${etatSync()}</p><div class="row"><button class="btn o" data-cpt="sortir">Me déconnecter</button></div></div>${msg}
<details ${F.ouvert === 'mdp' ? 'open' : ''}><summary>Changer mon mot de passe</summary><form data-f="motdepasse">${champ('mdp', 'Mot de passe actuel', 'password', 'current-password')}${champ('nouveau', 'Nouveau mot de passe', 'password', 'new-password', '10 caractères au minimum')}<button class="btn">Changer</button></form></details>
<details ${F.ouvert === 'sup' ? 'open' : ''}><summary>Supprimer mon compte</summary><form data-f="suppression"><p>Ton compte, ton profil et toute ta progression seront effacés définitivement.</p>${champ('mdps', 'Mot de passe', 'password', 'current-password')}<button class="btn danger">Supprimer définitivement</button></form></details>
<p class="sub">Nous conservons ton adresse e-mail, une empreinte illisible de ton mot de passe, ton profil et tes réponses. Rien d’autre.</p>`;
  const m = F.mode, exp = Compte.moi ? `<p class="msg">Ta session a expiré. Reconnecte-toi avec ${esc(Compte.moi.email)}, ou <button type="button" class="lien" data-cpt="oublier">quitte ce compte sur cet appareil</button>.</p>` : '';
  return `${exp}<div class="f">${[['inscription', 'Créer un compte'], ['connexion', 'Me connecter']].map(([k, n]) => `<button data-fm="${k}" aria-pressed="${m === k}">${n}</button>`).join('')}</div><form data-f="${m}">
<p>${{ inscription: 'Retrouve ton profil et ta progression sur tous tes appareils. Ce que tu as déjà révisé ici sera conservé.', connexion: 'Content de te revoir.', secours: 'Saisis le code de secours noté à la création de ton compte.' }[m]}</p>
${champ('email', 'Adresse e-mail', 'email', 'email')}${m === 'secours' ? champ('code', 'Code de secours', 'text', 'off') : ''}${champ('mdp', m === 'secours' ? 'Nouveau mot de passe' : 'Mot de passe', 'password', m === 'connexion' ? 'current-password' : 'new-password', m === 'connexion' ? '' : '10 caractères au minimum')}
${m === 'inscription' ? '<label class="coche"><input type="checkbox" id="age" required><span>J’ai 15 ans ou plus, ou l’accord d’un parent.</span></label>' : ''}${msg}<button class="btn">${{ inscription: 'Créer mon compte', connexion: 'Me connecter', secours: 'Changer mon mot de passe' }[m]}</button>${m === 'connexion' ? '<button type="button" class="lien" data-fm="secours">Mot de passe oublié</button>' : ''}</form>`;
}
async function soumettre(f) {
  const v = id => f.querySelector('#' + id)?.value ?? '', a = f.dataset.f, b = f.querySelector('.btn'); b.disabled = true; F.msg = ''; F.bon = false; F.email = v('email').trim(); F.ouvert = '';
  let r;
  if (a === 'motdepasse') { r = await appel('compte', 'POST', { action: a, mdp: v('mdp'), nouveau: v('nouveau') }); F.ouvert = r.code === 200 ? '' : 'mdp'; if (r.code === 200) { F.msg = 'Mot de passe changé. Tes autres appareils sont déconnectés.'; F.bon = true; } }
  else if (a === 'suppression') { r = await sortir('suppression', { mdp: v('mdps') }); F.ouvert = r.code === 200 ? '' : 'sup'; if (r.code === 200) { F.msg = 'Ton compte a été supprimé.'; F.bon = true; F.email = ''; } }
  else { r = await entrer(a, { email: F.email, mdp: v('mdp'), code: v('code'), age: !!f.querySelector('#age')?.checked }); if (r.code === 200) { F.code = r.d.secours || ''; F.email = ''; F.mode = 'connexion'; habiller(); if (!F.code) { location.hash = 'accueil'; return draw(true); } } }
  if (r.code !== 200) F.msg = r.d.erreur || 'Un problème est survenu. Réessaie.';
  draw();
}
async function actionCompte(a) {
  F.msg = ''; F.bon = false;
  if (a === 'copier') { try { await navigator.clipboard.writeText(F.code); F.msg = 'Code copié.'; F.bon = true; } catch { F.msg = 'Copie impossible : recopie le code à la main.'; } }
  if (a === 'note') { F.code = ''; location.hash = 'profil'; return; }
  if (a === 'oublier') { oublier(); habiller(); }
  if (a === 'sortir') { const r = await sortir(); if (r.code !== 200) F.msg = r.d.erreur; else { F.mode = 'connexion'; habiller(); } }
  draw();
}

// ---------- Question et bilan ----------
function quiz() {
  const q = get(S.liste[S.i]), ex = S.mode === 'examen', bon = S.vu && juste(q, S.choix), n = q.b.length, fv = P.fav[q.id]?.[0];
  return `<div class="quiz tt" ${!ex && q.t ? teinte(q.t) : ''}><div class="top"><button data-go="quitter" aria-label="Quitter">${ic('non')}</button><span>${S.titre}</span>${ex ? '<b id="sec"></b>' : ''}<b class="num">${S.i + 1}/${S.liste.length}</b></div><div class="pas">${S.liste.map((id, i) => `<i class="${i === S.i ? 'la' : i > S.i ? '' : ex ? 'fait' : juste(get(id), S.res[i]) ? 'ok' : 'ko'}"></i>`).join('')}</div>${ex ? '<div class="time"><i></i></div>' : ''}
<div class="scene">${imageQ(q)}</div><div class="qr">${!ex && q.t && S.mode !== 'serie' ? `<p class="puce">${THEMES[q.t]}</p>` : ''}<div class="ti"><h1 class="q" tabindex="-1">${q.q}</h1>${q.t ? `<button data-go="favori" aria-pressed="${!!fv}" aria-label="Garder en favori">${ic('etoile')}</button>` : ''}${window.speechSynthesis ? `<button data-go="lire" aria-label="Écouter la question">${ic('son')}</button>` : ''}</div><p class="sub">${n > 1 ? `${n} réponses attendues` : 'Une seule réponse attendue'}</p>
<div class="rep">${q.r.map((r, i) => { const b = q.b.includes(i), c = S.choix.includes(i); return `<button data-c="${i}" aria-pressed="${c}" ${S.vu ? 'disabled' : ''} class="${S.vu ? b ? 'bon' : c ? 'faux' : 'non' : ''}"><b>${'ABCD'[i]}</b><span>${r}</span>${S.vu && (b || c) ? `<em>${ic(b ? 'oui' : 'non')}<small>${b ? c ? 'Bien vu' : 'Attendue' : 'Ta réponse'}</small></em>` : ''}</button>`; }).join('')}</div>
${S.vu ? `<div class="exp ${bon ? 'ok' : ''}" role="status"><b>${bon ? 'Bonne réponse' : 'Pas tout à fait'}</b>${q.e}</div>` : ''}
<div class="suite"><button class="btn" data-go="${S.vu ? 'suivant' : 'valider'}" ${S.vu || S.choix.length ? '' : 'disabled'}>${S.vu ? S.i + 1 < S.liste.length ? 'Question suivante' : 'Voir mon résultat' : 'Valider'}</button></div></div></div>`;
}
function bilan() {
  const n = score(), N = S.liste.length, ex = S.mode === 'examen', bien = ex ? n >= SEUIL : n / N >= VALIDE, m = SEUIL - n;
  const l = S.liste.map((id, i) => [get(id), S.res[i] || [], i]).filter(([q, c]) => filtre === 'tout' || !juste(q, c));
  const th = ex ? T.map(t => { const x = S.liste.map((id, i) => [get(id), S.res[i]]).filter(([q]) => q.t === t); return [t, x.filter(([q, c]) => juste(q, c)).length, x.length]; }) : [];
  const pire = [...th].sort((a, b) => a[1] / a[2] - b[1] / b[2])[0], sui = S.mode === 'serie' && seriesDe(S.t).find(k => !valide(k) && k !== S.k);
  return `<div class="bilan"><section class="note ${bien ? 'ok' : ''}"><p class="big">${n}<small> / ${N}</small></p><div><p>${S.titre}</p><h1>${ex ? bien ? 'Examen réussi' : `Encore ${pl(m, 'bonne réponse', 'bonnes réponses')} pour réussir` : S.mode === 'serie' ? bien ? 'Série validée' : 'Presque : vise 80 %' : bien ? 'Très bon résultat' : 'Continue, ça rentre'}</h1><p>${ex ? pire && pire[1] < pire[2] ? `Ton coach te conseille de retravailler : ${THEMES[pire[0]].toLowerCase()}.` : 'Un sans-faute, bravo.' : n === N ? 'Un sans-faute, bravo.' : 'Relis les explications ci-dessous. Ces questions reviendront dans ta révision du jour.'}</p><div class="row">${ex && pire && pire[1] < pire[2] ? lien('Travailler ce thème', 'series-' + pire[0]) : bien && sui ? btn(`Série ${SERIES[sui].n}`, 'serie', sui) : btn('Recommencer', S.mode, S.k)}${btn('Terminer', 'quitter', '', 'o')}</div></div></section>
${ex ? `<section><h2>Résultat par thème</h2><div class="lt">${th.map(([t, a, b]) => `<div ${teinte(t)}><b>${THEMES[t]}</b><span>${a} sur ${b}</span>${jauge(b ? a / b : 0)}</div>`).join('')}</div></section>` : ''}
<section><h2>Correction</h2><div class="grille">${S.liste.map((id, i) => `<button data-rev="${i}" class="${juste(get(id), S.res[i]) ? 'ok' : ''}" aria-label="Question ${i + 1}">${i + 1}</button>`).join('')}</div><div class="f"><button data-fil="" aria-pressed="${!filtre}">Mes erreurs</button><button data-fil="tout" aria-pressed="${filtre === 'tout'}">Toutes les questions</button></div>
${l.map(([q, c, i]) => { const j = juste(q, c); return `<div class="rev" id="rev${i}">${imageQ(q)}<div><h3>${i + 1}. ${q.q}</h3>${j ? '' : `<p class="ko">Ta réponse : ${c.length ? c.map(i => q.r[i]).join(' ; ') : 'aucune'}</p>`}<p class="bo">Bonne réponse : ${q.b.map(i => q.r[i]).join(' ; ')}</p><p>${q.e}</p></div></div>`; }).join('') || '<p>Aucune erreur ici.</p>'}</section></div>`;
}

// ---------- Affichage ----------
const route = () => { const [v, t] = location.hash.slice(1).split('-'); return V[v] && (v !== 'fiche' || THEMES[t]) ? [v, THEMES[t] ? t : ''] : ['accueil', '']; };
function habiller() {
  document.documentElement.style.setProperty('--ac', ACCENTS[P.profil.accent][1]);
  $('.moi').innerHTML = `<span>${maVoiture()}</span><b>${esc(P.profil.prenom) || 'Mon profil'}</b>`;
}
function draw(haut) {
  clearInterval(tick); tick = null; window.speechSynthesis?.cancel();
  affiche = Compte.etat;
  const [v, t] = route(), actif = !!S && !S.fini;
  if (!S && v === 'fiche' && !P.lus[t]) { P.lus[t] = Date.now(); save(); }
  document.body.classList.toggle('jeu', actif);
  app.innerHTML = S ? S.fini ? bilan() : quiz() : V[v](t);
  const on = S ? S.mode === 'examen' ? 'examens' : 'series' : { fiche: 'cours', panneaux: 'cours', erreurs: 'series', favoris: 'series', themes: 'progres', resultats: 'progres', profil: '', compte: '' }[v] ?? v;
  $$('nav a').forEach(a => a.hash.slice(1) === on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const a = $('.themes [aria-current]'); if (a) a.parentNode.scrollLeft = a.offsetLeft - a.parentNode.offsetLeft - 40;
  if (haut) { scrollTo(0, 0); $('.q')?.focus({ preventScroll: true }); }
  if (actif && S.mode === 'examen') { chrono(); tick = setInterval(chrono, 250); }
}
function chrono() {
  const r = Math.max(0, S.fin - Date.now()), b = $('.time');
  $('#sec').textContent = Math.ceil(r / 1000) + ' s'; b.firstChild.style.width = r / SEC / 10 + '%'; b.classList.toggle('fin', r < 6000);
  if (!r) valider();
}
function dire() { const q = get(S.liste[S.i]), u = new SpeechSynthesisUtterance(`${q.q} ${q.r.map((r, i) => `${'ABCD'[i]}. ${r}.`).join(' ')}`); u.lang = 'fr-FR'; speechSynthesis.cancel(); speechSynthesis.speak(u); }
$('nav').innerHTML = [['accueil', 'Accueil'], ['cours', 'Cours'], ['series', 'Séries'], ['examens', 'Examens'], ['progres', 'Progrès']].map(([h, n]) => `<a href="#${h}">${ic(h)}<span>${n}</span></a>`).join('');
document.addEventListener('click', e => {
  if (e.target.closest('nav a,.logo,.moi,.bilan a') && S) { garder(); S = null; draw(true); }
  const b = e.target.closest('button'); if (!b) return;
  const D = b.dataset;
  if (b.id === 'raz') { if (efface) { const p = P.profil; P = { ...vide(), raz: Date.now(), profil: p }; ecrire(cleS(), null); save(); } efface = !efface; return draw(); }
  if (D.fam !== undefined) { fam = D.fam; return draw(); }
  if (D.fil !== undefined) { filtre = D.fil; return draw(); }
  if (D.fm) { F = { ...F, mode: D.fm, msg: '', email: $('#email')?.value || '' }; return draw(); }
  if (D.cpt) return void actionCompte(D.cpt);
  if (D.rev) { if (!$('#rev' + D.rev)) { filtre = 'tout'; draw(); } return $('#rev' + D.rev).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  if (D.c) {
    const i = +D.c, n = get(S.liste[S.i]).b.length;
    S.choix = S.choix.includes(i) ? S.choix.filter(x => x !== i) : n === 1 ? [i] : [...S.choix, i];
    $$('.rep button').forEach((x, k) => x.setAttribute('aria-pressed', S.choix.includes(k))); // sur place : l’écran ne saute pas
    $('[data-go=valider]').disabled = !S.choix.length; return;
  }
  const g = D.go; if (!g) return;
  if (g === 'valider') valider(); else if (g === 'suivant') avancer(); else if (g === 'quitter') quitter(); else if (g === 'lire') dire();
  else if (g === 'favori') { const id = S.liste[S.i], v = P.fav[id]?.[0] ? 0 : 1; P.fav[id] = [v, Date.now()]; save(); b.setAttribute('aria-pressed', !!v); }
  else if (g === 'reprendre') { S = reprise(); draw(true); } else lancer(g, D.k);
});
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.dataset.f) soumettre(e.target); });
document.addEventListener('input', e => {
  const x = e.target, p = P.profil;
  if (x.id === 'rech') { rech = x.value; $('#pan').innerHTML = liste(); return; }
  if (!x.closest('#fprofil')) return;
  const k = x.name || x.id; if (k === 'date' && x.value && !/^\d{4}-\d\d-\d\d$/.test(x.value)) return;
  p[k] = k === 'but' ? +x.value : k === 'prenom' ? x.value.trim().slice(0, 20) : x.value; p.ts = Date.now(); save(); habiller();
  $('#voit').innerHTML = maVoiture(); $('#nomv').textContent = p.prenom || 'Ton prénom';
  if (k === 'peinture') $$('.mod').forEach(l => { const m = l.querySelector('input').value; l.querySelector('svg').outerHTML = vehicule(m, p.peinture, MODELES[m]); });
});
document.addEventListener('keydown', e => {
  if (!S || S.fini || e.ctrlKey || e.metaKey || e.altKey) return;
  const i = 'abcd'.indexOf(e.key.toLowerCase());
  if (e.key.length === 1 && i >= 0) $(`[data-c="${i}"]:not(:disabled)`)?.click();
  else if (e.key === 'Enter' && !e.target.closest('button,a')) $('.suite button:not(:disabled)')?.click();
});
addEventListener('hashchange', () => { garder(); S = null; efface = false; F.msg = ''; draw(true); });
Compte.changement = toutChange => {
  if ($('#sync')) $('#sync').textContent = etatSync();
  if (toutChange) habiller();
  if (S || document.activeElement?.matches('input,select') || F.code) return; // ne jamais interrompre une question ou une saisie
  if (toutChange || route()[0] === 'compte' && affiche !== Compte.etat) draw();
};
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S, fam, rech }));
const start = d => { if (d?.S?.liste?.every(id => id.startsWith('p:') ? PANNEAUX[id.slice(2)] : get(id))) S = d.S; fam = d?.fam || ''; rech = d?.rech || ''; habiller(); draw(); demarrerCompte(); };
hot?.ready ? hot.ready(start) : start(hot?.data);
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.claude) navigator.serviceWorker.register('sw.js').catch(() => {});
}

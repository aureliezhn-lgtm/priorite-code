{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], app = $('#app'), KEY = 'code-route-v1';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const SEUIL = 35, NB = 40, SEC = 20, BUT = 20, ACQUIS = .8;
const T = Object.keys(THEMES), par = {}; T.forEach(t => par[t] = QUESTIONS.filter(q => q.t === t));
const jour = (d = 0) => { const x = new Date(); x.setDate(x.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };

// Progression. rep[id] : 1 juste, 0 faux (dernière réponse) · exam : examens terminés · lus : fiches lues · jours : questions par jour
const vide = () => ({ rep: {}, exam: [], lus: {}, jours: {} });
let P = vide();
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.rep && Array.isArray(s.exam)) P = { ...vide(), ...s, exam: s.exam.map(e => typeof e === 'number' ? { n: e } : e) }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch {} };
const errs = () => QUESTIONS.filter(q => P.rep[q.id] === 0);
const ok = t => par[t].filter(q => P.rep[q.id] === 1).length, part = t => ok(t) / par[t].length;
const vues = () => QUESTIONS.filter(q => q.id in P.rep).length;
const maitrise = () => Math.round(QUESTIONS.filter(q => P.rep[q.id] === 1).length / QUESTIONS.length * 100);
const reussies = n => `${n} ${n > 1 ? 'questions réussies' : 'question réussie'}`;
const suite = () => { let n = 0, d = P.jours[jour()] ? 0 : -1; while (P.jours[jour(d)]) { n++; d--; } return n; };

const IC = {
  accueil: '<path d="M3 11 12 3l9 8v10h-6v-6H9v6H3z"/>', cours: '<path d="M4 4h6q2 0 2 2v15q0-2-2-2H4zM20 4h-6q-2 0-2 2v15q0-2 2-2h6z"/>',
  entrainer: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>', panneaux: '<path d="M12 3 22 20H2z"/><path d="M12 10v4M12 17v.1"/>', progres: '<path d="M4 20V12M10 20V4M16 20v-6M21 20H3"/>',
  suivant: '<path d="M5 12h14M13 6l6 6-6 6"/>', son: '<path d="M4 9h4l5-4v14l-5-4H4zM16 9q3 3 0 6M19 6q6 6 0 12"/>', retour: '<path d="M19 12H5M11 6l-6 6 6 6"/>', oui: '<path d="m5 12 5 5L20 7"/>', non: '<path d="M6 6l12 12M18 6 6 18"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const btn = (txt, go, t = '', c = '') => `<button class="btn ${c}" data-go="${go}" data-t="${t}">${txt}</button>`;
const lien = (txt, h, c = 'btn') => `<a class="${c}" href="#${h}">${txt}</a>`;
const jauge = p => `<div class="bar"><i style="width:${p * 100}%"></i></div>`;
const anneau = (p, g) => `<svg class="ann" viewBox="0 0 120 120" role="img" aria-label="${p} % de maîtrise"><circle cx="60" cy="60" r="50"/><circle cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="${p} 100" class="v"/><text x="60" y="${g ? 60 : 70}">${p} %</text>${g ? `<text x="60" y="80" class="p">${g}</text>` : ''}</svg>`;

// Le coach : une seule prochaine étape, calculée depuis la progression réelle
function etape() {
  const e = errs().length;
  if (e >= 10) return { h: 'Reprends tes erreurs', p: `${e} questions attendent une bonne réponse. C’est le moyen le plus rapide de progresser.`, b: btn('Revoir mes erreurs', 'erreurs'), t: 'L' };
  for (const t of T) {
    if (!P.lus[t] && !part(t)) return { h: THEMES[t], p: `Commence par la fiche : ${FICHES[t].i.charAt(0).toLowerCase() + FICHES[t].i.slice(1)}`, b: lien('Lire la fiche', 'fiche-' + t), t };
    if (part(t) < ACQUIS) return { h: THEMES[t], p: `${reussies(ok(t))} sur ${par[t].length}. Continue jusqu’à ${Math.ceil(par[t].length * ACQUIS)} pour valider ce thème.`, b: btn('Continuer la série', 'theme', t), t };
  }
  return { h: 'Passe un examen blanc', p: 'Tous les thèmes sont validés. Mets-toi dans les conditions du jour J.', b: lien('Préparer l’examen', 'examen'), t: 'C' };
}

// Séance en cours : { mode, titre, liste, i, choix, res, vu, fin, fini }
let S = null, tick = null, fam = '', rech = '', efface = false, filtre = '';
const signQ = k => {
  const [f, nom, sens] = PANNEAUX[k], h = [...k].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7);
  const autres = Object.keys(PANNEAUX).filter(x => x !== k).sort((a, b) => (PANNEAUX[a][0] !== f) - (PANNEAUX[b][0] !== f)).slice(0, 7);
  const r = [0, 1, 2].map(i => PANNEAUX[autres[(h + i) % 7]][1]); r.splice(h % 4, 0, nom);
  return { id: 'p:' + k, s: 'p:' + k, q: 'Que signifie ce panneau ?', r, b: [h % 4], e: sens };
};
const get = id => id.startsWith('p:') ? signQ(id.slice(2)) : QUESTIONS.find(q => q.id === id);
const juste = (q, c = []) => c.length === q.b.length && q.b.every(x => c.includes(x));
const score = () => S.liste.filter((id, i) => juste(get(id), S.res[i])).length;
function tirerExamen() { // au moins 2 questions par thème, puis complément au hasard
  const base = T.flatMap(t => mix(par[t]).slice(0, 2));
  return mix([...base, ...mix(QUESTIONS.filter(q => !base.includes(q))).slice(0, NB - base.length)]);
}
function lancer(mode, t) {
  const ordre = l => mix(l).sort((a, b) => (P.rep[a.id] ?? .5) - (P.rep[b.id] ?? .5)).slice(0, 10); // ratées, puis jamais vues, puis réussies
  const [titre, l] = mode === 'examen' ? ['Examen blanc', tirerExamen()] : mode === 'theme' ? [THEMES[t], ordre(par[t])] : mode === 'erreurs' ? ['Mes erreurs', mix(errs()).slice(0, 20)]
    : mode === 'panneaux' ? ['Panneaux', mix(Object.keys(PANNEAUX)).slice(0, 10).map(signQ)] : ['Série rapide', ordre(QUESTIONS)];
  if (!l.length) return;
  S = { mode, t, titre, liste: l.map(q => q.id), i: 0, choix: [], res: [], vu: false, fini: false, fin: Date.now() + SEC * 1000 };
  draw(true);
}
const compter = n => { P.jours[jour()] = (P.jours[jour()] || 0) + n; };
function valider() {
  if (!S || S.fini || S.vu) return;
  const q = get(S.liste[S.i]);
  S.res[S.i] = [...S.choix];
  if (S.mode === 'examen') return avancer();
  if (q.t) P.rep[q.id] = +juste(q, S.choix);
  compter(1); save(); S.vu = true; draw(); $('.exp')?.scrollIntoView({ block: 'nearest' });
}
function avancer() {
  S.i++; S.choix = []; S.vu = false; S.fin = Date.now() + SEC * 1000;
  if (S.i >= S.liste.length) {
    S.fini = true;
    if (S.mode === 'examen') { S.liste.forEach((id, i) => P.rep[id] = +juste(get(id), S.res[i])); P.exam = [...P.exam, { n: score(), d: jour() }].slice(-12); compter(NB); save(); }
  }
  draw(true);
}
const quitter = () => { S = null; draw(true); };

const carteTheme = (t, h) => { const n = ok(t), v = part(t) >= ACQUIS; return `<a class="carte" href="#${h}-${t}">${ILLU[t]()}<div><h3>${THEMES[t]}</h3><p>${h === 'fiche' ? P.lus[t] ? 'Fiche lue' : `${FICHES[t].p.length} points à connaître` : v ? 'Thème validé' : `${n} sur ${par[t].length} réussies`}</p>${jauge(part(t))}</div></a>`; };
const semaine = () => [-6, -5, -4, -3, -2, -1, 0].map(d => { const n = P.jours[jour(d)] || 0, x = new Date(); x.setDate(x.getDate() + d); return `<div class="${n >= BUT ? 'plein' : ''}"><b>${n || ''}</b><span><i style="height:${Math.min(1, n / BUT) * 100}%"></i></span>${x.toLocaleDateString('fr-FR', { weekday: 'short' }).slice(0, 3)}</div>`; }).join('');
const dateFr = d => d ? new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '';
const examens = () => P.exam.length ? `<div class="hist">${P.exam.map(e => `<div class="${e.n >= SEUIL ? 'ok' : ''}"><b>${e.n}</b><i style="height:${e.n / NB * 100}px"></i><span>${dateFr(e.d)}</span></div>`).join('')}</div>` : '';

const V = {
  accueil() {
    const e = etape(), s = suite(), auj = P.jours[jour()] || 0, er = errs().length;
    return `<section class="coach"><div><p>${vues() ? 'Ta prochaine étape' : 'Bienvenue. On commence ici'}</p><h1>${e.h}</h1><p>${e.p}</p>${e.b}</div>${ILLU[e.t]()}</section>
<section class="duo"><div class="bloc"><h2>Ta progression</h2><div class="cote">${anneau(maitrise(), 'maîtrisé')}<p>${vues() ? `<b>${vues()} questions vues</b> sur ${QUESTIONS.length}. Vise 80 % avant de réserver ton examen.` : 'Réponds à tes premières questions pour lancer le suivi.'}</p></div></div>
<div class="bloc"><h2>${s > 1 ? `${s} jours d’affilée` : 'Cette semaine'}</h2><div class="sem">${semaine()}</div><p class="sub">${auj >= BUT ? 'Objectif du jour atteint.' : `Encore ${BUT - auj} questions pour ton objectif du jour.`}</p></div></section>
<section><h2>S’entraîner maintenant</h2><div class="rapide"><button data-go="rapide"><b>Série rapide</b><span>10 questions, tous thèmes</span>${ic('suivant')}</button><a href="#examen"><b>Examen blanc</b><span>40 questions chronométrées</span>${ic('suivant')}</a><button data-go="erreurs" ${er ? '' : 'disabled'}><b>Mes erreurs</b><span>${er ? `${er} à revoir` : 'Rien à revoir'}</span>${ic('suivant')}</button></div></section>
<section><h2>Les 10 thèmes de l’examen</h2><div class="cartes">${T.map(t => carteTheme(t, 'theme')).join('')}</div></section>`;
  },
  cours: () => `<section><h1>Les fiches de cours</h1><p class="sub">L’essentiel de chaque thème en cinq minutes, puis une série pour vérifier.</p><div class="cartes">${T.map(t => carteTheme(t, 'fiche')).join('')}</div></section>`,
  entrainer() {
    const er = errs().length;
    return `<section><h1>S’entraîner</h1><div class="rapide"><button data-go="rapide"><b>Série rapide</b><span>10 questions, tous thèmes</span>${ic('suivant')}</button><a href="#examen"><b>Examen blanc</b><span>40 questions chronométrées</span>${ic('suivant')}</a><button data-go="erreurs" ${er ? '' : 'disabled'}><b>Mes erreurs</b><span>${er ? `${er} à revoir` : 'Rien à revoir'}</span>${ic('suivant')}</button></div></section><section><h2>Par thème</h2><div class="cartes">${T.map(t => carteTheme(t, 'theme')).join('')}</div></section>`;
  },
  theme: t => `<section>${lien(ic('retour') + 'Entraînement', 'entrainer', 'ret')}<div class="intro"><div><h1>${THEMES[t]}</h1><p>${FICHES[t].i}</p><p><b>${reussies(ok(t))} sur ${par[t].length}</b></p>${jauge(part(t))}<div class="row">${btn('Série de 10 questions', 'theme', t)}${lien('Lire la fiche', 'fiche-' + t, 'btn o')}</div></div><div class="vis">${ILLU[t]()}</div></div></section>`,
  fiche(t) {
    const f = FICHES[t], n = T[T.indexOf(t) + 1];
    return `<article class="fiche">${lien(ic('retour') + 'Fiches', 'cours', 'ret')}<h1>${THEMES[t]}</h1><p class="chapo">${f.i}</p><div class="chif">${f.c.map(([a, b]) => `<div><b>${a}</b>${b}</div>`).join('')}</div>
${f.p.map(([h, l, s]) => `<section class="${s ? 'img' : ''}"><div><h2>${h}</h2><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></div>${s ? imageQ({ s, t }) : ''}</section>`).join('')}
<div class="fin"><h2>À toi de jouer</h2><p>Dix questions pour vérifier que c’est retenu.</p><div class="row">${btn('S’entraîner sur ce thème', 'fiche', t)}${n ? lien('Fiche suivante', 'fiche-' + n, 'btn o') : ''}</div></div></article>`;
  },
  examen: () => `<section>${lien(ic('retour') + 'Entraînement', 'entrainer', 'ret')}<div class="intro"><div><h1>Examen blanc</h1><p>Les conditions du jour J : aucune correction avant la fin, et la question passe toute seule quand le temps est écoulé.</p><div class="chif"><div><b>${NB}</b>questions</div><div><b>${SEC} s</b>par question</div><div><b>${SEUIL}</b>bonnes réponses pour réussir</div></div><div class="row">${btn('Commencer l’examen', 'examen')}</div></div><div class="vis">${vue('ville carrefour passage feu:vert v:0')}</div></div></section>${P.exam.length ? `<section><h2>Mes derniers résultats</h2>${examens()}</section>` : ''}`,
  panneaux: () => `<section><h1>Les panneaux</h1><p class="sub">Le triangle avertit, le rond à bord rouge interdit, le rond bleu oblige, le carré renseigne.</p><div class="row">${btn('M’interroger sur 10 panneaux', 'panneaux')}</div><input id="rech" type="search" placeholder="Chercher un panneau" aria-label="Chercher un panneau" value="${esc(rech)}"><div class="f">${[['', 'Tous'], ...Object.entries(FAM)].map(([k, n]) => `<button data-fam="${k}" aria-pressed="${fam === k}">${n}</button>`).join('')}</div><div class="pan" id="pan">${liste()}</div></section>`,
  progres() {
    const faible = T.filter(t => par[t].some(q => q.id in P.rep)).sort((a, b) => part(a) - part(b));
    return `<section><h1>Mes progrès</h1><div class="duo"><div class="bloc cote">${anneau(maitrise(), 'maîtrisé')}<p><b>${vues()} questions vues</b> sur ${QUESTIONS.length}, dont ${errs().length} à revoir.</p></div><div class="bloc"><div class="sem">${semaine()}</div><p class="sub">Objectif : ${BUT} questions par jour.</p></div></div></section>
<section><h2>Mes examens blancs</h2>${P.exam.length ? examens() : `<p class="sub">Aucun pour l’instant. Ton premier résultat s’affichera ici.</p><div class="row">${lien('Préparer l’examen', 'examen')}</div>`}</section>
<section><h2>Par thème</h2>${faible.length ? `<p class="sub">À travailler en priorité : ${THEMES[faible[0]]}.</p>` : ''}<div class="lt">${T.map(t => `<a href="#theme-${t}"><b>${THEMES[t]}</b><span>${ok(t)} sur ${par[t].length}</span>${jauge(part(t))}</a>`).join('')}</div></section>
<section><button class="btn o" id="raz">${efface ? 'Confirmer l’effacement' : 'Effacer ma progression'}</button></section>`;
  }
};
const plat = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function liste() { return Object.entries(PANNEAUX).filter(([, p]) => (!fam || p[0] === fam) && plat(p[1] + ' ' + p[2]).includes(plat(rech.trim()))).map(([k, p]) => `<article>${panneau(k)}<div><h3>${p[1]}</h3><p>${p[2]}</p></div></article>`).join('') || '<p>Aucun panneau trouvé.</p>'; }

function quiz() {
  const q = get(S.liste[S.i]), ex = S.mode === 'examen', bon = S.vu && juste(q, S.choix), n = q.b.length;
  return `<div class="quiz"><div class="top"><button data-go="quitter" aria-label="Quitter">${ic('non')}</button><span>${S.titre}</span>${ex ? '<b id="sec"></b>' : ''}<b class="num">${S.i + 1}/${S.liste.length}</b></div><div class="pas">${S.liste.map((id, i) => `<i class="${i === S.i ? 'la' : i > S.i ? '' : ex ? 'fait' : juste(get(id), S.res[i]) ? 'ok' : 'ko'}"></i>`).join('')}</div>${ex ? '<div class="time"><i></i></div>' : ''}
<div class="scene">${imageQ(q)}</div><div class="qr"><div class="ti"><h1 class="q" tabindex="-1">${q.q}</h1>${window.speechSynthesis ? `<button data-go="lire" aria-label="Écouter la question">${ic('son')}</button>` : ''}</div><p class="sub">${n > 1 ? `${n} réponses attendues` : 'Une seule réponse attendue'}</p>
<div class="rep">${q.r.map((r, i) => { const b = q.b.includes(i), c = S.choix.includes(i); return `<button data-c="${i}" aria-pressed="${c}" ${S.vu ? 'disabled' : ''} class="${S.vu ? b ? 'bon' : c ? 'faux' : 'non' : ''}"><b>${'ABCD'[i]}</b><span>${r}</span>${S.vu && (b || c) ? `<em>${ic(b ? 'oui' : 'non')}<small>${b ? c ? 'Bien vu' : 'Attendue' : 'Ta réponse'}</small></em>` : ''}</button>`; }).join('')}</div>
${S.vu ? `<div class="exp ${bon ? 'ok' : ''}" role="status"><b>${bon ? 'Bonne réponse' : 'Pas tout à fait'}</b>${q.e}</div>` : ''}
<div class="suite"><button class="btn" data-go="${S.vu ? 'suivant' : 'valider'}" ${S.vu || S.choix.length ? '' : 'disabled'}>${S.vu ? S.i + 1 < S.liste.length ? 'Question suivante' : 'Voir mon résultat' : 'Valider'}</button></div></div></div>`;
}
function bilan() {
  const n = score(), N = S.liste.length, ex = S.mode === 'examen', bien = ex ? n >= SEUIL : n / N >= ACQUIS, m = SEUIL - n;
  const l = S.liste.map((id, i) => [get(id), S.res[i] || [], i]).filter(([q, c]) => filtre === 'tout' || !juste(q, c));
  const th = ex ? T.map(t => { const x = S.liste.map((id, i) => [get(id), S.res[i]]).filter(([q]) => q.t === t); return [t, x.filter(([q, c]) => juste(q, c)).length, x.length]; }) : [];
  return `<div class="bilan"><section class="note ${bien ? 'ok' : ''}"><p class="big">${n}<small> / ${N}</small></p><div><h1>${ex ? bien ? 'Examen réussi' : `Encore ${m} ${m > 1 ? 'bonnes réponses' : 'bonne réponse'} pour réussir` : n === N ? 'Sans faute' : bien ? 'Très bonne série' : 'Continue, ça rentre'}</h1><p>${ex ? `Il faut ${SEUIL} bonnes réponses sur ${NB}.` : n === N ? 'Tu peux passer à la suite.' : 'Relis les explications, puis recommence : les questions ratées reviendront en premier.'}</p><div class="row">${btn(ex ? 'Nouvel examen' : 'Nouvelle série', S.mode, S.t || '')}${btn('Terminer', 'quitter', '', 'o')}</div></div></section>
${ex ? `<section><h2>Résultat par thème</h2><div class="lt">${th.map(([t, a, b]) => `<div><b>${THEMES[t]}</b><span>${a} sur ${b}</span>${jauge(b ? a / b : 0)}</div>`).join('')}</div></section>` : ''}
<section><h2>Correction</h2><div class="grille">${S.liste.map((id, i) => `<span class="${juste(get(id), S.res[i]) ? 'ok' : ''}">${i + 1}</span>`).join('')}</div><div class="f"><button data-fil="" aria-pressed="${!filtre}">Mes erreurs</button><button data-fil="tout" aria-pressed="${filtre === 'tout'}">Toutes les questions</button></div>
${l.map(([q, c, i]) => { const j = juste(q, c); return `<div class="rev">${imageQ(q)}<div><h3>${i + 1}. ${q.q}</h3>${j ? '' : `<p class="ko">Ta réponse : ${c.length ? c.map(i => q.r[i]).join(' ; ') : 'aucune'}</p>`}<p class="bo">Bonne réponse : ${q.b.map(i => q.r[i]).join(' ; ')}</p><p>${q.e}</p></div></div>`; }).join('') || '<p>Aucune erreur dans cette série.</p>'}</section></div>`;
}
const route = () => { const [v, t] = location.hash.slice(1).split('-'); return V[v] && (!V[v].length || THEMES[t]) ? [v, t] : ['accueil']; };
function draw(haut) {
  clearInterval(tick); tick = null; window.speechSynthesis?.cancel();
  const [v, t] = route(), actif = !!S && !S.fini;
  if (!S && v === 'fiche' && !P.lus[t]) { P.lus[t] = 1; save(); }
  document.body.classList.toggle('jeu', actif);
  app.innerHTML = S ? S.fini ? bilan() : quiz() : V[v](t);
  const on = { theme: 'entrainer', examen: 'entrainer', fiche: 'cours' }[v] || v;
  $$('nav a').forEach(a => a.hash.slice(1) === on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (haut) { scrollTo(0, 0); $('.q')?.focus({ preventScroll: true }); }
  if (actif && S.mode === 'examen') { chrono(); tick = setInterval(chrono, 250); }
}
function chrono() {
  const r = Math.max(0, S.fin - Date.now()), b = $('.time');
  $('#sec').textContent = Math.ceil(r / 1000) + ' s'; b.firstChild.style.width = r / SEC / 10 + '%'; b.classList.toggle('fin', r < 6000);
  if (!r) valider();
}
function lire() {
  const q = get(S.liste[S.i]), u = new SpeechSynthesisUtterance(`${q.q} ${q.r.map((r, i) => `${'ABCD'[i]}. ${r}.`).join(' ')}`);
  u.lang = 'fr-FR'; speechSynthesis.cancel(); speechSynthesis.speak(u);
}
$('nav').innerHTML = [['accueil', 'Accueil'], ['cours', 'Cours'], ['entrainer', 'S’entraîner'], ['panneaux', 'Panneaux'], ['progres', 'Progrès']].map(([h, n]) => `<a href="#${h}">${ic(h)}<span>${n}</span></a>`).join('');
document.addEventListener('click', e => {
  if (e.target.closest('nav a,.logo') && S) { S = null; draw(true); }
  const b = e.target.closest('button'); if (!b) return;
  const D = b.dataset;
  if (b.id === 'raz') { if (efface) { P = vide(); save(); } efface = !efface; return draw(); }
  if (D.fam !== undefined) { fam = D.fam; return draw(); }
  if (D.fil !== undefined) { filtre = D.fil; return draw(); }
  if (D.c) {
    const i = +D.c, n = get(S.liste[S.i]).b.length;
    S.choix = S.choix.includes(i) ? S.choix.filter(x => x !== i) : n === 1 ? [i] : [...S.choix, i];
    $$('.rep button').forEach((x, k) => x.setAttribute('aria-pressed', S.choix.includes(k))); // sur place : l’écran ne saute pas
    $('[data-go=valider]').disabled = !S.choix.length; return;
  }
  const g = D.go; if (!g) return;
  if (g === 'valider') valider(); else if (g === 'suivant') avancer(); else if (g === 'quitter') quitter(); else if (g === 'lire') lire();
  else { filtre = ''; lancer(g === 'fiche' ? 'theme' : g, D.t); }
});
document.addEventListener('input', e => { if (e.target.id === 'rech') { rech = e.target.value; $('#pan').innerHTML = liste(); } });
document.addEventListener('keydown', e => {
  if (!S || S.fini || e.ctrlKey || e.metaKey || e.altKey) return;
  const i = 'abcd'.indexOf(e.key.toLowerCase());
  if (e.key.length === 1 && i >= 0) $(`[data-c="${i}"]:not(:disabled)`)?.click();
  else if (e.key === 'Enter' && !e.target.closest('button,a')) $('.suite button:not(:disabled)')?.click();
});
addEventListener('hashchange', () => { S = null; efface = false; draw(true); });
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S, fam, rech }));
const start = d => { if (d?.S?.liste?.every(id => id.startsWith('p:') ? PANNEAUX[id.slice(2)] : get(id))) S = d.S; fam = d?.fam || ''; rech = d?.rech || ''; draw(); };
hot?.ready ? hot.ready(start) : start(hot?.data);
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.claude) navigator.serviceWorker.register('sw.js').catch(() => {});
}

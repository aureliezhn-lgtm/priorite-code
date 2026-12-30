{
const $ = s => document.querySelector(s), app = $('#app'), KEY = 'code-route-v1';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const SEUIL = 35, NB = 40, SEC = 20;

// Progression : rep[id] = 1 (dernière réponse juste) ou 0 (fausse) ; exam = scores des examens blancs terminés
let P = { rep: {}, exam: [] };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.rep && Array.isArray(s.exam)) P = s; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch {} };
const errs = () => QUESTIONS.filter(q => P.rep[q.id] === 0);

// Séance en cours : { mode, titre, liste: [ids], i, choix: [], res: [[choix]], vu, fin (échéance), fini }
let S = null, tick = null, fam = '', rech = '', efface = false;
const signQ = k => {
  const [f, nom, sens] = PANNEAUX[k], h = [...k].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7);
  const autres = Object.keys(PANNEAUX).filter(x => x !== k).sort((a, b) => (PANNEAUX[a][0] !== f) - (PANNEAUX[b][0] !== f)).slice(0, 7);
  const r = [0, 1, 2].map(i => PANNEAUX[autres[(h + i) % 7]][1]); r.splice(h % 4, 0, nom);
  return { id: 'p:' + k, s: 'p:' + k, q: 'Que signifie ce panneau ?', r, b: [h % 4], e: sens };
};
const get = id => id.startsWith('p:') ? signQ(id.slice(2)) : QUESTIONS.find(q => q.id === id);
const juste = (q, c) => c.length === q.b.length && q.b.every(x => c.includes(x));

function tirerExamen() { // au moins 2 questions par thème, puis complément au hasard
  const base = Object.keys(THEMES).flatMap(t => mix(QUESTIONS.filter(q => q.t === t)).slice(0, 2));
  return mix([...base, ...mix(QUESTIONS.filter(q => !base.includes(q))).slice(0, NB - base.length)]);
}
function lancer(mode, t) {
  const ordre = l => mix(l).sort((a, b) => (P.rep[a.id] ?? -1) - (P.rep[b.id] ?? -1)); // jamais vues, puis ratées, puis réussies
  const [titre, l] = mode === 'examen' ? ['Examen blanc', tirerExamen()]
    : mode === 'theme' ? [THEMES[t], ordre(QUESTIONS.filter(q => q.t === t))]
    : mode === 'erreurs' ? ['Mes erreurs', mix(errs()).slice(0, 20)]
    : mode === 'panneaux' ? ['Panneaux', mix(Object.keys(PANNEAUX)).slice(0, 10).map(signQ)]
    : ['Série rapide', ordre(QUESTIONS).slice(0, 10)];
  if (!l.length) return;
  S = { mode, t, titre, liste: l.map(q => q.id), i: 0, choix: [], res: [], vu: false, fini: false, fin: Date.now() + SEC * 1000 };
  draw(true);
}
function valider() {
  if (!S || S.fini || S.vu) return;
  const q = get(S.liste[S.i]);
  S.res[S.i] = [...S.choix];
  if (S.mode === 'examen') return suivant();
  if (q.t) { P.rep[q.id] = +juste(q, S.choix); save(); }
  S.vu = true; draw(); $('.exp')?.scrollIntoView({ block: 'nearest' });
}
function suivant() {
  S.i++; S.choix = []; S.vu = false; S.fin = Date.now() + SEC * 1000;
  if (S.i >= S.liste.length) {
    S.fini = true;
    if (S.mode === 'examen') {
      S.liste.forEach((id, i) => P.rep[id] = +juste(get(id), S.res[i]));
      P.exam = [...P.exam, score()].slice(-10); save();
    }
  }
  draw(true);
}
const score = () => S.liste.filter((id, i) => juste(get(id), S.res[i] || [])).length;

const ROUTE = svg('0 0 520 400', `<defs><linearGradient id="ci" x2="0" y2="1"><stop stop-color="#0a4fae"/><stop offset="1" stop-color="#8ccaf5"/></linearGradient><linearGradient id="ro" x2="0" y2="1"><stop stop-color="#7d8792"/><stop offset="1" stop-color="#3b424b"/></linearGradient></defs>
<rect width="520" height="400" fill="url(#ci)"/><circle cx="395" cy="150" r="34" fill="#fff4c4"/>
<path d="M0 235Q80 165 170 212T340 190T520 220V400H0Z" fill="#6ea9d8"/><path d="M0 262Q120 205 260 250T520 238V400H0Z" fill="#4f9663"/><path d="M0 300Q130 250 270 268T520 285V400H0Z" fill="#387d4c"/>
<path d="M262 256Q300 285 215 315 130 345 90 400H400Q405 345 330 315 275 290 276 256Z" fill="url(#ro)"/><path d="M269 260Q292 285 268 306M262 314Q245 332 241 348M238 362Q234 380 235 400" stroke="#fff" stroke-width="5" fill="none"/>
<g transform="translate(292 345)"><path d="M-6 38H88" stroke="#0004" stroke-width="10"/><path d="M0 14Q2 4 12 2L20-18Q23-24 31-24H53Q61-24 64-18L72 2Q82 4 84 14V34H0Z" fill="#f4f6f8"/><path d="M17 1 24-15Q25-18 30-18H54Q59-18 60-15L67 1Z" fill="#1b2a3d"/><path d="M42-18H54Q59-18 60-15L67 1H50Z" fill="#33475f"/><rect x="4" y="10" width="15" height="8" rx="3" fill="#d3111a"/><rect x="65" y="10" width="15" height="8" rx="3" fill="#d3111a"/><rect x="29" y="15" width="26" height="9" rx="1" fill="#ffc400"/><path d="M6 34H20V42H6ZM64 34H78V42H64Z" fill="#16191d"/></g>
<g fill="#aeb8c4"><rect x="86" y="120" width="8" height="190"/><rect x="446" y="150" width="7" height="160"/><rect x="172" y="190" width="5" height="95"/></g>
<g transform="translate(26 24) scale(1.280)">${PANNEAUX.stop[3]}</g><g transform="translate(400 72) scale(1)">${PANNEAUX.v50[3]}</g><g transform="translate(143 140) scale(.62)">${PANNEAUX.prioritaire[3]}</g>`, 'Route bordée de panneaux');

const V = {
  accueil() {
    const faits = QUESTIONS.filter(q => q.id in P.rep).length, e = errs().length, x = P.exam;
    return `<div class="hero"><div class="in"><div class="t"><h1>Révise ton code de la route</h1><p>${faits ? `${faits} questions vues sur ${QUESTIONS.length}. ${e ? `${e} à revoir.` : 'Aucune erreur en attente.'}` : 'Dix questions corrigées une par une, puis un examen blanc dans les conditions du jour J.'}</p><div class="row"><button class="btn" data-go="rapide">Série de 10 questions</button><button class="btn o" data-go="examen">Examen blanc</button></div></div>${ROUTE}</div></div>
<div class="in">${e ? `<section><h2>${e} ${e > 1 ? 'questions' : 'question'} à revoir</h2><p class="sub">Une question sort de cette liste dès que tu y réponds juste.</p><div class="row" style="margin-top:14px"><button class="btn" data-go="erreurs">Reprendre mes erreurs</button></div></section>` : ''}
<section><h2>Les 10 thèmes de l’examen</h2><p class="sub">Choisis celui que tu veux travailler.</p><div class="th">${Object.entries(THEMES).map(([t, n]) => { const l = QUESTIONS.filter(q => q.t === t), ok = l.filter(q => P.rep[q.id] === 1).length, ko = l.filter(q => P.rep[q.id] === 0).length; return `<button data-go="theme" data-t="${t}"><b>${n}</b><span>${ok} sur ${l.length} réussies</span><div class="bar"><i style="width:${ok / l.length * 100}%"></i><i style="width:${ko / l.length * 100}%"></i></div></button>`; }).join('')}</div></section>
<section><h2>Mes examens blancs</h2>${x.length ? `<p class="sub">Il faut au moins ${SEUIL} bonnes réponses sur ${NB}.</p><div class="hist">${x.map(n => `<div class="${n >= SEUIL ? 'ok' : ''}">${n}<i style="height:${n / NB * 78}%"></i></div>`).join('')}</div>` : `<p class="sub">Aucun pour l’instant. ${NB} questions, ${SEC} secondes chacune, ${SEUIL} bonnes réponses pour réussir. La correction arrive à la fin.</p>`}</section></div>`;
  },
  panneaux: () => `<div class="in"><section><h2>Les panneaux à connaître</h2><p class="sub">Le triangle avertit, le rond à bord rouge interdit, le rond bleu oblige, le carré renseigne.</p><div class="row" style="margin-top:14px"><button class="btn" data-go="panneaux">M’interroger sur 10 panneaux</button></div><input id="rech" type="search" placeholder="Chercher un panneau" aria-label="Chercher un panneau" value="${esc(rech)}"><div class="f">${[['', 'Tous'], ...Object.entries(FAM)].map(([k, n]) => `<button data-fam="${k}" aria-pressed="${fam === k}">${n}</button>`).join('')}</div><div class="pan" id="pan">${liste()}</div></section></div>`
};
const plat = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function liste() {
  return Object.entries(PANNEAUX).filter(([, p]) => (!fam || p[0] === fam) && plat(p[1] + ' ' + p[2]).includes(plat(rech.trim()))).map(([k, p]) => `<article>${panneau(k)}<div><h3>${p[1]}</h3><p>${p[2]}</p></div></article>`).join('') || '<p>Aucun panneau trouvé.</p>';
}
function quiz() {
  const q = get(S.liste[S.i]), ex = S.mode === 'examen', ok = S.vu && juste(q, S.choix), n = q.b.length;
  return `<div class="in quiz"><div class="top"><span>${S.titre}, ${S.i + 1} sur ${S.liste.length}</span>${ex ? '<b id="sec"></b>' : ''}<button data-go="quitter">Quitter</button></div><div class="time"><i style="width:${(S.i + 1) / S.liste.length * 100}%"></i></div>
${visuel(q.s)}<h2 class="q" tabindex="-1">${q.q}</h2><p class="sub">${n > 1 ? `${n} réponses attendues` : 'Une seule réponse attendue'}</p>
<div class="rep">${q.r.map((r, i) => `<button data-c="${i}" aria-pressed="${S.choix.includes(i)}" ${S.vu ? 'disabled' : ''} class="${S.vu ? q.b.includes(i) ? 'bon' : S.choix.includes(i) ? 'faux' : '' : ''}"><b>${'ABCD'[i]}</b><span>${r}</span>${S.vu ? q.b.includes(i) ? '<em>Bonne réponse</em>' : S.choix.includes(i) ? '<em>Ta réponse</em>' : '' : ''}</button>`).join('')}</div>
${S.vu ? `<div class="exp ${ok ? 'ok' : ''}" role="status"><b>${ok ? 'Juste' : 'Pas tout à fait'}</b>${q.e}</div>` : ''}
<div class="row suite"><button class="btn" data-go="${S.vu ? 'suivant' : 'valider'}" ${S.vu || S.choix.length ? '' : 'disabled'}>${S.vu ? S.i + 1 < S.liste.length ? 'Question suivante' : 'Voir mon résultat' : 'Valider'}</button></div></div>`;
}
function bilan() {
  const n = score(), T = S.liste.length, ex = S.mode === 'examen', rat = S.liste.map((id, i) => [get(id), S.res[i] || []]).filter(([q, c]) => !juste(q, c));
  const manque = SEUIL - n;
  return `<div class="in quiz"><section><p class="big">${n}<small> sur ${T}</small></p><h2 style="margin-top:10px">${ex ? n >= SEUIL ? 'Examen réussi' : `Encore ${manque} ${manque > 1 ? 'bonnes réponses' : 'bonne réponse'} pour réussir` : rat.length ? 'Série terminée' : 'Sans faute'}</h2><div class="row" style="margin-top:18px"><button class="btn" data-go="${S.mode}" data-t="${S.t || ''}">Recommencer</button><button class="btn o" data-go="quitter">Retour à l’accueil</button></div></section>
${rat.length ? `<section><h2>À retenir</h2><div style="margin-top:14px">${rat.map(([q, c]) => `<div class="rev">${visuel(q.s)}<h3>${q.q}</h3><p style="color:var(--ko)">Ta réponse : ${c.length ? c.map(i => q.r[i]).join(' ; ') : 'aucune'}</p><p style="color:var(--ok)">Bonne réponse : ${q.b.map(i => q.r[i]).join(' ; ')}</p><p>${q.e}</p></div>`).join('')}</div></section>` : ''}</div>`;
}
const vue = () => location.hash === '#panneaux' ? 'panneaux' : 'accueil';
function draw(haut) {
  clearInterval(tick); tick = null;
  app.innerHTML = S ? S.fini ? bilan() : quiz() : V[vue()]();
  document.querySelectorAll('nav a').forEach(a => a.hash.slice(1) === vue() && !S ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('footer').hidden = !!S && !S.fini;
  $('#raz').textContent = efface ? 'Confirmer l’effacement' : 'Effacer ma progression';
  if (haut) { scrollTo(0, 0); $('.q')?.focus({ preventScroll: true }); }
  if (S && !S.fini && S.mode === 'examen') { chrono(); tick = setInterval(chrono, 250); }
}
function chrono() {
  const r = Math.max(0, S.fin - Date.now()), b = $('.time');
  $('#sec').textContent = Math.ceil(r / 1000) + ' s'; b.firstChild.style.width = r / SEC / 10 + '%'; b.classList.toggle('fin', r < 6000);
  if (!r) valider();
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'raz') { if (efface) { P = { rep: {}, exam: [] }; save(); } efface = !efface; return draw(); }
  if (b.dataset.fam !== undefined) { fam = b.dataset.fam; return draw(); }
  if (b.dataset.c) {
    const i = +b.dataset.c, n = get(S.liste[S.i]).b.length;
    S.choix = S.choix.includes(i) ? S.choix.filter(x => x !== i) : n === 1 ? [i] : [...S.choix, i];
    // mise à jour sur place : l'écran ne saute pas et le focus clavier reste
    document.querySelectorAll('.rep button').forEach((x, k) => x.setAttribute('aria-pressed', S.choix.includes(k)));
    $('[data-go=valider]').disabled = !S.choix.length; return;
  }
  const g = b.dataset.go; if (!g) return;
  if (g === 'valider') valider(); else if (g === 'suivant') suivant(); else if (g === 'quitter') { S = null; draw(true); } else lancer(g, b.dataset.t);
});
document.addEventListener('input', e => { if (e.target.id === 'rech') { rech = e.target.value; $('#pan').innerHTML = liste(); } });
document.addEventListener('click', e => { if (e.target.closest('header a')) { S = null; draw(true); } });
document.addEventListener('keydown', e => {
  if (!S || S.fini || e.ctrlKey || e.metaKey || e.altKey) return;
  const i = 'abcd'.indexOf(e.key.toLowerCase());
  if (e.key.length === 1 && i >= 0) document.querySelector(`[data-c="${i}"]:not(:disabled)`)?.click();
  else if (e.key === 'Enter' && !e.target.closest('button,a')) $('.suite button:not(:disabled)')?.click();
});
addEventListener('hashchange', () => { S = null; draw(true); });
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S, fam, rech }));
const start = d => { if (d?.S) S = d.S; fam = d?.fam || ''; rech = d?.rech || ''; draw(); };
hot?.ready ? hot.ready(start) : start(hot?.data);
}

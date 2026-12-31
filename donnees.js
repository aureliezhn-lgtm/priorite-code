// Données d'une personne : lecture, fusion entre appareils, compte et synchronisation.
const ACCENTS = { bleu: ['Bleu route', '#0a4fae'], violet: ['Violet', '#6a2fc2'], framboise: ['Framboise', '#b5126b'], canard: ['Canard', '#0b6b78'], foret: ['Forêt', '#23692d'], ardoise: ['Ardoise', '#35465f'] };
const PEINTURES = ['#d9343b', '#2f7fd6', '#f0b429', '#0f8f7f', '#7b3fa0', '#ff7a1a', '#e8ebef', '#2a2f38'];
const MODELES = { citadine: 'Citadine', suv: 'SUV', van: 'Van', moto: 'Moto' };
const FORMULES = { '': 'Non précisé', classique: 'Formation classique', aac: 'Conduite accompagnée', libre: 'Candidat libre' };
const JOUR = 864e5;
const profilVide = () => ({ prenom: '', modele: 'citadine', peinture: '#d9343b', accent: 'bleu', date: '', but: 20, formule: '', ts: 0 });
// mem[id] = [juste 0|1, niveau de mémoire 0-4, horodatage] · series / examens [meilleur, total, ts] · exam : examens passés
const vide = () => ({ v: 2, raz: 0, mem: {}, exam: [], series: {}, lus: {}, jours: {}, faits: {}, fav: {}, profil: profilVide() });
const objet = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {};
function nettoyer(s) { // accepte aussi l'ancien format
  s = objet(s); const d = vide(), n = x => Number.isFinite(x) ? x : 0;
  d.raz = n(s.raz);
  for (const [id, m] of Object.entries(objet(s.mem))) if (Array.isArray(m)) d.mem[id] = [m[0] ? 1 : 0, Math.max(0, Math.min(4, n(m[1]))), n(m[2])];
  for (const [id, r] of Object.entries(objet(s.rep))) d.mem[id] ??= [r ? 1 : 0, r ? 1 : 0, 1];
  d.exam = (Array.isArray(s.exam) ? s.exam : []).map((e, i) => typeof e === 'number' ? { n: e, ts: i + 1 } : { n: n(e?.n), ts: n(e?.ts) || i + 1, x: String(e?.x ?? '').replace(/\W/g, '').slice(0, 9) }).filter(e => e.n >= 0 && e.n <= 40);
  for (const [k, a] of Object.entries(objet(s.series))) if (Array.isArray(a) && a.length === 3) d.series[k] = a.map(n);
  for (const c of ['lus', 'jours']) for (const [k, x] of Object.entries(objet(s[c]))) d[c][k] = n(x);
  for (const [k, x] of Object.entries(objet(s.fav))) if (Array.isArray(x)) d.fav[k] = [x[0] ? 1 : 0, n(x[1])];
  for (const [k, x] of Object.entries(objet(s.faits))) if (/^\d{4}-\d\d-\d\d$/.test(k)) d.faits[k] = String(x).replace(/[^rse]/g, '').slice(0, 3);
  const p = objet(s.profil), P = d.profil;
  P.prenom = String(p.prenom || '').slice(0, 20); if (MODELES[p.modele]) P.modele = p.modele; if (PEINTURES.includes(p.peinture)) P.peinture = p.peinture; if (ACCENTS[p.accent]) P.accent = p.accent;
  if (/^\d{4}-\d\d-\d\d$/.test(p.date)) P.date = p.date; if ([10, 20, 30, 40].includes(p.but)) P.but = p.but; if (p.formule in FORMULES) P.formule = p.formule; P.ts = n(p.ts);
  return d;
}
function fusion(a, b) { // réunit deux copies de la même personne, sans rien perdre
  if (a.raz < b.raz) [a, b] = [b, a]; // a : copie effacée le plus récemment
  const r = nettoyer(a), neuf = ts => ts > a.raz || a.raz === b.raz;
  const recent = (c, i) => { for (const [k, x] of Object.entries(b[c])) if (neuf(x[i]) && (!r[c][k] || x[i] > r[c][k][i])) r[c][k] = x; };
  recent('mem', 2); recent('fav', 1);
  for (const [k, x] of Object.entries(b.series)) if (neuf(x[2]) && (!r.series[k] || x[0] > r.series[k][0])) r.series[k] = x;
  const vus = new Set(r.exam.map(e => e.ts)); b.exam.forEach(e => { if (neuf(e.ts) && !vus.has(e.ts)) r.exam.push(e); });
  r.exam = r.exam.sort((x, y) => x.ts - y.ts).slice(-60);
  for (const [k, x] of Object.entries(b.lus)) if (neuf(x)) r.lus[k] = Math.max(r.lus[k] || 0, x);
  if (a.raz === b.raz) { for (const [k, x] of Object.entries(b.jours)) r.jours[k] = Math.max(r.jours[k] || 0, x); for (const [k, x] of Object.entries(b.faits)) r.faits[k] = [...new Set((r.faits[k] || '') + x)].join(''); }
  if (b.profil.ts > r.profil.ts) r.profil = b.profil;
  return r;
}

// Stockage local : une clé par compte, pour que deux personnes puissent utiliser le même appareil
const INVITE = 'code-route-v1';
const lire = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const ecrire = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
// etat : 'attente' | 'absent' (pas de serveur) | 'invite' | 'connecte' · synchro : 'ok' | 'encours' | 'attente'
const Compte = { etat: 'attente', moi: lire('pc-moi'), synchro: 'ok', changement: () => {} };
const cle = () => Compte.moi ? 'pc-' + Compte.moi.id : INVITE;
let P = nettoyer(lire(cle())), minuteur = null, enCours = null;
const sale = () => !!Compte.moi && !!lire('pc-sale-' + Compte.moi.id);
function save() {
  ecrire(cle(), P);
  if (Compte.moi) { ecrire('pc-sale-' + Compte.moi.id, Date.now()); clearTimeout(minuteur); minuteur = setTimeout(synchroniser, 1500); }
}
async function appel(chemin, methode = 'GET', corps) {
  try {
    const r = await fetch('api/' + chemin, { method: methode, headers: corps ? { 'Content-Type': 'application/json' } : {}, body: corps && JSON.stringify(corps) });
    if (!String(r.headers.get('content-type')).includes('json')) return { code: 404, d: {} };
    return { code: r.status, d: await r.json() };
  } catch { return { code: 0, d: { erreur: 'Pas de connexion. Réessaie quand tu seras en ligne.' } }; }
}
function synchroniser() { return enCours ??= envoyer().finally(() => { enCours = null; Compte.changement(); }); }
async function envoyer() {
  const id = Compte.moi?.id; if (!id) return false;
  Compte.synchro = 'encours'; Compte.changement();
  for (let i = 0; i < 4; i++) {
    const g = await appel('progression');
    if (Compte.moi?.id !== id) return false;
    if (g.code === 401 || g.code === 200 && g.d.compte !== id) { Compte.synchro = 'attente'; Compte.etat = 'invite'; return false; } // session finie : la copie locale est gardée
    if (g.code !== 200) break;
    const marque = lire('pc-sale-' + id), avant = JSON.stringify(P);
    P = fusion(P, nettoyer(g.d.donnees)); ecrire(cle(), P);
    if (JSON.stringify(P) !== avant) Compte.changement(true);
    if (!marque && g.d.version) { Compte.synchro = 'ok'; return true; }
    const r = await appel('progression', 'PUT', { compte: id, version: g.d.version, donnees: P });
    if (Compte.moi?.id !== id) return false;
    if (r.code === 200) { if (lire('pc-sale-' + id) === marque) { ecrire('pc-sale-' + id, null); Compte.synchro = 'ok'; return true; } continue; }
    if (r.code !== 409) break;
  }
  Compte.synchro = 'attente'; return false;
}
async function demarrerCompte() {
  const r = await appel('compte');
  if (r.code === 200) { if (r.d.id !== Compte.moi?.id) { Compte.moi = r.d; ecrire('pc-moi', r.d); P = nettoyer(lire(cle())); } Compte.etat = 'connecte'; Compte.changement(true); await synchroniser(); }
  else if (r.code === 401) Compte.etat = 'invite';
  else if (r.code === 500 || r.code === 0 && (Compte.moi || !navigator.onLine)) Compte.etat = Compte.moi ? 'connecte' : 'invite';
  else Compte.etat = 'absent';
  if (r.code === 0 && Compte.moi) Compte.synchro = 'attente';
  Compte.changement();
}
async function entrer(action, corps) { // inscription, connexion ou code de secours
  const r = await appel('compte', 'POST', { action, ...corps });
  if (r.code !== 200) return r;
  const invite = action === 'inscription' && !Compte.moi ? P : null;
  Compte.moi = { id: r.d.id, email: r.d.email }; Compte.etat = 'connecte'; ecrire('pc-moi', Compte.moi);
  P = invite ? nettoyer(invite) : nettoyer(lire(cle()));
  if (invite) { save(); ecrire(INVITE, null); } // les révisions faites sans compte suivent la personne
  await synchroniser(); return r;
}
async function sortir(action = 'deconnexion', corps = {}) {
  if (action === 'deconnexion' && sale() && !await synchroniser()) return { code: 0, d: { erreur: 'Ta progression n’est pas encore enregistrée. Réessaie une fois en ligne.' } };
  const r = await appel('compte', 'POST', { action, ...corps });
  if (r.code !== 200) return r;
  const id = Compte.moi?.id; clearTimeout(minuteur);
  if (id) { ecrire('pc-' + id, null); ecrire('pc-sale-' + id, null); ecrire('pc-seance-' + id, null); }
  Compte.moi = null; ecrire('pc-moi', null); Compte.etat = 'invite'; P = nettoyer(lire(INVITE)); return r;
}
function oublier() { Compte.moi = null; ecrire('pc-moi', null); clearTimeout(minuteur); P = nettoyer(lire(INVITE)); }
addEventListener('online', () => sale() && synchroniser());
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' ? sale() : Compte.etat === 'connecte' && Compte.moi) synchroniser(); });

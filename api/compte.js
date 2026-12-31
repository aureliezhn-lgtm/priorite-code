// GET : compte connecté. POST { action } : inscription, connexion, deconnexion, secours, motdepasse, suppression.
import { Refus, codeSecours, compteDe, corps, fermer, hacher, ip, limiter, normCode, ouvrir, route, sha, sql, verifier } from './_commun.js';
const LEURRE = await hacher('leurre'); // même durée de réponse que l'adresse existe ou non
const adresse = e => { e = String(e || '').trim().toLowerCase(); if (e.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new Refus(400, 'Cette adresse e-mail n’est pas valide.'); return e; };
const solide = m => { if (typeof m !== 'string' || m.length < 10 || m.length > 200) throw new Refus(400, 'Choisis un mot de passe d’au moins 10 caractères.'); return m; };
const texte = m => typeof m === 'string' ? m.slice(0, 200) : '';
const vue = c => ({ id: c.id, email: c.email });

export default route(async (req, res) => {
  if (req.method === 'GET') return vue(await compteDe(req));
  if (req.method !== 'POST') throw new Refus(405, 'Méthode non acceptée.');
  const b = await corps(req);
  switch (b.action) {
    case 'inscription': {
      const email = adresse(b.email), m = solide(b.mdp);
      if (b.age !== true) throw new Refus(400, 'Confirme ton âge ou l’accord d’un parent.');
      await limiter('ins' + ip(req), 10, 60);
      const code = codeSecours();
      const [c] = await sql('INSERT INTO pc_comptes (email, mdp, secours) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING RETURNING id, email', [email, await hacher(m), sha(normCode(code))]);
      if (!c) throw new Refus(409, 'Un compte existe déjà avec cette adresse. Connecte-toi.');
      await ouvrir(req, res, c.id);
      return { ...vue(c), secours: code };
    }
    case 'connexion': {
      const email = adresse(b.email);
      await limiter('ip' + ip(req), 40, 15); await limiter('con' + sha(email), 10, 15);
      const [c] = await sql('SELECT * FROM pc_comptes WHERE email = $1', [email]);
      if (!await verifier(texte(b.mdp), c?.mdp || LEURRE) || !c) throw new Refus(401, 'Adresse ou mot de passe incorrect.');
      await sql('DELETE FROM pc_essais WHERE cle = $1', ['con' + sha(email)]);
      await ouvrir(req, res, c.id);
      return vue(c);
    }
    case 'secours': {
      const email = adresse(b.email), m = solide(b.mdp);
      await limiter('ip' + ip(req), 40, 15); await limiter('sec' + sha(email), 5, 60);
      const code = codeSecours();
      const [c] = await sql('UPDATE pc_comptes SET mdp = $1, secours = $2 WHERE email = $3 AND secours = $4 RETURNING id, email', [await hacher(m), sha(normCode(code)), email, sha(normCode(b.code))]);
      if (!c) throw new Refus(401, 'Adresse ou code de secours incorrect.');
      await sql('DELETE FROM pc_sessions WHERE compte = $1', [c.id]);
      await ouvrir(req, res, c.id);
      return { ...vue(c), secours: code };
    }
    case 'deconnexion': await fermer(req, res); return {};
    case 'motdepasse': case 'suppression': {
      const c = await compteDe(req);
      await limiter('mdp' + c.id, 10, 15);
      const m = b.action === 'motdepasse' && solide(b.nouveau);
      if (!await verifier(texte(b.mdp), c.mdp)) throw new Refus(403, 'Mot de passe actuel incorrect.');
      if (!m) { await fermer(req, res); await sql('DELETE FROM pc_comptes WHERE id = $1', [c.id]); return {}; }
      await sql('UPDATE pc_comptes SET mdp = $1 WHERE id = $2', [await hacher(m), c.id]);
      await sql('DELETE FROM pc_sessions WHERE compte = $1', [c.id]); // les autres appareils sont déconnectés
      await ouvrir(req, res, c.id);
      return vue(c);
    }
  }
  throw new Refus(400, 'Action inconnue.');
});

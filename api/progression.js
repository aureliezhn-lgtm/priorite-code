// GET : { version, donnees }. PUT { compte, version, donnees } : enregistre, ou 409 si un autre appareil a écrit entre-temps.
import { Refus, compteDe, corps, route, sql } from './_commun.js';
export default route(async req => {
  const c = await compteDe(req);
  if (req.method === 'GET') return { compte: c.id, version: c.version, donnees: c.donnees };
  if (req.method !== 'PUT') throw new Refus(405, 'Méthode non acceptée.');
  const b = await corps(req, 400000);
  if (b.compte !== c.id) throw new Refus(401, 'Compte différent.');
  if (!Number.isInteger(b.version) || !b.donnees || typeof b.donnees !== 'object' || Array.isArray(b.donnees)) throw new Refus(400, 'Demande illisible.');
  const [r] = await sql('UPDATE pc_comptes SET donnees = $1, version = version + 1 WHERE id = $2 AND version = $3 RETURNING version', [JSON.stringify(b.donnees), c.id, b.version]);
  if (!r) throw new Refus(409, 'Progression modifiée sur un autre appareil.');
  return { version: r.version };
});
